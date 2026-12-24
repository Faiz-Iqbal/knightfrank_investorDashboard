import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addToCompare, sanitiseCompareIds, toggleCompare } from '@/lib/compareList'
import { removeId } from '@/lib/favourites'

export const COMPARE_KEY = 'compare'

interface CompareState {
  /** Property ids to compare, oldest first, never more than COMPARE_LIMIT. */
  ids: string[]
  /** Does nothing when the list is full. */
  add: (id: string) => void
  remove: (id: string) => void
  toggle: (id: string) => void
  clear: () => void
  /** Drops ids that are no longer in the data, so they do not use up a place. */
  keepOnly: (validIds: string[]) => void
}

/** The ids inside whatever was stored, or none. Nothing stored (or cleared) means an empty list. */
function storedIds(persisted: unknown): string[] {
  if (typeof persisted !== 'object' || persisted === null || !('ids' in persisted)) return []
  return sanitiseCompareIds(persisted.ids)
}

// Saved in localStorage like favourites: the investor's own list, shared by every tab and kept
// across refreshes. Separate from the session store, so Log Out leaves it alone.
export const useCompareStore = create<CompareState>()(
  persist(
    (set) => ({
      ids: [],
      add: (id) => set((s) => ({ ids: addToCompare(s.ids, id) })),
      remove: (id) => set((s) => ({ ids: removeId(s.ids, id) })),
      toggle: (id) => set((s) => ({ ids: toggleCompare(s.ids, id) })),
      clear: () => set({ ids: [] }),
      keepOnly: (validIds) => {
        const valid = new Set(validIds)
        set((s) => (s.ids.every((id) => valid.has(id)) ? s : { ids: s.ids.filter((id) => valid.has(id)) }))
      },
    }),
    {
      name: COMPARE_KEY,
      version: 1,
      partialize: (state) => ({ ids: state.ids }),
      // There is no older version yet; anything saved under an unknown version starts empty.
      migrate: () => ({ ids: [] }),
      // Storage can be edited by hand, so only a clean list within the limit gets in.
      merge: (persisted, current) => ({ ...current, ids: storedIds(persisted) }),
    },
  ),
)

/**
 * persist reads storage only when the store is created, so another tab's change would go unseen.
 * The browser fires `storage` in every other tab when a value changes (key null: storage cleared);
 * reading it again brings this tab up to date. Rehydrating does not write, so tabs never ping-pong.
 */
export function syncCompareFromOtherTabs(event: Pick<StorageEvent, 'key'>): void {
  if (event.key === COMPARE_KEY || event.key === null) void useCompareStore.persist.rehydrate()
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', syncCompareFromOtherTabs)
}
