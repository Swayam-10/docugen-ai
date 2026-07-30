import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const DocumentsContext = createContext(null)
const STORAGE_KEY = 'docugen_documents_v1'

const seedDocuments = [
  {
    id: 'seed-1',
    title: 'Project Requirements Specification',
    type: 'SRS',
    createdAt: '2024-05-26T10:30:00',
    wordCount: 1286,
    pages: 6,
    sections: [
      { heading: '1. Introduction', list: false, content: 'This document provides a detailed description of the requirements for the AI Automation Platform. It outlines the functional and non-functional requirements, system features, and constraints.' },
      { heading: '2. Project Overview', list: false, content: 'The purpose of this project is to develop an AI-powered platform that automates the process of generating professional documentation. The platform covers document intake, AI-assisted drafting, template management, and export across common formats for teams that need consistent, fast documentation.' },
    ],
    rawText: '',
  },
  {
    id: 'seed-2',
    title: 'AI Automation Project Report',
    type: 'Project Report',
    createdAt: '2024-05-26T09:15:00',
    wordCount: 940,
    pages: 4,
    sections: [
      { heading: 'Executive Summary', list: false, content: 'The AI automation initiative is on track, with core generation and export flows now functional end to end.' },
      { heading: 'Progress Overview', list: false, content: 'Upload, generation, preview, and history flows are complete. Template management is in progress.' },
      { heading: 'Challenges & Risks', list: false, content: 'Parsing rich file formats client-side remains limited; plain text and pasted input give the most complete results.' },
      { heading: 'Next Steps', list: true, content: ['Add richer template library', 'Wire optional cloud sync', 'Expand export formats'] },
    ],
    rawText: '',
  },
  {
    id: 'seed-3',
    title: 'Inventory Management System - SRS',
    type: 'SRS',
    createdAt: '2024-05-25T16:45:00',
    wordCount: 1102,
    pages: 5,
    sections: [
      { heading: '1. Introduction', list: false, content: 'This SRS describes requirements for an inventory management system covering stock tracking, reordering, and reporting.' },
    ],
    rawText: '',
  },
  {
    id: 'seed-4',
    title: 'Meeting Minutes - Product Team',
    type: 'Meeting Minutes',
    createdAt: '2024-05-25T11:20:00',
    wordCount: 512,
    pages: 2,
    sections: [
      { heading: 'Context & Attendees', list: false, content: 'Weekly product sync covering roadmap priorities and current sprint status.' },
      { heading: 'Discussion Summary', list: false, content: 'Team reviewed the generation flow demo and discussed template coverage gaps.' },
      { heading: 'Decisions Made', list: false, content: 'Agreed to prioritize SOP and Technical Documentation templates next.' },
      { heading: 'Action Items', list: true, content: ['Priya will draft the SOP template by Friday', 'Sam needs to review export formatting'] },
    ],
    rawText: '',
  },
  {
    id: 'seed-5',
    title: 'User Manual - DocuGen AI',
    type: 'User Manual',
    createdAt: '2024-05-24T15:10:00',
    wordCount: 1830,
    pages: 7,
    sections: [
      { heading: 'Introduction', list: false, content: 'DocuGen AI turns raw notes and files into structured, professional documents in seconds.' },
      { heading: 'Getting Started', list: false, content: 'Upload a file or paste text, choose a document type, and generate a draft you can edit and export.' },
    ],
    rawText: '',
  },
]

export function DocumentsProvider({ children }) {
  const [documents, setDocuments] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : seedDocuments
    } catch {
      return seedDocuments
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents))
    } catch {
      // storage unavailable — ignore
    }
  }, [documents])

  const addDocument = useCallback((doc) => {
    const id = `doc-${Date.now()}`
    const withId = { ...doc, id, createdAt: new Date().toISOString() }
    setDocuments((prev) => [withId, ...prev])
    return id
  }, [])

  const updateDocument = useCallback((id, patch) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }, [])

  const deleteDocument = useCallback((id) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id))
  }, [])

  const getDocument = useCallback((id) => documents.find((d) => d.id === id), [documents])

  return (
    <DocumentsContext.Provider value={{ documents, addDocument, updateDocument, deleteDocument, getDocument }}>
      {children}
    </DocumentsContext.Provider>
  )
}

export function useDocuments() {
  const ctx = useContext(DocumentsContext)
  if (!ctx) throw new Error('useDocuments must be used within DocumentsProvider')
  return ctx
}
