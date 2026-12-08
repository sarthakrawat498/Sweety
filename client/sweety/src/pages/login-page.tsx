import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'

import { ApiError } from '../api/http.js'
import { homeForUser } from '../features/auth/auth-redirect.js'
import {
  loginFormSchema,
  type LoginFormInput,
} from '../features/auth/auth.schemas.js'
import { useAuth } from '../features/auth/use-auth.js'

export function LoginPage() {
  const { login, isSubmitting } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormInput>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (input) => {
    setFormError(null)
    try {
      const user = await login(input)
      navigate(homeForUser(user), { replace: true })
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        if (error.fields.email) {
          setError('email', { message: error.fields.email })
        }
        if (error.fields.password) {
          setError('password', { message: error.fields.password })
        }
        setFormError(error.message)
        return
      }
      setFormError('Unable to log in. Please try again.')
    }
  })

  return (
    <div className="auth-card">
      <div className="auth-heading">
        <p className="eyebrow">Welcome back</p>
        <h2>Log in to Sweety</h2>
        <p>Use your patient or doctor account.</p>
      </div>

      {formError ? (
        <div className="form-alert" role="alert">
          {formError}
        </div>
      ) : null}

      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email ? (
            <span className="field-error">{errors.email.message}</span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          {errors.password ? (
            <span className="field-error">{errors.password.message}</span>
          ) : null}
        </div>

        <button
          className="button button-primary button-wide"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="auth-switch">
        New to Sweety? <Link to="/register">Create a patient account</Link>
      </p>
    </div>
  )
}
