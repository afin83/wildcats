import { TeamAccessProvider } from './team-access'
import { lazy, StrictMode, Suspense, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { aboutSectionPages } from './about-section'
import { ageGroupPages, calculatorPage } from './age-group-guides'
import { BasketballConnectPage, basketballConnectTasks } from './basketball-connect-page'
import { BasketballSeasonsPage } from './basketball-seasons-page'
import { ContactPage } from './contact-page'
import { UniformsPage } from './uniforms-page'
import { CostsPage } from './costs-page'
import { Footer } from './footer'
import { HallOfFamePage } from './hall-of-fame-page'
import { Header } from './header'
import { Locations } from './locations'
import { NewPlayersGuide, TrainingAndGamesPage, TryoutsPage } from './new-to-basketball'
import { NewPlayersLayout, SectionPageLayout } from './new-players-layout'
import { RegistrationPage } from './registration-page'
import { newPlayerPages, sitePages } from './site-pages'
import { TeamGroupPage } from './team-group-page'
import { hallOfFamePath, teamGroupPath, teamGroups } from './team-groups'
import { TeamsLandingPage } from './teams-landing-page'
import './styles.css'

const pages = Object.values(sitePages)
const AgeGroupsPage = lazy(() => import('./age-groups-page').then(module => ({ default: module.AgeGroupsPage })))
const AgeGroupGuide = lazy(() => import('./age-groups-page').then(module => ({ default: module.AgeGroupGuide })))
const AgeGroupCalculator = lazy(() => import('./age-groups-page').then(module => ({ default: module.AgeGroupCalculator })))
const newPlayersSection = [
  { ...sitePages.newToBasketball, Content: NewPlayersGuide },
  { ...newPlayerPages.ageGroups, Content: AgeGroupsPage },
  ...ageGroupPages.map(page => ({ ...page, Content: () => <AgeGroupGuide page={page} /> })),
  { ...calculatorPage, Content: AgeGroupCalculator },
  { ...newPlayerPages.seasons, Content: BasketballSeasonsPage },
  { ...newPlayerPages.tryOuts, Content: TryoutsPage },
  { ...newPlayerPages.trainingAndGames, Content: TrainingAndGamesPage },
  { ...newPlayerPages.basketballConnect, Content: BasketballConnectPage },
]
const groupsByPath = new Map(teamGroups.map(group => [teamGroupPath(group.age), group]))
const hallGroupsByPath = new Map(teamGroups.map(({ age }) => [hallOfFamePath(age), age]))
const basketballConnectGuidePath = '/basketballconnect-registration'
const basketballConnectGuideTitle = 'How to register in BasketballConnect'
const publicPaths = new Set<string>(['/', basketballConnectGuidePath, ...pages.map(page => page.path), ...newPlayersSection.map(page => page.path), ...basketballConnectTasks.map(task => task.path), ...groupsByPath.keys(), ...hallGroupsByPath.keys()])
const BasketballConnectTaskPage = lazy(() => import('./basketball-connect-task-page'))
const BasketballConnectGuide = lazy(() => import('./basketballconnect-guide'))
const HomePage = lazy(() => import('./home-page'))

function readLocation() {
  return {
    path: window.location.pathname.replace(/\/+$/, '') || '/',
    search: window.location.search,
    scrollOnTeamReady: false,
  }
}

function App() {
  const [{ path, search, scrollOnTeamReady }, setLocation] = useState(readLocation)
  const isHome = path === '/'
  const page = pages.find(item => item.path === path)
  const aboutPage = aboutSectionPages.find(item => item.path === path)
  const task = basketballConnectTasks.find(item => item.path === path)
  const newPlayersPage = newPlayersSection.find(item => item.path === path)
  const isTeamsLanding = page === sitePages.teams
  const isRegistration = page === sitePages.signUp
  const isBasketballConnectGuide = path === basketballConnectGuidePath
  const isCosts = page === sitePages.costs
  const teamGroup = groupsByPath.get(path)
  const hallAge = hallGroupsByPath.get(path)
  const isHallOfFame = page === sitePages.hallOfFame || hallAge !== undefined
  const seasonId = new URLSearchParams(search).get('season')
  const title = page?.title ?? newPlayersPage?.title ?? task?.title ?? (isBasketballConnectGuide ? basketballConnectGuideTitle : hallAge !== undefined ? `Under ${hallAge}s Hall of Fame` : teamGroup ? `U${teamGroup.age}s Teams` : isHome ? 'Capalaba Wildcats' : 'Page not found')
  const navigate = useCallback((destination: string | URL, preserveScroll = false) => {
    const url = new URL(destination, window.location.href)
    if (url.href === window.location.href) return
    const scrollOnTeamReady = groupsByPath.has(readLocation().path) && groupsByPath.has(url.pathname)
    window.history.pushState(null, '', destination)
    setLocation({ ...readLocation(), scrollOnTeamReady })
    if (!scrollOnTeamReady && !preserveScroll) window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!teamGroup) document.title = isHome ? title : `${title} | Capalaba Wildcats`
  }, [isHome, teamGroup, title])

  useEffect(() => {
    function followInternalLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href^="/"]') : null
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return

      const destination = new URL(anchor.href)
      if (destination.origin !== window.location.origin || destination.hash || !publicPaths.has(destination.pathname)) return

      event.preventDefault()
      navigate(destination)
    }

    function onPopState() {
      setLocation(readLocation())
    }

    document.addEventListener('click', followInternalLink)
    window.addEventListener('popstate', onPopState)
    return () => {
      document.removeEventListener('click', followInternalLink)
      window.removeEventListener('popstate', onPopState)
    }
  }, [navigate])

  return (
    <div className="flex min-h-screen flex-col bg-canvas font-ui text-ink">
      <Header currentPath={path} />
      <main className={isHallOfFame ? 'flex-1' : 'flex-1 bg-surface'} data-hall-of-fame={isHallOfFame || undefined}>
        {isHome ? (
          <Suspense fallback={<div className="min-h-[24rem] bg-surface-brand" aria-busy="true" />}>
            <HomePage />
          </Suspense>
        ) : teamGroup ? (
          <TeamGroupPage group={teamGroup} seasonId={seasonId} scrollOnReady={scrollOnTeamReady} />
        ) : isTeamsLanding ? (
          <TeamsLandingPage seasonId={seasonId} onSeasonChange={season => navigate(`${sitePages.teams.path}?${new URLSearchParams({ season })}`, true)} />
        ) : isHallOfFame ? (
          <HallOfFamePage age={hallAge} seasonId={seasonId} onSeasonChange={season => navigate(hallOfFamePath(undefined, season), true)} />
        ) : isRegistration ? (
          <RegistrationPage />
        ) : isBasketballConnectGuide ? (
          <Suspense fallback={<div className="min-h-[24rem]" aria-busy="true" />}>
            <BasketballConnectGuide />
          </Suspense>
        ) : isCosts ? (
          <CostsPage />
        ) : page === sitePages.uniforms ? (
          <UniformsPage />
        ) : page === sitePages.contact ? (
          <ContactPage />
        ) : task ? (
          <Suspense fallback={<div className="min-h-[24rem]" aria-busy="true" />}>
            <BasketballConnectTaskPage key={task.slug} task={task} />
          </Suspense>
        ) : newPlayersPage ? (
          <NewPlayersLayout path={path} title={title} showPageLinks>
            <Suspense fallback={<div className="min-h-[24rem]" aria-busy="true" />}>
              <newPlayersPage.Content />
            </Suspense>
          </NewPlayersLayout>
        ) : aboutPage ? (
          <SectionPageLayout path={path} title={aboutPage.heading} navigationLabel="About us pages" sectionLabel="About us section" links={aboutSectionPages}>
            <section aria-labelledby="about-content-title" className="grid gap-4 sm:gap-6">
              <h2 id="about-content-title" className="text-section-title">{aboutPage.contentTitle}</h2>
              <p className="text-body sm:text-lead">{aboutPage.intro}</p>
            </section>
            {page === sitePages.locations && <Locations />}
          </SectionPageLayout>
        ) : (
          <>
            <AngledHeading title={title} trackClassName="text-ds-angled-banner min-[68rem]:text-ds-club-page-title" />
            {page && (
              <div className="club-info-content">
                <div className="club-info-intro grid gap-4">
                  <p className="text-body sm:text-lead">{page.intro}</p>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      <Footer homeLayout={isHome || Boolean(newPlayersPage || task || aboutPage) || isTeamsLanding || isHallOfFame || isRegistration || isBasketballConnectGuide || isCosts || Boolean(teamGroup)} />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TeamAccessProvider><App /></TeamAccessProvider>
  </StrictMode>,
)
