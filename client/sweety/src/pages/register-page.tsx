import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'

import { ApiError } from '../api/http.js'
import {
  registerFormSchema,
  type RegisterFormInput,
} from '../features/auth/auth.schemas.js'
import { useAuth } from '../features/auth/use-auth.js'

export function RegisterPage() {
  const { register: createAccount, isSubmitting } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (input) => {
    setFormError(null)
    try {
      await createAccount(input)
      navigate('/dashboard', { replace: true })
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        for (const field of ['name', 'email', 'password'] as const) {
          if (error.fields[field]) {
            setError(field, { message: error.fields[field] })
          }
        }
        setFormError(error.message)
        return
      }
      setFormError('Unable to create your account. Please try again.')
    }
  })

  return (
    <div className="auth-card">
      <div className="auth-heading">
        <p className="eyebrow">Get started</p>
        <h2>Create your patient account</h2>
        <p>It only takes a minute to begin tracking.</p>
      </div>

      {formError ? (
        <div className="form-alert" role="alert">
          {formError}
        </div>
      ) : null}

      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
          />
          {errors.name ? (
            <span className="field-error">{errors.name.message}</span>
          ) : null}
        </div>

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
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          <span className={errors.password ? 'field-error' : 'field-hint'}>
            {errors.password?.message ?? 'Use 8–72 characters.'}
          </span>
        </div>

        <button
          className="button button-primary button-wide"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}
