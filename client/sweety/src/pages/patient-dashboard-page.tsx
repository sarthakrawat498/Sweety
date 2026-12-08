import { useAuth } from '../features/auth/use-auth.js'

export function PatientDashboardPage() {
  const { user } = useAuth()

  return (
    <main className="workspace">
      <section className="workspace-heading">
        <div>
          <p className="eyebrow">Patient dashboard</p>
          <h1>Good to see you, {user?.name.split(' ')[0]}.</h1>
          <p>Your reading entry and reports are coming in the next phase.</p>
        </div>
        <span className="role-badge">Patient access</span>
      </section>

      <section className="placeholder-grid" aria-label="Upcoming patient tools">
        <article className="placeholder-card">
          <span>01</span>
          <h2>Daily readings</h2>
          <p>Record fasting and after-meal glucose values.</p>
        </article>
        <article className="placeholder-card">
          <span>02</span>
          <h2>Reports</h2>
          <p>Review daily and monthly glucose patterns.</p>
        </article>
        <article className="placeholder-card">
          <span>03</span>
          <h2>Progress</h2>
          <p>See your monthly trend at a glance.</p>
        </article>
      </section>
    </main>
  )
}
