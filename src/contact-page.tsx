import { AngledHeading } from '../packages/design-system/angled-heading'
import { Button } from '../packages/design-system/button'
import { NativeSelect, TextArea, TextInput } from '../packages/design-system/form-controls'
import { sitePages } from './site-pages'

export function ContactPage() {
  return (
    <>
      <AngledHeading title={sitePages.contact.label} noWrap />
      <div className="club-info-content gap-6">
        <p className="club-info-intro text-body sm:text-lead">{sitePages.contact.intro}</p>
        <form
          aria-label="Club enquiry"
          className="grid gap-6"
          onSubmit={event => event.preventDefault()}
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <TextInput label="Your name" name="name" autoComplete="name" required />
            <TextInput label="Email address" name="email" type="email" autoComplete="email" required />
          </div>
          <NativeSelect label="What’s your enquiry about?" name="topic" defaultValue="" required>
            <option value="" disabled>Select a topic</option>
            <option>Joining or trying out</option>
            <option>Teams and training</option>
            <option>Uniforms and size swaps</option>
            <option>Registration and fees</option>
            <option>Volunteering or sponsorship</option>
            <option>Something else</option>
          </NativeSelect>
          <TextArea label="Your message" name="message" rows={5} required />
          <Button type="submit" className="sm:justify-self-start">Send enquiry</Button>
        </form>
      </div>
    </>
  )
}
