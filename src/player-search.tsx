import { useTeamAccess } from './team-access'
import { Button } from '../packages/design-system/button'
import { LockSimpleIcon } from '@phosphor-icons/react'
import { ArrowRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Icon } from '../packages/design-system/icon'
import { TextInput } from '../packages/design-system/form-controls'
import { Modal } from '../packages/design-system/modal'
import { searchSitePages } from './site-search'
import { playerSearchTerm } from './directory-privacy'
import { DirectoryRateLimitError, searchPlayers, type PlayerSearchResult } from './team-data'
import { hallOfFamePath, normalisePlayerName, teamGroupPath, type TeamMedal } from './team-groups'

type SearchResponse = { query: string; players: PlayerSearchResult[] | null; matchedInitial?: boolean; error?: string }
type SearchMatch = { id: string; name: string; subtitle: string; href: string; medal?: TeamMedal }
type PlayerMatch = SearchMatch & { teamId: string; isCurrent: boolean }

async function findPlayers(query: string, signal: AbortSignal): Promise<SearchResponse> {
  const maskedQuery = playerSearchTerm(query)
  const initialMatches = await searchPlayers(maskedQuery, signal)
  if (maskedQuery === query) return { query, players: initialMatches }
  // Resolve multi-word given names locally without sending more of the query.
  const typed = normalisePlayerName(query).replaceAll('.', '')
  const term = normalisePlayerName(maskedQuery).replaceAll('.', '')
  const players = initialMatches.filter(player => {
    const label = normalisePlayerName(player.display_name).replaceAll('.', '')
    return label.endsWith(term) || label.includes(typed) || typed.startsWith(label)
  })
  return { query, players, matchedInitial: players.length > 0 }
}

function getSearchMatches(players: PlayerSearchResult[], hallOfFame: boolean): PlayerMatch[] {
  return players.flatMap((player, playerIndex) => {
    const medals = new Map(player.medals.map(team => [team.team_id, team]))
    const teams = new Map([...player.teams, ...player.medals].map(team => [team.team_id, team]))
    const currentTeamIds = new Set(player.teams.filter(team => team.is_current).map(team => team.team_id))

    return [...teams.values()].map(team => {
      const medal = medals.get(team.team_id)?.medal
      const season = team.season_label.replace(/^(\d{4}(?:\/\d{2,4})?) (Summer|Winter) Season$/i, '$2 $1')
      const division = team.division === 'Mixed' ? ' Mixed' : team.division[0]
      const path = hallOfFame && medal ? hallOfFamePath : teamGroupPath

      return {
        id: `${playerIndex}-${team.team_id}`,
        name: player.display_name,
        subtitle: `U${team.age_group}${division} ${team.team_name} · ${season}`,
        href: `${path(team.age_group, team.season_id)}#team-${team.team_id}`,
        medal,
        teamId: team.team_id,
        isCurrent: currentTeamIds.has(team.team_id),
      }
    })
  })
}

function getPlayerResultGroups(matches: PlayerMatch[], hallOfFame: boolean) {
  const isPrimary = (match: PlayerMatch) => hallOfFame ? Boolean(match.medal) : match.isCurrent

  return [
    { label: hallOfFame ? 'Hall of Fame' : 'Current teams', matches: matches.filter(isPrimary) },
    { label: hallOfFame ? 'Other teams' : 'Past seasons & Hall of Fame', matches: matches.filter(match => !isPrimary(match)) },
  ]
}

export function PlayerSearch({ seasonControl, hallOfFame, triggerLabel = 'Search for player' }: {
  seasonControl?: ReactNode
  hallOfFame?: boolean
  triggerLabel?: string
}) {
  const access = useTeamAccess()
  const dialogId = useId()
  const section = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    if (window.location.hash === '#player-search') section.current?.scrollIntoView()
  }, [])

  return (
    <section id="player-search" ref={section} className="teams-player-search" aria-label="Player search">
      <div className="teams-player-search__controls" data-has-season={Boolean(seasonControl) || undefined}>
        {seasonControl}
        {!access.issuerSeason && access.availableSeason && <Button variant="outline" startIcon={LockSimpleIcon} onClick={access.show}>Show team details</Button>}
        {access.issuerSeason && <button type="button" className="teams-player-search__trigger text-body" aria-haspopup="dialog" aria-controls={dialogId}
          onClick={event => {
            event.currentTarget.focus({ preventScroll: true })
            // Focus the input during the tap so mobile browsers can open the keyboard.
            flushSync(() => setOpen(true))
          }}>
          <Icon icon={MagnifyingGlassIcon} size={24} />
          {triggerLabel}
        </button>}
      </div>
      {access.issuerSeason && <Button size="sm" variant="text" onClick={access.forget}>Forget access</Button>}
      <PlayerSearchDialog id={dialogId} open={open} onClose={() => setOpen(false)} hallOfFame={hallOfFame} />
    </section>
  )
}

export function PlayerSearchDialog({ id, open, onClose, hallOfFame = false, scope = 'players' }: {
  id: string
  open: boolean
  onClose: () => void
  hallOfFame?: boolean
  scope?: 'players' | 'global'
}) {
  const { issuerSeason } = useTeamAccess()
  const searchInput = useRef<HTMLInputElement>(null)
  const resultsList = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')
  const [response, setResponse] = useState<SearchResponse>()
  const query = input.trim().replace(/\s+/g, ' ')
  const players = !issuerSeason ? [] : response?.query === query ? response.players : undefined
  const hasSharedName = players && new Set(players.map(player =>
    normalisePlayerName(player.display_name).replaceAll('.', ''),
  )).size < players.length
  const global = scope === 'global'
  const pages = global && query.length >= 2 ? searchSitePages(query) : []
  const playerMatches = players ? getSearchMatches(players, hallOfFame) : []
  const hasSameTeamName = hasSharedName && new Set(playerMatches.map(match =>
    `${match.teamId}:${normalisePlayerName(match.name).replaceAll('.', '')}`,
  )).size < playerMatches.length
  const resultGroups: { label: string; matches: SearchMatch[] }[] = (global ? [
    { label: 'Site pages', matches: pages },
    { label: 'Players', matches: playerMatches },
  ] : getPlayerResultGroups(playerMatches, hallOfFame)).filter(group => group.matches.length > 0)
  const resultCount = pages.length + playerMatches.length

  useLayoutEffect(() => {
    const viewport = window.visualViewport
    const dialog = searchInput.current?.closest('dialog')
    if (!open || !viewport || !dialog) return

    const fitVisibleViewport = () => {
      dialog.style.setProperty('--player-search-viewport-height', `${viewport.height}px`)
      dialog.style.setProperty('--player-search-viewport-top', `${viewport.offsetTop}px`)
    }

    fitVisibleViewport()
    viewport.addEventListener('resize', fitVisibleViewport)
    viewport.addEventListener('scroll', fitVisibleViewport)
    return () => {
      viewport.removeEventListener('resize', fitVisibleViewport)
      viewport.removeEventListener('scroll', fitVisibleViewport)
    }
  }, [open])

  useEffect(() => {
    if (!issuerSeason) { setResponse(undefined); return }
    if (!open || query.length < 2) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      findPlayers(query, controller.signal).then(
        result => { if (!controller.signal.aborted) setResponse(result) },
        error => {
          if (!controller.signal.aborted) setResponse({
            query, players: null, error: error instanceof DirectoryRateLimitError ? error.message : undefined,
          })
        },
      )
    }, 200)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [open, query, issuerSeason])

  function close() {
    onClose()
    setInput('')
    setResponse(undefined)
  }

  function followResult(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const { hash, pathname, search } = event.currentTarget

    // Unblock fragment navigation when the result is already on this page.
    if (hash && pathname === window.location.pathname && search === window.location.search) {
      if (!document.getElementById(hash.slice(1))) {
        // A division filter can hide the target. Reload the roster at the result.
        event.preventDefault()
        if (hash !== window.location.hash) window.history.pushState(null, '', event.currentTarget.href)
        window.location.reload()
        return
      }
      event.currentTarget.closest('dialog')?.close()
    }
    requestAnimationFrame(close)
  }

  function navigateResults(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) return
    const links = Array.from(resultsList.current?.querySelectorAll('a') ?? [])
    const fromInput = event.target === searchInput.current
    const index = links.findIndex(link => link === event.target)
    if (!links.length || (!fromInput && index === -1)) return

    if (event.key === 'Enter') {
      if (fromInput) {
        event.preventDefault()
        if (!pages.length && players && players.length > 1) links[0].focus()
        else links[0].click()
      }
      return
    }

    event.preventDefault()
    if (event.key === 'ArrowDown') links[Math.min(index + 1, links.length - 1)].focus()
    else if (index <= 0) searchInput.current?.focus()
    else links[index - 1].focus()
  }

  let status = ''
  if (!issuerSeason) status = global ? (query.length < 2 ? 'Enter at least two characters to find a page.' : !pages.length ? 'No pages match your search.' : '') : 'Unlock team details to search for players.'
  else if (query.length < 2) status = global ? 'Enter at least two characters to find a page or player.' : 'Enter at least two characters to find a player.'
  else if (players === undefined && !resultCount) status = 'Searching players…'
  else if (players === null) status = response?.error ?? 'Player search is unavailable. Try again.'
  else if (!resultCount) status = global ? 'No pages or players match your search.' : 'No players match your search.'
  else if (hasSameTeamName) status = 'Players on the same team share this name. Check with the club to confirm the player.'
  else if (response?.query === query && response.matchedInitial) status = 'Player results match the last initial. Check the team and season.'
  else if (hasSharedName) status = 'Some players share this name. Choose the matching team and season.'

  return (
    <Modal id={id} className="teams-player-search__dialog" open={open} onClose={close} title={global ? 'Search the Wildcats site' : 'Search for a player'} initialFocusRef={searchInput}>
      <div className="teams-player-search__body" role="search" aria-label={global ? issuerSeason ? 'Search pages and players' : 'Search pages' : 'Search players across seasons'} onKeyDown={navigateResults}>
        <label className="sr-only" htmlFor={`${id}-input`}>{global ? issuerSeason ? 'Search pages and players' : 'Search pages' : 'Player name'}</label>
        <div className="teams-player-search__input-wrap">
          <Icon icon={MagnifyingGlassIcon} size={20} />
          <TextInput label={null} ref={searchInput} id={`${id}-input`} className="teams-player-search__input" type="search"
            placeholder={global ? issuerSeason ? 'Search pages and players' : 'Search pages' : 'Enter a player name'} autoComplete="off" maxLength={70} value={input} onChange={event => setInput(event.currentTarget.value)} />
        </div>
        <p className={status ? 'teams-player-search__status text-small' : 'sr-only'} role="status">
          {status || `${resultCount} ${resultCount === 1 ? 'result' : 'results'} found.`}
        </p>
        {resultGroups.length > 0 && (
          <div ref={resultsList} className="teams-player-search__results">
            {resultGroups.map(({ label, matches }) => (
              <div key={label}>
                <h3 className="teams-player-search__group-title text-ds-small font-semibold">{label}</h3>
                <ul aria-label={`Matching ${label.toLowerCase()}`}>
                  {matches.map(match => (
                    <li key={match.id}>
                      <a href={match.href} className="teams-player-search__result" onClick={followResult}>
                        <span>
                          <span className="block text-ds-body">
                            <strong className="font-bold">{match.name}</strong>
                          </span>
                          <span className="teams-player-search__subtitle text-small">{match.subtitle}{match.medal && <> · <span className="capitalize">{match.medal}</span> medal</>}</span>
                        </span>
                        <Icon icon={ArrowRightIcon} size={20} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}
