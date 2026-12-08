import { Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <main className="auth-page">
      <section className="auth-intro" aria-labelledby="auth-brand-title">
        <div>
          <span className="brand-mark brand-mark-light" aria-hidden="true">
            S
          </span>
          <p className="eyebrow">Blood glucose, made clearer</p>
          <h1 id="auth-brand-title">Small readings. Better conversations.</h1>
          <p>
            Keep your daily glucose history in one calm place and share progress
            securely with your assigned doctor.
          </p>
        </div>
        <blockquote>
          “Consistency is easier when the tools stay out of your way.”
        </blockquote>
      </section>
      <section className="auth-panel">
        <Outlet />
      </section>
    </main>
  )
}
