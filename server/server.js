<<<<<<< HEAD
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectDB } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import documentRoutes from './routes/documentRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import statRoutes from './routes/statRoutes.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json({ limit: '25mb' }))
app.use(express.urlencoded({ extended: true, limit: '25mb' }))

// Root Route Information
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>DocuGen AI - Backend REST API Server</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: white; padding: 2.5rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); max-width: 500px; text-align: center; border: 1px solid #e2e8f0; }
          h1 { color: #6d28d9; margin-top: 0; }
          p { color: #64748b; line-height: 1.5; }
          .badge { background: #ecfdf5; color: #047857; padding: 0.25rem 0.75rem; border-radius: 9999px; font-weight: 600; font-size: 0.875rem; display: inline-block; margin-bottom: 1rem; }
          .btn { display: inline-block; background: #6d28d9; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; text-decoration: none; font-weight: 600; margin-top: 1rem; }
          .btn:hover { background: #5b21b6; }
          ul { text-align: left; background: #f1f5f9; padding: 1rem 1.5rem; border-radius: 0.5rem; font-size: 0.875rem; color: #334155; }
        </style>
      </head>
      <body>
        <div class="card">
          <span class="badge">● Backend Server Online</span>
          <h1>DocuGen AI REST API</h1>
          <p>The Node.js & Express REST API server is running on port <strong>5000</strong>.</p>
          <p><strong>Available API Endpoints:</strong></p>
          <ul>
            <li><code>GET /api/health</code> - Server Health</li>
            <li><code>POST /api/auth/signup</code> - Register User</li>
            <li><code>POST /api/auth/login</code> - Login User</li>
            <li><code>GET /api/documents</code> - User Documents</li>
            <li><code>POST /api/documents/generate</code> - AI Generator</li>
            <li><code>POST /api/ai/chat</code> - AI Chat Assistant</li>
          </ul>
          <p>To view the React Web Application UI, open the frontend app on port <strong>5173</strong>:</p>
          <a href="http://localhost:5173" class="btn">Open React Frontend App (Port 5173)</a>
        </div>
      </body>
    </html>
  `)
})

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'DocuGen AI Backend REST API Server',
  })
})

// Mount REST API Routes
app.use('/api/auth', authRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/stats', statRoutes)

// 404 Route handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API Endpoint not found' })
})

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err)
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : undefined,
  })
})

// Start Server
async function startServer() {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`[DocuGen AI Backend] Server running on http://localhost:${PORT}`)
  })
}

startServer()
=======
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
>>>>>>> ef67a559d50a3c52a65cba0cc4bb1ecd8033105a
