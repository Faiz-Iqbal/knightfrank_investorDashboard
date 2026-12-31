import { Outlet, useLocation } from 'react-router'
import { FadeInImage } from '@/components/FadeInImage'
import { Logo } from '@/components/Logo'
import { Tagline } from '@/components/Tagline'
import { UnofficialNotice } from '@/components/UnofficialNotice'

// Shared by /login and /login/verify. It stays mounted when you move between the two steps,
// so the photo is not reloaded. Only the <Outlet /> (the form area) changes.
export function AuthLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-screen flex-col">
      <UnofficialNotice />
      <div className="grid flex-1 grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
        {/* Cover photo: decorative (the page has its own text), so empty alt. One image, two shapes:
            a banner above the form below lg, and the left half of the page from lg up. Ivory shows while it loads. */}
        <div className="relative h-40 bg-surface sm:h-[220px] lg:h-auto">
          <FadeInImage src="/images/login-cover.webp" alt="" className="absolute inset-0 size-full object-cover" />
        </div>

        <main className="flex flex-col justify-between gap-12 px-6 py-8 sm:px-12 lg:gap-16 lg:px-20">
          <Logo className="h-8 self-start" />

          {/* Keyed by path, so moving between the two steps mounts a fresh wrapper and only the form area
              fades in (opacity only); the photo, logo and footer stay as they are. A flex column, so the
              page's own self-center still centres it, exactly as before the wrapper. */}
          <div key={pathname} className="flex animate-fade-in flex-col">
            <Outlet />
          </div>

          <footer className="flex flex-col gap-1 text-ink">
            <Tagline className="font-serif text-xl" />
            <p className="text-sm text-muted">Partnership. Integrity. Prosperity.</p>
          </footer>
        </main>
      </div>
    </div>
  )
}
