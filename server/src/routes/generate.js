import { Router } from 'express'
import { upload } from '../middleware/upload.js'
import { extractText } from '../services/fileParser.js'
import { generateDocument } from '../services/aiService.js'
import { DOC_TYPES } from '../config/docTypes.js'

export const generateRouter = Router()

// Accepts either:
//  - multipart/form-data with a "file" field (upload flow), or
//  - JSON/form body with "rawText" (paste-text flow)
// Both need a "type" field matching one of DOC_TYPES.
generateRouter.post('/', upload.single('file'), async (req, res) => {
  try {
    const type = req.body.type
    if (!type || !DOC_TYPES.includes(type)) {
      return res.status(400).json({ error: `type must be one of: ${DOC_TYPES.join(', ')}` })
    }

    let rawText = req.body.rawText || ''
    let fileName = req.body.fileName

    if (req.file) {
      rawText = await extractText(req.file.buffer, req.file.originalname)
      fileName = req.file.originalname
    }

    if (!rawText.trim()) {
      return res.status(400).json({ error: 'No content to work with - upload a file or provide rawText.' })
    }

    const document = await generateDocument({ type, rawText, fileName })
    res.json(document)
  } catch (err) {
    console.error('generate route error:', err)
    res.status(500).json({ error: 'Failed to generate document', detail: err.message })
  }
})
