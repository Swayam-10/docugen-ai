import { useState } from 'react'
import { User, SlidersHorizontal, Bell, Shield, Plug, CreditCard, Upload } from 'lucide-react'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'billing', label: 'Billing', icon: CreditCard },
]

function initials(name) {
  if (!name) return '?'
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')
}

export default function Settings() {
  const { user, updateProfile } = useAuth()
  const [active, setActive] = useState('profile')
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [language, setLanguage] = useState('English')
  const [timezone, setTimezone] = useState('(UTC+05:30) Asia/Kolkata')
  const [saved, setSaved] = useState(false)

  const [prefs, setPrefs] = useState({ autoSave: true, compactView: false, defaultType: 'Meeting Minutes' })
  const [notifs, setNotifs] = useState({ email: true, product: false, weeklyDigest: true })

  const handleSave = () => {
    updateProfile({ name, email })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <>
      <Topbar crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Settings' }]} />
      <div className="flex-1 px-6 py-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your preferences and account settings.</p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
          <div className="h-fit rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium ${
                  active === t.id ? 'bg-violet-50 text-violet-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <t.icon size={16} /> {t.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            {active === 'profile' && (
              <>
                <p className="mb-5 text-[15px] font-bold text-slate-900">Profile Information</p>
                <p className="mb-6 text-[13px] text-slate-400">Update your account details and preferences.</p>

                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-50 text-[18px] font-bold text-violet-600">
                    {initials(user?.name)}
                  </div>
                  <div>
                    <button type="button" className="flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-[12.5px] font-semibold text-slate-600 hover:bg-slate-50">
                      <Upload size={14} /> Upload New
                    </button>
                    <p className="mt-1.5 text-[11.5px] text-slate-400">JPG, PNG or GIF. Max size 2MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600">Full Name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[13.5px] outline-none focus:border-violet-300"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600">Email Address</label>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[13.5px] outline-none focus:border-violet-300"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600">Language</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[13.5px] outline-none focus:border-violet-300"
                    >
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600">Time Zone</label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-[13.5px] outline-none focus:border-violet-300"
                    >
                      <option>(UTC+05:30) Asia/Kolkata</option>
                      <option>(UTC+00:00) UTC</option>
                      <option>(UTC-05:00) America/New_York</option>
                      <option>(UTC+01:00) Europe/London</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <button onClick={handleSave} className="rounded-lg bg-violet-600 px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700">
                    Save Changes
                  </button>
                  {saved && <span className="text-[12.5px] font-medium text-emerald-600">Saved!</span>}
                </div>
              </>
            )}

            {active === 'preferences' && (
              <>
                <p className="mb-5 text-[15px] font-bold text-slate-900">Preferences</p>
                <div className="space-y-4">
                  <ToggleRow
                    label="Auto-save drafts"
                    desc="Automatically save your input while generating a document."
                    checked={prefs.autoSave}
                    onChange={(v) => setPrefs((p) => ({ ...p, autoSave: v }))}
                  />
                  <ToggleRow
                    label="Compact table view"
                    desc="Show more rows per page in Documents History."
                    checked={prefs.compactView}
                    onChange={(v) => setPrefs((p) => ({ ...p, compactView: v }))}
                  />
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-slate-600">Default Document Type</label>
                    <select
                      value={prefs.defaultType}
                      onChange={(e) => setPrefs((p) => ({ ...p, defaultType: e.target.value }))}
                      className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-2.5 text-[13.5px] outline-none focus:border-violet-300"
                    >
                      <option>Meeting Minutes</option>
                      <option>Project Report</option>
                      <option>SOP</option>
                      <option>Technical Documentation</option>
                      <option>User Manual</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {active === 'notifications' && (
              <>
                <p className="mb-5 text-[15px] font-bold text-slate-900">Notifications</p>
                <div className="space-y-4">
                  <ToggleRow
                    label="Email notifications"
                    desc="Get notified by email when a document finishes generating."
                    checked={notifs.email}
                    onChange={(v) => setNotifs((n) => ({ ...n, email: v }))}
                  />
                  <ToggleRow
                    label="Product updates"
                    desc="Occasional emails about new features and templates."
                    checked={notifs.product}
                    onChange={(v) => setNotifs((n) => ({ ...n, product: v }))}
                  />
                  <ToggleRow
                    label="Weekly digest"
                    desc="A weekly summary of documents generated and time saved."
                    checked={notifs.weeklyDigest}
                    onChange={(v) => setNotifs((n) => ({ ...n, weeklyDigest: v }))}
                  />
                </div>
              </>
            )}

            {active === 'security' && (
              <>
                <p className="mb-5 text-[15px] font-bold text-slate-900">Security</p>
                <p className="text-[13px] text-slate-500">
                  Password changes aren't available in this demo build — this app runs entirely in your browser with
                  no backend, and your session lives in local storage on this device only.
                </p>
              </>
            )}

            {active === 'integrations' && (
              <>
                <p className="mb-5 text-[15px] font-bold text-slate-900">Integrations</p>
                <p className="text-[13px] text-slate-500">No integrations are connected yet.</p>
              </>
            )}

            {active === 'billing' && (
              <>
                <p className="mb-5 text-[15px] font-bold text-slate-900">Billing</p>
                <p className="text-[13px] text-slate-500">You're on the Free plan. No payment details on file.</p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

function ToggleRow({ label, desc, checked, onChange }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3.5">
      <div>
        <p className="text-[13.5px] font-semibold text-slate-700">{label}</p>
        <p className="text-[12px] text-slate-400">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-violet-600' : 'bg-slate-200'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  )
}
