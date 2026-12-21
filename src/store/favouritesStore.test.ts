import { beforeEach, describe, expect, it, vi } from 'vitest'

// zustand reads window.localStorage when the store is created, and the store listens for the
// browser's storage event, so a small fake window goes in first. The listener is kept so a test can
// play the part of another tab.
const saved = new Map<string, string>()
const listeners: Array<(event: Pick<StorageEvent, 'key'>) => void> = []
vi.stubGlobal('window', {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
    removeItem: (key: string) => void saved.delete(key),
  },
  addEventListener: (type: string, listener: (event: Pick<StorageEvent, 'key'>) => void) => {
    if (type === 'storage') listeners.push(listener)
  },
})
const { FAVOURITES_KEY, syncFromOtherTabs, useFavouritesStore } = await import('./favouritesStore')
const { useSessionStore } = await import('./sessionStore')

const store = () => useFavouritesStore.getState()
const ids = () => store().ids
const stored = () => JSON.parse(saved.get(FAVOURITES_KEY) ?? 'null') as unknown

/** What another tab does: write storage, and the browser fires `storage` here. */
function otherTabWrites(value: string | null, key: string | null = FAVOURITES_KEY) {
  if (key !== null) {
    if (value === null) saved.delete(key)
    else saved.set(key, value)
  } else {
    saved.clear()
  }
  for (const listener of listeners) listener({ key })
}

beforeEach(() => {
  store().clear()
  saved.clear()
})

describe('favourites store: actions', () => {
  it('add puts the newest first and ignores a repeat', () => {
    store().add('uk-001')
    store().add('eu-002')
    store().add('uk-001')
    expect(ids()).toEqual(['eu-002', 'uk-001'])
  })

  it('remove takes one out', () => {
    store().add('uk-001')
    store().add('eu-002')
    store().remove('uk-001')
    expect(ids()).toEqual(['eu-002'])
  })

  it('toggle saves and then removes', () => {
    store().toggle('uk-001')
    expect(ids()).toEqual(['uk-001'])
    store().toggle('uk-001')
    expect(ids()).toEqual([])
  })

  it('clear empties the list', () => {
    store().add('uk-001')
    store().add('eu-002')
    store().clear()
    expect(ids()).toEqual([])
  })

  it('keepOnly drops ids that are not in the data and keeps the order of the rest', () => {
    for (const id of ['a', 'gone', 'b', 'c']) store().add(id)
    store().keepOnly(['a', 'b', 'c', 'unsaved'])
    expect(ids()).toEqual(['c', 'b', 'a'])
  })

  it('logging out leaves favourites alone', () => {
    store().add('uk-001')
    useSessionStore.getState().logOut()
    expect(ids()).toEqual(['uk-001'])
  })
})

describe('favourites store: what is saved', () => {
  it('saves only the ids, under its own key, with version 1', () => {
    store().add('uk-001')
    store().add('eu-002')
    expect(stored()).toEqual({ state: { ids: ['eu-002', 'uk-001'] }, version: 1 })
  })

  it('reads the saved list back (round trip)', async () => {
    store().add('uk-001')
    store().add('eu-002')
    const copy = saved.get(FAVOURITES_KEY)!
    useFavouritesStore.setState({ ids: [] })
    saved.set(FAVOURITES_KEY, copy)
    await useFavouritesStore.persist.rehydrate()
    expect(ids()).toEqual(['eu-002', 'uk-001'])
  })

  it('cleans a hand-edited list on the way in', async () => {
    saved.set(FAVOURITES_KEY, JSON.stringify({ state: { ids: ['uk-001', 7, '', 'uk-001', 'eu-002'] }, version: 1 }))
    await useFavouritesStore.persist.rehydrate()
    expect(ids()).toEqual(['uk-001', 'eu-002'])
  })

  it('starts empty when the saved value has no list, or an unknown version', async () => {
    store().add('uk-001')
    saved.set(FAVOURITES_KEY, JSON.stringify({ state: { favourites: ['uk-001'] }, version: 1 }))
    await useFavouritesStore.persist.rehydrate()
    expect(ids()).toEqual([])

    store().add('uk-001')
    saved.set(FAVOURITES_KEY, JSON.stringify({ state: { ids: ['uk-001'] }, version: 0 }))
    await useFavouritesStore.persist.rehydrate()
    expect(ids()).toEqual([])
  })
})

describe('favourites store: other tabs', () => {
  it('listens for the browser storage event', () => {
    expect(listeners).toContain(syncFromOtherTabs)
  })

  it('picks up a list another tab saved', async () => {
    otherTabWrites(JSON.stringify({ state: { ids: ['eu-002', 'uk-001'] }, version: 1 }))
    await Promise.resolve()
    expect(ids()).toEqual(['eu-002', 'uk-001'])
  })

  it('picks up a removal and a Clear All in another tab', async () => {
    otherTabWrites(JSON.stringify({ state: { ids: ['eu-002', 'uk-001'] }, version: 1 }))
    otherTabWrites(JSON.stringify({ state: { ids: ['uk-001'] }, version: 1 }))
    await Promise.resolve()
    expect(ids()).toEqual(['uk-001'])
    otherTabWrites(JSON.stringify({ state: { ids: [] }, version: 1 }))
    await Promise.resolve()
    expect(ids()).toEqual([])
  })

  it('ignores a change to another key', async () => {
    store().add('uk-001')
    saved.set(FAVOURITES_KEY, JSON.stringify({ state: { ids: ['changed'] }, version: 1 }))
    otherTabWrites(JSON.stringify({ state: { isAuthenticated: false }, version: 0 }), 'session')
    await Promise.resolve()
    expect(ids()).toEqual(['uk-001'])
  })

  it('empties when storage is cleared in another tab', async () => {
    store().add('uk-001')
    otherTabWrites(null, null)
    await Promise.resolve()
    expect(ids()).toEqual([])
  })

  it('reading another tab’s change does not write it back', async () => {
    const value = JSON.stringify({ state: { ids: ['uk-001'] }, version: 1 })
    const setItem = vi.spyOn(window.localStorage, 'setItem')
    otherTabWrites(value)
    await Promise.resolve()
    expect(setItem).not.toHaveBeenCalled()
    setItem.mockRestore()
  })
})
