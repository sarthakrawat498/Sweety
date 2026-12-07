import { createApp } from './app.js'
import { env } from './config/env.js'
import { createProductionAuthRouter } from './modules/auth/auth.module.js'

const app = createApp({ authRouter: createProductionAuthRouter() })

app.listen(env.PORT, () => {
  console.log(`Sweety API listening on http://localhost:${env.PORT}`)
})
