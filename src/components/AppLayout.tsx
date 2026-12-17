import { Outlet } from 'react-router'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'

// Shared frame for every logged-in page.
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
