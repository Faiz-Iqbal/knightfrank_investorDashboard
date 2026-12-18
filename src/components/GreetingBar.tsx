import { DEMO_INVESTOR } from '@/data/demo-investor'

// Black bar under the header on every signed-in page. Never red text on black (poor contrast).
// Anything focusable added here gets a white outline, because the default black one would vanish.
export function GreetingBar() {
  return (
    <div className="flex h-11 items-center bg-primary px-6 text-sm text-white md:px-20 [&_:focus-visible]:outline-white">
      <p>Hi, {DEMO_INVESTOR.name}</p>
    </div>
  )
}
