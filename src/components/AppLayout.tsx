import { Outlet } from 'react-router'
import { Footer } from '@/components/Footer'
import { GreetingBar } from '@/components/GreetingBar'
import { Header } from '@/components/Header'

// Shared frame for every logged-in page. On paper it is a plain block: a flex column does not break
// cleanly across printed pages.
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col paper:block paper:min-h-0">
      <Header />
      <GreetingBar />
      <div className="flex flex-1 flex-col paper:block">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
