import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'

export type Tab<Value extends string = string> = {
  value: Value
  label: string
  content: ReactNode
}

export type TabsProps<Value extends string = string> = {
  label: string
  tabs: readonly Tab<Value>[]
  value: Value
  onValueChange: (value: Value) => void
}

export function Tabs<Value extends string>({ label, tabs, value, onValueChange }: TabsProps<Value>) {
  const id = useId()
  const tabButtons = useRef(new Map<Value, HTMLButtonElement>())

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight': {
        const direction = getComputedStyle(event.currentTarget).direction
        const step = (event.key === 'ArrowRight') === (direction === 'ltr') ? 1 : -1
        nextIndex = (index + step + tabs.length) % tabs.length
        break
      }
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = tabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    const nextValue = tabs[nextIndex].value
    tabButtons.current.get(nextValue)?.focus()
    if (nextValue !== value) onValueChange(nextValue)
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((tab, index) => (
          <button
            key={tab.value}
            ref={button => {
              if (button) tabButtons.current.set(tab.value, button)
              else tabButtons.current.delete(tab.value)
            }}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={tab.value === value}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={tab.value === value ? 0 : -1}
            onClick={() => { if (tab.value !== value) onValueChange(tab.value) }}
            onKeyDown={event => onTabKeyDown(event, index)}
            className="min-h-control-min shrink-0 cursor-pointer rounded-t-lg border-b-2 border-transparent px-4 py-2.5 text-ds-small font-bold whitespace-nowrap hover:bg-canvas hover:text-ink focus-visible:outline-focus-width focus-visible:-outline-offset-4 focus-visible:outline-interaction-focus aria-selected:border-interaction-primary aria-selected:text-interaction-primary"
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.value}
          id={`${id}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          hidden={tab.value !== value}
          tabIndex={0}
          className="pt-6 focus-visible:rounded-sm focus-visible:outline-focus-width focus-visible:outline-offset-4 focus-visible:outline-interaction-focus"
        >
          {tab.content}
        </div>
      ))}
    </div>
  )
}
