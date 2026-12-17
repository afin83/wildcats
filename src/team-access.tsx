import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { BackButton, Button } from '../packages/design-system/button'
import { TextInput } from '../packages/design-system/form-controls'
import { Modal } from '../packages/design-system/modal'
import { EmailCodeInput } from './email-code-input'
import { sitePages } from './site-pages'
import { teamGroupPath } from './team-groups'

const emailAccess = import.meta.env.DEV && import.meta.env.VITE_LIVE_CLUB === 'true'

function maskedAddress(address: string) {
  const [name, domain] = address.split('@')
  return name[0] + '***' + (name.length > 2 ? name.slice(-1) : '') + '@' + domain
}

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
let pendingLink = emailAccess ? undefined : takeLink()

export function TeamAccessProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState<Scope>({})
  const [access, setAccess] = useState<Access>({})
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [email, setEmail] = useState('')
  const [draftEmail, setDraftEmail] = useState('')
  const [codeComplete, setCodeComplete] = useState(false)
  const [codeAttempt, setCodeAttempt] = useState(0)
  const [retryAt, setRetryAt] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  useEffect(() => {
    if (!secondsLeft) return
    const timer = setTimeout(() => setSecondsLeft(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))), 1000)
    return () => clearTimeout(timer)
  }, [retryAt, secondsLeft])
  useEffect(() => { if (open) input.current?.focus() }, [email, open, retryAt, codeAttempt])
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
      const status = err instanceof Error ? err.message : ''
      if (status === '429') {
        setError('Too many attempts. Wait a minute and try again.')
      } else if (status === '400' || status === '401') {
        // Team codes have eight characters. Give all shorter entries the same guidance.
        const shortEntry = 'code' in body && typeof body.code === 'string' && body.code.replace(/[\s-]/g, '').length < 8
        setError(shortEntry
          ? 'Enter your full code. If you use a personal shortcut, enter your full personal code once in this browser each season to enable it.'
          : 'This code or link is incorrect or has expired. Please check your latest email and try again.')
      } else {
        setError('We couldn’t check your code. Please try again.')
      }
      setOpen(true)
    } finally {
      setBusy(false)
    }
  }, [refresh, access.availableSeason, scope])

  useEffect(() => {
    if (emailAccess) return
    function redeem() {
      const link = pendingLink ?? takeLink()
      pendingLink = undefined
      if (link) void unlock(link, true)
    }
    redeem()
    window.addEventListener('hashchange', redeem)
    return () => window.removeEventListener('hashchange', redeem)
  }, [unlock])

  async function submit(address: string, code?: string) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await trainingRequest('unlock', { email: address, code })
      if (!code) {
        setEmail(address)
        setCodeComplete(false)
        setRetryAt(Date.now() + 60000)
        setSecondsLeft(60)
        return
      }
      channel.current?.postMessage('changed')
      setOpen(false)
      setEmail('')
      refresh()
    } catch (err) {
      const status = err instanceof Error ? err.message : ''
      if (code && status === '401') {
        setCodeComplete(false)
        setCodeAttempt(attempt => attempt + 1)
      }
      setError(status === '429' ? 'Wait a minute before trying again.'
        : status === '401' ? 'We couldn’t verify that code. Check your latest email or request a new code.'
        : 'We couldn’t complete sign-in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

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
    <Context.Provider value={{ ...access, setScope, forget, show: () => { setEmail(''); setDraftEmail(''); setError(''); setOpen(true) } }}>
      {children}
      {notice && location.pathname.match(/^\/(team-information|hall-of-fame)/) &&
        <p role="alert" className="fixed inset-x-0 bottom-0 z-50 bg-surface p-4 text-center text-body">{notice}</p>}
      <Modal open={open} title={email ? 'Check your inbox' : 'Show players'} onClose={close} initialFocusRef={input}
        headerAction={email ? (
          <BackButton disabled={busy} onClick={() => { setDraftEmail(email); setEmail(''); setError('') }}>
            Back
          </BackButton>
        ) : undefined}>
        {open && (emailAccess ? <form className={email ? 'grid gap-6 sm:gap-8' : 'grid gap-5'} onSubmit={event => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          if (email) void submit(email, form.getAll('code').join(''))
          else void submit(String(form.get('email')).trim())
        }}>
          {email ? <>
            <p className="text-body break-words" role="status">Enter the 6-digit code sent to
              <strong className="block">{maskedAddress(email)}</strong>
            </p>
            <EmailCodeInput key={`${retryAt}-${codeAttempt}`} firstInput={input} busy={busy} onCodeChange={code => {
              setError('')
              setCodeComplete(code.length === 6)
              if (code.length === 6) void submit(email, code)
            }} />
          </> : <>
            <TextInput key="email" ref={input} label="Email used at registration" type="email" name="email" required
              defaultValue={draftEmail} maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} />
          </>}
          {error && <p role="alert" className="text-small">{error}</p>}
          <Button type="submit" disabled={busy || (!!email && !codeComplete)}>{busy ? 'Please wait…' : email ? 'Continue' : 'Send code'}</Button>
          {email && <button type="button" className="justify-self-center text-small underline underline-offset-4 tabular-nums"
            disabled={busy || secondsLeft > 0} onClick={() => void submit(email)}>
            {secondsLeft ? `Resend code in ${secondsLeft}s` : 'Resend code'}
          </button>}
          {!email && <p className="text-small">Use the email you registered your child with to receive a sign-in code. <a className="underline" href={sitePages.contact.path} onClick={close}>Contact us</a> if you need help.</p>}
        </form> : <form className="grid gap-5" onSubmit={event => {
          event.preventDefault()
          if (busy) return
          const form = new FormData(event.currentTarget)
          void unlock({ season: access.availableSeason, code: form.get('code'), remember: true }, false)
        }}>
          <TextInput ref={input} label="Team access code" name="code" required maxLength={32}
            autoComplete="off" autoCapitalize="characters" spellCheck={false} className="uppercase" />
          {error && <p role="alert" className="text-small">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Show players'}</Button>
          <p className="text-small"><strong>Need the code?</strong> Check your email. We’ve sent the code to all registered parents. Alternatively, <a className="underline" href={sitePages.contact.path} onClick={close}>contact us</a> for help.</p>
        </form>)}
      </Modal>
    </Context.Provider>
  )
}
