-- A result with no medal is distinct from a team with no recorded result.
alter table wildcats_private.finals_results alter column medal drop not null;

create or replace function wildcats_private.capture_finals_medal_recipients()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.team_entry_id <> old.team_entry_id then
      raise exception 'A finals result cannot be moved to another team';
    end if;

    if old.medal is not null then
      if new.medal is null then
        delete from wildcats_private.medal_recipients
        where team_entry_id = new.team_entry_id;
      end if;
      return new;
    end if;
  end if;

  if new.medal is not null then
    insert into wildcats_private.medal_recipients (team_entry_id, player_id)
    select team_entry_id, player_id
    from wildcats_private.roster_memberships
    where team_entry_id = new.team_entry_id;
  end if;

  return new;
end;
$$;

create or replace trigger capture_finals_medal_recipients
after insert or update of team_entry_id, medal on wildcats_private.finals_results
for each row execute function wildcats_private.capture_finals_medal_recipients();

create or replace view public.wildcats_team_directory with (security_invoker = true) as
select team.id, team.season_id, team.name, team.age_group, team.division, team.coach, team.assistant_coach,
       team.training, team.venue, team.venue_url, team.facebook_url, team.display_order,
       array(
         select player.display_name
         from wildcats_private.roster_memberships as membership
         join wildcats_private.players as player on player.id = membership.player_id
         where membership.team_entry_id = team.id
           and (not season.is_current or membership.left_on is null or membership.left_on >= current_date)
         order by membership.display_order, player.display_name, player.id
       ) as player_names,
       case when result.team_entry_id is not null then coalesce(result.medal, 'none') end as outcome
from wildcats_private.team_entries as team
join wildcats_private.seasons as season on season.id = team.season_id
left join wildcats_private.finals_results as result on result.team_entry_id = team.id;
