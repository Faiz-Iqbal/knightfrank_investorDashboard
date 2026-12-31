import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/AppLayout'
import { AuthLayout } from '@/components/AuthLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { WelcomeGate } from '@/components/WelcomeGate'
import ComparePage from '@/pages/ComparePage'
import FavouritesPage from '@/pages/FavouritesPage'
import LoginPage from '@/pages/LoginPage'
import PropertyDetailPage from '@/pages/PropertyDetailPage'
import RegionDashboardPage from '@/pages/RegionDashboardPage'
import RegionsPage from '@/pages/RegionsPage'
import VerifyPage from '@/pages/VerifyPage'
import WelcomePage from '@/pages/WelcomePage'

export default function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<WelcomePage />} />
      <Route element={<WelcomeGate />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/verify" element={<VerifyPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/regions" element={<RegionsPage />} />
          <Route path="/region/:slug" element={<RegionDashboardPage />} />
          <Route path="/property/:id" element={<PropertyDetailPage />} />
          <Route path="/favourites" element={<FavouritesPage />} />
          <Route path="/compare" element={<ComparePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/regions" replace />} />
    </Routes>
  )
}
