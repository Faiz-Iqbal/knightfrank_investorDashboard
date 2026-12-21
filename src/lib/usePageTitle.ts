import { useEffect } from 'react'

/** Sets the browser tab title while the page is shown, and puts the previous title back when it leaves. */
export function usePageTitle(title: string): void {
  useEffect(() => {
    const previous = document.title
    document.title = title
    return () => {
      document.title = previous
    }
  }, [title])
}
