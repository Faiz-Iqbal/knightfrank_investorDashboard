import { ChevronDown, Globe, Heart, LogOut, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { IconLabel } from '@/components/IconLabel'
import { Logo } from '@/components/Logo'
import { PageContainer } from '@/components/PageContainer'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/store/sessionStore'

// Every header control: icon and label together, icon only under 640px with a 44px touch target.
const navControl = 'flex min-h-11 min-w-11 items-center justify-center gap-2 py-1.5 sm:min-h-0 sm:min-w-0'

export function Header() {
  const logOut = useSessionStore((s) => s.logOut)
  const onRegions = useLocation().pathname.startsWith('/region')
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close the account menu on Escape or a click elsewhere.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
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
    <header id="site-header" className="border-b border-border bg-white py-4 text-ink">
      <PageContainer className="flex flex-wrap items-center justify-between gap-4">
      <Link to="/regions" aria-label="Knight Frank, regions">
        <Logo variant="red" />
      </Link>

      <nav aria-label="Primary" className="flex items-center gap-2 text-sm sm:gap-8">
        <Link
          to="/regions"
          aria-current={onRegions ? 'page' : undefined}
          title="Regions"
          className={cn(navControl, 'border-b-2 border-transparent', onRegions && 'border-primary font-semibold')}
        >
          <IconLabel icon={Globe} label="Regions" collapse />
        </Link>

        {/* Not built in this phase: shown so the layout matches the design */}
        <span aria-disabled="true" title="Favourites" className={cn(navControl, 'text-muted')}>
          <IconLabel icon={Heart} label="Favourites" collapse />
        </span>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="true"
            onClick={() => setOpen((o) => !o)}
            title="Account"
            className={navControl}
          >
            <IconLabel icon={UserRound} label="Account" collapse />
            <ChevronDown className="hidden size-4 lg:block" strokeWidth={1.5} aria-hidden="true" />
          </button>
          {open && (
            <div className="absolute right-0 top-full z-10 mt-2 min-w-40 border border-border bg-white text-ink">
              <button
                type="button"
                onClick={logOut}
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm hover:bg-surface"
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
