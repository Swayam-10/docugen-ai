import { Link, useNavigate } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { ChevronRight, Bell, LogOut, User as UserIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function initials(name) {
  if (!name) return '?'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export default function Topbar({ crumbs = [] }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4 lg:px-8">
      <div className="flex items-center gap-1.5 text-[13px] text-slate-400">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={13} className="text-slate-300" />}
            {c.to ? (
              <Link to={c.to} className="hover:text-slate-600">{c.label}</Link>
            ) : (
              <span className="font-medium text-slate-600">{c.label}</span>
            )}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-4">
        <button className="relative rounded-full p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600">
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
        </button>
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-100 bg-violet-50 text-[13px] font-bold text-violet-600"
          >
            {initials(user?.name)}
          </button>
          {open && (
            <div className="absolute right-0 top-11 z-20 w-48 rounded-xl border border-slate-100 bg-white p-1.5 shadow-lg">
              <div className="px-3 py-2">
                <p className="truncate text-[13px] font-semibold text-slate-800">{user?.name}</p>
                <p className="truncate text-[11.5px] text-slate-400">{user?.email}</p>
              </div>
              <div className="my-1 h-px bg-slate-100" />
              <Link
                to="/app/settings"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50"
              >
                <UserIcon size={15} /> Profile settings
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-rose-500 hover:bg-rose-50"
              >
                <LogOut size={15} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
