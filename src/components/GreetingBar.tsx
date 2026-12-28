import { PageContainer } from '@/components/PageContainer'
import { SnowButton } from '@/components/SnowButton'
import { DEMO_INVESTOR } from '@/data/demo-investor'
import { UNOFFICIAL_LINE } from '@/data/notice'

// Black bar under the header on every signed-in page. Never red text on black (poor contrast).
// Anything focusable added here gets a white outline, because the default black one would vanish.
export function GreetingBar() {
  return (
    <div className="bg-primary text-sm text-white paper:hidden [&_:focus-visible]:outline-white">
      <PageContainer className="flex h-11 items-center gap-4">
        <p className="shrink-0">Hi, {DEMO_INVESTOR.name}</p>
        {/* Two short lines on a phone, so the bar keeps its height. */}
        <p className="ml-auto text-right text-xs leading-4 max-sm:max-w-40">{UNOFFICIAL_LINE}</p>
        <SnowButton />
      </PageContainer>
    </div>
  )
}
