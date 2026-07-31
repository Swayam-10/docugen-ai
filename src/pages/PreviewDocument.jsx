import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Sparkles, Download, ChevronDown, FileText, FileType, Loader2 } from 'lucide-react'
import Topbar from '../components/Topbar'
import { useDocuments } from '../context/DocumentsContext'
import { downloadAsPdf, downloadAsTxt } from '../lib/exportDoc'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  } catch {
    return iso || 'N/A'
  }
}

export default function PreviewDocument() {
  const { id } = useParams()
  const { documents, updateDocument, fetchDocuments, loading } = useDocuments()
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const doc = (documents || []).find((d) => d.id === id || d._id === id) || documents[0]

  if (loading && !doc) {
    return (
      <>
        <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Preview Document' }]} />
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <Loader2 size={24} className="animate-spin text-violet-600 mb-2" />
          <p className="text-[13px] text-slate-500">Loading document...</p>
        </div>
      </>
    )
  }

  if (!doc) {
    return (
      <>
        <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Preview Document' }]} />
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-[15px] font-semibold text-slate-700">No documents yet</p>
          <p className="mt-1 text-[13px] text-slate-400">Generate a document first to preview it here.</p>
          <Link to="/app/generate" className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-700">
            Generate Document
          </Link>
        </div>
      </>
    )
  }

  const info = [
    { label: 'Document Name', value: doc.title },
    { label: 'Document Type', value: doc.type },
    { label: 'Created At', value: formatDate(doc.createdAt) },
    { label: 'Word Count', value: doc.wordCount || 0 },
    { label: 'Pages', value: doc.pages || 1 },
  ]

  const docId = doc.id || doc._id

  const handleSectionEdit = (index, value) => {
    const sections = (doc.sections || []).map((s, i) => (i === index ? { ...s, content: value } : s))
    updateDocument(docId, { sections })
  }

  return (
    <>
      <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Preview Document' }]} />
      <div className="flex-1 px-6 py-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Preview Document</h1>
            <p className="mt-1 text-sm text-slate-500">Review and download your generated document.</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setEditing((e) => !e)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-[13.5px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Sparkles size={15} className="text-violet-500" />
              {editing ? 'Done Editing' : 'Edit with AI'}
            </button>
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700"
              >
                <Download size={15} />
                Download
                <ChevronDown size={14} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-11 z-20 w-44 rounded-xl border border-slate-100 bg-white p-1.5 shadow-lg">
                  <button
                    onClick={() => { downloadAsPdf(doc); setMenuOpen(false) }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <FileText size={15} /> Download as PDF
                  </button>
                  <button
                    onClick={() => { downloadAsTxt(doc); setMenuOpen(false) }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <FileType size={15} /> Download as TXT
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
          <div className="h-fit rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="mb-4 text-[13.5px] font-bold text-slate-900">Document Info</p>
            <div className="space-y-4">
              {info.map((f) => (
                <div key={f.label}>
                  <p className="text-[11.5px] text-slate-400">{f.label}</p>
                  <p className="mt-0.5 text-[13.5px] font-medium text-slate-700">{f.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="min-h-[520px] px-8 py-8">
              <h2 className="mb-6 text-xl font-bold text-slate-900">{doc.title}</h2>

              {(doc.sections || []).map((sec, i) => (
                <div key={sec.heading || i} className="mb-6">
                  <h3 className="mb-2 text-[15px] font-bold text-slate-800">{sec.heading}</h3>
                  {sec.list ? (
                    <ul className="list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-slate-500">
                      {Array.isArray(sec.content) && sec.content.map((item, j) => <li key={j}>{item}</li>)}
                    </ul>
                  ) : editing ? (
                    <textarea
                      value={sec.content || ''}
                      onChange={(e) => handleSectionEdit(i, e.target.value)}
                      className="min-h-[90px] w-full resize-y rounded-lg border border-violet-200 bg-violet-50/40 p-3 text-[13.5px] leading-relaxed text-slate-600 outline-none focus:border-violet-400"
                    />
                  ) : (
                    <p className="text-[13.5px] leading-relaxed text-slate-500">{sec.content}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
