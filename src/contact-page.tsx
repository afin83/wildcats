import { Alert } from '../packages/design-system/alert'
import { useEffect, useState, type FormEvent } from 'react'
import { CopyIcon } from '@phosphor-icons/react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { Button, ButtonLink, TextButtonLink } from '../packages/design-system/button'
import { PhoneInput, TextArea, TextInput } from '../packages/design-system/form-controls'
import { CaretDownIcon, CaretUpIcon, CheckIcon, Icon } from '../packages/design-system/icon'
import { contactEnabled, revealEmail, topics, type Topic } from './contact-email'
import { sitePages } from './site-pages'
import arrow from './assets/contact-arrow.svg'
import facebook from './assets/contact-facebook.svg'
import instagram from './assets/contact-instagram.svg'
import './contact-page.css'

const social = [
  { name: 'Facebook', icon: facebook, href: 'https://www.facebook.com/capalabawildcats/' },
  { name: 'Instagram', icon: instagram, href: 'https://www.instagram.com/capalabawildcats/' },
]

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copies, setCopies] = useState(0)
  const [failed, setFailed] = useState(false)
  const copied = copies > 0

  useEffect(() => {
    if (!copies) return
    const timer = window.setTimeout(() => setCopies(0), 2500)
    return () => window.clearTimeout(timer)
  }, [copies])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setFailed(false)
      setCopies(count => count + 1)
    } catch {
      setCopies(0)
      setFailed(true)
    }
  }
  return (
    <>
      <Button variant="outline" size="sm" className="contact-copy" onClick={copy} data-copied={copied || undefined}>
        <span className="inline-flex items-center gap-2" aria-hidden={copied}>
          <Icon icon={CopyIcon} weight="bold" size={20} />{label}
        </span>
        <span className="contact-copy__success" aria-hidden={!copied}>
          <Icon icon={CheckIcon} weight="bold" size={20} />Copied
        </span>
      </Button>
      <span role="status" className={failed ? 'col-span-full text-small' : 'sr-only'}>
        {failed ? 'Select the text above to copy it manually.' : copied ? 'Copied' : ''}
      </span>
    </>
  )
}

function EmailOption({ topic, draft }: { topic: Topic; draft?: string }) {
  const [open, setOpen] = useState(Boolean(draft))
  const [email, setEmail] = useState('')
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(false)

  async function load() {
    setFailed(false)
    setLoading(true)
    try {
      setEmail(await revealEmail(topic))
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {!draft && (
        <button type="button" className="contact-row text-body" aria-expanded={open}
          aria-label={`${topics[topic]} email address`}
          onClick={() => {
            setOpen(!open)
            if (!open && !email && !loading) void load()
          }}>
          {topics[topic]}<Icon className="ml-auto" icon={open ? CaretUpIcon : CaretDownIcon} size={20} />
        </button>
      )}
      {open && (
        <div className="grid gap-3 pt-3" aria-live="polite">
          {loading ? <p className="text-small">Checking availability…</p> : email ? (
            <>
              <span className="rounded-xl bg-surface-raised px-4 py-3 text-body select-all [overflow-wrap:anywhere]">{email}</span>
              <div className="grid grid-cols-2 gap-3 pb-5">
                <ButtonLink size="sm" href={`mailto:${email}${draft ? '?subject=Wildcats%20enquiry&body=' + encodeURIComponent(draft) : ''}`}>
                  {draft ? 'Open email draft' : 'Send email'}
                </ButtonLink>
                <CopyButton value={email} label="Copy" />
              </div>
            </>
          ) : (
            <>
              {failed && <Alert variant="warning"><p>Email is unavailable right now. You can <a href={social[0].href} target="_blank" rel="noreferrer">message us on Facebook</a>.</p></Alert>}
              {(contactEnabled || import.meta.env.DEV) && (
                <Button size="sm" className="justify-self-start" onClick={load}>{failed ? 'Try again' : 'Show email address'}</Button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function EnquiryForm() {
  const [draft, setDraft] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setDraft([data.get('message'), '', data.get('name'), data.get('email'), data.get('mobile')].join('\n').trim())
  }
  if (draft) {
    return (
      <section className="grid justify-items-start gap-4 bg-surface-raised p-5 sm:p-8" aria-labelledby="enquiry-result">
        {import.meta.env.DEV && (
          <span className="grid size-14 place-items-center rounded-full bg-interaction-primary text-interaction-on-primary">
            <Icon icon={CheckIcon} weight="bold" size={30} />
          </span>
        )}
        <h2 id="enquiry-result" className="scroll-mt-36 text-ds-lead font-bold" tabIndex={-1}
          ref={heading => heading?.focus()}>
          {import.meta.env.DEV ? 'Enquiry sent' : 'Your message is ready'}
        </h2>
        {import.meta.env.DEV ? (
          <p className="text-body">This is a preview. No email was sent.</p>
        ) : contactEnabled ? (
          <EmailOption topic="general" draft={draft} />
        ) : (
          <>
            <p className="text-body">Copy your message and <a href={social[0].href} target="_blank" rel="noreferrer">send it to us on Facebook</a>. It hasn’t been sent yet.</p>
            <p className="whitespace-pre-wrap text-body [overflow-wrap:anywhere]">{draft}</p>
            <CopyButton value={draft} label="Copy message" />
          </>
        )}
        <Button variant="outline" onClick={() => setDraft('')}>New enquiry</Button>
      </section>
    )
  }
  return (
    <form className="grid gap-6 bg-surface-raised p-5 sm:p-8" aria-labelledby="general-enquiry" onSubmit={submit}>
      <div>
        <h2 id="general-enquiry" className="text-ds-lead font-bold">General enquiry</h2>
        {!contactEnabled && !import.meta.env.DEV && (
          <Alert variant="warning" className="mt-2">Email is currently unavailable. You can draft a message here, then copy it into Facebook Messenger.</Alert>
        )}
      </div>
      <TextInput label="Name" name="name" autoComplete="name" pattern=".*\S.*" required />
      <TextInput label="Email address" name="email" type="email" autoComplete="email" required />
      <PhoneInput label={<>Mobile number <span className="font-normal">(optional)</span></>} name="mobile" />
      <TextArea label="Message" name="message" rows={4} required />
      <Button type="submit" className="sm:w-56">Send</Button>
    </form>
  )
}

export function ContactPage() {
  return (
    <>
      <AngledHeading title={sitePages.contact.label} noWrap />
      <div className="contact-layout">
        <div className="grid content-start gap-4">
          <section className="contact-signup flex flex-col items-start gap-6 p-5 text-interaction-on-primary sm:flex-row sm:items-center sm:p-8">
            <div className="grow">
              <h2 className="text-callout">New player sign up</h2>
              <p className="mt-2 text-body">For all new player enquiries, complete our sign-up form.</p>
            </div>
            <ButtonLink className="shrink-0" href={sitePages.signUp.path} appearance="inverse">Sign up</ButtonLink>
          </section>
          <EnquiryForm />
        </div>
        <div className="grid content-start gap-10">
          <section className="grid gap-5 text-body">
            <div>
              <h2 className="mb-2 text-ds-lead font-bold">Find us</h2>
              <p>We don’t have a club office. You’ll find us training and playing at PCYC Redlands.</p>
            </div>
            <p><strong>PCYC Redlands</strong><br />Corner of Mount Cotton Road and Degen Road, Capalaba QLD 4157</p>
            <TextButtonLink className="justify-self-start" href={sitePages.locations.path}>Locations</TextButtonLink>
          </section>
          <section className="grid gap-3">
            <h2 className="mb-1 text-ds-lead font-bold">Email us</h2>
            {(Object.keys(topics) as Topic[]).map(topic => <EmailOption key={topic} topic={topic} />)}
          </section>
          <section className="grid gap-3">
            <h2 className="mb-1 text-ds-lead font-bold">Social media</h2>
            {social.map(({ name, icon, href }) => (
              <a key={name} className="contact-row text-body" href={href} target="_blank" rel="noreferrer">
                <img src={icon} alt="" />{name}<img className="ml-auto rotate-180" src={arrow} alt="" />
              </a>
            ))}
          </section>
        </div>
      </div>
    </>
  )
}
