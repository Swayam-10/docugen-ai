// import { useEffect, useRef, useState, useCallback } from 'react'
// import { Plus, Send, ThumbsUp, ThumbsDown, Copy, Bot, Trash2 } from 'lucide-react'
// import Topbar from '../components/Topbar'
// import { getAssistantReply } from '../lib/assistant'
// import { api } from '../lib/api'

// const SUGGESTIONS = [
//   'Explain how to write a project report',
//   'Give me a template for meeting minutes',
//   'What are best practices for technical documentation?',
// ]

// function timeLabel(iso) {
//   const d = new Date(iso)
//   const now = new Date()
//   const sameDay = d.toDateString() === now.toDateString()
//   if (sameDay) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
//   const yesterday = new Date(now.getTime() - 86400000)
//   if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
//   return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
// }

// export default function AiChat() {
//   const [chats, setChats] = useState([])
//   const [activeId, setActiveId] = useState(null)
//   const [input, setInput] = useState('')
//   const [typing, setTyping] = useState(false)
//   const scrollRef = useRef(null)

//   const fetchChats = useCallback(async () => {
//     try {
//       const data = await api.get('/ai/chats')
//       if (Array.isArray(data)) {
//         const formatted = data.map((c) => ({ ...c, id: c._id || c.id }))
//         setChats(formatted)
//         if (formatted.length > 0 && !activeId) {
//           setActiveId(formatted[0].id)
//         }
//       }
//     } catch (err) {
//       console.warn('Could not fetch backend chats:', err.message)
//     }
//   }, [activeId])

//   useEffect(() => {
//     fetchChats()
//   }, [fetchChats])

//   useEffect(() => {
//     scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
//   }, [activeId, typing, chats])

//   const activeChat = chats.find((c) => c.id === activeId || c._id === activeId)

//   const sendMessage = async (text) => {
//     const trimmed = text.trim()
//     if (!trimmed) return

//     const userMsg = { id: `m-${Date.now()}`, role: 'user', text: trimmed, time: new Date().toISOString() }

//     let currentChatId = activeId
//     setChats((prev) => {
//       const exists = prev.find((c) => c.id === currentChatId || c._id === currentChatId)
//       if (exists) {
//         return prev.map((c) =>
//           c.id === currentChatId || c._id === currentChatId
//             ? { ...c, messages: [...(c.messages || []), userMsg], updatedAt: userMsg.time }
//             : c
//         )
//       } else {
//         const tempId = `temp-${Date.now()}`
//         currentChatId = tempId
//         setActiveId(tempId)
//         return [{ id: tempId, title: trimmed.slice(0, 40), updatedAt: userMsg.time, messages: [userMsg] }, ...prev]
//       }
//     })

//     setInput('')
//     setTyping(true)

//     try {
//       const res = await api.post('/ai/chat', { message: trimmed, chatId: activeId && !activeId.startsWith('temp') ? activeId : undefined })
//       setTyping(false)
//       if (res.chatId) setActiveId(res.chatId)
//       fetchChats()
//     } catch (err) {
//       setTyping(false)
//       const replyMsg = { id: `m-${Date.now() + 1}`, role: 'assistant', text: getAssistantReply(trimmed), time: new Date().toISOString() }
//       setChats((prev) =>
//         prev.map((c) => (c.id === currentChatId ? { ...c, messages: [...c.messages, replyMsg], updatedAt: replyMsg.time } : c))
//       )
//     }
//   }

//   const clearAll = async () => {
//     try {
//       await api.delete('/ai/chats')
//       setChats([])
//       setActiveId(null)
//     } catch (err) {
//       setChats([])
//       setActiveId(null)
//     }
//   }

//   return (
//     <>
//       <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'AI Chat' }]} />
//       <div className="flex-1 px-6 py-6 lg:px-8">
//         <div className="mb-6">
//           <h1 className="text-2xl font-bold text-slate-900">AI Chat Assistant</h1>
//           <p className="mt-1 text-sm text-slate-500">Ask questions, get recommendations, and generate content with AI.</p>
//         </div>

//         <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
//           {/* Chat list */}
//           <div className="flex h-[560px] flex-col rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
//             <button
//               onClick={() => { setActiveId(null); setInput('') }}
//               className="mb-4 flex items-center justify-center gap-2 rounded-lg bg-violet-50 py-2.5 text-[13px] font-semibold text-violet-600 hover:bg-violet-100"
//             >
//               <Plus size={15} /> New Chat
//             </button>
//             <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Recent Chats</p>
//             <div className="flex-1 space-y-1 overflow-y-auto">
//               {chats.length === 0 && <p className="px-1 text-[12.5px] text-slate-400">No chats yet — start a conversation!</p>}
//               {chats
//                 .slice()
//                 .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
//                 .map((c) => {
//                   const cId = c.id || c._id
//                   return (
//                     <button
//                       key={cId}
//                       onClick={() => setActiveId(cId)}
//                       className={`w-full rounded-lg px-3 py-2 text-left ${activeId === cId ? 'bg-violet-50' : 'hover:bg-slate-50'}`}
//                     >
//                       <p className={`truncate text-[13px] font-medium ${activeId === cId ? 'text-violet-700' : 'text-slate-700'}`}>{c.title}</p>
//                       <p className="text-[11px] text-slate-400">{timeLabel(c.updatedAt)}</p>
//                     </button>
//                   )
//                 })}
//             </div>
//             {chats.length > 0 && (
//               <button
//                 onClick={clearAll}
//                 className="mt-3 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium text-rose-500 hover:bg-rose-50"
//               >
//                 <Trash2 size={13} /> Clear all chats
//               </button>
//             )}
//           </div>

//           {/* Chat panel */}
//           <div className="flex h-[560px] flex-col rounded-2xl border border-slate-100 bg-white shadow-sm">
//             <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6">
//               {!activeChat || !activeChat.messages || activeChat.messages.length === 0 ? (
//                 <div className="flex h-full flex-col items-center justify-center text-center">
//                   <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-white">
//                     <Bot size={26} />
//                   </div>
//                   <p className="text-[16px] font-bold text-slate-900">Hello! How can I help you today?</p>
//                   <p className="mt-1 max-w-sm text-[13px] text-slate-400">
//                     Ask me anything about documentation, SRS, SOPs, templates, and best practices.
//                   </p>
//                   <div className="mt-6 flex w-full max-w-md flex-col gap-2">
//                     {SUGGESTIONS.map((s) => (
//                       <button
//                         key={s}
//                         onClick={() => sendMessage(s)}
//                         className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-[13px] font-medium text-slate-600 hover:border-violet-200 hover:bg-violet-50/60"
//                       >
//                         {s} <span className="text-violet-400">→</span>
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               ) : (
//                 <div className="space-y-5">
//                   {activeChat.messages.map((m, i) => (
//                     <div key={m.id || i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
//                       <div className={`max-w-[75%] ${m.role === 'user' ? '' : 'flex gap-2.5'}`}>
//                         {m.role === 'assistant' && (
//                           <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
//                             <Bot size={14} />
//                           </div>
//                         )}
//                         <div>
//                           <div
//                             className={`rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
//                               m.role === 'user' ? 'bg-violet-600 text-white' : 'bg-slate-50 text-slate-700'
//                             }`}
//                           >
//                             {m.text}
//                           </div>
//                           <div className={`mt-1 flex items-center gap-2 text-[11px] text-slate-400 ${m.role === 'user' ? 'justify-end' : ''}`}>
//                             {timeLabel(m.time)}
//                             {m.role === 'assistant' && (
//                               <span className="flex items-center gap-1.5">
//                                 <Copy size={12} className="cursor-pointer hover:text-slate-600" onClick={() => navigator.clipboard?.writeText(m.text)} />
//                                 <ThumbsUp size={12} className="cursor-pointer hover:text-slate-600" />
//                                 <ThumbsDown size={12} className="cursor-pointer hover:text-slate-600" />
//                               </span>
//                             )}
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                   {typing && (
//                     <div className="flex gap-2.5">
//                       <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
//                         <Bot size={14} />
//                       </div>
//                       <div className="rounded-2xl bg-slate-50 px-4 py-3">
//                         <span className="flex gap-1">
//                           <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-300 [animation-delay:-0.2s]" />
//                           <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-300 [animation-delay:-0.1s]" />
//                           <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-300" />
//                         </span>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>

//             <div className="border-t border-slate-100 p-4">
//               <form
//                 onSubmit={(e) => { e.preventDefault(); sendMessage(input) }}
//                 className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 focus-within:border-violet-300"
//               >
//                 <input
//                   value={input}
//                   onChange={(e) => setInput(e.target.value)}
//                   placeholder="Type your message..."
//                   className="w-full text-[13.5px] outline-none placeholder:text-slate-400"
//                 />
//                 <button type="submit" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white hover:bg-violet-700">
//                   <Send size={14} />
//                 </button>
//               </form>
//               <p className="mt-2 text-center text-[11px] text-slate-400">AI can make mistakes. Please verify important information.</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   )
// }
