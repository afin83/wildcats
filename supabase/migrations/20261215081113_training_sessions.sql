create function wildcats_training.available(s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select from wildcats_training.season_access a join wildcats_private.seasons p on p.id=a.season
    where a.season=s and a.available and p.ends_on >= (now() at time zone 'Australia/Brisbane')::date)
$$;

create or replace view public.wildcats_seasons with (security_invoker = true) as
select season.id, season.label, season.starts_on, season.is_current,
       season.ends_on < (now() at time zone 'Australia/Brisbane')::date as is_complete,
       wildcats_training.available(season.id) as training_available
from wildcats_private.seasons as season
where season.is_current or season.starts_on <= current_date
   or exists (select from wildcats_private.team_entries t where t.season_id=season.id);

create function wildcats_training.unlock(s text, code text, token text, fingerprint bytea,
    new_digest bytea, old_digest bytea)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  minute_start timestamptz := date_trunc('minute',statement_timestamp());
  expiry timestamptz;
  issuer_record record;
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
  select (p.ends_on+1)::timestamp at time zone 'Australia/Brisbane' into expiry
    from wildcats_training.season_access a join wildcats_private.seasons p on p.id=a.season
    where a.season=s and a.available for share of a;
  select c.team,c.version,t.age_group into issuer_record
    from wildcats_training.credentials c join wildcats_private.team_entries t on t.id=c.team
    where c.season=s and c.enabled and num_nonnulls(code,token)=1 and
      (c.code_hash=wildcats_training.code_digest(s,code) or c.link_hash=sha256(convert_to(token,'UTF8')));
  if expiry is null or expiry<=clock_timestamp() or issuer_record.team is null then
    insert into wildcats_training.attempts as a values(minute_start,$4,'*',1),(minute_start,$4,s,1)
      on conflict on constraint attempts_pkey do update set failures=a.failures+1;
    return '{"status":401}';
  end if;
  delete from wildcats_training.sessions x using wildcats_training.credentials c
    where x.digest=old_digest and x.issuer=c.team;
  insert into wildcats_training.sessions(digest,issuer,version,expires_at)
    values(new_digest,issuer_record.team,issuer_record.version,expiry);
  return jsonb_build_object('status',200,'team',issuer_record.team,'age',issuer_record.age_group,
    'season',s,'expiresAt',expiry);
end;
$$;

-- A current credential also covers completed seasons. Never expose another future season.
create function wildcats_training.session_info(session_digest bytea)
returns table(season text, expiry timestamptz) language sql stable set search_path = '' as $$
  select c.season,least(x.expires_at,(p.ends_on+1)::timestamp at time zone 'Australia/Brisbane')
  from wildcats_training.sessions x join wildcats_training.credentials c on c.team=x.issuer
  join wildcats_private.seasons p on p.id=c.season
  where x.digest=session_digest and c.enabled and x.version=c.version and x.expires_at>now()
    and wildcats_training.available(c.season)
$$;

create function wildcats_training.can_read(issued text, requested text)
returns boolean language sql stable set search_path = '' as $$
  select issued is not null and (issued=requested or exists(
    select from wildcats_private.seasons where id=requested and ends_on<(now() at time zone 'Australia/Brisbane')::date))
$$;

create function wildcats_training.details(s text, age int, session_digest bytea)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  auth record;
  available_season text;
  response jsonb;
begin
  select * into auth from wildcats_training.session_info(session_digest);
  select id into available_season from wildcats_private.seasons
    where wildcats_training.available(id)
    order by (id=s) desc,is_current desc,starts_on desc limit 1;
  response:=jsonb_build_object('availableSeason',available_season,'expiresAt',auth.expiry,'issuerSeason',auth.season);
  if not wildcats_training.can_read(auth.season,s) or age is null then return response; end if;
  return response || jsonb_build_object('teams',(
    select coalesce(jsonb_agg(jsonb_build_object('id',t.id,
      'assistantCoach',t.assistant_coach,
      'training',case when t.season_id=auth.season then nullif(nullif(btrim(t.training),'Closed'),'') end,
      'venue',case when t.season_id=auth.season then nullif(nullif(btrim(t.venue),'Closed'),'') end,
      'venue_url',case when t.season_id=auth.season and btrim(t.venue) not in ('Closed','') then t.venue_url end,
      'players',array(select r.display_name from wildcats_private.team_roster_player_names r
        where r.team_entry_id=t.id order by r.display_order,r.display_name,r.player_id),
      'photoAlt',case when f.medal is not null then f.photo_alt_text end
    )),'[]'::jsonb)
    from wildcats_private.team_entries t left join wildcats_private.finals_results f on f.team_entry_id=t.id
    where t.season_id=s and t.age_group=age));
end;
$$;

create function wildcats_training.photo(team uuid, session_digest bytea)
returns text language sql security definer set search_path = '' as $$
  select f.photo_path from wildcats_private.finals_results f
  join wildcats_private.team_entries t on t.id=f.team_entry_id
  cross join wildcats_training.session_info(session_digest) auth
  where t.id=team and f.medal is not null and wildcats_training.can_read(auth.season,t.season_id)
$$;

create function wildcats_training.search(term text, session_digest bytea, client inet)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare issued text;
begin
  select season into issued from wildcats_training.session_info(session_digest);
  if issued is null then return null; end if;
  perform set_config('request.headers',jsonb_build_object('cf-connecting-ip',host(client))::text,true);
  return (
    with matches as (
      select p.display_name,
        array(select e from jsonb_array_elements(p.teams) e where wildcats_training.can_read(issued,e->>'season_id')) as teams,
        array(select e from jsonb_array_elements(p.medals) e where wildcats_training.can_read(issued,e->>'season_id')) as medals
      from public.wildcats_search_players(term) p
    )
    select coalesce(jsonb_agg(m),'[]'::jsonb) from matches m where cardinality(m.teams)+cardinality(m.medals)>0
  );
end;
$$;

create function wildcats_training.forget(session_digest bytea)
returns void language sql security definer set search_path = '' as $$
  delete from wildcats_training.sessions where digest=session_digest
$$;

revoke all on all functions in schema wildcats_training from public, anon, authenticated;
grant execute on function wildcats_training.available(text) to anon, authenticated;
grant execute on function wildcats_training.unlock(text,text,text,bytea,bytea,bytea),
  wildcats_training.details(text,int,bytea), wildcats_training.forget(bytea),
  wildcats_training.search(text,bytea,inet), wildcats_training.photo(uuid,bytea)
  to wildcats_training_runtime;
