import { Navigate, Route, Routes } from 'react-router-dom'

import './App.css'
import { AppLayout } from './components/app-layout.js'
import { FullPageStatus } from './components/full-page-status.js'
import { ProtectedRoute, PublicOnlyRoute } from './components/route-guards.js'
import { homeForUser } from './features/auth/auth-redirect.js'
import { useAuth } from './features/auth/use-auth.js'
import { AuthLayout } from './pages/auth-layout.js'
import { DoctorPatientsPage } from './pages/doctor-patients-page.js'
import { LoginPage } from './pages/login-page.js'
import { PatientDashboardPage } from './pages/patient-dashboard-page.js'
import { RegisterPage } from './pages/register-page.js'

function RootRedirect() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <FullPageStatus message="Opening Sweety…" />
  }

  return <Navigate to={user ? homeForUser(user) : '/login'} replace />
}

function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="PATIENT" />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<PatientDashboardPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="DOCTOR" />}>
        <Route element={<AppLayout />}>
          <Route path="/doctor/patients" element={<DoctorPatientsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}

export default App
