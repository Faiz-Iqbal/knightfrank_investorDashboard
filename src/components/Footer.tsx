import { PageContainer } from '@/components/PageContainer'
import { Tagline } from '@/components/Tagline'

export function Footer() {
  return (
    <footer className="border-t border-border py-8 text-ink fit:py-5">
      <PageContainer className="flex flex-wrap items-center justify-between gap-4">
        <Tagline className="font-serif text-[22px] leading-7" />
        <p className="text-xs text-muted">United Kingdom listings are from a Knight Frank brochure, October 2024. All other properties are fictional sample data.</p>
      </PageContainer>
    </footer>
  )
}
