import { Chat } from '../models/Chat.js'

const RULES = [
  {
    test: /project report/i,
    reply:
      "A good project report usually covers: an Executive Summary, Progress Overview against milestones, Challenges & Risks, and clear Next Steps. Keep each section tight — a reader should understand project health in under two minutes.",
  },
  {
    test: /meeting minutes|minutes template/i,
    reply:
      "For meeting minutes, capture: Context & Attendees, a short Discussion Summary, Decisions Made, and Action Items with an owner and due date on each one. Always name who's doing what by when.",
  },
  {
    test: /technical documentation|technical doc/i,
    reply:
      "Solid technical documentation covers an Overview (what and why), Architecture (how the pieces fit together), Setup Instructions (step-by-step, testable by someone new), and Usage Notes with real examples.",
  },
  {
    test: /sop|standard operating procedure/i,
    reply:
      "An SOP should have a clear Purpose, defined Scope, a numbered Procedure anyone could follow, and named Responsibilities. Number every step for clarity.",
  },
  {
    test: /user manual/i,
    reply:
      "User manuals work best with: Introduction, Getting Started, Key Features explained by use case, and Troubleshooting for common issues.",
  },
  {
    test: /requirements|srs/i,
    reply:
      "A requirements document typically opens with Introduction and Scope, then Functional Requirements, Non-Functional Requirements, Constraints, and Acceptance Criteria.",
  },
]

const FALLBACKS = [
  "Tell me a bit more about what you're documenting — the type of content and who'll be reading it — and I'll walk you through a structure.",
  "I can help with meeting minutes, project reports, SOPs, technical documentation, SRS, or user manuals. Which one are you working on?",
  "Good documentation comes down to structure and specificity. What's your primary documentation goal?",
]

export async function chatAI(req, res) {
  try {
    const userId = req.user.id
    const { message, chatId } = req.body

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message text is required' })
    }

    const trimmed = message.trim()
    const rule = RULES.find((r) => r.test.test(trimmed))
    const assistantReply = rule ? rule.reply : FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)]

    let existingChat = chatId ? await Chat.findById(chatId) : null
    let targetChatId = chatId

    const userMsg = { id: `m-${Date.now()}`, role: 'user', text: trimmed, time: new Date().toISOString() }
    const assistantMsg = { id: `m-${Date.now() + 1}`, role: 'assistant', text: assistantReply, time: new Date().toISOString() }

    if (!existingChat) {
      const newChat = await Chat.create({
        userId,
        title: trimmed.slice(0, 40),
        messages: [userMsg, assistantMsg],
      })
      targetChatId = newChat._id || newChat.id
    } else {
      const updatedMessages = [...(existingChat.messages || []), userMsg, assistantMsg]
      await Chat.updateById(targetChatId, { messages: updatedMessages })
    }

    res.json({
      chatId: targetChatId,
      reply: assistantReply,
      message: assistantMsg,
    })
  } catch (error) {
    res.status(500).json({ message: 'Chat processing error', error: error.message })
  }
}

export async function getChats(req, res) {
  try {
    const userId = req.user.id
    const chats = await Chat.findByUser(userId)
    res.json(chats)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch chat history', error: error.message })
  }
}

export async function clearChats(req, res) {
  try {
    const userId = req.user.id
    await Chat.deleteAllByUser(userId)
    res.json({ message: 'Chats cleared successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear chats', error: error.message })
  }
}

export async function summarizeText(req, res) {
  try {
    const { text } = req.body
    if (!text) return res.status(400).json({ message: 'Text input is required' })

    const sentences = text.split(/(?<=[.?!])\s+/).filter((s) => s.length > 5)
    const summary = sentences.slice(0, 3).join(' ') || text.slice(0, 250) + '...'

    res.json({ summary })
  } catch (error) {
    res.status(500).json({ message: 'Summarization error', error: error.message })
  }
}

export async function refineSection(req, res) {
  try {
    const { sectionContent } = req.body
    if (!sectionContent) return res.status(400).json({ message: 'Section content is required' })

    const refined = `[Formatted Section]: ${sectionContent}`
    res.json({ refined })
  } catch (error) {
    res.status(500).json({ message: 'Refining error', error: error.message })
  }
}

