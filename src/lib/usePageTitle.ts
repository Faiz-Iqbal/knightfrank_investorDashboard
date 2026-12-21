import { useEffect } from 'react'

/** "<Page> | Knight Frank". The suffix lives here only, so every tab reads the same way. */
export function formatPageTitle(page: string): string {
  return `${page} | Knight Frank`
}

/** Sets the browser tab title while the page is shown, and puts the previous title back when it leaves. */
export function usePageTitle(page: string): void {
  useEffect(() => {
    const previous = document.title
    document.title = formatPageTitle(page)
    return () => {
      document.title = previous
    }
  }, [page])
}
