import { useLayoutEffect, useState, type RefObject } from 'react'

/**
 * Where the expanded assistant goes. In both modes the whole assistant (conversation, bar, caption)
 * leaves the page flow and `reserve` keeps its compact height in the page, so nothing underneath moves.
 * desktop: absolute inside the panel, `top` px below its top, down to the bottom of the window.
 * sheet: below 1024px, fixed under the header, `top` px from the top of the window, down to the bottom.
 */
export type CoveringLayout = { mode: 'desktop' | 'sheet'; top: number; height: number; reserve: number }

/**
 * Measures where the expanded assistant goes, and locks page scroll while it is open. Locking
 * keeps the layer exactly at the bottom of the window and leaves scrollY untouched, so collapsing
 * returns the page exactly as it was.
 */
export function useCoveringLayer(
  open: boolean,
  wide: boolean,
  panel: RefObject<HTMLDivElement | null>,
): CoveringLayout | null {
  const [layout, setLayout] = useState<CoveringLayout | null>(null)

  // A layout effect runs before the browser paints, so the layer never flashes in the wrong place.
  useLayoutEffect(() => {
    if (!open) return
    const measure = () => {
      const el = panel.current
      if (!el) return
      // While open the panel's height is the reserve itself, so this stays the compact height.
      const reserve = el.offsetHeight
      if (wide) {
        // Starts where the compact box starts, but never above the screen, so Collapse stays in view.
        // Rounded down, so a half-pixel never pushes the bar past the bottom of the window.
        const panelTop = el.getBoundingClientRect().top
        const start = Math.max(0, panelTop)
        setLayout({ mode: 'desktop', top: start - panelTop, height: Math.floor(window.innerHeight - start), reserve })
      } else {
        const headerBottom = document.getElementById('site-header')?.getBoundingClientRect().bottom ?? 0
        const top = Math.max(0, Math.round(headerBottom))
        setLayout({ mode: 'sheet', top, height: window.innerHeight - top, reserve })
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
  }, [open, wide, panel])

  // On the render that closes it, the old layout is still in state: never return it.
  return open ? layout : null
}
