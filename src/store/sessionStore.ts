import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEMO_INVESTOR } from '@/data/demo-investor'

interface SessionState {
  isAuthenticated: boolean
  /** Returns true when the details match the demo investor. */
  logIn: (identifier: string, password: string) => boolean
  logOut: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      logIn: (identifier, password) => {
        const id = identifier.trim().toLowerCase()
        const idMatches = id === DEMO_INVESTOR.username || id === DEMO_INVESTOR.email
        const ok = idMatches && password === DEMO_INVESTOR.password
        if (ok) set({ isAuthenticated: true })
        return ok
      },
      logOut: () => set({ isAuthenticated: false }),
    }),
    {
      name: 'session',
      // Only the flag is saved. The password is never stored.
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated }),
    },
  ),
)
