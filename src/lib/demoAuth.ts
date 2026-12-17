import { DEMO_INVESTOR } from '@/data/demo-investor'

// Pure checks, kept out of the store so they are easy to test. Demo only: not real security.

/** The username or email, in any case, with the demo password. */
export function isPasswordCorrect(identifier: string, password: string): boolean {
  const id = identifier.trim().toLowerCase()
  const idMatches = id === DEMO_INVESTOR.username || id === DEMO_INVESTOR.email
  return idMatches && password === DEMO_INVESTOR.password
}

/** Exactly the 6 demo digits. No trimming, so " 482913" is wrong. */
export function isCodeCorrect(code: string): boolean {
  return code === DEMO_INVESTOR.authenticatorCode
}

/** Keeps only 0 to 9, for typing and pasting into the code field. */
export function digitsOnly(text: string): string {
  return text.replace(/\D/g, '')
}
