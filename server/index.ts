import { createApp } from './app'
import { createJobRepository } from './jobs/jobRepository'

const port = Number(process.env.PORT) || 3000

await createJobRepository(['jobs/short.json', 'jobs/long.json', 'jobs/bad.json'])

createApp().listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`)
})
