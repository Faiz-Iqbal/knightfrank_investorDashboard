import { PageContainer } from '@/components/PageContainer'
import { SnowButton } from '@/components/SnowButton'
import { DEMO_INVESTOR } from '@/data/demo-investor'

// Black bar under the header on every signed-in page. Never red text on black (poor contrast).
// Anything focusable added here gets a white outline, because the default black one would vanish.
export function GreetingBar() {
  return (
    <div className="bg-primary text-sm text-white paper:hidden [&_:focus-visible]:outline-white">
      <PageContainer className="flex h-11 items-center justify-between">
        <p>Hi, {DEMO_INVESTOR.name}</p>
        <SnowButton />
      </PageContainer>
    </div>
  )
}
