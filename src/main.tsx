import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { PageHeading } from '../packages/design-system/page-heading'
import { Footer } from './footer'
import { Header } from './header'
import { NewToBasketball } from './new-to-basketball'
import { sitePages } from './site-pages'
import { featureConcepts } from './feature-concepts/routes'
import './styles.css'

const pages = Object.values(sitePages)
const publicPaths = new Set<string>(['/', ...pages.map(page => page.path)])
const FeatureConcept = lazy(() => import('./feature-concepts/feature-concept'))
const HomePage = lazy(() => import('./home-page'))

function readPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

function App() {
  const [path, setPath] = useState(readPath)
  const isHome = path === '/'
  const page = pages.find(item => item.path === path)
  const concept = featureConcepts.find(({ slug, animation }) =>
    path === `/feature-concepts/${slug}${animation ? `/${animation}` : ''}`,
  )
  const title = concept?.title ?? page?.title ?? (isHome ? 'Capalaba Wildcats' : 'Page not found')

  useEffect(() => {
    document.title = isHome ? title : `${title} | Capalaba Wildcats`
  }, [isHome, title])

  useEffect(() => {
    function followInternalLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href^="/"]') : null
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return

      const destination = new URL(anchor.href)
      if (destination.origin !== window.location.origin || destination.hash || !publicPaths.has(destination.pathname)) return

      event.preventDefault()
      if (destination.href === window.location.href) return
      window.history.pushState(null, '', destination)
      setPath(readPath())
      window.scrollTo(0, 0)
    }

    function onPopState() {
      setPath(readPath())
    }

    document.addEventListener('click', followInternalLink)
    window.addEventListener('popstate', onPopState)
    return () => {
      document.removeEventListener('click', followInternalLink)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  if (concept) {
    return (
      <Suspense fallback={<main className="min-h-screen bg-surface-brand" aria-busy="true" />}>
        <FeatureConcept key={path} concept={concept} />
      </Suspense>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas font-ui text-ink">
      <Header currentPath={path} appearance={isHome ? 'primary' : 'white'} homeLayout={isHome} />
      <main className="flex-1 bg-surface">
        {isHome ? (
          <Suspense fallback={<div className="min-h-[24rem] bg-surface-brand" aria-busy="true" />}>
            <HomePage />
          </Suspense>
        ) : (
          <>
            <PageHeading title={title} eyebrow={page?.eyebrow} intro={page && <p>{page.intro}</p>} />
            {page === sitePages.newToBasketball && <NewToBasketball />}
          </>
        )}
      </main>
      <Footer homeLayout={isHome} />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
