'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * Suscripción a una media query segura para SSR: en el servidor y durante la hidratación devuelve
 * `false`; después refleja el estado real del navegador (sin `setState` en efectos).
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [query],
  )
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query])
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
