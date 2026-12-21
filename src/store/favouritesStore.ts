import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addId, removeId, sanitiseIds, toggleId } from '@/lib/favourites'

export const FAVOURITES_KEY = 'favourites'

interface FavouritesState {
  /** Saved property ids, newest first. */
  ids: string[]
  add: (id: string) => void
  remove: (id: string) => void
  toggle: (id: string) => void
  clear: () => void
  /** Drops saved ids that are no longer in the data, so the header count matches the page. */
  keepOnly: (validIds: string[]) => void
}

/** The ids inside whatever was stored, or none. Nothing stored (or cleared) means an empty list. */
function storedIds(persisted: unknown): string[] {
  if (typeof persisted !== 'object' || persisted === null || !('ids' in persisted)) return []
  return sanitiseIds(persisted.ids)
}

// Saved in localStorage, not the URL: favourites are the investor's own list, shared by every tab
// (property links open in new tabs) and kept across refreshes. No server, no accounts.
// Separate from the session store, so Log Out leaves them alone: in this prototype they belong to the browser.
export const useFavouritesStore = create<FavouritesState>()(
  persist(
    (set) => ({
      ids: [],
      add: (id) => set((s) => ({ ids: addId(s.ids, id) })),
      remove: (id) => set((s) => ({ ids: removeId(s.ids, id) })),
      toggle: (id) => set((s) => ({ ids: toggleId(s.ids, id) })),
      clear: () => set({ ids: [] }),
      keepOnly: (validIds) => {
        const valid = new Set(validIds)
        set((s) => (s.ids.every((id) => valid.has(id)) ? s : { ids: s.ids.filter((id) => valid.has(id)) }))
      },
    }),
    {
      name: FAVOURITES_KEY,
      version: 1,
      partialize: (state) => ({ ids: state.ids }),
      // There is no older version yet; anything saved under an unknown version starts empty.
      migrate: () => ({ ids: [] }),
      // Storage can be edited by hand, so only a clean list of ids gets in.
      merge: (persisted, current) => ({ ...current, ids: storedIds(persisted) }),
    },
  ),
)

/**
 * persist reads storage only when the store is created, so another tab's change would go unseen.
 * The browser fires `storage` in every other tab when a value changes (key null: storage cleared);
 * reading it again brings this tab up to date. Rehydrating does not write, so tabs never ping-pong.
 */
export function syncFromOtherTabs(event: Pick<StorageEvent, 'key'>): void {
  if (event.key === FAVOURITES_KEY || event.key === null) void useFavouritesStore.persist.rehydrate()
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', syncFromOtherTabs)
}
