import { NavLink } from 'react-router-dom'
import {
  Sparkles,
  LayoutDashboard,
  FilePenLine,
  History,
  LayoutTemplate,
  MessageSquareText,
  Settings,
  HelpCircle,
} from 'lucide-react'

const navItems = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/generate', label: 'Generate Document', icon: FilePenLine },
  { to: '/app/history', label: 'Documents History', icon: History },
  { to: '/app/templates', label: 'Templates', icon: LayoutTemplate },
  { to: '/app/chat', label: 'AI Chat (Beta)', icon: MessageSquareText },
  { to: '/app/settings', label: 'Settings', icon: Settings },
  { to: '/app/help', label: 'Help & Support', icon: HelpCircle },
]

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-100 bg-white px-4 py-5">
      <div className="flex items-center gap-2.5 px-2 mb-8">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm shadow-violet-200">
          <Sparkles size={18} strokeWidth={2.25} />
        </div>
        <div>
          <p className="text-[15px] font-bold leading-tight text-slate-900">DocuGen AI</p>
          <p className="text-[11px] leading-tight text-slate-400">AI Documentation Automation</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                isActive
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-200'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`
            }
          >
            <Icon size={17} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
