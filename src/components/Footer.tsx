import { PageContainer } from '@/components/PageContainer'
import { Tagline } from '@/components/Tagline'

export function Footer() {
  return (
    <footer className="border-t border-border py-8 text-ink fit:py-5">
      <PageContainer className="flex flex-wrap items-center justify-between gap-4">
        <Tagline className="font-serif text-[22px] leading-7" />
        {/* A narrow basis keeps it beside the tagline: a taller footer would shrink the gateway's photos. */}
        <p className="max-w-190 grow basis-100 text-xs text-muted">United Kingdom listings are from a Knight Frank brochure, October 2024. All other properties are fictional sample data. Asking prices and net income are shown in US dollars at fixed indicative exchange rates; each property page also shows the local currency.</p>
      </PageContainer>
    </footer>
  )
}
