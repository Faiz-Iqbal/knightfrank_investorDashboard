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
const { COMPARE_KEY, syncCompareFromOtherTabs, useCompareStore } = await import('./compareStore')
const { FAVOURITES_KEY, useFavouritesStore } = await import('./favouritesStore')
const { useSessionStore } = await import('./sessionStore')

const store = () => useCompareStore.getState()
const ids = () => store().ids
const stored = () => JSON.parse(saved.get(COMPARE_KEY) ?? 'null') as unknown
const asStored = (list: unknown, version = 1) => JSON.stringify({ state: { ids: list }, version })

/** What another tab does: write storage, and the browser fires `storage` here. */
function otherTabWrites(value: string | null, key: string | null = COMPARE_KEY) {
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
  useFavouritesStore.getState().clear()
  saved.clear()
})

describe('compare store: actions', () => {
  it('add puts the newest last and ignores a repeat', () => {
    for (const id of ['uk-001', 'eu-002', 'uk-001']) store().add(id)
    expect(ids()).toEqual(['uk-001', 'eu-002'])
  })

  it('add refuses a fourth and keeps the first three', () => {
    for (const id of ['a', 'b', 'c', 'd']) store().add(id)
    expect(ids()).toEqual(['a', 'b', 'c'])
  })

  it('remove takes one out and keeps the order of the rest', () => {
    for (const id of ['a', 'b', 'c']) store().add(id)
    store().remove('b')
    expect(ids()).toEqual(['a', 'c'])
  })

  it('toggle removes from a full list, and a new one can then be added', () => {
    for (const id of ['a', 'b', 'c']) store().toggle(id)
    store().toggle('d')
    expect(ids()).toEqual(['a', 'b', 'c'])
    store().toggle('a')
    store().toggle('d')
    expect(ids()).toEqual(['b', 'c', 'd'])
  })

  it('clear empties the list', () => {
    store().add('a')
    store().clear()
    expect(ids()).toEqual([])
  })

  it('keepOnly drops ids that are not in the data and keeps the order of the rest', () => {
    for (const id of ['c', 'gone', 'a']) store().add(id)
    store().keepOnly(['a', 'b', 'c'])
    expect(ids()).toEqual(['c', 'a'])
  })

  it('logging out leaves the compare list alone', () => {
    store().add('uk-001')
    useSessionStore.getState().logOut()
    expect(ids()).toEqual(['uk-001'])
  })

  it('is separate from favourites', () => {
    store().add('uk-001')
    useFavouritesStore.getState().add('eu-002')
    expect(ids()).toEqual(['uk-001'])
    expect(useFavouritesStore.getState().ids).toEqual(['eu-002'])
  })
})

describe('compare store: what is saved', () => {
  it('saves only the ids, under its own key, with version 1', () => {
    store().add('uk-001')
    store().add('eu-002')
    expect(stored()).toEqual({ state: { ids: ['uk-001', 'eu-002'] }, version: 1 })
  })

  it('reads the saved list back (round trip)', async () => {
    store().add('uk-001')
    store().add('eu-002')
    const copy = saved.get(COMPARE_KEY)!
    useCompareStore.setState({ ids: [] })
    saved.set(COMPARE_KEY, copy)
    await useCompareStore.persist.rehydrate()
    expect(ids()).toEqual(['uk-001', 'eu-002'])
  })

  it('cleans a hand-edited list on the way in, to at most three ids', async () => {
    saved.set(COMPARE_KEY, asStored(['a', 7, '', 'a', 'b', 'c', 'd', 'e']))
    await useCompareStore.persist.rehydrate()
    expect(ids()).toEqual(['a', 'b', 'c'])
  })

  it('starts empty when the saved value has no list', async () => {
    store().add('uk-001')
    saved.set(COMPARE_KEY, JSON.stringify({ state: { compare: ['uk-001'] }, version: 1 }))
    await useCompareStore.persist.rehydrate()
    expect(ids()).toEqual([])
  })

  it('starts empty for an unknown version', async () => {
    store().add('uk-001')
    saved.set(COMPARE_KEY, asStored(['uk-001'], 0))
    await useCompareStore.persist.rehydrate()
    expect(ids()).toEqual([])
  })
})

describe('compare store: other tabs', () => {
  it('listens for the browser storage event', () => {
    expect(listeners).toContain(syncCompareFromOtherTabs)
  })

  it('picks up a change another tab made, without writing it back', async () => {
    const setItem = vi.spyOn(window.localStorage, 'setItem')
    otherTabWrites(asStored(['uk-001', 'eu-002']))
    await Promise.resolve()
    expect(ids()).toEqual(['uk-001', 'eu-002'])
    otherTabWrites(asStored(['eu-002']))
    await Promise.resolve()
    expect(ids()).toEqual(['eu-002'])
    expect(setItem).not.toHaveBeenCalled()
    setItem.mockRestore()
  })

  it('ignores a change to the favourites key', async () => {
    store().add('uk-001')
    // Storage now differs from memory, so a wrong re-read would show up here.
    saved.set(COMPARE_KEY, asStored(['changed']))
    otherTabWrites(asStored(['eu-002']), FAVOURITES_KEY)
    await Promise.resolve()
    expect(ids()).toEqual(['uk-001'])
  })

  it('empties when storage is cleared in another tab', async () => {
    store().add('uk-001')
    otherTabWrites(null, null)
    await Promise.resolve()
    expect(ids()).toEqual([])
  })
})
