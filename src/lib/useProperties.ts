import { useEffect, useState } from 'react'
import type { Property } from '@/types/property'

// One shared promise: the JSON is fetched the first time any component asks,
// and every later call reuses the same result.
let cache: Promise<Property[]> | null = null

function loadProperties(): Promise<Property[]> {
  cache ??= import('@/data/properties.json')
    .then((m) => m.default as unknown as Property[])
    .catch((err: unknown) => {
      cache = null // let the next mount try again
      throw err
    })
  return cache
}

type State =
  | { status: 'loading'; properties: Property[] }
  | { status: 'ready'; properties: Property[] }
  | { status: 'error'; properties: Property[] }

export function useProperties(): State {
  const [state, setState] = useState<State>({ status: 'loading', properties: [] })

  useEffect(() => {
    let active = true
    loadProperties()
      .then((properties) => active && setState({ status: 'ready', properties }))
      .catch(() => active && setState({ status: 'error', properties: [] }))
    return () => {
      active = false
    }
  }, [])

  return state
}
