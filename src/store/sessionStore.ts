import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { isCodeCorrect, isPasswordCorrect } from '@/lib/demoAuth'

interface SessionState {
  /** Fully signed in. Saved, so a refresh keeps you in. */
  isAuthenticated: boolean
  /** Step one done, waiting for the code. Never saved, so a refresh starts again at the password. */
  passwordPassed: boolean
  /** Step one. Returns true when the details match the demo investor. */
  submitPassword: (identifier: string, password: string) => boolean
  /** Step two. Only works after step one. Returns true when the code is right. */
  submitCode: (code: string) => boolean
  /** Goes back to step one. */
  backToPassword: () => void
  logOut: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      passwordPassed: false,
      submitPassword: (identifier, password) => {
        const ok = isPasswordCorrect(identifier, password)
        if (ok) set({ passwordPassed: true })
        return ok
      },
      submitCode: (code) => {
        const ok = get().passwordPassed && isCodeCorrect(code)
        if (ok) set({ isAuthenticated: true, passwordPassed: false })
        return ok
      },
      backToPassword: () => set({ passwordPassed: false }),
      logOut: () => set({ isAuthenticated: false, passwordPassed: false }),
    }),
    {
      name: 'session',
      // Only the signed-in flag is saved. Never the password, the code or passwordPassed.
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated }),
    },
  ),
)
