import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'

import authRoutes from './routes/authRoutes.js'
import documentRoutes from './routes/documentRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import statRoutes from './routes/statRoutes.js'

import { generateRouter } from './src/routes/generate.js'
import { exportRouter } from './src/routes/export.js'

const app = express()
const PORT = process.env.PORT || 5000

// =======================
// Middleware
// =======================
app.use(cors())
app.use(express.json({ limit: '25mb' }))
app.use(express.urlencoded({ extended: true, limit: '25mb' }))

// =======================
// Root Route
// =======================
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>DocuGen AI - Backend REST API Server</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: white; padding: 2.5rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); max-width: 520px; text-align: center; border: 1px solid #e2e8f0; }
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
          <p>The Node.js & Express REST API server is running on port <strong>${PORT}</strong>.</p>
          <p><strong>Available API Endpoints:</strong></p>
          <ul>
            <li><code>GET /api/health</code> - Server Health</li>
            <li><code>POST /api/auth/signup</code> - Register User</li>
            <li><code>POST /api/auth/login</code> - Login User</li>
            <li><code>GET /api/documents</code> - User Documents</li>
            <li><code>POST /api/ai/chat</code> - AI Chat Assistant</li>
            <li><code>POST /api/generate</code> - AI Document Generation (real Gemini/OpenAI, file upload)</li>
            <li><code>POST /api/export/pdf</code> - PDF Export (PDFKit)</li>
          </ul>
          <p>To view the React Web Application UI, open the frontend app on port <strong>5173</strong>:</p>
          <a href="http://localhost:5173" class="btn">Open React Frontend App (Port 5173)</a>
        </div>
      </body>
    </html>
  `)
})

// =======================
// Health Check
// =======================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    provider: process.env.AI_PROVIDER || 'openai',
    timestamp: new Date().toISOString(),
    service: 'DocuGen AI Backend REST API Server',
  })
})

// =======================
// Routes
// =======================
// Auth, documents, chat, stats - Member 2 & 3's routes (DB/auth backed)
app.use('/api/auth', authRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/stats', statRoutes)

// AI document generation + PDF export - Member 4's routes (real AI, Multer, PDFKit)
app.use('/api/generate', generateRouter)
app.use('/api/export', exportRouter)

// =======================
// 404
// =======================
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API Endpoint not found' })
})

// =======================
// Error Handler
// =======================
// Multer errors (bad file type, too large) and general errors both land here
app.use((err, req, res, next) => {
  console.error('[Server Error]', err)
  if (err.message && err.message.includes('Unsupported file type')) {
    return res.status(400).json({ error: err.message })
  }
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' })
})

// =======================
// Start Server
// =======================
async function startServer() {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`🚀 DocuGen AI Backend running at:`)
      console.log(`http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Database connection failed')
    console.error(error)
    process.exit(1)
  }
}

startServer()