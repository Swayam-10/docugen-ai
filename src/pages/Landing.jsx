import { Link } from 'react-router-dom'
import { Sparkles, FileText, FileType2, FileCode, PlayCircle } from 'lucide-react'

const stats = [
  { value: '10K+', label: 'Documents Generated' },
  { value: '5K+', label: 'Happy Users' },
  { value: '50+', label: 'Document Templates' },
  { value: '98%', label: 'Time Saved' },
]

const genSteps = ['Analyzing content', 'Understanding context', 'Generating document', 'Finalizing...']

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <nav className="flex items-center justify-between border-b border-slate-100 px-6 py-4 lg:px-12">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
            <Sparkles size={18} />
          </div>
          <span className="text-[16px] font-bold">DocuGen AI</span>
        </div>
        <div className="hidden items-center gap-8 text-[13.5px] font-medium text-slate-500 md:flex">
          <a href="#features" className="hover:text-slate-900">Features</a>
          <a href="#templates" className="hover:text-slate-900">Templates</a>
          <a href="#how" className="hover:text-slate-900">How it Works</a>
          <a href="#pricing" className="hover:text-slate-900">Pricing</a>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-[13.5px] font-semibold text-slate-600 hover:text-slate-900">
            Log In
          </Link>
          <Link
            to="/signup"
            className="rounded-lg bg-violet-600 px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:px-12 lg:py-24">
        <div>
          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
            AI-Powered <span className="text-violet-600">Documentation</span> Automation
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-500">
            Transform your ideas, notes, and files into professional documentation in seconds.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/signup"
              className="rounded-lg bg-violet-600 px-6 py-3 text-[14px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700"
            >
              Get Started Free
            </Link>
            <button className="flex items-center gap-2 rounded-lg border border-slate-200 px-6 py-3 text-[14px] font-semibold text-slate-600 hover:bg-slate-50">
              <PlayCircle size={17} />
              Watch Demo
            </button>
          </div>
        </div>

        {/* Mockup card */}
        <div className="relative">
          <div className="absolute -inset-10 -z-10 rounded-full bg-violet-100/60 blur-3xl" />
          <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-violet-100">
            <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
            </div>
            <div className="grid grid-cols-3 gap-3 px-6 pt-6">
              {[
                { icon: FileText, label: 'PDF', tone: 'bg-rose-50 text-rose-500' },
                { icon: FileType2, label: 'DOCX', tone: 'bg-sky-50 text-sky-500' },
                { icon: FileCode, label: 'TXT', tone: 'bg-violet-50 text-violet-500' },
              ].map((f) => (
                <div key={f.label} className={`flex flex-col items-center gap-2 rounded-xl py-4 ${f.tone}`}>
                  <f.icon size={22} />
                  <span className="text-[11px] font-semibold">{f.label}</span>
                </div>
              ))}
            </div>
            <div className="px-6 pb-6 pt-5">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="mb-3 text-[13px] font-semibold text-slate-700">Generating Document...</p>
                <ul className="space-y-2">
                  {genSteps.map((s, i) => (
                    <li key={s} className="flex items-center gap-2 text-[12.5px] text-slate-500">
                      <span className={`h-1.5 w-1.5 rounded-full ${i < 3 ? 'bg-violet-500' : 'bg-slate-300'}`} />
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-[98%] rounded-full bg-violet-600" />
                </div>
                <p className="mt-1.5 text-right text-[11px] font-medium text-slate-400">98%</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50/60">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 py-12 sm:grid-cols-4 lg:px-12">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-extrabold text-violet-600 sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-[12.5px] text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
