import cookieParser from 'cookie-parser'
import express, { type Router } from 'express'

import { errorHandler, notFoundHandler } from './middleware/error-handler.js'

interface AppDependencies {
  authRouter: Router
}

export const createApp = ({ authRouter }: AppDependencies) => {
  const app = express()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '32kb' }))
  app.use(cookieParser())

  app.get('/api/health', (_request, response) => {
    response.status(200).json({ status: 'ok' })
  })

  app.use('/api/auth', authRouter)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
