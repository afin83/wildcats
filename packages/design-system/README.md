# Wildcats component and token guide

Start with a shared role. When the same size and line height work across typefaces, reference that pair from both roles. Reserve specialised sizes for lettering with its own layout constraints.

Use the package for controls and visual roles that work across pages. Use the [app patterns](#app-patterns) for compositions that depend on club routes, season rules or artwork. See the [project README](../../README.md#design-system) for setup, contrast tables and component examples.

With the optional local preview installed, run `npm run dev` and open [the visual reference](http://localhost:3000/designsystem). The links below use that server.

## Choosing tokens

[tokens.css](tokens.css) defines the palette, semantic roles and shared dimensions. Set `data-theme="dark"` on a region such as the Hall of Fame to switch its descendants to dark roles. Set both background and foreground on the region so inherited text uses the right theme.

| Use | Tailwind | CSS |
| --- | --- | --- |
| Page, content and inset rows | `bg-canvas`, `bg-surface`, `bg-surface-raised` | `--ds-color-surface-sunken`, `-default`, `-raised` |
| Body copy and headings | `text-ink`, `text-text-heading` | `--ds-color-text-primary`, `--ds-color-text-heading` |
| Dividers and input borders | `border-line`, `border-border-default` | `--ds-color-border-subtle`, `--ds-color-border-default` |
| Selected rows and card hover | `bg-surface-highlight` | `--ds-color-surface-highlight` |
| Purple panel and white action | `bg-surface-brand`, `text-interaction-on-primary` | `--ds-color-surface-brand`, `--ds-color-interaction-on-primary` |
| Charcoal panel and light copy | `bg-surface-inverse`, `text-text-inverse` | `--ds-color-surface-inverse`, `--ds-color-text-inverse` |
| Light dividers on dark panels | `border-border-inverse`, `border-border-inverse-strong` | `--ds-color-border-inverse`, `--ds-color-border-inverse-strong` |
| Club highlight and card outline | `bg-accent`, `border-accent` | `--ds-color-accent` |
| Copy confirmation and field errors | `text-feedback-success`, `text-validation-error` | `--ds-color-feedback-success`, `--ds-color-validation-error` |

Use standard text by default. Reserve muted styling for an explicit requirement. A fixed brand panel uses `appearance="inverse"` on its buttons even inside a light page. Compare the [primitive palette](http://localhost:3000/designsystem/primitive-colours) and [semantic roles in both themes](http://localhost:3000/designsystem/semantic-colours).

### Type

[tailwind.css](tailwind.css) defines the [responsive scale](http://localhost:3000/designsystem/typography). Choose the HTML heading level for the document structure and the type role for its visual size.

| Purpose | Utilities |
| --- | --- |
| Inter display and headings | `text-display`, `text-h1` through `text-h6` |
| Barlow Condensed display and headings | `text-barlow-display`, `text-barlow-h1` through `text-barlow-h6` |
| Reading and supporting copy | `text-lead`, `text-body-relaxed`, `text-body`, `text-small`, `text-caption` |
| Labels and technical values | `text-label`, `text-code` |
| Short headings and action labels | `text-intro` (24/32) and `text-action` (18/24) use bold Inter. Use `text-ds-intro` or `text-ds-action` for other weights. |
| Uppercase Barlow headings | `text-callout` (32/32), `text-section` (40/40), `text-section-title` (40/44), `text-section-wide` (48/48) and `text-feature` (64/64) |
| Extra space between lines | `text-ds-section-loose` (40/48) for age labels and smaller team cards |
| Custom weight | `text-ds-body font-bold` keeps the body size and line height |
| Campaign and banner lettering | `text-ds-club-*` and `text-ds-angled-*` supply size and line height. Pair with the intended family and weight. Container-relative sizes need an inline-size container. |

Sizes above are font size / line height in pixels at a 16px root. Use role sizes in responsive variants too. For example, `text-section min-[68rem]:text-ds-section-wide` grows the heading from 40px to 48px at the default root size while keeping its family, weight and case.

### Dimensions and states

The [foundation token reference](http://localhost:3000/designsystem/tokens) shows live examples of each radius, shadow, control dimension and interaction state. Switch themes to compare them on light and dark surfaces. The samples measure lengths in your browser. Pixel equivalents below assume a 16px root.

| Token | Value and use |
| --- | --- |
| `--ds-control-height-min` | 2.75rem (44px) for compact controls, including `min-h-control-min` |
| `--ds-control-height-md` | Body line height plus twice `--ds-control-padding-block-md`, normally 52px. Use `size-control` for a matching square. |
| `--ds-radius-sm`, `-md`, `-lg`, `-dialog` | 8, 12, 16 and 24px. Tailwind equivalents are `rounded-lg`, `rounded-xl`, `rounded-2xl` and `rounded-3xl`. |
| `--ds-control-shape` | Shared superellipse for standard buttons and fields |
| `--ds-focus-width` | 2px. Pair `focus-visible:outline-focus-width` with `focus-visible:outline-interaction-focus` and a suitable offset. |
| `--ds-tonal-opacity`, `--ds-hover-opacity`, `--ds-pressed-opacity` | 10%, 15% and 24% background tints. Filled buttons have dedicated interaction colours. |
| `--ds-disabled-opacity` | 0.6 on the disabled control |
| `--ds-shadow-header`, `--ds-shadow-header-light`, `--ds-shadow-raised`, `--ds-shadow-dialog` | Header variants, elevated media and modal panels |

## Shared components

Import from the module in the first column. The [package manifest](package.json) lists the public entry points.

| Module | Choose it for |
| --- | --- |
| [button](button.tsx) | `Button` and `IconButton` for actions, `ButtonLink` for navigation, `ButtonSummary` for disclosure. `TextButton` and `TextButtonLink` add the arrow. [Compare sizes and states](http://localhost:3000/designsystem/buttons). |
| [form-controls](form-controls.tsx) | `TextInput`, `PhoneInput`, `TextArea`, `DateInput`, `DateOfBirthInput`, `DateOfBirthPicker`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `NativeSelect` and `CustomSelect`. Use guided birth dates for age eligibility and native dates for general input. [Try validation](http://localhost:3000/designsystem/forms). |
| [alert](alert.tsx) | Information, success, warning and error messages. [Compare alerts in both themes](http://localhost:3000/designsystem/alerts). |
| [celebration](celebration.tsx) | Decorative success badge with `effect="starburst"` or `effect="confetti"`. Use `play={false}` for the static badge. Keep the success message in text. The animation honours reduced motion. [Try both effects](http://localhost:3000/designsystem/celebration). |
| [modal](modal.tsx) | A focused task with a title, optional actions, initial focus and responsive drawer presentation |
| [tabs](tabs.tsx) | Keyboard-accessible panels with controlled selection. Use links for separate URLs. |
| [angled-heading](angled-heading.tsx) | Illustrated titles with optional line breaks, accessible titles, decorative words and light or dark appearance |
| [icon](icon.tsx) and [logo](logo.tsx) | Phosphor glyphs that inherit colour and official club or partner marks. Label meaningful standalone graphics. |

```tsx
import { ButtonLink } from '../packages/design-system/button'
import { Alert } from '../packages/design-system/alert'

<section className="grid gap-4">
  <h2 className="text-section">Tryouts</h2>
  <Alert role="note">Bring a water bottle and basketball shoes.</Alert>
  <ButtonLink size="action" href="/sign-up">Register your interest</ButtonLink>
</section>
```

## Alerts

Use `Alert` beside the content it describes. The optional `heading` adds a bold label. The icon identifies the variant by shape and accessible name. Set `showIcon={false}` when a nearby control already supplies the same cue, as in the competition age result.

| Variant | When to use it | Example |
| --- | --- | --- |
| `info` (default) | Advice or a calculated result | What to bring to tryouts, current age group |
| `success` | Confirm a completed action | Registration received |
| `warning` | A change, limitation or alternative action | Email unavailable, with another way to make contact |
| `error` | A failed task with a recovery step | Team list failed to load, with guidance to refresh |

The `--ds-color-feedback-*` roles supply the icon, 20% border and 5% surface tint. Body copy uses standard text in both themes. Field validation shares the error colour and stays attached to its field.

Use `role="note"` for static guidance. For a changing result, keep a `role="status"` region mounted around the message. Use `role="alert"` for an urgent failure. Avoid nested live regions. Choosing a visual variant does not make an announcement.

```tsx
<Alert variant="error" heading="Teams unavailable" role="alert">
  Refresh the page or try another season.
</Alert>
```

## Navigation

Open the **Navigation** group in the local reference. The examples use the same components as the site. Links to public content leave the preview. The season and sidebar examples use sample data and keep their selection in the preview URL.

| Page | Component and choice |
| --- | --- |
| [Header](http://localhost:3000/designsystem/header) | `Header` provides global links and disclosure menus on primary and white surfaces. |
| [Mobile menu](http://localhost:3000/designsystem/navigation/mobile-menu) | The header switches to a drawer below 68rem of container width. Back returns to the parent menu. |
| [Section navigation](http://localhost:3000/designsystem/navigation/section) | `SectionNavigation` groups sibling URLs. The selected link uses `aria-current="page"`. |
| [Section drawer](http://localhost:3000/designsystem/navigation/drawer) | `NavigationTrigger` opens the section list in a sheet. Connect the trigger and modal with the same ID. |
| [Back links](http://localhost:3000/designsystem/navigation/back) | `BackLink` points to an explicit parent URL for visitors who opened a deep link. |
| [Previous and next](http://localhost:3000/designsystem/navigation/page-links) | `SectionPageLinks` accepts either or both neighbours in an ordered guide. |
| [Task links](http://localhost:3000/designsystem/navigation/tasks) | `TaskNavigation` groups BasketballConnect guides by task. |
| [Age group links](http://localhost:3000/designsystem/navigation/age-groups) | `TeamAgeGroupLinks` renders a link per destination. Omit the URL to disable an unavailable group. |
| [Season navigation](http://localhost:3000/designsystem/navigation/seasons) | `TeamGroupNavigation` uses a desktop dropdown and separate Season and Teams sheets on mobile. |
| [Team sidebar](http://localhost:3000/designsystem/navigation/team-sidebar) | `TeamGroupSidebar` changes age groups while retaining the selected season. |
| [Directory search](http://localhost:3000/designsystem/navigation/search) | `TeamDirectoryControls` pairs season selection with `PlayerSearch`. Search uses the configured directory across seasons. |
| [Form steps](http://localhost:3000/designsystem/navigation/steps) | `RegistrationProgress` and `RegistrationActions` show the current step and let the parent form handle validation and submission. |
| [Gallery controls](http://localhost:3000/designsystem/navigation/gallery) | `HomeGallery` uses photo set buttons on desktop and a swipeable, keyboard-accessible track on mobile. |
| [Topic controls](http://localhost:3000/designsystem/navigation/topics) | `HomeCompetition` connects topic buttons to panels. The selected control exposes its pressed state. |
| [Tabs](http://localhost:3000/designsystem/tabs) | `Tabs` switches panels on one page. Use section links for destinations with their own URLs. |
| [Footer](http://localhost:3000/designsystem/footer) | `Footer` groups social, contact and legal links. |

## App patterns

These components live in `src/`. The [club examples](http://localhost:3000/designsystem/club-patterns) use real components, and the [directory examples](http://localhost:3000/designsystem/teams) use fictional rosters.

| Source | Components and behaviour |
| --- | --- |
| [Header](../../src/header.tsx) and [Footer](../../src/footer.tsx) | Main navigation, mobile drawer, club actions and partner logos. The home footer changes spacing while sharing the same colour roles. |
| [Section layout](../../src/new-players-layout.tsx) and [navigation](../../src/section-navigation.tsx) | `SectionPageLayout` composes the banner, links and page content. `NewPlayersLayout` supplies section defaults. `SectionNavigation` marks the current path and switches to drawer options with `onClose`. `SectionPageLinks` accepts optional previous and next destinations. |
| [NavigationTrigger](../../src/mobile-page-navigation.tsx) | Shared mobile drawer button for section, season and team navigation. Supply the label, drawer ID, expanded state and open handler. |
| [Intro](../../src/club-info-intro.tsx) and [signup](../../src/club-signup.tsx) | `ClubInfoIntro` pairs a title with optional copy. `ClubSignup` accepts a heading, description and action label while retaining the shared sign-up route. |
| [AppSteps](../../src/app-steps.tsx) | Provide `labelledBy` and ordered instructions with screenshots. Use `firstStep` to continue numbering and `guide` for sticky captions. |
| [PlayerInfo](../../src/player-info.tsx) and [RegistrationHeading](../../src/registration-heading.tsx) | `NumericBirthDateInput` supports typed dates for season comparisons. The registration heading supports an eyebrow, title and focus ref for step changes. |
| [Team directory](../../src/teams-landing-page.tsx) | `TeamsDirectoryLayout` combines `WildcatsBanner`, tools and content. `TeamDirectoryControls` groups season selection and search. `TeamAgeGroupLinks` disables destinations without a URL. |
| [Team layout](../../src/team-group-layout.tsx) and [navigation](../../src/team-group-navigation.tsx) | `TeamGroupLayout` places the heading, search and roster. `TeamDivisionFilters` is controlled by `division` and `onChange`. `TeamGroupNavigation` and `TeamGroupSidebar` share group destinations. |
| [TeamCard](../../src/team-card.tsx) | Supply `team`, `age` and an appropriate `headingLevel`. A medal selects the Hall of Fame layout with a photo fallback. Keep team IDs unique for deep links. |
| [Player search](../../src/player-search.tsx) | `PlayerSearch` owns a trigger and dialog. `PlayerSearchDialog` accepts `scope="global"` to include site pages. Keep the labelled search input, keyboard navigation and directory privacy handling together. |

## Keeping the reference current

When adding a shared component, update the package exports and files, include its Tailwind source, add an example here and exercise it in the local preview. Define reusable values in `tokens.css` and expose utility mappings in `tailwind.css`. Keep illustration-specific details such as medal gradients, confetti and sponsor artwork with their owners. Run `npm run check:typography` and `npm run build` from the repository root.
