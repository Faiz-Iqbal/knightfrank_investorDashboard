import { useLayoutEffect, useState, type RefObject } from 'react'

/**
 * desktop: the conversation covers the cards, from its own slot down to the bottom of the window.
 * sheet: below 1024px the whole assistant becomes a fixed sheet under the header; `reserve` keeps
 * its old height in the page so nothing underneath moves.
 */
export type CoveringLayout = { mode: 'desktop'; height: number } | { mode: 'sheet'; top: number; reserve: number }

interface Refs {
  /** The assistant's outer box, in the page flow. */
  panel: RefObject<HTMLDivElement | null>
  /** The box the conversation sits in. */
  slot: RefObject<HTMLDivElement | null>
}

/**
 * Measures where the expanded conversation goes, and locks page scroll while it is open. Locking
 * keeps the layer exactly at the bottom of the window and leaves scrollY untouched, so collapsing
 * returns the page exactly as it was.
 */
export function useCoveringLayer(open: boolean, wide: boolean, refs: Refs): CoveringLayout | null {
  const [layout, setLayout] = useState<CoveringLayout | null>(null)
  const { panel, slot } = refs

  // A layout effect runs before the browser paints, so the layer never flashes in the wrong place.
  useLayoutEffect(() => {
    if (!open) return
    const measure = () => {
      if (wide) {
        // Rounded down, so a half-pixel top never pushes the layer past the bottom of the window.
        const top = slot.current?.getBoundingClientRect().top ?? 0
        setLayout({ mode: 'desktop', height: Math.max(0, Math.floor(window.innerHeight - top)) })
      } else {
        const headerBottom = document.getElementById('site-header')?.getBoundingClientRect().bottom ?? 0
        setLayout({ mode: 'sheet', top: Math.max(0, Math.round(headerBottom)), reserve: panel.current?.offsetHeight ?? 0 })
      }
    }
    measure()
    window.addEventListener('resize', measure)

    // overflow: hidden stops the page scrolling but keeps its scroll position.
    const html = document.documentElement
    const previous = html.style.overflow
    html.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('resize', measure)
      html.style.overflow = previous
      setLayout(null)
    }
  }, [open, wide, panel, slot])

  // On the render that closes it, the old layout is still in state: never return it.
  return open ? layout : null
}
