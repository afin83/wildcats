import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../packages/design-system/button'
import { Checkbox, TextInput } from '../packages/design-system/form-controls'
import { Modal } from '../packages/design-system/modal'
import { sitePages } from './site-pages'
import { teamGroupPath } from './team-groups'

type PrivateTeam = {
  id: string
  assistantCoach?: string
  training?: string
  venue?: string
  venue_url: string | null
  players: string[]
  photoAlt?: string
}
type Scope = { season?: string; age?: number }
type Access = {
  availableSeason?: string
  issuerSeason?: string
  expiresAt?: string
  teams?: PrivateTeam[]
}
type Unlock = { season: string; team: string; age: number }

export async function trainingRequest<T>(action: string, body: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/training/' + action, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    cache: 'no-store', signal,
  })
  if (!response.ok) throw new Error(String(response.status))
  return response.status === 204 ? (undefined as T) : response.json()
}

const Context = createContext<Access & {
  show: () => void
  forget: () => void
  setScope: (scope: Scope) => void
}>({ show() {}, forget() {}, setScope() {} })

export const useTeamAccess = () => useContext(Context)

export function useDirectoryScope(season?: string, age?: number) {
  const { setScope } = useTeamAccess()
  useEffect(() => {
    setScope({ season, age })
    return () => setScope({})
  }, [season, age, setScope])
}

// Capture before mounting React. Strict Mode must not redeem a link twice.
function takeLink() {
  if (!location.hash.startsWith('#access=')) return
  const token = location.hash.slice(8)
  history.replaceState(history.state, '', location.pathname + location.search)
  return { token, season: new URLSearchParams(location.search).get('season'), remember: true }
}
let pendingLink = takeLink()

export function TeamAccessProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState<Scope>({})
  const [access, setAccess] = useState<Access>({})
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision(value => value + 1), [])
  const request = useRef<AbortController | null>(null)
  const channel = useRef<BroadcastChannel | null>(null)

  useEffect(() => {
    if (!('BroadcastChannel' in window)) return
    const updates = new BroadcastChannel('wildcats-team-access')
    channel.current = updates
    updates.onmessage = () => {
      request.current?.abort()
      setAccess({})
      refresh()
    }
    return () => {
      channel.current = null
      updates.close()
    }
  }, [refresh])

  useEffect(() => {
    const read = () => {
      request.current?.abort()
      const controller = new AbortController()
      request.current = controller
      trainingRequest<Access>('details', scope, controller.signal).then(result => {
        if (!controller.signal.aborted) {
          setAccess(result)
          setNotice('')
        }
      }, () => {
        if (!controller.signal.aborted) {
          setAccess({})
          setNotice('Team access is unavailable. Please try again later.')
        }
      })
    }
    const hide = () => {
      request.current?.abort()
      setAccess({})
    }
    const visible = () => { if (!document.hidden) read() }
    const restore = (event: PageTransitionEvent) => { if (event.persisted) read() }
    read()
    const timer = window.setInterval(visible, 300000)
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('pageshow', restore)
    window.addEventListener('pagehide', hide)
    return () => {
      request.current?.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('pagehide', hide)
    }
  }, [scope, revision])

  useEffect(() => {
    if (!access.expiresAt) return
    const remaining = Date.parse(access.expiresAt) - Date.now()
    if (remaining > 2147483647) return
    const timer = setTimeout(() => { setAccess({}); refresh() }, Math.max(0, remaining))
    return () => clearTimeout(timer)
  }, [access.expiresAt, refresh])

  const unlock = useCallback(async (body: object, magic: boolean) => {
    setBusy(true)
    setError('')
    try {
      if (!magic && !access.availableSeason) {
        const status = await trainingRequest<Access>('details', scope)
        if (!status.availableSeason) {
          setError('Team access isn’t open yet. Please contact us for help.')
          return
        }
        body = { ...body, season: status.availableSeason }
      }
      const result = await trainingRequest<Unlock>('unlock', body)
      channel.current?.postMessage('changed')
      if (magic) {
        const path = teamGroupPath(result.age, result.season)
        const destination = path + '#team-' + result.team
        if (location.pathname + location.search === path) {
          // Remount even when the issuer is currently hidden by a division filter.
          history.replaceState(history.state, '', destination)
          location.reload()
        } else location.replace(destination)
        return
      }
      setOpen(false)
      refresh()
    } catch (err) {
      setError(err instanceof Error && err.message === '429' ? 'Too many attempts. Wait a minute and try again.'
        : err instanceof Error && ['400','401'].includes(err.message)
          ? 'This code or link is incorrect or has expired. Please check your latest email and try again.'
          : 'We couldn’t check your code. Please try again.')
      setOpen(true)
    } finally {
      setBusy(false)
    }
  }, [refresh, access.availableSeason, scope])

  useEffect(() => {
    function redeem() {
      const link = pendingLink ?? takeLink()
      pendingLink = undefined
      if (link) void unlock(link, true)
    }
    redeem()
    window.addEventListener('hashchange', redeem)
    return () => window.removeEventListener('hashchange', redeem)
  }, [unlock])

  async function forget() {
    request.current?.abort()
    setAccess({})
    try {
      await trainingRequest('forget', {})
      channel.current?.postMessage('changed')
      refresh()
    } catch {
      setNotice('We couldn’t forget this device. Refresh and try again.')
    }
  }

  const close = () => { if (!busy) setOpen(false) }
  return (
    <Context.Provider value={{ ...access, setScope, forget, show: () => { setError(''); setOpen(true) } }}>
      {children}
      {notice && location.pathname.match(/^\/(team-information|hall-of-fame)/) &&
        <p role="alert" className="fixed inset-x-0 bottom-0 z-50 bg-surface p-4 text-center text-body">{notice}</p>}
      <Modal open={open} title="Show team details" onClose={close} initialFocusRef={input}>
        {open && <form className="grid gap-5" onSubmit={event => {
          event.preventDefault()
          if (busy) return
          const form = new FormData(event.currentTarget)
          void unlock({ season: access.availableSeason, code: form.get('code'), remember: form.has('remember') }, false)
        }}>
          <p>Enter your team access code to see player names, training times and locations, and Hall of Fame photos.</p>
          <TextInput ref={input} label="Team access code" name="code" required maxLength={32}
            autoComplete="off" autoCapitalize="characters" spellCheck={false} className="uppercase" />
          {error && <p role="alert" className="text-small">{error}</p>}
          <Checkbox name="remember" defaultChecked label="Remember this device until the end of the season" />
          <Button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Show team details'}</Button>
          <p className="text-small"><strong>Need the code?</strong> Check your email. We’ve sent the code to all registered parents. Alternatively, <a className="underline" href={sitePages.contact.path} onClick={close}>contact us</a> for help.</p>
        </form>}
      </Modal>
    </Context.Provider>
  )
}
