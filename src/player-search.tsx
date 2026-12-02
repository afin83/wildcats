import { ArrowRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Icon } from '../packages/design-system/icon'
import { Modal } from '../packages/design-system/modal'
import { searchSitePages } from './site-search'
import { searchPlayers, type PlayerSearchResult } from './team-data'
import { hallOfFamePath, normalisePlayerName, teamGroupPath, type TeamMedal } from './team-groups'

type SearchResponse = { query: string; players: PlayerSearchResult[] | null }
type SearchMatch = { id: string; name: string; nameSuffix?: string; subtitle: string; href: string; medal?: TeamMedal }
type PlayerMatch = SearchMatch & { isCurrent: boolean }

function getSearchMatches(players: PlayerSearchResult[], hallOfFame: boolean, query: string, searchTerm: string): PlayerMatch[] {
  const surnameSuffix = query.slice(searchTerm.length)
  const fullQuery = normalisePlayerName(query).replaceAll('.', '')
  const maskedQuery = normalisePlayerName(searchTerm).replaceAll('.', '')

  return players.flatMap(player => {
    const maskedName = player.display_name.replace(/\.$/, '')
    const normalisedName = normalisePlayerName(maskedName).replaceAll('.', '')
    if (surnameSuffix && !normalisedName.includes(fullQuery) && !normalisedName.endsWith(maskedQuery)) return []

    // The directory supplies the initial. Any additional surname text comes from the search box.
    const nameSuffix = normalisedName === maskedQuery ? surnameSuffix : ''
    const medals = new Map(player.medals.map(team => [team.team_id, team]))
    const teams = new Map([...player.teams, ...player.medals].map(team => [team.team_id, team]))
    const currentTeamIds = new Set(player.teams.filter(team => team.is_current).map(team => team.team_id))

    return [...teams.values()].map(team => {
      const medal = medals.get(team.team_id)?.medal
      const season = team.season_label.replace(/^(\d{4}(?:\/\d{2,4})?) (Summer|Winter) Season$/i, '$2 $1')
      const division = team.division === 'Mixed' ? ' Mixed' : team.division[0]
      const path = hallOfFame && medal ? hallOfFamePath : teamGroupPath

      return {
        id: `${player.id}-${team.team_id}`,
        name: nameSuffix ? maskedName : player.display_name,
        nameSuffix,
        subtitle: `${season} U${team.age_group}${division} ${team.team_name}`,
        href: `${path(team.age_group, team.season_id)}#team-${team.team_id}`,
        medal,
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
        <button type="button" className="teams-player-search__trigger text-body" aria-haspopup="dialog" aria-controls={dialogId}
          onClick={event => {
            event.currentTarget.focus({ preventScroll: true })
            // Focus the input during the tap so mobile browsers can open the keyboard.
            flushSync(() => setOpen(true))
          }}>
          <Icon icon={MagnifyingGlassIcon} size={24} />
          {triggerLabel}
        </button>
      </div>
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
  const searchInput = useRef<HTMLInputElement>(null)
  const resultsList = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')
  const [response, setResponse] = useState<SearchResponse>()
  const query = input.trim().replace(/\s+/g, ' ')
  const searchTerm = /^(.+ \p{L}\p{M}*)[\p{L}'’‘\p{Pd}][\p{L}\p{M}'’‘\p{Pd}]*$/u.exec(query)?.[1] ?? query
  const players = response?.query === searchTerm ? response.players : undefined
  const global = scope === 'global'
  const pages = global && query.length >= 2 ? searchSitePages(query) : []
  const playerMatches = players ? getSearchMatches(players, hallOfFame, query, searchTerm) : []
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
    if (!open || searchTerm.length < 2) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      searchPlayers(searchTerm, controller.signal).then(
        players => { if (!controller.signal.aborted) setResponse({ query: searchTerm, players }) },
        () => { if (!controller.signal.aborted) setResponse({ query: searchTerm, players: null }) },
      )
    }, 200)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [open, searchTerm])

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
        links[0].click()
      }
      return
    }

    event.preventDefault()
    if (event.key === 'ArrowDown') links[Math.min(index + 1, links.length - 1)].focus()
    else if (index <= 0) searchInput.current?.focus()
    else links[index - 1].focus()
  }

  let status = ''
  if (query.length < 2) status = global ? 'Enter at least two characters to find a page or player.' : 'Enter at least two characters to find a player.'
  else if (players === undefined && !resultCount) status = 'Searching players…'
  else if (players === null) status = 'Player search is unavailable. Try again.'
  else if (!resultCount) status = global ? 'No pages or players match your search.' : 'No players match your search.'

  return (
    <Modal id={id} className="teams-player-search__dialog" open={open} onClose={close} title={global ? 'Search the Wildcats site' : 'Search for a player'} initialFocusRef={searchInput}>
      <div className="teams-player-search__body" role="search" aria-label={global ? 'Search pages and players' : 'Search players across seasons'} onKeyDown={navigateResults}>
        <label className="sr-only" htmlFor={`${id}-input`}>{global ? 'Search pages and players' : 'Player name'}</label>
        <div className="teams-player-search__input-wrap">
          <Icon icon={MagnifyingGlassIcon} size={20} />
          <input ref={searchInput} id={`${id}-input`} className="ds-field__control teams-player-search__input text-body" type="search"
            placeholder={global ? 'Search pages and players' : 'Enter a player name'} autoComplete="off" maxLength={70} value={input} onChange={event => setInput(event.currentTarget.value)} />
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
                            <strong className="font-bold">{match.name}</strong>{match.nameSuffix}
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
