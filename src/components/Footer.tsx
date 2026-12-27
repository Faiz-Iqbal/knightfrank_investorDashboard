import { PageContainer } from '@/components/PageContainer'
import { Tagline } from '@/components/Tagline'

export function Footer() {
  return (
    <footer className="border-t border-border py-8 text-ink fit:py-5 paper:mt-1 paper:break-inside-avoid paper:pt-2 paper:pb-0">
      <PageContainer className="flex flex-wrap items-center justify-between gap-4 paper:block paper:px-0">
        <div className="paper:hidden">
          <Tagline className="font-serif text-[22px] leading-7" />
          {/* The same owner as "Rights and Use" in readme.md. */}
          <p className="pt-1 text-xs text-muted">© 2026 Mohammed Faiz. All rights reserved.</p>
        </div>
        {/* A narrow basis keeps it beside the tagline: a taller footer would shrink the gateway's photos. */}
        <p className="max-w-190 grow basis-100 text-xs text-muted paper:max-w-none paper:text-[10px]">United Kingdom listings are from a Knight Frank brochure, October 2024. All other properties are fictional sample data. Asking prices and net income are shown in US dollars at fixed indicative exchange rates; each property page also shows the local currency.</p>
      </PageContainer>
    </footer>
  )
}
