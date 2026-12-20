/**
 * The part of the page the user can actually see, in the same coordinates as `position: fixed`
 * (the layout viewport). On a phone the on-screen keyboard shrinks it, and iOS may also pan it down
 * the page (offsetTop > 0). Read from `window.visualViewport`.
 */
export interface VisibleArea {
  offsetTop: number
  height: number
}

// Never squeeze the sheet below this, even on an absurdly small visible area: a sheet that runs a
// little under the keyboard is better than one with no room for the conversation.
export const MIN_SHEET_PX = 160

/**
 * Where the expanded phone sheet goes: from under the header (or from the top of what is visible, if
 * the page has been panned past the header) down to the bottom of the visible area, which is the top
 * of the keyboard when it is open. A fixed element with `bottom: 0` would sit behind the iOS keyboard,
 * because the keyboard does not shrink the layout viewport.
 */
export function sheetBox(headerBottom: number, visible: VisibleArea): { top: number; height: number } {
  const top = Math.round(Math.max(0, headerBottom, visible.offsetTop))
  // Rounded down, so a half-pixel never tucks the bar under the keyboard.
  const bottom = Math.floor(visible.offsetTop + visible.height)
  return { top, height: Math.max(MIN_SHEET_PX, bottom - top) }
}
