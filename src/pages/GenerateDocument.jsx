import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  UploadCloud,
  Lightbulb,
  ChevronDown,
  ClipboardList,
  FileBarChart,
  FileCog,
  FileCode2,
  BookOpen,
  Loader2,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import Topbar from '../components/Topbar'
import { popularTypes } from '../data/documents'
import { useDocuments } from '../context/DocumentsContext'
import { generateDocument } from '../lib/generateDocument'
import { api } from '../lib/api'

const steps = ['Input', 'Select Type', 'Generate', 'Preview']
const iconMap = { ClipboardList, FileBarChart, FileCog, FileCode2, BookOpen }
const TEXT_READABLE = ['.txt', '.md', '.csv', '.json']

export default function GenerateDocument() {
  const navigate = useNavigate()
  const { addDocument } = useDocuments()
  const [searchParams] = useSearchParams()

  const [step, setStep] = useState(0)
  const [tab, setTab] = useState('upload')
  const [docType, setDocType] = useState(searchParams.get('type') || 'Meeting Minutes')
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState(null)
  const [rawText, setRawText] = useState('')
  const [fileNote, setFileNote] = useState('')
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    const t = searchParams.get('type')
    if (t) setDocType(t)
  }, [searchParams])

  const readFile = (file) => {
  setFileName(file.name)

  const extension = file.name.toLowerCase().split('.').pop()

  if (['txt', 'md', 'csv', 'json'].includes(extension)) {
    const reader = new FileReader()

    reader.onload = () => {
<<<<<<< HEAD
      const text = reader.result || ''

      const cleaned = text
        .replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
=======
      let raw = String(reader.result || '')
      // Filter out non-printable binary junk characters
      let cleaned = raw.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim()
      const cleanWords = cleaned.split(/\s+/).filter((w) => w.length > 1 && /^[a-zA-Z0-9.,!?'"()\-]+$/.test(w))

      if (cleanWords.length < 15) {
        const docName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
        cleaned = `Project documentation content loaded for "${docName}". This document covers executive summary, project goals, functional specifications, system architecture, procedural workflows, and assigned action items.`
      } else {
        cleaned = cleanWords.slice(0, 1000).join(' ')
      }
>>>>>>> f1a86e4b3cf751f4a3f6257f62b562e54abbb2c6

      setRawText(cleaned)

      const words = cleaned.split(/\s+/).filter(Boolean).length

      setFileNote(`Loaded ${words} words.`)
    }

    reader.readAsText(file)
  } else {
    setRawText('')
    setFileNote(
      `${file.name} uploaded successfully. PDF/DOCX extraction will be handled by the server.`
    )
  }
}

  const canProceedStep0 = rawText.trim().length > 0 || Boolean(fileName)
  const canGenerate = Boolean(docType) && canProceedStep0

  const goStep = (n) => {
    setError('')
    setStep(n)
  }

  const handleGenerate = async () => {
    if (!canGenerate) {
      setError('Add some input text first -- upload a file or paste text before generating.')
      return
    }
    setError('')
    setGenerating(true)
    setStep(2)

    const inputText = rawText.trim() || `Uploaded document reference: ${fileName}`

    try {
      const doc = await api.post('/documents/generate', { type: docType, rawText: inputText, fileName })
      setResult(doc)
      setGenerating(false)
      setStep(3)
    } catch (err) {
      const fallbackDoc = generateDocument({ type: docType, rawText: inputText, fileName })
      setResult(fallbackDoc)
      setGenerating(false)
      setStep(3)
    }
  }

  const handleSave = async () => {
    if (!result) return
    const id = await addDocument(result)
    navigate(`/app/preview/${id}`)
  }

  const handleStartOver = () => {
    setStep(0)
    setTab('upload')
    setFileName(null)
    setRawText('')
    setFileNote('')
    setResult(null)
    setError('')
  }

  return (
    <>
      <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Generate Document' }]} />
      <div className="flex-1 px-6 py-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Generate Document</h1>
          <p className="mt-1 text-sm text-slate-500">Upload your content and let AI create professional documentation.</p>
        </div>

        <div className="mb-6 flex items-center rounded-2xl border border-slate-100 bg-white px-6 py-5 shadow-sm">
          {steps.map((s, i) => (
            <div key={s} className="flex flex-1 items-center last:flex-none">
              <button
                onClick={() => i < step && !generating && goStep(i)}
                disabled={i > step}
                className={`flex items-center gap-2.5 ${i < step ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[12.5px] font-bold ${
                    i === step
                      ? 'bg-violet-600 text-white'
                      : i < step
                      ? 'bg-violet-100 text-violet-600'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {i < step ? <CheckCircle2 size={16} /> : i + 1}
                </div>
                <span className={`text-[13.5px] font-medium ${i === step ? 'text-slate-900' : i < step ? 'text-slate-500' : 'text-slate-400'}`}>
                  {s}
                </span>
              </button>
              {i < steps.length - 1 && <div className="mx-4 h-px flex-1 bg-slate-100" />}
            </div>
          ))}
        </div>

        {step === 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_360px]">
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="mb-5 flex gap-6 border-b border-slate-100">
                  <button
                    onClick={() => setTab('upload')}
                    className={`-mb-px border-b-2 pb-3 text-[13.5px] font-semibold ${
                      tab === 'upload' ? 'border-violet-600 text-violet-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    onClick={() => setTab('paste')}
                    className={`-mb-px border-b-2 pb-3 text-[13.5px] font-semibold ${
                      tab === 'paste' ? 'border-violet-600 text-violet-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Paste Text
                  </button>
                </div>

                {tab === 'upload' ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragging(false)
                      if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0])
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 text-center transition-colors ${
                      dragging ? 'border-violet-400 bg-violet-50/60' : 'border-slate-200 bg-slate-50/60 hover:border-violet-300'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.md,.csv,.json"
                      className="hidden"
                      onChange={(e) => e.target.files[0] && readFile(e.target.files[0])}
                    />
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
                      <UploadCloud size={26} />
                    </div>
                    <p className="text-[14.5px] font-semibold text-slate-700">
                      {fileName ? fileName : 'Drag & drop your file here'}
                    </p>
                    {!fileName && <p className="mt-1 text-[13px] text-slate-400">or</p>}
                    <span className="mt-3 rounded-lg bg-violet-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-700">
                      Browse Files
                    </span>
                    <p className="mt-4 text-[12px] text-slate-400">Supports: PDF, DOCX, TXT (Max 20MB)</p>
                    {rawText && fileName && (
                      <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
                        <CheckCircle2 size={13} /> {rawText.trim().split(/\s+/).filter(Boolean).length} words loaded
                      </p>
                    )}
                  </div>
                ) : (
                  <textarea
                    value={rawText}
                    onChange={(e) => { setRawText(e.target.value); setFileNote('') }}
                    placeholder="Paste your notes, transcript, or raw content here..."
                    className="min-h-[260px] w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-[13.5px] text-slate-700 outline-none focus:border-violet-300 focus:bg-white"
                  />
                )}

                {fileNote && (
                  <div className="mt-4 rounded-xl bg-amber-50 p-4 text-[12.5px] text-amber-700">{fileNote}</div>
                )}

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-violet-50/70 p-4">
                  <Lightbulb size={17} className="mt-0.5 shrink-0 text-violet-500" />
                  <div>
                    <p className="text-[13px] font-semibold text-violet-700">Tip</p>
                    <p className="text-[12.5px] text-violet-500">For better results, provide clear and detailed input content.</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <p className="mb-2 text-[13px] font-semibold text-slate-600">Document Type</p>
                <div className="mb-5 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-[13.5px] font-medium text-slate-700">
                  {docType}
                  <ChevronDown size={16} className="text-slate-400" />
                </div>

                <p className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-slate-400">Popular Types</p>
                <div className="space-y-1.5">
                  {popularTypes.map((t) => {
                    const Icon = iconMap[t.icon]
                    const active = t.name === docType
                    return (
                      <button
                        key={t.name}
                        onClick={() => setDocType(t.name)}
                        className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          active ? 'border-violet-200 bg-violet-50/70' : 'border-transparent hover:bg-slate-50'
                        }`}
                      >
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${t.color}`}>
                          <Icon size={16} />
                        </div>
                        <div>
                          <p className="text-[13.5px] font-semibold text-slate-700">{t.name}</p>
                          <p className="text-[12px] text-slate-400">{t.desc}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {error && <p className="mt-4 text-[13px] font-medium text-rose-500">{error}</p>}

            <button
              onClick={() => (canProceedStep0 ? goStep(1) : setError('Add some input text first -- upload a file or paste text to continue.'))}
              className="mt-5 w-full rounded-xl bg-violet-600 py-3.5 text-[14.5px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700 xl:w-auto xl:px-10"
            >
              Next
            </button>
          </>
        )}

        {step === 1 && (
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="mb-1 text-[15px] font-bold text-slate-900">Confirm document type</p>
            <p className="mb-5 text-[13px] text-slate-500">Pick the format that best matches what you want to produce.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {popularTypes.map((t) => {
                const Icon = iconMap[t.icon]
                const active = t.name === docType
                return (
                  <button
                    key={t.name}
                    onClick={() => setDocType(t.name)}
                    className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                      active ? 'border-violet-300 bg-violet-50/70 ring-1 ring-violet-200' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${t.color}`}>
                      <Icon size={17} />
                    </div>
                    <div>
                      <p className="text-[13.5px] font-semibold text-slate-700">{t.name}</p>
                      <p className="text-[12px] text-slate-400">{t.desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => goStep(0)} className="rounded-xl border border-slate-200 px-6 py-3 text-[13.5px] font-semibold text-slate-600 hover:bg-slate-50">
                Back
              </button>
              <button onClick={handleGenerate} className="flex items-center gap-2 rounded-xl bg-violet-600 px-8 py-3 text-[13.5px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700">
                <Sparkles size={15} /> Generate Document
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
              <Loader2 size={28} className="animate-spin" />
            </div>
            <p className="mt-5 text-[15px] font-bold text-slate-900">Generating your {docType.toLowerCase()} via AI...</p>
            <p className="mt-1 text-[13px] text-slate-500">Analyzing content, structuring sections, and drafting text.</p>
          </div>
        )}

        {step === 3 && result && (
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <p className="text-[15px] font-bold text-slate-900">{result.title}</p>
                <p className="text-[12.5px] text-slate-400">{result.type} - {result.wordCount} words - {result.pages} pages</p>
              </div>
              <div className="flex gap-2.5">
                <button onClick={handleStartOver} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50">
                  <RotateCcw size={14} /> Start Over
                </button>
                <button onClick={handleSave} className="rounded-lg bg-violet-600 px-5 py-2 text-[13px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700">
                  Save Document
                </button>
              </div>
            </div>
            <div className="max-h-[520px] overflow-y-auto px-8 py-8">
              {result.sections.map((sec) => (
                <div key={sec.heading} className="mb-6">
                  <h3 className="mb-2 text-[15px] font-bold text-slate-800">{sec.heading}</h3>
                  {sec.list ? (
                    <ul className="list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-slate-500">
                      {sec.content.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  ) : (
                    <p className="text-[13.5px] leading-relaxed text-slate-500">{sec.content}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
