import { XIcon } from '@phosphor-icons/react'
import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { IconButton } from './button'
import './modal.css'

export type ModalProps = {
  id?: string
  open: boolean
  onClose: () => void
  onAfterClose?: () => void
  title: string
  headerAction?: ReactNode
  className?: string
  initialFocusRef?: RefObject<HTMLElement | null>
  presentation?: 'responsive' | 'sheet'
  children: ReactNode
  actions?: ReactNode
}

export function Modal({ id, open, onClose, onAfterClose, title, headerAction, className, initialFocusRef, presentation = 'responsive', children, actions }: ModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pointerStartedOnBackdrop = useRef(false)

  useLayoutEffect(() => {
    const dialog = dialogRef.current!
    return () => dialog.close()
  }, [])

  useLayoutEffect(() => {
    const dialog = dialogRef.current!
    const panel = panelRef.current!

    if (open) {
      if (!dialog.open) {
        delete dialog.dataset.visible
        dialog.showModal()
        initialFocusRef?.current?.focus({ preventScroll: true })
        // Establish the starting position before triggering the entrance transition.
        panel.getBoundingClientRect()
      }
      dialog.dataset.visible = ''
    } else if (dialog.open) {
      delete dialog.dataset.visible
      const transitions = panel.getAnimations()
      if (transitions.length === 0) {
        dialog.close()
        return
      }

      // Keep the dialog modal until the exit transition finishes.
      let interrupted = false
      void Promise.allSettled(transitions.map(transition => transition.finished)).then(() => {
        if (!interrupted) dialog.close()
      })
      return () => { interrupted = true }
    }
  }, [open, initialFocusRef])

  const heading = <h2 id={titleId} className="text-h5 text-text-heading">{title}</h2>
  return (
    <dialog
      ref={dialogRef}
      id={id}
      className={['ds-modal', presentation === 'responsive' && !className && 'ds-modal--standard', className].filter(Boolean).join(' ')}
      data-presentation={presentation}
      aria-labelledby={titleId}
      onClose={event => { if (event.target === event.currentTarget) onAfterClose?.() }}
      onCancel={event => {
        event.preventDefault()
        if (open) onClose()
      }}
      onPointerDown={event => {
        pointerStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={event => {
        const clickedBackdrop = pointerStartedOnBackdrop.current && event.target === event.currentTarget
        pointerStartedOnBackdrop.current = false
        if (open && clickedBackdrop) onClose()
      }}
    >
      <div ref={panelRef} className="ds-modal__panel">
        <div className="ds-modal__header">
          {headerAction ?? heading}
          <IconButton
            icon={XIcon}
            label="Close dialog"
            variant={presentation === 'sheet' ? 'tonal' : 'text'}
            tone="neutral"
            size="xs"
            shape="circle"
            onClick={() => { if (open) onClose() }}
          />
        </div>
        {headerAction != null && heading}
        <div className="text-body">{children}</div>
        {actions != null && <div className="ds-modal__actions">{actions}</div>}
      </div>
    </dialog>
  )
}
