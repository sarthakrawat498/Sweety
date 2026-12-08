import { Navigate, Outlet } from 'react-router-dom'

import { homeForUser } from '../features/auth/auth-redirect.js'
import type { UserRole } from '../features/auth/auth.types.js'
import { useAuth } from '../features/auth/use-auth.js'
import { FullPageStatus } from './full-page-status.js'

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <FullPageStatus message="Checking your session…" />
  }

  return user ? <Navigate to={homeForUser(user)} replace /> : <Outlet />
}

export function ProtectedRoute({ role }: { role: UserRole }) {
  const { user, isLoading, sessionError, refreshSession } = useAuth()

  if (isLoading) {
    return <FullPageStatus message="Loading your workspace…" />
  }

  if (sessionError) {
    return (
      <FullPageStatus
        title="We couldn't load your session"
        message="Check that the Sweety API is running, then try again."
        actionLabel="Try again"
        onAction={() => void refreshSession()}
      />
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== role) {
    return <Navigate to={homeForUser(user)} replace />
  }

  return <Outlet />
}
