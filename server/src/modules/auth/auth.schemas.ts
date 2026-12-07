import { z } from 'zod'

const emailSchema = z
  .string()
  .trim()
  .email('Please enter a valid email address.')
  .max(320, 'Email must be 320 characters or fewer.')

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password must be 72 characters or fewer.')

export const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(120, 'Name must be 120 characters or fewer.'),
  email: emailSchema,
  password: passwordSchema,
})

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z
    .string()
    .min(1, 'Please enter your password.')
    .max(72, 'Password must be 72 characters or fewer.'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
