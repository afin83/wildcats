import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Button, ButtonLink, IconButton } from '../packages/design-system/button'
import { Celebration } from '../packages/design-system/celebration'
import { Checkbox, DateOfBirthInput, NativeSelect, PhoneInput, RadioGroup, TextArea, TextInput } from '../packages/design-system/form-controls'
import { InfoIcon, PlusIcon } from '../packages/design-system/icon'
import { Modal } from '../packages/design-system/modal'
import { seasons } from './season-schedule'
import { sitePages } from './site-pages'
import { teamGroups } from './team-groups'
import './registration-page.css'

const titles = ['Become a Wildcat', 'Player details', 'Parent/Guardian', 'Review your details'] as const
type Step = 0 | 1 | 2 | 3 | 4
const juniorClub = 'Played junior club basketball'
const experiences = ['New to basketball', 'Played socially or at school', juniorClub]
const categories = [{ label: 'Boys', value: 'Boys' }, { label: 'Girls', value: 'Girls' }] as const
const mobilePattern = String.raw`(?:0[ \-]*4|\+?61[ \-]*4)(?:[ \-]*[0-9]){8}`
const namePattern = String.raw`.*\S.*`
const dateFormatter = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const competitionDateFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Brisbane', year: 'numeric', month: '2-digit', day: '2-digit' })
const juniorAgeLimit = Math.max(...teamGroups.map(({ age }) => age))

const emptyGuardian = { firstName: '', lastName: '', email: '', mobile: '', notes: '' }
const emptyPlayer = {
  firstName: '', lastName: '', birthDate: '', category: '', experience: '',
  previousClub: '', previousDivision: '', notes: '',
}
type Guardian = typeof emptyGuardian
type Player = typeof emptyPlayer & { id: number }

function competitionYear() {
  const parts = competitionDateFormatter.formatToParts(new Date())
  const year = Number(parts.find(part => part.type === 'year')?.value)
  const month = Number(parts.find(part => part.type === 'month')?.value)
  // Summer and winter share the calendar year in which their seasons conclude.
  const summerOpening = seasons.find(season => season.id === 'summer')!.openingWeek
  return month >= Number(summerOpening.slice(5, 7)) ? year + 1 : year
}

function competitionAgeGroup(birthDate: string, year: number) {
  const date = new Date(`${birthDate}T00:00:00`)
  if (Number.isNaN(date.getTime()) || date > new Date()) return
  const age = year - date.getFullYear()
  const group = teamGroups.find(({ age: limit }) => age < limit)
  return { age, group, label: group ? `Under ${group.age}’s` : 'Outside junior age groups' }
}

function CompetitionAgeGroup({ result, year }: { result: ReturnType<typeof competitionAgeGroup>; year: number }) {
  const [open, setOpen] = useState(false)
  const dialogId = useId()

  return (
    <>
      <div className="registration-age">
        <p className="text-body" aria-live="polite">Competition age group: <strong>{result?.label ?? '–'}</strong></p>
        {result && (
          <IconButton
            className="registration-age__info"
            icon={InfoIcon}
            iconWeight="regular"
            label="How the competition age group is calculated"
            variant="text"
            shape="circle"
            size="xs"
            aria-haspopup="dialog"
            aria-controls={dialogId}
            onClick={() => setOpen(true)}
          />
        )}
      </div>
      {result && (
        <Modal id={dialogId} open={open} onClose={() => setOpen(false)} title="Competition age group">
          <div className="space-y-3">
            <p>Age groups are based on the player’s age on <strong>31 December {year}</strong>, the cutoff for this competition year.</p>
            <p>
              Based on the date of birth entered, the player will be <strong>{result.age}</strong> on that date.{' '}
              {result.group ? (
                <>Their group is <strong>{result.label}</strong>, the youngest group with an age limit above {result.age}.</>
              ) : (
                <>That’s at or above the age limit for every Wildcats junior group.</>
              )}
            </p>
          </div>
        </Modal>
      )}
    </>
  )
}

function textField(name: string, value: string, update: (value: string) => void) {
  return { name, value, onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => update(event.currentTarget.value) }
}

function playerFieldName(id: number, field: keyof typeof emptyPlayer) {
  return `player-${id}-${field}`
}

function mobileDigits(value: string) {
  return value.replace(/\D/g, '')
}

function RegistrationIntro({ start }: { start: () => void }) {
  return (
    <>
      <div className="registration-intro text-body">
        <p className="text-lead">Tell us who’s interested in playing for the Wildcats. We welcome players who are just getting started and those who’ve played before.</p>
        <div>
          <h2 className="text-ds-lead font-bold">What to expect</h2>
          <p>Once we receive your expression of interest, we’ll let you know about available places if the season is underway, or share details about upcoming tryouts for the next season.</p>
          <p>Team places depend on availability.</p>
        </div>
        <div>
          <h2 className="text-ds-lead font-bold">Already a Wildcat?</h2>
          <p>There’s no need to complete this form. We’ll be in touch about next season, but feel free to <a href={sitePages.contact.path}>contact us</a> anytime with questions.</p>
        </div>
      </div>
      <div className="registration-actions">
        <Button onClick={start}>Get started</Button>
      </div>
    </>
  )
}

function PlayerFields({ player, year, multiple, index, update, remove }: {
  player: Player
  year: number
  multiple: boolean
  index: number
  update: (details: Partial<typeof emptyPlayer>) => void
  remove: () => void
}) {
  const title = `Player ${index + 1}`
  const titleId = `registration-player-${player.id}`
  const autofillSection = `section-player${player.id}`
  const ageGroup = competitionAgeGroup(player.birthDate, year)
  const earliestBirthDate = `${year - juniorAgeLimit + 1}-01-01`
  const ageError = ageGroup && !ageGroup.group ? 'This player is too old for the Wildcats junior competition.' : undefined
  const field = (name: keyof typeof emptyPlayer) => textField(playerFieldName(player.id, name), player[name], value => update({ [name]: value }))
  return (
    <div className="registration-fields registration-player" role={multiple ? 'group' : undefined} aria-labelledby={multiple ? titleId : undefined}>
      {multiple && (
        <div className="registration-section-heading">
          <h2 id={titleId} tabIndex={-1} className="text-ds-lead font-bold">{title}</h2>
          <Button variant="tonal" size="sm" aria-label={`Remove ${title.toLowerCase()}`} onClick={remove}>Remove</Button>
        </div>
      )}
      <TextInput label="Player first name" id={`${titleId}-first-name`} autoComplete={`${autofillSection} given-name`} required pattern={namePattern} {...field('firstName')} />
      <TextInput label="Player last name" autoComplete={`${autofillSection} family-name`} required pattern={namePattern} {...field('lastName')} />
      <div className="registration-birth-date">
        <DateOfBirthInput autoComplete={`${autofillSection} bday`} required min={earliestBirthDate} error={ageError} {...field('birthDate')} />
        <CompetitionAgeGroup result={ageGroup} year={year} />
      </div>
      <RadioGroup label="Team category" name={playerFieldName(player.id, 'category')} options={categories} variant="boxed" value={player.category} onValueChange={category => update({ category })} required />
      <NativeSelect label="Basketball experience" required {...field('experience')}>
        <option value="">Please select</option>
        {experiences.map(experience => <option key={experience}>{experience}</option>)}
      </NativeSelect>
      {player.experience === juniorClub && (
        <>
          <TextInput label="Previous club" {...field('previousClub')} />
          <TextInput label="Previous division" {...field('previousDivision')} />
        </>
      )}
      <div className="registration-notes">
        <TextArea label={<>Additional information <span className="font-normal">(optional)</span></>} description="Is there anything else you’d like us to know? Feel free to share here." {...field('notes')} />
      </div>
    </div>
  )
}

function GuardianFields({ guardian, update }: { guardian: Guardian; update: (details: Partial<Guardian>) => void }) {
  const field = (name: keyof Guardian) => textField(`guardian-${name}`, guardian[name], value => update({ [name]: value }))
  return (
    <div className="registration-fields">
      <TextInput label="First name" autoComplete="section-guardian given-name" required pattern={namePattern} {...field('firstName')} />
      <TextInput label="Last name" autoComplete="section-guardian family-name" required pattern={namePattern} {...field('lastName')} />
      <TextInput label="Email address" type="email" autoComplete="section-guardian email" required {...field('email')} />
      <PhoneInput
        label="Mobile number"
        autoComplete="section-guardian tel"
        inputMode="numeric"
        required
        pattern={mobilePattern}
        patternError="Enter an Australian mobile number, such as 0412345678."
        {...textField('guardian-mobile', guardian.mobile, value => update({ mobile: mobileDigits(value) }))}
      />
      <TextArea label={<>Anything else we should know? <span className="font-normal">(Optional)</span></>} {...field('notes')} />
    </div>
  )
}

function ReviewSection({ title, edit, rows, notes }: {
  title: string
  edit: () => void
  rows: [label: string, value: ReactNode][]
  notes: string
}) {
  return (
    <section>
      <div className="registration-section-heading">
        <h2 className="text-ds-lead font-bold">{title}</h2>
        <Button variant="tonal" size="sm" aria-label={`Edit ${title}`} onClick={edit}>Edit</Button>
      </div>
      <dl className="registration-review text-body">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="font-bold">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="registration-review-notes">
          <dt className="font-bold">Additional information</dt>
          <dd>{notes.trim() || 'No additional information provided.'}</dd>
        </div>
      </dl>
    </section>
  )
}

export function RegistrationPage() {
  const [{ step, direction }, setStep] = useState<{ step: Step; direction?: 'forward' | 'backward' }>({ step: 0 })
  const [players, setPlayers] = useState<Player[]>([{ ...emptyPlayer, id: 1 }])
  const [guardian, setGuardian] = useState(emptyGuardian)
  const [acknowledged, setAcknowledged] = useState(false)
  const [editing, setEditing] = useState(false)
  const [year] = useState(competitionYear)
  const nextPlayerId = useRef(2)
  const heading = useRef<HTMLHeadingElement>(null)
  const pendingFocus = useRef<string | 'heading' | null>(null)

  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    if (target === 'heading') {
      window.scrollTo(0, 0)
      heading.current?.focus({ preventScroll: true })
    } else {
      document.getElementById(target)?.focus()
    }
  }, [step, players.length])

  function goTo(next: Step, playerId?: number) {
    pendingFocus.current = playerId ? `registration-player-${playerId}-first-name` : 'heading'
    setStep({ step: next, direction: next > step ? 'forward' : 'backward' })
  }

  function addPlayer() {
    const id = nextPlayerId.current++
    pendingFocus.current = `registration-player-${id}-first-name`
    setPlayers(current => [...current, { ...emptyPlayer, id }])
  }

  function removePlayer(id: number, index: number) {
    const remaining = players.filter(player => player.id !== id)
    const next = remaining[Math.min(index, remaining.length - 1)]
    pendingFocus.current = `registration-player-${next.id}-first-name`
    setPlayers(remaining)
  }

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === 3) {
      goTo(4)
      return
    }
    // Read browser-filled values even if the browser did not emit a change event.
    const data = new FormData(event.currentTarget)
    if (step === 1) {
      setPlayers(current => current.map(player => ({
        ...player,
        firstName: String(data.get(playerFieldName(player.id, 'firstName')) ?? player.firstName),
        lastName: String(data.get(playerFieldName(player.id, 'lastName')) ?? player.lastName),
        birthDate: String(data.get(playerFieldName(player.id, 'birthDate')) ?? player.birthDate),
      })))
    } else if (step === 2) {
      setGuardian(current => ({
        ...current,
        firstName: String(data.get('guardian-firstName') ?? current.firstName),
        lastName: String(data.get('guardian-lastName') ?? current.lastName),
        email: String(data.get('guardian-email') ?? current.email),
        mobile: mobileDigits(String(data.get('guardian-mobile') ?? current.mobile)),
      }))
    }
    goTo(step === 1 && !editing ? 2 : 3)
    setEditing(false)
  }

  function edit(next: 1 | 2, playerId?: number) {
    setEditing(true)
    goTo(next, playerId)
  }

  if (step === 4) {
    return (
      <section className="registration-page registration-complete" aria-labelledby="registration-complete-title">
        <Celebration />
        <h1 id="registration-complete-title" ref={heading} tabIndex={-1} className="font-club-display text-ds-club-callout sm:text-ds-club-section font-bold uppercase">Success! Your request has been sent</h1>
        <p className="registration-complete__message text-body">Keep an eye on your inbox. We’ve sent you a confirmation email and will be in touch soon to let you know what to expect next.</p>
        <p className="registration-complete__message text-small text-muted">This is a preview. Your details stay on this page.</p>
        <ButtonLink href="/">Back to home</ButtonLink>
      </section>
    )
  }

  return (
    <div key={step} className="registration-page" data-step={step} data-slide={direction}>
      <header className="registration-heading">
        {step > 0 && (
          <div className="registration-progress" role="img" aria-label={`Step ${step} of 3`}>
            {[1, 2, 3].map(item => <span key={item} data-current={item === step || undefined} />)}
          </div>
        )}
        <div className="registration-heading-text">
          <p className="text-ds-club-action uppercase">{sitePages.signUp.label}</p>
          <h1 ref={heading} tabIndex={-1} className="font-club-display text-ds-club-section sm:text-ds-club-form-title font-bold uppercase">{titles[step]}</h1>
        </div>
      </header>
      {step === 0 ? <RegistrationIntro start={() => goTo(1)} /> : (
        <form className="registration-form" autoComplete="on" onSubmit={advance}>
          {step === 1 && (
            <>
              {players.map((player, index) => (
                <PlayerFields
                  key={player.id}
                  player={player}
                  year={year}
                  index={index}
                  multiple={players.length > 1}
                  update={details => setPlayers(current => current.map(item => item.id === player.id ? { ...item, ...details } : item))}
                  remove={() => removePlayer(player.id, index)}
                />
              ))}
              <div className="registration-add-player">
                <p className="text-ds-body font-bold">Need to register more players?</p>
                <Button variant="outline" endIcon={PlusIcon} onClick={addPlayer}>Add another player</Button>
              </div>
            </>
          )}
          {step === 2 && <GuardianFields guardian={guardian} update={details => setGuardian(current => ({ ...current, ...details }))} />}
          {step === 3 && (
            <div className="registration-review-sections">
              {players.map((player, index) => (
                <ReviewSection key={player.id}
                  title={players.length > 1 ? `Player ${index + 1} details` : 'Player details'}
                  edit={() => edit(1, player.id)}
                  rows={[
                    ['Player name', `${player.firstName.trim()} ${player.lastName.trim()}`],
                    ['Date of birth', dateFormatter.format(new Date(player.birthDate))],
                    ['Team age group', competitionAgeGroup(player.birthDate, year)?.label ?? '–'],
                    ['Team category', player.category],
                    ['Basketball experience', player.experience],
                    ...(player.experience === juniorClub ? [
                      ['Previous club', player.previousClub.trim() || '–'],
                      ['Previous division', player.previousDivision.trim() || '–'],
                    ] satisfies [string, ReactNode][] : []),
                  ]}
                  notes={player.notes}
                />
              ))}
              <ReviewSection
                title="Parent/Guardian"
                edit={() => edit(2)}
                rows={[
                  ['Name', `${guardian.firstName.trim()} ${guardian.lastName.trim()}`],
                  ['Email address', guardian.email],
                  ['Mobile number', guardian.mobile],
                ]}
                notes={guardian.notes}
              />
              <Checkbox label="I understand that expressing interest doesn’t guarantee a team place." name="acknowledged" required checked={acknowledged} onChange={event => setAcknowledged(event.currentTarget.checked)} />
            </div>
          )}
          <div className="registration-actions">
            {step === 1 && <Button variant="tonal" onClick={() => goTo(0)}>Back</Button>}
            {step === 2 && !editing && <Button variant="tonal" onClick={() => goTo(1)}>Back</Button>}
            {step === 3 && <Button variant="tonal" onClick={() => goTo(2)}>Back</Button>}
            <Button type="submit">{step === 3 ? 'Submit' : editing ? 'Save and review' : 'Next'}</Button>
          </div>
        </form>
      )}
    </div>
  )
}
