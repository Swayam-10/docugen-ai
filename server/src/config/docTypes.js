// Same document types + section names as the frontend's generateDocument.js
// (src/lib/generateDocument.js) so the AI output slots into the existing
// Preview page without changes on the frontend side.

export const TYPE_SECTIONS = {
  'Meeting Minutes': ['Context & Attendees', 'Discussion Summary', 'Decisions Made', 'Action Items'],
  'Project Report': ['Executive Summary', 'Progress Overview', 'Challenges & Risks', 'Next Steps'],
  SOP: ['Purpose', 'Scope', 'Procedure', 'Responsibilities'],
  'Technical Documentation': ['Overview', 'Architecture', 'Setup Instructions', 'Usage Notes'],
  'User Manual': ['Introduction', 'Getting Started', 'Key Features', 'Troubleshooting'],
}

export const DOC_TYPES = Object.keys(TYPE_SECTIONS)

// Which sections should be rendered as bullet lists rather than paragraphs.
// Kept separate from the names above because it depends on doc type.
export const LIST_SECTIONS = {
  'Meeting Minutes': ['Action Items'],
  SOP: ['Procedure'],
}

export function sectionsFor(type) {
  return TYPE_SECTIONS[type] || ['Overview', 'Details', 'Considerations', 'Summary']
}

export function isListSection(type, heading) {
  return (LIST_SECTIONS[type] || []).includes(heading)
}
