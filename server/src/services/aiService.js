import { sectionsFor, isListSection } from '../config/docTypes.js'

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions'
const GEMINI_URL = (model, key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`

function buildPrompt(type, sectionNames, rawText) {
  return `You are generating a structured "${type}" document from raw notes.

Split the content below into exactly these sections, in this order: ${sectionNames.join(', ')}.

Rules:
- Return ONLY valid JSON, no markdown fences, no commentary.
- JSON shape: { "sections": [ { "heading": string, "content": string | string[] } ] }
- Use a string array for "content" only for sections that are naturally a checklist
  (e.g. "Action Items", "Procedure"). Everything else should be a single paragraph string.
- If the raw notes don't have enough detail for a section, write one honest sentence
  saying so instead of inventing facts.
- Keep each paragraph section to 2-4 sentences.

Raw notes:
"""
${rawText.slice(0, 12000)}
"""`
}

function extractJson(raw) {
  // Models sometimes wrap JSON in ```json fences even when told not to.
  const cleaned = raw.replace(/```json|```/g, '').trim()
  return JSON.parse(cleaned)
}

async function callOpenAI(prompt) {
  const key = process.env.OPENAI_API_KEY
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'

  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`OpenAI request failed (${res.status}): ${text}`)
  }

  const data = await res.json()
  const raw = data.choices?.[0]?.message?.content
  if (!raw) throw new Error('OpenAI response had no content')
  return extractJson(raw)
}

async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY
  const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash'

  const res = await fetch(GEMINI_URL(model, key), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4 },
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Gemini request failed (${res.status}): ${text}`)
  }

  const data = await res.json()
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!raw) throw new Error('Gemini response had no content')
  return extractJson(raw)
}

// Local fallback so the app still works end-to-end without an API key -
// useful during dev and for demoing without burning credits. Not meant to
// be "smart", just a reasonable stand-in with the right shape.
function mockGenerate(type, sectionNames, rawText) {
  const sentences = rawText
    .replace(/\s+/g, ' ')
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const perSection = Math.max(1, Math.ceil(sentences.length / sectionNames.length))

  const sections = sectionNames.map((heading, i) => {
    const chunk = sentences.slice(i * perSection, (i + 1) * perSection)
    const text = chunk.join(' ') || `No input content mapped to "${heading}" - add more detail and regenerate.`
    return isListSection(type, heading)
      ? { heading, content: chunk.length ? chunk : [text] }
      : { heading, content: text }
  })

  return { sections }
}

export async function generateDocument({ type, rawText, fileName }) {
  const sectionNames = sectionsFor(type)
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase()
  const hasKey = provider === 'gemini' ? !!process.env.GEMINI_API_KEY : !!process.env.OPENAI_API_KEY

  let parsed
  let usedMock = false

  if (!hasKey) {
    usedMock = true
    parsed = mockGenerate(type, sectionNames, rawText)
  } else {
    const prompt = buildPrompt(type, sectionNames, rawText)
    try {
      parsed = provider === 'gemini' ? await callGemini(prompt) : await callOpenAI(prompt)
    } catch (err) {
      // Don't let a flaky API call take down document generation - fall
      // back to the mock and let the caller know via usedMock.
      console.error('AI provider call failed, falling back to mock:', err.message)
      usedMock = true
      parsed = mockGenerate(type, sectionNames, rawText)
    }
  }

  const sections = sectionNames.map((heading) => {
    const match = parsed.sections?.find((s) => s.heading === heading)
    const content = match?.content ?? (isListSection(type, heading) ? [] : '')
    return { heading, list: isListSection(type, heading), content }
  })

  const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length
  const pages = Math.max(1, Math.ceil(wordCount / 275))
  const title = fileName
    ? fileName.replace(/\.[^/.]+$/, '')
    : `${type} - ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

  return {
    title,
    type,
    sections,
    wordCount,
    pages,
    rawText,
    generatedBy: usedMock ? 'mock' : provider,
  }
}
