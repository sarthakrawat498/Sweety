import { createApp } from './app.js'
import { env } from './config/env.js'
import { createProductionAuthModule } from './modules/auth/auth.module.js'
import { createProductionDoctorRouter } from './modules/doctors/doctor.module.js'
import { createProductionReadingRouter } from './modules/readings/reading.module.js'
import { createProductionReportRouter } from './modules/reports/report.module.js'

const auth = createProductionAuthModule()
const app = createApp({
  authRouter: auth.router,
  doctorRouter: createProductionDoctorRouter(auth),
  readingRouter: createProductionReadingRouter(auth),
  reportRouter: createProductionReportRouter(auth),
})

app.listen(env.PORT, () => {
  console.log(`Sweety API listening on http://localhost:${env.PORT}`)
})
