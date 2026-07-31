import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../lib/api'

const DocumentsContext = createContext(null)

export function DocumentsProvider({ children }) {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchDocuments = useCallback(async (params = {}) => {
    setLoading(true)
    try {
      const query = new URLSearchParams(params).toString()
      const data = await api.get(`/documents${query ? `?${query}` : ''}`)
      const formatted = Array.isArray(data)
        ? data.map((d) => ({ ...d, id: d._id || d.id }))
        : []
      setDocuments(formatted)
    } catch (err) {
      console.warn('Failed to fetch documents from backend REST API:', err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const addDocument = useCallback(async (doc) => {
    try {
      const created = await api.post('/documents', doc)
      const formatted = { ...created, id: created._id || created.id }
      setDocuments((prev) => [formatted, ...prev])
      return formatted.id
    } catch (err) {
      console.error('Failed to create document:', err.message)
      const fallbackId = `doc-${Date.now()}`
      const withId = { ...doc, id: fallbackId, createdAt: new Date().toISOString() }
      setDocuments((prev) => [withId, ...prev])
      return fallbackId
    }
  }, [])

  const updateDocument = useCallback(async (id, patch) => {
    try {
      const updated = await api.put(`/documents/${id}`, patch)
      const formatted = { ...updated, id: updated._id || updated.id }
      setDocuments((prev) => prev.map((d) => (d.id === id || d._id === id ? formatted : d)))
    } catch (err) {
      setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)))
    }
  }, [])

  const deleteDocument = useCallback(async (id) => {
    try {
      await api.delete(`/documents/${id}`)
      setDocuments((prev) => prev.filter((d) => d.id !== id && d._id !== id))
    } catch (err) {
      setDocuments((prev) => prev.filter((d) => d.id !== id))
    }
  }, [])

  const getDocument = useCallback((id) => documents.find((d) => d.id === id || d._id === id), [documents])

  return (
    <DocumentsContext.Provider
      value={{
        documents,
        loading,
        fetchDocuments,
        addDocument,
        updateDocument,
        deleteDocument,
        getDocument,
      }}
    >
      {children}
    </DocumentsContext.Provider>
  )
}

export function useDocuments() {
  const ctx = useContext(DocumentsContext)
  if (!ctx) throw new Error('useDocuments must be used within DocumentsProvider')
  return ctx
}
