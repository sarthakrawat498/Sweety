import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import { useAuth } from '../features/auth/use-auth.js'

export function AppLayout() {
  const { user, logout, isSubmitting } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      // The current session stays visible so the user can retry safely.
    }
  }

  return (
    <div className="app-frame">
      <header className="app-header">
        <NavLink
          className="brand"
          to={user.role === 'DOCTOR' ? '/doctor/patients' : '/dashboard'}
        >
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <span>Sweety</span>
        </NavLink>

        <nav aria-label="Main navigation">
          <NavLink
            to={user.role === 'DOCTOR' ? '/doctor/patients' : '/dashboard'}
          >
            {user.role === 'DOCTOR' ? 'Patients' : 'Dashboard'}
          </NavLink>
        </nav>

        <div className="profile-menu">
          <div>
            <strong>{user.name}</strong>
            <span>{user.role === 'DOCTOR' ? 'Doctor' : 'Patient'}</span>
          </div>
          <button
            className="button button-quiet"
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleLogout()}
          >
            Log out
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
