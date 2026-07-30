import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { Plus, FileText, FileCheck2, ClipboardList, Clock, Eye, Download, Trash2 } from 'lucide-react'
import Topbar from '../components/Topbar'
import { typeStyles } from '../data/documents'
import { useDocuments } from '../context/DocumentsContext'
import { useAuth } from '../context/AuthContext'
import { downloadAsTxt } from '../lib/exportDoc'

function firstName(name) {
  return name ? name.trim().split(/\s+/)[0] : 'there'
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  } catch {
    return iso
  }
}

function isThisWeek(iso) {
  const d = new Date(iso)
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  return d >= weekAgo && d <= now
}

export default function Dashboard() {
  const { user } = useAuth()
  const { documents, deleteDocument } = useDocuments()

  const stats = useMemo(() => {
    const total = documents.length
    const thisWeek = documents.filter((d) => isThisWeek(d.createdAt))
    const templatesUsed = new Set(documents.map((d) => d.type)).size
    const timeSaved = (total * 0.6).toFixed(1)
    return [
      { label: 'Total Documents', value: total, delta: `+${thisWeek.length} this week`, icon: FileText, tone: 'bg-indigo-50 text-indigo-600' },
      { label: 'Documents Generated', value: total, delta: `+${thisWeek.length} this week`, icon: FileCheck2, tone: 'bg-emerald-50 text-emerald-600' },
      { label: 'Templates Used', value: templatesUsed, delta: 'across your library', icon: ClipboardList, tone: 'bg-amber-50 text-amber-600' },
      { label: 'Time Saved', value: `${timeSaved} hrs`, delta: 'estimated total', icon: Clock, tone: 'bg-sky-50 text-sky-600' },
    ]
  }, [documents])

  const recent = [...documents].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  return (
    <>
      <Topbar crumbs={[{ label: 'Dashboard' }]} />
      <div className="flex-1 px-6 py-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back, {firstName(user?.name)}! 👋</h1>
            <p className="mt-1 text-sm text-slate-500">Create professional documentation in seconds with AI.</p>
          </div>
          <Link
            to="/app/generate"
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700"
          >
            <Plus size={16} strokeWidth={2.5} />
            New Document
          </Link>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] text-slate-500">{s.label}</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{s.value}</p>
                  <p className="mt-1 text-[12px] font-medium text-emerald-600">{s.delta}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.tone}`}>
                  <s.icon size={19} strokeWidth={2} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-slate-900">Recent Documents</h2>
            <Link to="/app/history" className="text-[13px] font-semibold text-violet-600 hover:text-violet-700">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <p className="text-[13.5px] font-semibold text-slate-600">No documents yet</p>
              <p className="mt-1 text-[12.5px] text-slate-400">Generate your first document to see it here.</p>
              <Link to="/app/generate" className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-700">
                Generate Document
              </Link>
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
                  {recent.map((doc) => (
                    <tr key={doc.id} className="text-[13.5px]">
                      <td className="py-3.5 font-medium text-slate-700">{doc.title}</td>
                      <td className="py-3.5">
                        <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${typeStyles[doc.type] || 'bg-slate-100 text-slate-600'}`}>
                          {doc.type}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-500">{formatDate(doc.createdAt)}</td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-1 text-slate-400">
                          <Link to={`/app/preview/${doc.id}`} className="rounded-md p-1.5 hover:bg-slate-50 hover:text-slate-600">
                            <Eye size={16} />
                          </Link>
                          <button onClick={() => downloadAsTxt(doc)} className="rounded-md p-1.5 hover:bg-slate-50 hover:text-slate-600">
                            <Download size={16} />
                          </button>
                          <button
                            onClick={() => deleteDocument(doc.id)}
                            className="rounded-md p-1.5 hover:bg-rose-50 hover:text-rose-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
