import { useLayoutEffect, useState, type RefObject } from 'react'
import { sheetBox } from '@/lib/coveringLayout'

/**
 * Where the expanded assistant goes. In both modes the whole assistant (conversation, bar, caption)
 * leaves the page flow and `reserve` keeps its compact height in the page, so nothing underneath moves.
 * desktop: absolute inside the panel, `top` px below its top, down to the bottom of the window.
 * sheet: below 1024px, fixed under the header, `top` px from the top of the window, down to the bottom
 * of what is visible (the top of the on-screen keyboard when it is open).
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
        // Sized to what is visible, so the bar sits on top of the on-screen keyboard rather than behind it.
        const headerBottom = document.getElementById('site-header')?.getBoundingClientRect().bottom ?? 0
        const vv = window.visualViewport
        const visible = vv ? { offsetTop: vv.offsetTop, height: vv.height } : { offsetTop: 0, height: window.innerHeight }
        setLayout({ mode: 'sheet', ...sheetBox(headerBottom, visible), reserve })
      }
    }
    measure()
    window.addEventListener('resize', measure)
    // Only the sheet follows the visual viewport: the keyboard opening or closing resizes it, and iOS
    // may pan it. Desktop ignores it, so a trackpad pinch-zoom never resizes the layer.
    const vv = wide ? null : window.visualViewport
    vv?.addEventListener('resize', measure)
    vv?.addEventListener('scroll', measure)

    // overflow: hidden stops the page scrolling but keeps its scroll position.
    const html = document.documentElement
    const previous = html.style.overflow
    html.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('resize', measure)
      vv?.removeEventListener('resize', measure)
      vv?.removeEventListener('scroll', measure)
      html.style.overflow = previous
      setLayout(null)
    }
  }, [open, wide, panel])

  // On the render that closes it, the old layout is still in state: never return it.
  return open ? layout : null
}
