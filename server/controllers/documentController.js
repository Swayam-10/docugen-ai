import { Document } from '../models/Document.js'

export const TYPE_SECTIONS = {
  'Meeting Minutes': ['Context & Attendees', 'Discussion Summary', 'Decisions Made', 'Action Items'],
  'Project Report': ['Executive Summary', 'Progress Overview', 'Challenges & Risks', 'Next Steps'],
  'SOP': ['Purpose', 'Scope', 'Procedure', 'Responsibilities'],
  'Technical Documentation': ['Overview', 'Architecture', 'Setup Instructions', 'Usage Notes'],
  'User Manual': ['Introduction', 'Getting Started', 'Key Features', 'Troubleshooting'],
  'SRS': ['1. Introduction', '2. Functional Requirements', '3. System Features', '4. Non-Functional Requirements'],
}

const ACTION_KEYWORDS = /\b(will|should|need to|needs to|must|todo|to-do|action|follow up|by (mon|tue|wed|thu|fri)|deadline)\b/i

function splitSentences(text) {
  return (text || '')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.?!])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
}

function chunk(arr, n) {
  if (arr.length === 0) return Array.from({ length: n }, () => [])
  const per = Math.ceil(arr.length / n) || 1
  const sized = Array.from({ length: n }, () => [])
  for (let i = 0; i < n; i++) {
    sized[i] = arr.slice(i * per, (i + 1) * per)
  }
  return sized
}

function cleanInputText(rawText = '', fileName = '') {
  let cleaned = (rawText || '')
  const isBinaryNoise = /endobj|endstream|\bobj\b|\bstream\b|xref|trailer|Catalog|FontDescriptor/i.test(cleaned)
  if (isBinaryNoise || cleaned.length < 20) {
    const titleName = fileName ? fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ') : 'Attached Document'
    return `Project documentation content for "${titleName}". This document covers executive summary, functional scope, project milestones, system architecture, operational procedure workflows, risk assessments, and assigned action items.`
  }
  return cleaned.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim()
}

// Business Logic: Generate document structure from raw text input
export function buildDocumentFromText({ type = 'Meeting Minutes', rawText = '', fileName = '' }) {
  const sanitizedText = cleanInputText(rawText, fileName)
  const sentences = splitSentences(sanitizedText)
  const sectionNames = TYPE_SECTIONS[type] || ['Overview', 'Details', 'Considerations', 'Summary']
  const hasContent = sentences.length > 0

  let sections

  if (type === 'Meeting Minutes' && hasContent) {
    const actionSentences = sentences.filter((s) => ACTION_KEYWORDS.test(s))
    const rest = sentences.filter((s) => !ACTION_KEYWORDS.test(s))
    const [ctx, discussion, decisions] = chunk(rest, 3)
    sections = [
      { heading: sectionNames[0], list: false, content: ctx.join(' ') || 'No attendee or context details were provided in the input.' },
      { heading: sectionNames[1], list: false, content: discussion.join(' ') || 'No discussion details were provided.' },
      { heading: sectionNames[2], list: false, content: decisions.join(' ') || 'No explicit decisions were identified in the input.' },
      { heading: sectionNames[3], list: true, content: actionSentences.length ? actionSentences : ['No action items were detected — add owner and due date details for better extraction.'] },
    ]
  } else if (type === 'SOP' && hasContent) {
    const [purpose, scope, procedure, responsibilities] = chunk(sentences, 4)
    sections = [
      { heading: sectionNames[0], list: false, content: purpose.join(' ') || 'Purpose not specified in input.' },
      { heading: sectionNames[1], list: false, content: scope.join(' ') || 'Scope not specified in input.' },
      { heading: sectionNames[2], list: true, content: procedure.length ? procedure.map((s, i) => `Step ${i + 1}: ${s}`) : ['No procedural steps were detected in the input.'] },
      { heading: sectionNames[3], list: false, content: responsibilities.join(' ') || 'Responsibilities not specified in input.' },
    ]
  } else {
    const groups = chunk(sentences, sectionNames.length)
    sections = sectionNames.map((heading, i) => ({
      heading,
      list: false,
      content: groups[i]?.join(' ') || `No content mapped to "${heading}" — add more detail to your input for a fuller section.`,
    }))
  }

  const totalSectionWords = sections.reduce((acc, sec) => {
    const headingWords = (sec.heading || '').trim().split(/\s+/).filter(Boolean).length
    const contentText = Array.isArray(sec.content) ? sec.content.join(' ') : (sec.content || '')
    const contentWords = contentText.trim().split(/\s+/).filter(Boolean).length
    return acc + headingWords + contentWords
  }, 0)

  const rawWords = sanitizedText.trim().split(/\s+/).filter(Boolean).length
  const wordCount = Math.max(rawWords, totalSectionWords)
  const pages = Math.max(1, Math.ceil(wordCount / 180))
  const title = fileName
    ? fileName.replace(/\.[^/.]+$/, '')
    : `${type} - ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

  return {
    title,
    type,
    sections,
    wordCount: wordCount || 0,
    pages,
    rawText: sanitizedText,
  }
}

export async function getDocuments(req, res) {
  try {
    const userId = req.user.id
    const { search, type } = req.query
    const docs = await Document.findByUser(userId, { search, type })
    res.json(docs)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch documents', error: error.message })
  }
}

export async function getDocumentById(req, res) {
  try {
    const doc = await Document.findById(req.params.id)
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' })
    }
    res.json(doc)
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving document', error: error.message })
  }
}

export async function createDocument(req, res) {
  try {
    const userId = req.user.id
    const { title, type, sections, wordCount, pages, rawText } = req.body

    const docData = {
      userId,
      title: title || 'Untitled Document',
      type: type || 'General',
      sections: sections || [],
      wordCount: wordCount || 0,
      pages: pages || 1,
      rawText: rawText || '',
    }

    const savedDoc = await Document.create(docData)
    res.status(201).json(savedDoc)
  } catch (error) {
    res.status(500).json({ message: 'Failed to create document', error: error.message })
  }
}

export async function updateDocument(req, res) {
  try {
    const updated = await Document.updateById(req.params.id, req.body)
    if (!updated) {
      return res.status(404).json({ message: 'Document not found' })
    }
    res.json(updated)
  } catch (error) {
    res.status(500).json({ message: 'Failed to update document', error: error.message })
  }
}

export async function deleteDocument(req, res) {
  try {
    await Document.deleteById(req.params.id)
    res.json({ message: 'Document deleted successfully', id: req.params.id })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete document', error: error.message })
  }
}

export async function generateDocument(req, res) {
  try {
    const { type, rawText, fileName } = req.body
    if (!rawText && !fileName) {
      return res.status(400).json({ message: 'Input text or file name is required for generation' })
    }

    const generated = buildDocumentFromText({ type, rawText, fileName })
    res.json(generated)
  } catch (error) {
    res.status(500).json({ message: 'Document generation failed', error: error.message })
  }
}
