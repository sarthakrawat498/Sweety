import type { PublicUser } from '../modules/auth/auth.types.js'

declare module 'express-serve-static-core' {
  interface Request {
    authUser?: PublicUser
  }
}
