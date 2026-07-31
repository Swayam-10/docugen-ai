import { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronDown, Eye, Download, Trash2, Loader2 } from 'lucide-react'
import Topbar from '../components/Topbar'
import { typeStyles } from '../data/documents'
import { useDocuments } from '../context/DocumentsContext'
import { downloadAsTxt } from '../lib/exportDoc'

const PAGE_SIZE = 6

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return iso || 'N/A'
  }
}

export default function DocumentsHistory() {
  const { documents, deleteDocument, fetchDocuments, loading } = useDocuments()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All Types')
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const types = useMemo(() => ['All Types', ...new Set((documents || []).map((d) => d.type).filter(Boolean))], [documents])

  const filtered = useMemo(() => {
    return [...(documents || [])]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .filter((d) => (d.title || '').toLowerCase().includes(query.toLowerCase()))
      .filter((d) => typeFilter === 'All Types' || d.type === typeFilter)
  }, [documents, query, typeFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const goPage = (n) => setPage(Math.min(Math.max(1, n), totalPages))

  return (
    <>
      <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Documents History' }]} />
      <div className="flex-1 px-6 py-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Documents History</h1>
          <p className="mt-1 text-sm text-slate-500">View, manage and download all your documents.</p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <div className="flex flex-1 min-w-[220px] items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
              <Search size={16} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1) }}
                placeholder="Search documents..."
                className="w-full text-[13.5px] outline-none placeholder:text-slate-400"
              />
            </div>
            <div className="relative">
              <button
                onClick={() => setFilterOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px] font-medium text-slate-600 hover:bg-slate-50"
              >
                {typeFilter}
                <ChevronDown size={15} className="text-slate-400" />
              </button>
              {filterOpen && (
                <div className="absolute right-0 top-11 z-20 w-48 rounded-xl border border-slate-100 bg-white p-1.5 shadow-lg">
                  {types.map((t) => (
                    <button
                      key={t}
                      onClick={() => { setTypeFilter(t); setFilterOpen(false); setPage(1) }}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-[13px] font-medium hover:bg-slate-50 ${
                        typeFilter === t ? 'text-violet-600' : 'text-slate-600'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Loader2 size={24} className="animate-spin text-violet-600 mb-2" />
              <p className="text-[13px]">Loading documents history...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr className="text-[12px] uppercase tracking-wide text-slate-400">
                    <th className="pb-3 font-semibold">Document Name</th>
                    <th className="pb-3 font-semibold">Type</th>
                    <th className="pb-3 font-semibold">Created At</th>
                    <th className="pb-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {pageItems.map((doc) => {
                    const docId = doc.id || doc._id
                    return (
                      <tr key={docId} className="text-[13.5px]">
                        <td className="py-3.5 font-medium text-slate-700">{doc.title}</td>
                        <td className="py-3.5">
                          <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${typeStyles[doc.type] || 'bg-slate-100 text-slate-600'}`}>
                            {doc.type}
                          </span>
                        </td>
                        <td className="py-3.5 text-slate-500">{formatDate(doc.createdAt)}</td>
                        <td className="py-3.5">
                          <div className="flex items-center gap-1 text-slate-400">
                            <Link to={`/app/preview/${docId}`} className="rounded-md p-1.5 hover:bg-slate-50 hover:text-slate-600">
                              <Eye size={16} />
                            </Link>
                            <button onClick={() => downloadAsTxt(doc)} className="rounded-md p-1.5 hover:bg-slate-50 hover:text-slate-600">
                              <Download size={16} />
                            </button>
                            <button
                              onClick={() => deleteDocument(docId)}
                              className="rounded-md p-1.5 hover:bg-rose-50 hover:text-rose-500"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {pageItems.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[13px] text-slate-400">
                        No documents found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {!loading && (
            <div className="mt-5 flex items-center justify-between">
              <p className="text-[12.5px] text-slate-400">
                Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} results
              </p>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => goPage(n)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-[12.5px] font-semibold ${
                      page === n ? 'bg-violet-600 text-white' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button onClick={() => goPage(page + 1)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50">
                  →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
