import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import searchIcon from './assets/team-groups/search.svg'
import { searchPlayers, type PlayerSearchResult } from './team-data'
import { teamGroupPath } from './team-groups'

type SearchState = { pending: true } | { failed: true } | { invalid: true } | { players: PlayerSearchResult[] }

export function PlayerSearch() {
  const section = useRef<HTMLElement>(null)
  const [request, setRequest] = useState<{ query: string }>()
  const [state, setState] = useState<SearchState>()

  useLayoutEffect(() => {
    if (window.location.hash === '#player-search') section.current?.scrollIntoView()
  }, [])

  useEffect(() => {
    if (!request) return
    const controller = new AbortController()
    searchPlayers(request.query, controller.signal).then(
      players => { if (!controller.signal.aborted) setState({ players }) },
      () => { if (!controller.signal.aborted) setState({ failed: true }) },
    )
    return () => controller.abort()
  }, [request])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('player') ?? '').trim()
    if (query.length < 2) {
      setRequest(undefined)
      setState({ invalid: true })
      return
    }
    setState({ pending: true })
    setRequest({ query })
  }

  const players = state && 'players' in state ? state.players : undefined

  return (
    <section id="player-search" ref={section} className="teams-player-search" aria-label="Player search">
      <form role="search" aria-label="Search players across seasons" onSubmit={submit}>
        <label className="sr-only" htmlFor="player-search-name">Search for player</label>
        <p id="player-search-hint" className="sr-only">Enter a first name or a first name and last initial to search team history and medals.</p>
        <div className="teams-player-search__field text-ds-club-action">
          <input id="player-search-name" name="player" type="search" placeholder="Search for player"
            aria-describedby="player-search-hint" autoComplete="off" required minLength={2} maxLength={70} />
          <button type="submit" aria-label="Search" title="Search">
            <img src={searchIcon} width="24" height="24" alt="" />
          </button>
        </div>
      </form>
      <p className={state && !('failed' in state) ? 'mt-4 text-body' : 'sr-only'} role="status">
        {state && 'pending' in state && 'Searching teams and medals…'}
        {state && 'invalid' in state && 'Enter at least two characters.'}
        {players && (players.length > 0 ? `${players.length} ${players.length === 1 ? 'player' : 'players'} found.` : 'No players match your search.')}
      </p>
      {state && 'failed' in state && <p className="mt-4 text-body" role="alert">Player search is unavailable. Try again.</p>}
      {players && players.length > 0 && (
        <ul className="mt-4 grid max-w-3xl gap-4" aria-label="Matching players">
          {players.map(player => (
            <li key={player.id} className="rounded border p-4">
              <h3 className="text-body font-bold">{player.display_name}</h3>
              <ul className="mt-2 grid gap-1 text-body" aria-label="Team history">
                {player.teams.map(team => (
                  <li key={team.team_id}>
                    <a className="underline" href={teamGroupPath(team.age_group, team.season_id)}>
                      {team.team_name} U{team.age_group} {team.division}
                    </a>
                    {' · '}{team.season_label}{team.is_current && ' · Current'}
                  </li>
                ))}
              </ul>
              {player.medals.length ? (
                <ul className="mt-3 grid gap-1 text-body" aria-label="Season finals medals">
                  {player.medals.map(result => (
                    <li key={result.team_id}>
                      <strong className="capitalize">{result.medal}</strong>
                      {' · '}{result.team_name} U{result.age_group} {result.division}{' · '}{result.season_label}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-small">No season finals medals recorded.</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
