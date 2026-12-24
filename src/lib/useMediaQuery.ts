import { useCallback, useSyncExternalStore } from 'react'

/**
 * True while the media query matches, and re-renders when that changes. useSyncExternalStore is
 * React's built-in way to read a value that lives outside React, here the browser window.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

/** Tablet and wider: the Compare page has room for its side-by-side table. */
export const TABLET_QUERY = '(min-width: 768px)'

/** The desktop layout: the filter rail shows and the expanded conversation covers the cards. */
export const DESKTOP_QUERY = '(min-width: 1024px)'
