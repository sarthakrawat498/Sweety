import { useAuth } from '../features/auth/use-auth.js'

export function DoctorPatientsPage() {
  const { user } = useAuth()

  return (
    <main className="workspace">
      <section className="workspace-heading">
        <div>
          <p className="eyebrow">Doctor workspace</p>
          <h1>Welcome, {user?.name}.</h1>
          <p>
            Your assigned-patient reports will appear in a later frontend phase.
          </p>
        </div>
        <span className="role-badge role-badge-doctor">Doctor access</span>
      </section>

      <section className="empty-workspace">
        <div className="empty-icon" aria-hidden="true">
          +
        </div>
        <h2>Patient workspace is ready</h2>
        <p>
          The secure doctor API is connected; the patient directory UI is next.
        </p>
      </section>
    </main>
  )
}
