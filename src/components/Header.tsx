import { ChevronDown, Columns3, Globe, Heart, LogOut, Moon, Settings, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { IconLabel } from '@/components/IconLabel'
import { Logo } from '@/components/Logo'
import { PageContainer } from '@/components/PageContainer'
import { cn } from '@/lib/utils'
import { useCompareStore } from '@/store/compareStore'
import { useFavouritesStore } from '@/store/favouritesStore'
import { useSessionStore } from '@/store/sessionStore'

// Every header control: icon and label together, icon only under 640px with a 44px touch target.
// All share a 2px bottom border (transparent unless active or hovered), so they are the same height.
const navControl =
  'flex min-h-11 min-w-11 items-center justify-center gap-2 border-b-2 border-transparent py-1.5 transition-colors sm:min-h-0 sm:min-w-0'
// Hover and pressed for the controls that are not the current page.
const navHover = 'hover:border-border-strong active:text-muted'

const menuItem =
  'flex w-full items-center gap-2 px-4 py-3 text-left text-sm transition-colors hover:bg-surface max-lg:min-h-11'
const placeholders = [
  { icon: UserRound, label: 'Profile' },
  { icon: Settings, label: 'Settings' },
  { icon: Moon, label: 'Dark Mode' },
]

export function Header() {
  const logOut = useSessionStore((s) => s.logOut)
  const { pathname } = useLocation()
  const onRegions = pathname.startsWith('/region')
  const onFavourites = pathname === '/favourites'
  const onCompare = pathname === '/compare'
  const savedCount = useFavouritesStore((s) => s.ids.length)
  const comparedCount = useCompareStore((s) => s.ids.length)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLButtonElement>(null)

  // Close the account menu on Escape or a click elsewhere.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      accountRef.current?.focus()
    }
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  return (
    // The id lets the assistant's mobile sheet start just below the header.
    <header id="site-header" className="border-b border-border bg-white py-4 text-ink paper:hidden">
      <PageContainer className="flex flex-wrap items-center justify-between gap-4">
      <Link to="/regions" aria-label="Knight Frank, regions">
        <Logo variant="red" />
      </Link>

      <nav aria-label="Primary" className="flex items-center gap-2 text-sm sm:gap-8">
        <Link
          to="/regions"
          aria-current={onRegions ? 'page' : undefined}
          title="Regions"
          className={cn(navControl, onRegions ? 'border-primary font-semibold' : navHover)}
        >
          <IconLabel icon={Globe} label="Regions" collapse />
        </Link>

        {/* The count is shown even at 0, so the item keeps its width; screen readers hear "Favourites, 3 saved". */}
        <Link
          to="/favourites"
          aria-current={onFavourites ? 'page' : undefined}
          title="Favourites"
          className={cn(navControl, onFavourites ? 'border-primary font-semibold' : navHover)}
        >
          <IconLabel icon={Heart} label="Favourites" collapse />
          <span aria-hidden="true" className="whitespace-nowrap tabular-nums">
            {savedCount}
          </span>
          <span className="sr-only">, {savedCount} saved</span>
        </Link>

        <Link
          to="/compare"
          aria-current={onCompare ? 'page' : undefined}
          title="Compare"
          className={cn(navControl, onCompare ? 'border-primary font-semibold' : navHover)}
        >
          <IconLabel icon={Columns3} label="Compare" collapse />
          <span aria-hidden="true" className="whitespace-nowrap tabular-nums">
            {comparedCount}
          </span>
          <span className="sr-only">, {comparedCount} added</span>
        </Link>

        <div ref={menuRef} className="relative">
          <button
            ref={accountRef}
            type="button"
            aria-expanded={open}
            aria-haspopup="true"
            onClick={() => setOpen((o) => !o)}
            title="Account"
            className={cn(navControl, navHover)}
          >
            <IconLabel icon={UserRound} label="Account" collapse />
            {/* The transition is only present while open, so turning back on close is instant like the menu. */}
            <ChevronDown
              className={cn(
                'hidden size-4 lg:block',
                open && 'rotate-180 transition-transform duration-(--motion-base) ease-enter',
              )}
              aria-hidden="true"
            />
          </button>
          {open && (
            <div className="absolute right-0 top-full z-10 mt-2 min-w-40 animate-menu-down border border-border bg-white text-ink">
              {/* Prototype placeholders: they look and press like items but do nothing. */}
              {placeholders.map(({ icon, label }) => (
                <button key={label} type="button" className={cn(menuItem, 'active:bg-border')}>
                  <IconLabel icon={icon} label={label} />
                </button>
              ))}
              <div role="separator" className="border-t border-border" />
              {/* Red on stone is 4.0:1, so pressed turns the text ink on the ivory instead. */}
              <button
                type="button"
                onClick={logOut}
                className={cn(menuItem, 'text-kf-red active:text-ink')}
              >
                <IconLabel icon={LogOut} label="Log Out" />
              </button>
            </div>
          )}
        </div>
      </nav>
      </PageContainer>
    </header>
  )
}
