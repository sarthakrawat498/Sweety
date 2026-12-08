import cookieParser from 'cookie-parser'
import express, { type Router } from 'express'

import { errorHandler, notFoundHandler } from './middleware/error-handler.js'

interface AppDependencies {
  authRouter: Router
  doctorRouter?: Router
  readingRouter?: Router
  reportRouter?: Router
}

export const createApp = ({
  authRouter,
  doctorRouter,
  readingRouter,
  reportRouter,
}: AppDependencies) => {
  const app = express()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '32kb' }))
  app.use(cookieParser())

  app.get('/api/health', (_request, response) => {
    response.status(200).json({ status: 'ok' })
  })

  app.use('/api/auth', authRouter)
  if (doctorRouter) {
    app.use('/api/doctor', doctorRouter)
  }
  if (readingRouter) {
    app.use('/api/readings', readingRouter)
  }
  if (reportRouter) {
    app.use('/api/reports', reportRouter)
  }
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
