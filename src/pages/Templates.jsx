import { useNavigate } from 'react-router-dom'
import { ClipboardList, FileBarChart, FileCog, FileCode2, BookOpen, FileSpreadsheet, Mail, Presentation } from 'lucide-react'
import Topbar from '../components/Topbar'

const templates = [
  { name: 'Meeting Minutes', desc: 'Summarize meetings with action items', icon: ClipboardList, color: 'text-violet-600 bg-violet-50' },
  { name: 'Project Report', desc: 'Generate project reports instantly', icon: FileBarChart, color: 'text-emerald-600 bg-emerald-50' },
  { name: 'SOP', desc: 'Standard Operating Procedure', icon: FileCog, color: 'text-amber-600 bg-amber-50' },
  { name: 'Technical Documentation', desc: 'Technical docs for software/hardware', icon: FileCode2, color: 'text-sky-600 bg-sky-50' },
  { name: 'User Manual', desc: 'User guides and manuals', icon: BookOpen, color: 'text-pink-600 bg-pink-50' },
  { name: 'Project Report', desc: 'Budget & resource tracking sheets', icon: FileSpreadsheet, color: 'text-indigo-600 bg-indigo-50' },
  { name: 'Meeting Minutes', desc: 'Follow-up email summarizing a call', icon: Mail, color: 'text-rose-600 bg-rose-50' },
  { name: 'Project Report', desc: 'Slide-ready project status summary', icon: Presentation, color: 'text-cyan-600 bg-cyan-50' },
]

export default function Templates() {
  const navigate = useNavigate()

  return (
    <>
      <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Templates' }]} />
      <div className="flex-1 px-6 py-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Templates</h1>
          <p className="mt-1 text-sm text-slate-500">Pick a starting point — each template preselects a document type for you.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {templates.map((t, i) => (
            <div key={`${t.name}-${i}`} className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${t.color}`}>
                <t.icon size={20} />
              </div>
              <p className="text-[14.5px] font-bold text-slate-800">{t.name}</p>
              <p className="mt-1 flex-1 text-[12.5px] text-slate-400">{t.desc}</p>
              <button
                onClick={() => navigate(`/app/generate?type=${encodeURIComponent(t.name)}`)}
                className="mt-4 rounded-lg bg-violet-600 py-2 text-[12.5px] font-semibold text-white hover:bg-violet-700"
              >
                Use Template
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
