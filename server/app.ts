import express from 'express'

/** Creates the Express application without binding a port. */
export function createApp() {
  const app = express()

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  return app
}
