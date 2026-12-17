import { useSessionStore } from '@/store/sessionStore'
import { Button } from '@/components/ui/button'

// Temporary stub: the real gateway arrives in slice 4.
export default function RegionsPage() {
  const logOut = useSessionStore((s) => s.logOut)
  return (
    <main className="flex flex-col items-start gap-4 p-12">
      <h1 className="font-serif text-4xl">Global Investment Opportunities</h1>
      <Button variant="secondary" onClick={logOut}>Log Out</Button>
    </main>
  )
}
