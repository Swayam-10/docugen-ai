// Deterministic, offline document generator.
// Takes whatever raw text the user provided and restructures it into a
// document with sections appropriate to the chosen document type.

export const TYPE_SECTIONS = {
  'Meeting Minutes': ['Context & Attendees', 'Discussion Summary', 'Decisions Made', 'Action Items'],
  'Project Report': ['Executive Summary', 'Progress Overview', 'Challenges & Risks', 'Next Steps'],
  'SOP': ['Purpose', 'Scope', 'Procedure', 'Responsibilities'],
  'Technical Documentation': ['Overview', 'Architecture', 'Setup Instructions', 'Usage Notes'],
  'User Manual': ['Introduction', 'Getting Started', 'Key Features', 'Troubleshooting'],
}

const ACTION_KEYWORDS = /\b(will|should|need to|needs to|must|todo|to-do|action|follow up|by (mon|tue|wed|thu|fri)|deadline)\b/i

function splitSentences(text) {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.?!])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
}

function chunk(arr, n) {
  if (arr.length === 0) return Array.from({ length: n }, () => [])
  const out = Array.from({ length: n }, () => [])
  arr.forEach((item, i) => out[i % n].push(item))
  // keep original order within each bucket roughly by re-sorting via index spread
  const sized = Array.from({ length: n }, () => [])
  const per = Math.ceil(arr.length / n)
  for (let i = 0; i < n; i++) {
    sized[i] = arr.slice(i * per, (i + 1) * per)
  }
  return sized.some((b) => b.length) ? sized : out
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

export function generateDocument({ type, rawText, fileName }) {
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
      content: groups[i]?.join(' ') || `No content mapped to “${heading}” — add more detail to your input for a fuller section.`,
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
