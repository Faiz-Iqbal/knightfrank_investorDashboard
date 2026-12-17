import { Outlet } from 'react-router'
import { Logo } from '@/components/Logo'
import { Tagline } from '@/components/Tagline'

// Shared by /login and /login/verify. It stays mounted when you move between the two steps,
// so the photo is not reloaded. Only the <Outlet /> (the form area) changes.
export function AuthLayout() {
  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      {/* Cover photo: decorative (the page has its own text), so empty alt. One image, two shapes:
          a banner above the form below lg, and the left half of the page from lg up. */}
      <div className="relative h-40 bg-kf-green sm:h-[220px] lg:h-auto">
        <img src="/images/login-cover.webp" alt="" className="absolute inset-0 size-full object-cover" />
      </div>

      <main className="flex flex-col justify-between gap-12 px-6 py-8 sm:px-12 lg:px-20">
        <Logo className="h-8 self-start" />

        <Outlet />

        <footer className="flex flex-col gap-1 text-kf-green">
          <Tagline className="font-serif text-xl" />
          <p className="text-sm text-muted">Partnership. Integrity. Prosperity.</p>
        </footer>
      </main>
    </div>
  )
}
