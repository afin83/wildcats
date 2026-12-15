# Wildcats

React and TypeScript with Vite and Tailwind CSS v4. Use Node 22.12+ within the Node 22 release line, or Node 24.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install dependencies from the lockfile |
| `npm run dev` | Start the public app at http://localhost:3000/ and the local DesignSystem reference at http://localhost:3000/designsystem |
| `npm run design-system` | Alias for `npm run dev` |
| `npm run check:typography` | Check for stock Tailwind sizes, missing line heights and duplicate type metrics |
| `npm run build` | Type-check and build the public app into `dist/` |
| `npm run preview` | Serve the public production build locally |

One development server serves both the public app and the local DesignSystem reference.

See [directory administration](supabase/README.md) for everyday updates and [team access](TRAINING_ACCESS.md) for the private API, code resets, photo protection and server configuration. **Before moving from personal accounts to Wildcats ownership, follow the [club handover guide](HANDOVER.md).** It covers GitHub, Supabase, Storage, Vercel, DNS, verification and rollback.

## Design system

Start with the [component and token guide](packages/design-system/README.md) for shared styles, usage examples and the club patterns in `src/`. The sections below cover component behaviour and configuration.

The Tailwind entry loads local Inter and Barlow Condensed fonts from `assets/fonts/`. The browser controls the root font size. The type scale uses 16px as its reference, so Body is 1.125rem and renders at 18px at standard browser settings.

The private package exposes plain `tokens.css` for CSS consumers and `tailwind.css` for Tailwind v4 consumers. Use `bg-canvas` for a page surface, `text-ink` for standard copy and `text-text-heading` for heading colour. The `text-heading` utility applies the H4 type style.

The visual reference lives in Git-ignored `design-system-preview/`. Keep a local copy if you move machines. A fresh checkout includes the written guide, shared package and public app. Vite serves `/designsystem` only during development. Production scans `src/` and the package sources declared in `tailwind.css`.

The preview groups pages under Foundations, Components, Navigation and Patterns. See the [navigation index](packages/design-system/README.md#navigation) for each menu, link and in-page control. Use the shared [Alert](packages/design-system/README.md#alerts) for information, success, warnings and errors.

### Primary text and icons

Use the shared `Icon` component from `packages/design-system/icon.tsx` with a named import from `@phosphor-icons/react`. For example, `<Icon icon={CalendarIcon} />` uses regular weight, inherits the text colour, and scales to `1em`. Set `size` or `weight` to override the defaults. Give standalone meaningful icons a `label`. For an icon-only button, put the accessible name on the button and leave the icon decorative.

Each palette uses a single foreground for text and icons across its enabled states. Disabled filled buttons use the selected palette’s `-disabled` background and `-disabled-foreground` tokens.

| State | Light foreground on background | Contrast | Dark foreground on background | Contrast |
| --- | --- | --- | --- | --- |
| Default | White on Brand primary 800 | 10.71:1 | Brand primary 950 on Brand primary 400 | 6.27:1 |
| Hover | White on Brand primary 900 | 13.48:1 | Brand primary 950 on Brand primary 300 | 9.64:1 |
| Active | White on Brand primary 950 | 16.89:1 | Brand primary 950 on Brand primary 200 | 12.41:1 |
| Disabled | White on Gray 400 | 2.45:1 | Gray 800 on Gray 500 | 3.20:1 |


### Semantic colours

The Brand surface uses Brand Primary 800 (`#59089f`) in both light and dark mode. Apply it with `bg-surface-brand` in Tailwind or `--ds-color-surface-brand` in CSS. The Surface group on `/designsystem/semantic-colours` shows the token in both themes.

`Button` and `IconButton` read their colours from the semantic `--ds-color-interaction-*` tokens in `packages/design-system/tokens.css`. The interaction groups on `/designsystem/semantic-colours` show the Primary, OnPrimary, Neutral, and OnNeutral palettes, with light and dark swatches and definitions. Set these roles on the theme selector to change button colours across the app.

| Button style | Semantic colour roles |
| --- | --- |
| Filled | The `interaction-primary` family supplies the default, `-hover`, and `-active` backgrounds. `interaction-primary-foreground` covers all three states. Inverse filled buttons use the `interaction-on-primary` family the same way. |
| Tonal, outline, and text | The selected palette’s base supplies text, icons, and the outline border. Background tints use that same base at 10% opacity for tonal at rest, 15% on hover, and 24% when pressed. Outline and text have a transparent background at rest. |
| Disabled | All variants apply 60% opacity to the entire control. Filled buttons use their palette’s disabled background, and tonal buttons use that same colour at 24% background opacity. Standard filled buttons use the Primary disabled foreground, and standard tonal, outline, and text buttons use `text-muted`. Inverse variants use the OnPrimary disabled foreground. |
| Keyboard focus | `interaction-focus` on standard surfaces and `interaction-on-primary` on Brand. |

### Button icons

Use `Button` for an action, `ButtonLink` for a destination and `ButtonSummary` as the first child of `details` for native disclosure. `TextButton` and `TextButtonLink` include the decorative arrow and remove the surrounding padding. Sizes are `xs`, `sm`, `md` (default), `lg` and `action`. The action size pairs the medium height with the shared action label and round 12px corners at the default root size.

Pass `startIcon` or `endIcon` to place a decorative icon before or after the label in the current reading direction. Use `IconButton` with a `label` for an icon-only action.

```tsx
<Button startIcon={PlusIcon}>Add player</Button>
<Button endIcon={ArrowRightIcon}>View fixtures</Button>
```

### Neutral buttons

Use `tone="neutral"` to select the Gray palette with any button variant. `tone="primary"` is the default. Neutral uses Gray 800, 900, and 950 for the enabled fills in light mode and Gray 400, 300, and 200 in dark mode. Combine `tone="neutral"` with `appearance="inverse"` to use OnNeutral, which uses white, Gray 100, and Gray 200 in both themes.

```tsx
<Button tone="neutral" variant="outline">Cancel</Button>
<IconButton tone="neutral" variant="text" shape="circle" icon={XIcon} label="Close dialog" />
```

### Inverse buttons

Use `appearance="inverse"` on `Button` or `IconButton` on the Brand surface. The `variant` prop still controls whether the button is `filled`, `outline`, `tonal`, or `text`. Use the default appearance on standard surfaces.

```tsx
<div className="bg-surface-brand">
  <Button appearance="inverse" variant="filled">Join the club</Button>
  <IconButton appearance="inverse" variant="text" shape="circle" icon={XIcon} label="Close dialog" />
</div>
```

Inverse palettes use the same colours in both themes. The default Primary tone uses white at rest, Primary 100 on hover, and Primary 200 when pressed for filled buttons, with Primary 800 labels and icons throughout. Inverse outline, tonal, and text buttons use white labels and icons. Their background tints use direct opacity so the Brand surface shows through.

Open `/designsystem/buttons` on the development server to see all four inverse variants on Brand in light and dark mode.

### Form controls

Import the controls from `@wildcats/design-system/form-controls`, or from `packages/design-system/form-controls` within this repository. The [Form controls preview](http://localhost:3000/designsystem/forms) shows the components in light and dark themes and includes a form you can use to try validation.

| Component | Usage |
| --- | --- |
| `TextInput` | Single-line field. Supports text, email, password, search, and URL types. Its minimum height matches the medium button at 52px with the default browser font size. |
| `PhoneInput` | Uses the phone keypad on mobile. Accepts Australian mobile and landline numbers with a local prefix or `+61`, including common spaces and hyphens. Set `pattern` and `patternError` to support another format. [ACMA phone number formats](https://www.acma.gov.au/choose-your-phone-number) |
| `TextArea` | Multiline field with vertical resizing. Set `rows` to change its initial size. |
| `DateInput` and `DateOfBirthInput` | Use the browser’s date picker and submit `YYYY-MM-DD`. Both support `min` and `max`. Date of birth uses `autoComplete="bday"` and limits dates to today or earlier. |
| `DateOfBirthPicker` | A guided day, month and year picker for players aged 5–21. Pass `today` to fix the reference date or use the Brisbane date default. Use `value` and `onValueChange` for an ISO date, with `onSelectionComplete` for follow-up actions. |
| `Checkbox` and `Radio` | Use 24px indicators. The checkbox has 4px corners. Set `variant="boxed"` for a full-width option with the same minimum height as a text input. |
| `RadioGroup` | Renders named options with a shared legend and one selection. Pass `options` with unique `value` and `label` pairs. Set `variant="boxed"` to style every option as a row. |
| `NativeSelect` | Uses the platform’s dropdown and accepts native `<option>` and `<optgroup>` children. For a required field with a placeholder, put a disabled option with `value=""` first and start with an empty value. |
| `CustomSelect` | Uses a keyboard-operable dropdown on desktop and the shared modal bottom drawer below 40rem (640px at the default browser font size). Pass options with unique, non-empty `value` strings, `label` strings, and optional `disabled`. Use `name` to include the selection in form data. |
| `Switch` | Provides an iOS-style sliding indicator and native checkbox form behaviour. Use it for an on/off preference. |

Provide a visible `label` and an optional `description` for instructions or a format example. Empty required fields show an inline error after an invalid submission attempt. Other browser constraint errors can also appear on blur. Feedback updates as users correct the value. Pass `error` to display a specific message from application or server validation. The control sets `aria-invalid` and associates itself with the inline message and description. Use `RadioGroup` for a single message across a set of radios. The `error` prop displays feedback. Enforce application-specific submission rules in the form’s submit handler.

Native fields accept their usual React value and event props. `RadioGroup` and `CustomSelect` accept `defaultValue` for uncontrolled use, or `value` with `onValueChange` for controlled use. In the desktop custom select, arrow keys, Home, End, and typing move through enabled options. Enter, Space, or Tab confirms the highlighted option, and Escape dismisses the menu and keeps the current selection.

```tsx
import { CustomSelect, PhoneInput, RadioGroup } from './packages/design-system/form-controls'

<PhoneInput label="Contact number" name="phone" description="e.g. 0412 345 678" required />
<RadioGroup
  label="Training day"
  name="day"
  variant="boxed"
  options={[{ value: 'tue', label: 'Tuesday' }, { value: 'thu', label: 'Thursday' }]}
  required
/>
<CustomSelect
  label="Venue"
  name="venue"
  options={[{ value: 'carina', label: 'Carina' }, { value: 'wynnum', label: 'Wynnum' }]}
  error={venueError}
/>
```

### Modal

Use `Modal` for a focused task or a short piece of information. It opens as a centred, rounded dialog. Below 40rem (640px at the default browser font size), it becomes a full-width drawer with rounded top corners and slides in and out from the bottom of the viewport. The modal scrolls when its content exceeds the available height and honours the reduced-motion preference.

Keep the component mounted and control it with `open` so it can animate out. Supply a descriptive `title` and handle `onClose` by setting `open` to false. The close button, Escape, and a click on the backdrop all request dismissal. The native dialog keeps focus within the modal, then restores focus to the previously focused element. Use the optional `actions` slot for footer buttons.

Use `presentation="sheet"` when the caller controls when the bottom drawer is offered, as on the team group page. Pass `initialFocusRef` for tasks such as search and `onAfterClose` for work that needs to wait for the exit transition.

```tsx
import { useId, useState } from 'react'
import { Button } from './packages/design-system/button'
import { Modal } from './packages/design-system/modal'

function TrainingDetails() {
  const [open, setOpen] = useState(false)
  const modalId = useId()
  const close = () => setOpen(false)

  return (
    <>
      <Button aria-haspopup="dialog" aria-controls={modalId} onClick={() => setOpen(true)}>
        View training details
      </Button>
      <Modal id={modalId} open={open} onClose={close} title="Training details" actions={<Button onClick={close}>Done</Button>}>
        <p>Training times vary by team. Check with your coach before heading to the court.</p>
      </Modal>
    </>
  )
}
```

Open `/designsystem/modal` on the development server to try both layouts.

### Tabs

Use `Tabs` to switch between related panels on one page. Give the tab list a descriptive `label` and each item a unique `value`, a visible `label`, and its panel `content`. Keep the selected `value` in state and update it through `onValueChange`.

```tsx
import { useState } from 'react'
import { Tabs } from './packages/design-system/tabs'

function SeasonTabs() {
  const [season, setSeason] = useState<'summer' | 'winter'>('summer')

  return (
    <Tabs
      label="Season schedule"
      value={season}
      onValueChange={setSeason}
      tabs={[
        { value: 'summer', label: 'Summer', content: <p>School terms 4 and 1.</p> },
        { value: 'winter', label: 'Winter', content: <p>School terms 2 and 3.</p> },
      ]}
    />
  )
}
```

The arrow keys move focus and select the adjacent tab, wrapping at either end. Home and End select the first and last tabs. Tab moves into the active panel. Open `/designsystem/tabs` to try it.

### Logos

The shared `Logo` component supports `main`, `main-wordmark`, `training`, `training-wordmark`, `basketball-australia`, `basketball-queensland`, and `red-city`. The main logo is the default. Set `width` to size the logo while preserving its aspect ratio. Each variant has default alt text. Pass `alt=""` when adjacent text already identifies the brand.

```tsx
<Logo variant="training-wordmark" width={180} />
```

The preview at `/designsystem/logos` shows the original SVGs on a light surface.

### Header

The public app and `/designsystem/header` preview use the same site header. Desktop navigation links and dropdown triggers use the shared small text-button styles through `ButtonLink` and `ButtonSummary`. At narrower widths, the header uses a compact bar with a modal navigation drawer, nested menus, and a persistent sign-up action.

The header defaults to `appearance="primary"`, with a Brand background and an inverse sign-up button. Use `appearance="white"` for the light default surface with Primary navigation and sign-up colours.

### Angled heading

Use `AngledHeading` as the page title on internal pages. Titles display in uppercase and align to the main page width. The optional `backgroundWords` replace the decorative Wildcats lettering. Use `accessibleTitle` when the display copy is abbreviated, and set `as` to match the page hierarchy.

```tsx
import { AngledHeading } from './packages/design-system/angled-heading'

<AngledHeading
  title="New Players"
  twoLines
/>
```

Put `<br>` in a title such as `Train & <br> play` to choose where the two lines break. Set `twoLines="mobile"` to split only below 40rem or `twoLines={false}` to show the title on one line. For a two-word title, `twoLines` can split it between words. Use `appearance="dark"` for the charcoal background and white title used on Hall of Fame. Appearance applies to the heading itself. Supporting words are decorative and hidden from assistive technology.

Use `noWrap` to keep the single-line layout on one line and scale the lettering to fit the available width.

Set `--ds-angled-heading-inset` when the heading needs to align to a narrower content column. Adjust `--ds-angled-heading-before` and `--ds-angled-heading-after` for vertical space, and `--ds-angled-heading-bleed` to let the artwork extend behind a following section. Open `/designsystem/angled-heading` to try the text, line layout, and appearance controls.

### Footer

The public app uses the shared site footer in `src/footer.tsx`. It stacks on small screens and places club details and partner logos side by side on desktop. Open `/designsystem/footer` on the development server to preview the component at different viewport widths.

Privacy Policy and Terms of service link to `#` until their destinations are available. Pass `privacyHref` and `termsHref` to set those destinations.

## Hosting and data

The public navigation and page heading copy are defined in `src/site-pages.ts`. Internal pages use the shared site header, AngledHeading, and footer. The homepage uses the Brand surface.

The Basketball seasons page at `/new-players/basketball-seasons` describes the stages of a junior season. The age-group calculator uses the season dates in `src/season-schedule.ts`. Families can check team fixtures in BasketballConnect.

Vercel builds the Vite app using the root `vercel.json` and deploys `dist/`. Use Node 24 for parity with CI. The directory needs the two public Supabase build variables in `.env.example`. Keep database credentials and privileged keys out of the frontend.

### Contact email

Run `npm run dev` and open `/contact` to try the email reveals. The development server reads the server variables below from `.env.local`. Only addresses ending in `@capalabawildcats.com.au` are accepted. Missing or invalid addresses fall back to Facebook. Production defaults to a Facebook fallback. The enquiry form previews success locally without sending email.

To activate protected email on Vercel later:

1. Set production-only server variables `CONTACT_GENERAL_EMAIL`, `CONTACT_UNIFORMS_EMAIL` and `CONTACT_SPONSORSHIPS_EMAIL`. Never prefix an address with `VITE_`.
2. Configure a Vercel firewall rate limit for `POST /api/contact-email`. Review the [BotID setup](https://vercel.com/docs/botid/get-started) and project settings. The client and function request Basic verification.
3. Set the public flag `VITE_CONTACT_ENABLED=true` for Production, then redeploy. Check each topic on the production domain and confirm that unverified requests return no address. To disable, remove the flag and redeploy.
