import { config } from 'dotenv'
import { z } from 'zod'

config({ path: new URL('../../../.env', import.meta.url), quiet: true })

const envSchema = z.object({
  APP_TIMEZONE: z.string().min(1).default('Asia/Kolkata'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required.'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must contain at least 32 characters.'),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
})

export const env = envSchema.parse(process.env)
