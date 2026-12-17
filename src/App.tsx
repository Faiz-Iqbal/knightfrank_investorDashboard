import { Button } from '@/components/ui/button'

// Slice 1 check page: proves tokens, fonts and square components. Replaced in slice 3.
export default function App() {
  return (
    <main className="p-12 flex flex-col gap-6">
      <h1 className="font-serif text-5xl">Setup Check<span className="text-kf-red">.</span></h1>
      <p className="text-muted">Inter body text, 58,000 sqm, 6.6%.</p>
      <div className="flex gap-3">
        <span className="size-16 bg-kf-green" />
        <span className="size-16 bg-kf-red" />
        <span className="size-16 bg-surface border border-border" />
      </div>
      <div className="flex gap-3">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="text">Text Only</Button>
      </div>
    </main>
  )
}
