import { useSyncExternalStore } from 'react'

const preferenceQuery = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const preference = window.matchMedia(preferenceQuery)
  preference.addEventListener('change', onChange)
  return () => preference.removeEventListener('change', onChange)
}

function readPreference() {
  return window.matchMedia(preferenceQuery).matches
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, readPreference, () => true)
}
