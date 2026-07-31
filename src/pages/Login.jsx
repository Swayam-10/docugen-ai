import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Sparkles, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) {
      setError('Enter your email and password.')
      return
    }

    setSubmitting(true)
    try {
      const res = await login({ email, password })
      if (!res || !res.ok) {
        setError(res?.error || 'Invalid email or password.')
        setSubmitting(false)
        return
      }
      navigate(location.state?.from || '/app', { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed.')
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
            <Sparkles size={20} />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-[13px] text-slate-500">Log in to continue to DocuGen AI</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          {error && (
            <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-600">{error}</p>
          )}

          <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600">Email</label>
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 focus-within:border-violet-300">
            <Mail size={16} className="text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full text-[13.5px] outline-none placeholder:text-slate-400"
            />
          </div>

          <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600">Password</label>
          <div className="mb-2 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 focus-within:border-violet-300">
            <Lock size={16} className="text-slate-400" />
            <input
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setShowPw((s) => !s)}
              placeholder="••••••••"
              className="w-full text-[13.5px] outline-none placeholder:text-slate-400"
            />
            <button type="button" onClick={() => setShowPw((s) => !s)} className="text-slate-400 hover:text-slate-600">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-2.5 text-[13.5px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700 disabled:opacity-70"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : 'Log In'}
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-slate-500">
          Don't have an account?{' '}
          <Link to="/signup" className="font-semibold text-violet-600 hover:text-violet-700">Sign up</Link>
        </p>
      </div>
    </div>
  )
}
