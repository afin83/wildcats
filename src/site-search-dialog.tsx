import { ArrowRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from '../packages/design-system/icon'
import { TextInput } from '../packages/design-system/form-controls'
import { Modal } from '../packages/design-system/modal'
import { searchSitePages } from './site-search'

export function SiteSearchDialog({ id, open, onClose }: {
  id: string
  open: boolean
  onClose: () => void
}) {
  const searchInput = useRef<HTMLInputElement>(null)
  const resultsList = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')
  const query = input.trim()
  const pages = query.length >= 2 ? searchSitePages(query) : []

  useLayoutEffect(() => {
    const viewport = window.visualViewport
    const dialog = searchInput.current?.closest('dialog')
    if (!open || !viewport || !dialog) return

    const fitVisibleViewport = () => {
      dialog.style.setProperty('--site-search-viewport-height', `${viewport.height}px`)
      dialog.style.setProperty('--site-search-viewport-top', `${viewport.offsetTop}px`)
    }

    fitVisibleViewport()
    viewport.addEventListener('resize', fitVisibleViewport)
    viewport.addEventListener('scroll', fitVisibleViewport)
    return () => {
      viewport.removeEventListener('resize', fitVisibleViewport)
      viewport.removeEventListener('scroll', fitVisibleViewport)
    }
  }, [open])

  function close() {
    onClose()
    setInput('')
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

  const status = query.length < 2 ? 'Enter at least two characters to find a page.'
    : !pages.length ? 'No pages match your search.' : ''

  return (
    <Modal id={id} className="site-search__dialog" open={open} onClose={close} title="Search the Wildcats site" initialFocusRef={searchInput}>
      <div className="site-search__body" role="search" aria-label="Search pages" onKeyDown={navigateResults}>
        <div className="site-search__input-wrap">
          <Icon icon={MagnifyingGlassIcon} size={20} />
          <TextInput label={null} aria-label="Search pages" ref={searchInput} className="site-search__input" type="search"
            placeholder="Search pages" autoComplete="off" maxLength={70} value={input} onChange={event => setInput(event.currentTarget.value)} />
        </div>
        <p className={status ? 'site-search__status text-small' : 'sr-only'} role="status">
          {status || `${pages.length} ${pages.length === 1 ? 'result' : 'results'} found.`}
        </p>
        {pages.length > 0 && (
          <div ref={resultsList} className="site-search__results">
            <h3 className="site-search__group-title text-ds-small font-semibold">Site pages</h3>
            <ul aria-label="Matching site pages">
              {pages.map(page => (
                <li key={page.id}>
                  <a href={page.href} className="site-search__result" onClick={() => requestAnimationFrame(close)}>
                    <span>
                      <strong className="block text-ds-body font-bold">{page.name}</strong>
                      <span className="site-search__subtitle text-small">{page.subtitle}</span>
                    </span>
                    <Icon icon={ArrowRightIcon} size={20} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  )
}
