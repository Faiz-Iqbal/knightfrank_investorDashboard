import { Tagline } from '@/components/Tagline'

export function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-6 py-8 text-kf-green fit:py-5 md:px-20">
      <Tagline className="font-serif text-[22px] leading-7" />
      <p className="text-xs text-muted">UK listings are from a Knight Frank brochure, October 2024. All other properties are fictional sample data.</p>
    </footer>
  )
}
