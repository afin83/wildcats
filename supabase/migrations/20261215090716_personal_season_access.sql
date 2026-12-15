-- One optional personal code per season, independent of all team credentials.
alter table wildcats_training.season_access add column personal_hash bytea;
alter table wildcats_training.sessions
  alter column issuer drop not null,
  alter column version drop not null,
  add column personal_season text references wildcats_training.season_access(season),
  add constraint session_source check (
    (issuer is null and version is null and personal_season is not null) or
    (issuer is not null and version is not null and personal_season is null)
  );
create index on wildcats_training.sessions(personal_season) where personal_season is not null;

-- Closing ends sessions. Revoking the season also permanently invalidates the code.
create function wildcats_training.sync_personal_access() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.suspended then new.personal_hash := null; end if;
  if not new.available or new.personal_hash is distinct from old.personal_hash then
    delete from wildcats_training.sessions where personal_season=new.season;
  end if;
  return new;
end;
$$;
revoke all on function wildcats_training.sync_personal_access() from public, anon, authenticated, wildcats_training_runtime;
create trigger personal_access_change before update on wildcats_training.season_access
for each row execute function wildcats_training.sync_personal_access();

-- Generate on the database side so the actual secret never appears in SQL history.
create function wildcats_training.personal_code(s text, op text) returns text
language plpgsql set search_path = '' as $$
declare
  words constant text[] := string_to_array('apple arch acorn amber angel ant aqua atlas baker ball bear bike bird blue boat book bow box brave bread brick brush bunny cake camp cat chair cloud coast coral crane crown cube dawn deer dish dog door dove drum duck dune eagle earth echo egg elm fan farm fern fig fire fish flag flame fox frog fruit game gate gem glass goat gold grape grass green gum hat hawk hill honey horse house ice jade jet kite kiwi lake leaf lemon light lime lion lotus moon mouse mint mango navy nest night ocean olive owl panda peach pearl pear pine pink plum pond pool poppy rain red reef ring river rock rose ruby sail sand seal shell ship sky snow star sun surf swan tiger tree wave',' ');
  state wildcats_training.season_access;
  secret text;
  digits int;
  removed int;
begin
  select * into strict state from wildcats_training.season_access where season=s for update;
  if op='issue' and state.personal_hash is not null then raise exception 'Personal code already issued'; end if;
  if op in ('issue','reset') then
    if not wildcats_training.available(s) then raise exception 'Season unavailable'; end if;
    select string_agg(words[1+(get_byte(extensions.gen_random_bytes(1),0) & 127)],'-')
      into secret from generate_series(1,4);
    loop
      digits := ('x'||encode(extensions.gen_random_bytes(2),'hex'))::bit(16)::int;
      exit when digits<60000;
    end loop;
    secret := secret || '-' || lpad((digits%10000)::text,4,'0');
  elsif op is distinct from 'revoke' then
    raise exception 'Unknown personal code action';
  end if;
  select count(*) into removed from wildcats_training.sessions where personal_season=s;
  update wildcats_training.season_access
    set personal_hash=wildcats_training.code_digest(s,upper(replace(secret,'-',''))) where season=s;
  insert into wildcats_training.events(action,season,revoked) values('personal_'||op,s,removed);
  return secret;
end;
$$;
revoke all on function wildcats_training.personal_code(text,text) from public, anon, authenticated, wildcats_training_runtime;

create or replace function wildcats_training.unlock(s text, code text, token text, fingerprint bytea,
    new_digest bytea, old_digest bytea)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  minute_start timestamptz := date_trunc('minute',statement_timestamp());
  expiry timestamptz;
  issuer_record record;
  personal boolean;
begin
  delete from wildcats_training.attempts where ctid in
    (select ctid from wildcats_training.attempts where bucket<minute_start limit 200);
  delete from wildcats_training.sessions where digest in
    (select digest from wildcats_training.sessions where expires_at<=now() limit 200);

  -- Serialise guesses from the same client, including attempts across seasons.
  perform pg_advisory_xact_lock(hashtextextended(encode(fingerprint,'hex'),0));
  if exists(select from wildcats_training.attempts a where a.bucket=minute_start and a.fingerprint=$4
      and ((scope=s and failures>=5) or (scope='*' and failures>=20))) then
    return '{"status":429}';
  end if;
  -- Administrative rotations take FOR UPDATE on this same row.
  select (p.ends_on+1)::timestamp at time zone 'Australia/Brisbane',
    coalesce(token is null and a.personal_hash=wildcats_training.code_digest(s,code),false)
    into expiry,personal
    from wildcats_training.season_access a join wildcats_private.seasons p on p.id=a.season
    where a.season=s and a.available for share of a;
  select c.team,c.version,t.age_group into issuer_record
    from wildcats_training.credentials c join wildcats_private.team_entries t on t.id=c.team
    where c.season=s and c.enabled and num_nonnulls(code,token)=1 and
      (c.code_hash=wildcats_training.code_digest(s,code) or c.link_hash=sha256(convert_to(token,'UTF8')));
  if expiry is null or expiry<=clock_timestamp() or (issuer_record.team is null and not personal) then
    insert into wildcats_training.attempts as a values(minute_start,$4,'*',1),(minute_start,$4,s,1)
      on conflict on constraint attempts_pkey do update set failures=a.failures+1;
    return '{"status":401}';
  end if;
  delete from wildcats_training.sessions where digest=old_digest;
  if personal then
    insert into wildcats_training.sessions(digest,personal_season,expires_at)
      values(new_digest,s,expiry);
    return jsonb_build_object('status',200,'season',s,'expiresAt',expiry);
  end if;
  insert into wildcats_training.sessions(digest,issuer,version,expires_at)
    values(new_digest,issuer_record.team,issuer_record.version,expiry);
  return jsonb_build_object('status',200,'team',issuer_record.team,'age',issuer_record.age_group,
    'season',s,'expiresAt',expiry);
end;
$$;

create or replace function wildcats_training.session_info(session_digest bytea)
returns table(season text, expiry timestamptz) language sql stable set search_path = '' as $$
  select a.season,least(x.expires_at,(p.ends_on+1)::timestamp at time zone 'Australia/Brisbane')
  from wildcats_training.sessions x left join wildcats_training.credentials c on c.team=x.issuer
  join wildcats_training.season_access a on a.season=coalesce(c.season,x.personal_season)
  join wildcats_private.seasons p on p.id=a.season
  where x.digest=session_digest and x.expires_at>now() and wildcats_training.available(a.season)
    and ((c.enabled and x.version=c.version) or (x.personal_season is not null and a.personal_hash is not null))
$$;
