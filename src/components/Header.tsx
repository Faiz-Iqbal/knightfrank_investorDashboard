import { ChevronDown, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Logo } from '@/components/Logo'
import { DEMO_INVESTOR } from '@/data/demo-investor'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/store/sessionStore'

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
    <header className="flex flex-wrap items-center justify-between gap-4 bg-kf-green px-6 py-4 text-white md:px-20">
      <Link to="/regions" aria-label="Knight Frank, regions">
        <Logo variant="white" />
      </Link>

      <nav aria-label="Primary" className="flex flex-wrap items-center gap-8 text-sm">
        <Link
          to="/regions"
          aria-current={onRegions ? 'page' : undefined}
          className={cn('border-b-2 border-transparent py-1.5', onRegions && 'border-white font-semibold')}
        >
          Regions
        </Link>

        {/* Not built in this phase: shown so the layout matches the design */}
        <span aria-disabled="true" className="py-1.5 text-white/60">
          Favourites
        </span>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="true"
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 py-1.5"
          >
            <User className="size-[18px]" aria-hidden="true" />
            {DEMO_INVESTOR.name}
            <ChevronDown className="size-4" aria-hidden="true" />
          </button>
          {open && (
            <div className="absolute right-0 top-full z-10 mt-2 min-w-40 border border-border bg-white text-ink">
              <button type="button" onClick={logOut} className="w-full px-4 py-3 text-left text-sm hover:bg-surface">
                Log Out
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
