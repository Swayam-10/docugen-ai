import { useMemo, useState } from 'react'
import { Search, BookOpen, HelpCircle as HelpIcon, Mail, ChevronRight, MessageCircle, Clock } from 'lucide-react'
import Topbar from '../components/Topbar'

const articles = [
  { title: 'Getting Started with DocuGen AI', desc: 'Learn the basics and start generating documents.' },
  { title: 'How to Create a Document', desc: 'Step-by-step guide to generate your first document.' },
  { title: 'Using Templates', desc: 'How to use and customize document templates.' },
  { title: 'Managing Documents', desc: 'Organize, edit, and manage your documents.' },
]

const faqs = [
  { q: 'What file types can I upload?', a: 'You can upload .txt, .md, .csv, and .json files for full text extraction. PDF and DOCX files can be attached, but for full content generation, paste the text directly.' },
  { q: 'Is my data saved anywhere online?', a: 'No — this build runs entirely in your browser. Documents, chats, and your account are stored in local storage on this device only.' },
  { q: 'Can I edit a generated document?', a: 'Yes. Open a document from Preview and click "Edit with AI" to edit each section directly.' },
  { q: 'How do I download a document?', a: 'From the Preview screen, use the Download button to export as PDF or TXT.' },
  { q: 'Can I delete my account data?', a: 'Clear your browser\'s local storage for this site to remove your account, documents, and chat history.' },
]

export default function Help() {
  const [query, setQuery] = useState('')

  const filteredFaqs = useMemo(
    () => faqs.filter((f) => f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase())),
    [query]
  )
  const [openFaq, setOpenFaq] = useState(null)

  return (
    <>
      <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Help & Support' }]} />
      <div className="flex-1 px-6 py-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Help & Support</h1>
          <p className="mt-1 text-sm text-slate-500">Find answers and get support for using DocuGen AI.</p>
        </div>

        <div className="mb-6 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <Search size={17} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for help articles..."
            className="w-full text-[13.5px] outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <BookOpen size={20} />
            </div>
            <p className="text-[14.5px] font-bold text-slate-800">Documentation</p>
            <p className="mt-1 text-[12.5px] text-slate-400">Browse guides and tutorials to help get started.</p>
            <a href="#articles" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-violet-600 hover:text-violet-700">
              View Articles <ChevronRight size={13} />
            </a>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <HelpIcon size={20} />
            </div>
            <p className="text-[14.5px] font-bold text-slate-800">FAQ</p>
            <p className="mt-1 text-[12.5px] text-slate-400">Find answers to common questions.</p>
            <a href="#faqs" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-violet-600 hover:text-violet-700">
              View FAQs <ChevronRight size={13} />
            </a>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Mail size={20} />
            </div>
            <p className="text-[14.5px] font-bold text-slate-800">Contact Support</p>
            <p className="mt-1 text-[12.5px] text-slate-400">Still need help? Reach out to our team.</p>
            <a href="#contact" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-violet-600 hover:text-violet-700">
              Contact Us <ChevronRight size={13} />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div id="articles" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="mb-4 text-[15px] font-bold text-slate-900">Popular Articles</p>
            <div className="space-y-1">
              {articles.map((a) => (
                <button key={a.title} className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                      <BookOpen size={16} />
                    </div>
                    <div>
                      <p className="text-[13.5px] font-semibold text-slate-700">{a.title}</p>
                      <p className="text-[12px] text-slate-400">{a.desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={15} className="text-slate-300" />
                </button>
              ))}
            </div>

            <div id="faqs" className="mt-6">
              <p className="mb-3 text-[15px] font-bold text-slate-900">FAQs</p>
              <div className="space-y-2">
                {filteredFaqs.map((f, i) => (
                  <div key={f.q} className="rounded-xl border border-slate-100">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left"
                    >
                      <span className="text-[13.5px] font-semibold text-slate-700">{f.q}</span>
                      <ChevronRight size={15} className={`text-slate-400 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                    </button>
                    {openFaq === i && <p className="px-4 pb-3 text-[12.5px] leading-relaxed text-slate-500">{f.a}</p>}
                  </div>
                ))}
                {filteredFaqs.length === 0 && <p className="text-[12.5px] text-slate-400">No FAQs match your search.</p>}
              </div>
            </div>
          </div>

          <div id="contact" className="h-fit rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="mb-4 text-[15px] font-bold text-slate-900">Contact Information</p>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail size={17} className="mt-0.5 text-violet-500" />
                <div>
                  <p className="text-[13.5px] font-semibold text-slate-700">Email Support</p>
                  <p className="text-[12.5px] text-slate-400">support@docugen.ai</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle size={17} className="mt-0.5 text-violet-500" />
                <div>
                  <p className="text-[13.5px] font-semibold text-slate-700">Live Chat</p>
                  <p className="text-[12.5px] text-slate-400">Available 9 AM – 6 PM (Mon–Fri)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={17} className="mt-0.5 text-violet-500" />
                <div>
                  <p className="text-[13.5px] font-semibold text-slate-700">Response Time</p>
                  <p className="text-[12.5px] text-slate-400">We typically respond within 24 hours.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
