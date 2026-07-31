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

import { generateRouter } from './src/routes/generate.js'
import { exportRouter } from './src/routes/export.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000

// =======================
// Middleware
// =======================
app.use(cors())

app.use(express.json({
  limit: '25mb'
}))

app.use(express.urlencoded({
  extended: true,
  limit: '25mb'
}))

// =======================
// Root Route
// =======================
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>DocuGen AI Backend</title>
<style>
body{
font-family:Arial,sans-serif;
display:flex;
justify-content:center;
align-items:center;
height:100vh;
background:#f5f5f5;
margin:0;
}
.card{
background:white;
padding:40px;
border-radius:12px;
box-shadow:0 4px 10px rgba(0,0,0,.1);
text-align:center;
max-width:600px;
}
h1{
color:#6d28d9;
}
ul{
text-align:left;
}
a{
display:inline-block;
margin-top:20px;
padding:10px 18px;
background:#6d28d9;
color:white;
text-decoration:none;
border-radius:8px;
}
</style>
</head>

<body>

<div class="card">

<h1>DocuGen AI Backend</h1>

<p>Server is running successfully.</p>

<h3>Available APIs</h3>

<ul>
<li>GET /api/health</li>
<li>POST /api/auth/signup</li>
<li>POST /api/auth/login</li>
<li>GET /api/documents</li>
<li>POST /api/documents/generate</li>
<li>POST /api/ai/chat</li>
<li>POST /api/generate</li>
<li>POST /api/export</li>
</ul>

<a href="http://localhost:5173">
Open React Frontend
</a>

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
    timestamp: new Date().toISOString()
  })
})

// =======================
// Routes
// =======================
app.use('/api/auth', authRoutes)

app.use('/api/documents', documentRoutes)

app.use('/api/ai', aiRoutes)

app.use('/api/stats', statRoutes)

<<<<<<< HEAD
app.use('/api/generate', generateRouter)

app.use('/api/export', exportRouter)

// =======================
// 404
// =======================
app.use('/api/*', (req, res) => {
  res.status(404).json({
    message: 'API Endpoint not found'
  })
})

// =======================
// Error Handler
// =======================
app.use((err, req, res, next) => {
  console.error(err)

  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error'
  })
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
=======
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
>>>>>>> f1a86e4b3cf751f4a3f6257f62b562e54abbb2c6
