import { z } from 'zod'

const email = z
  .string()
  .trim()
  .email('Please enter a valid email address.')
  .max(320, 'Email must be 320 characters or fewer.')

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password must be 72 characters or fewer.')

export const loginFormSchema = z.object({
  email,
  password: z
    .string()
    .min(1, 'Please enter your password.')
    .max(72, 'Password must be 72 characters or fewer.'),
})

export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(120, 'Name must be 120 characters or fewer.'),
  email,
  password,
})

export type LoginFormInput = z.infer<typeof loginFormSchema>
export type RegisterFormInput = z.infer<typeof registerFormSchema>
