import { Router } from 'express'
import { streamDocumentPdf } from '../services/pdfService.js'

export const exportRouter = Router()

// Body: the document object returned by POST /api/generate
// (title, type, sections, wordCount, pages)
exportRouter.post('/pdf', (req, res) => {
  const doc = req.body

  if (!doc || !doc.title || !Array.isArray(doc.sections)) {
    return res.status(400).json({ error: 'Request body must be a document with title + sections.' })
  }

  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="${doc.title.replace(/[^a-z0-9-_ ]/gi, '_')}.pdf"`)

  streamDocumentPdf(doc, res)
})
