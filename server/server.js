import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { generateRouter } from './src/routes/generate.js'
import { exportRouter } from './src/routes/export.js'

const app = express()

app.use(cors())
app.use(express.json({ limit: '2mb' })) // for /api/export/pdf, which takes a JSON document body

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', provider: process.env.AI_PROVIDER || 'openai' })
})

app.use('/api/generate', generateRouter)
app.use('/api/export', exportRouter)

// Multer errors (bad file type, too large) land here instead of crashing
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: err.message })
  }
  next()
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`docugen-ai server running on http://localhost:${PORT}`)
})
