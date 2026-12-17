import { Navigate, Route, Routes } from 'react-router'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import LoginPage from '@/pages/LoginPage'
import RegionPlaceholderPage from '@/pages/RegionPlaceholderPage'
import RegionsPage from '@/pages/RegionsPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/regions" element={<RegionsPage />} />
        <Route path="/region/:slug" element={<RegionPlaceholderPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/regions" replace />} />
    </Routes>
  )
}
