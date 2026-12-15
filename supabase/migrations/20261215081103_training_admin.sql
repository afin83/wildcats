-- Project-local state. Rebuild on migration, never include in directory exports.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema wildcats_training;
revoke all on schema wildcats_training from public, anon, authenticated;
create role wildcats_training_runtime nologin noinherit;
grant usage on schema wildcats_training to wildcats_training_runtime;

create table wildcats_training.settings (
  singleton boolean primary key default true check (singleton),
  origin text check (origin ~ '^https://[a-z0-9.-]+(:[0-9]+)?$'),
  code_key bytea not null default extensions.gen_random_bytes(32)
);
insert into wildcats_training.settings default values;

create table wildcats_training.season_access (
  season text primary key references wildcats_private.seasons(id),
  available boolean not null default false,
  suspended boolean not null default false,
  check (not available or not suspended)
);
alter table wildcats_private.team_entries add unique(id, season_id);
create table wildcats_training.credentials (
  team uuid primary key,
  season text not null references wildcats_training.season_access,
  foreign key (team,season) references wildcats_private.team_entries(id,season_id),
  code_hash bytea,
  link_hash bytea unique,
  unique(season,code_hash),
  enabled boolean not null default true,
  version integer not null default 1,
  issued_at timestamptz not null default now(),
  changed_at timestamptz not null default now()
);
create table wildcats_training.sessions (
  digest bytea primary key,
  issuer uuid not null references wildcats_training.credentials,
  version integer not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index on wildcats_training.sessions(issuer);
create index on wildcats_training.sessions(expires_at);
create table wildcats_training.events (
  changed_at timestamptz not null default now(),
  action text not null, season text not null, team uuid, version integer, revoked integer not null
);
create table wildcats_training.attempts (
  bucket timestamptz not null, fingerprint bytea not null, scope text not null, failures int not null,
  primary key(bucket,fingerprint,scope)
);
alter table wildcats_training.settings enable row level security;
alter table wildcats_training.season_access enable row level security;
alter table wildcats_training.credentials enable row level security;
alter table wildcats_training.sessions enable row level security;
alter table wildcats_training.events enable row level security;
alter table wildcats_training.attempts enable row level security;
revoke all on all tables in schema wildcats_training from public, anon, authenticated, wildcats_training_runtime;

create function wildcats_training.code_digest(s text, code text) returns bytea
language sql stable set search_path = '' as $$
  select extensions.hmac(convert_to(s || '/' || code,'UTF8'),code_key,'sha256')
  from wildcats_training.settings
$$;

create function wildcats_training.status(s text)
returns table(team_id uuid, name text, age smallint, division text, available boolean,
              suspended boolean, enabled boolean, version int, changed_at timestamptz, active_sessions bigint)
language sql stable set search_path = '' as $$
  select t.id,t.name,t.age_group,t.division,coalesce(a.available,false),coalesce(a.suspended,false),
    c.enabled,c.version,c.changed_at,
    (select count(*) from wildcats_training.sessions x where x.issuer=t.id and x.expires_at>now())
  from wildcats_private.team_entries t
  left join wildcats_training.season_access a on a.season=t.season_id
  left join wildcats_training.credentials c on c.team=t.id
  where t.season_id=s order by t.age_group,t.division,t.name
$$;

-- Owner-only operations share the same season lock. Output secrets once, never store them.
create function wildcats_training.manage(
  s text, op text, target uuid default null, expected_version int default null, confirm_season text default null
) returns table(team_id uuid, team_name text, age smallint, division text, access_code text, magic_link text)
language plpgsql set search_path = '' as $$
declare
  state wildcats_training.season_access;
  entry record;
  origin_url text;
  raw_code text;
  token text;
  v int;
  removed int;
begin
  if op is null or op not in ('issue_missing','reset_team','disable_team','open','close','revoke_season','reissue_season')
    then raise exception 'Unknown operation'; end if;
  if op in ('revoke_season','reissue_season') and confirm_season is distinct from s
    then raise exception 'Confirm season'; end if;
  if (op in ('reset_team','disable_team')) is distinct from (target is not null)
    then raise exception 'Check team selection'; end if;
  insert into wildcats_training.season_access(season) values(s) on conflict do nothing;
  select * into strict state from wildcats_training.season_access where season=s for update;
  if op in ('open','issue_missing','reset_team','reissue_season') then
    if not exists (select from wildcats_private.seasons where id=s and ends_on >= (now() at time zone 'Australia/Brisbane')::date)
      then raise exception 'Season has ended'; end if;
    if state.suspended <> (op='reissue_season') then raise exception 'Check suspension status'; end if;
    select origin into strict origin_url from wildcats_training.settings;
    if origin_url is null then raise exception 'Configure the club origin first'; end if;
  end if;
  if target is not null and not exists (select from wildcats_training.credentials
      where team=target and season=s and version=expected_version)
    then raise exception 'Check team, season and current version'; end if;

  if op in ('open','close','revoke_season') then
    if op='open' and not exists (select from wildcats_training.credentials where season=s and enabled and code_hash is not null)
      then raise exception 'Issue credentials first'; end if;
    update wildcats_training.season_access set available=(op='open'), suspended=suspended or op='revoke_season' where season=s;
    delete from wildcats_training.sessions x using wildcats_training.credentials c
      where op<>'open' and c.team=x.issuer and c.season=s;
    get diagnostics removed = row_count;
    if op='revoke_season' then
      update wildcats_training.credentials set code_hash=null,link_hash=null,version=version+1,changed_at=now() where season=s;
    end if;
    insert into wildcats_training.events(action,season,revoked) values(op,s,removed);
    return;
  end if;

  for entry in
    select t.* from wildcats_private.team_entries t left join wildcats_training.credentials c on c.team=t.id
    where t.season_id=s and (t.id=target or (op='issue_missing' and c.team is null)
      or (op='reissue_season' and coalesce(c.enabled,true)))
    order by t.age_group,t.division,t.name
  loop
    delete from wildcats_training.sessions where issuer=entry.id;
    get diagnostics removed = row_count;
    if op='disable_team' then
      update wildcats_training.credentials set enabled=false,version=version+1,code_hash=null,link_hash=null,
        changed_at=now() where team=entry.id returning version into v;
    else
      loop
        select string_agg(substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ',1+(b & 31),1),'')
          into raw_code from (select get_byte(extensions.gen_random_bytes(1),0) as b from generate_series(1,8)) bytes;
        exit when not exists (select from wildcats_training.credentials
          where season=s and code_hash=wildcats_training.code_digest(s,raw_code));
      end loop;
      token := translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_');
      insert into wildcats_training.credentials as c(team,season,code_hash,link_hash)
        values(entry.id,s,wildcats_training.code_digest(s,raw_code),sha256(convert_to(token,'UTF8')))
        on conflict(team) do update set enabled=true,version=c.version+1,changed_at=now(),
          code_hash=excluded.code_hash,link_hash=excluded.link_hash returning version into v;
      team_id:=entry.id; team_name:=entry.name; age:=entry.age_group; division:=entry.division;
      access_code:=left(raw_code,4)||'-'||right(raw_code,4);
      magic_link:=origin_url||'/team-information/under-'||age||'s?season='||s||'#access='||token;
      return next;
    end if;
    insert into wildcats_training.events(action,season,team,version,revoked) values(op,s,entry.id,v,removed);
  end loop;
  if op='reissue_season' then
    update wildcats_training.season_access set suspended=false where season=s;
  end if;
end;
$$;
revoke all on all functions in schema wildcats_training from public, anon, authenticated, wildcats_training_runtime;
