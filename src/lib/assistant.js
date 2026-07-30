const RULES = [
  {
    test: /project report/i,
    reply:
      "A good project report usually covers: an Executive Summary, Progress Overview against milestones, Challenges & Risks, and clear Next Steps. Keep each section tight — a reader should understand project health in under two minutes. Want me to open the Generate flow with the Project Report template preselected?",
  },
  {
    test: /meeting minutes|minutes template/i,
    reply:
      "For meeting minutes, capture: Context & Attendees, a short Discussion Summary, Decisions Made, and Action Items with an owner and due date on each one. Vague action items are the most common reason minutes don't get followed up on — always name who's doing what by when.",
  },
  {
    test: /technical documentation|technical doc/i,
    reply:
      "Solid technical documentation covers an Overview (what and why), Architecture (how the pieces fit together), Setup Instructions (step-by-step, testable by someone new), and Usage Notes with real examples. Write for the reader who knows the domain but not this specific system.",
  },
  {
    test: /sop|standard operating procedure/i,
    reply:
      "An SOP should have a clear Purpose, defined Scope (what it does and doesn't cover), a numbered Procedure anyone could follow without asking questions, and named Responsibilities. Number every step — it's what makes an SOP auditable.",
  },
  {
    test: /user manual/i,
    reply:
      "User manuals work best with: Introduction (what the product does), Getting Started (fastest path to first success), Key Features explained by use case rather than by menu, and Troubleshooting for the errors people actually hit. Screenshots help more than paragraphs wherever you can add them.",
  },
  {
    test: /requirements|srs/i,
    reply:
      "A requirements document typically opens with Introduction and Scope, then Functional Requirements (what the system does), Non-Functional Requirements (performance, security, usability), Constraints, and Acceptance Criteria. Being specific and testable in each requirement is what separates a useful SRS from a wish list.",
  },
  {
    test: /export|download|pdf|docx/i,
    reply:
      'You can export any generated document as a PDF or TXT file from the Preview screen — open the "Download" menu at the top right of the document.',
  },
  {
    test: /hi|hello|hey/i,
    reply: "Hey! Ask me about writing a project report, meeting minutes, an SOP, or technical documentation — or just tell me what you're trying to write.",
  },
]

const FALLBACKS = [
  "Tell me a bit more about what you're documenting — the type of content and who'll be reading it — and I'll walk you through a structure.",
  "I can help with meeting minutes, project reports, SOPs, technical documentation, or user manuals. Which one are you working on?",
  "Good documentation usually comes down to structure and specificity. What's the document, and what's the goal for the reader?",
]

export function getAssistantReply(message) {
  const rule = RULES.find((r) => r.test.test(message))
  if (rule) return rule.reply
  return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)]
}
