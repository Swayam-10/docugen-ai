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
  const [saved, setSaved] = useState(false)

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

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            {active === 'profile' && (
              <>
                <p className="mb-5 text-[15px] font-bold text-slate-900">Profile Information</p>
                <p className="mb-6 text-[13px] text-slate-400">Update your account details</p>

                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-50 text-[18px] font-bold text-violet-600">
                    {initials(user?.name)}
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
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <button onClick={handleSave} className="rounded-lg bg-violet-600 px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm shadow-violet-200 hover:bg-violet-700">
                    Save Changes
                  </button>
                  {saved && <span className="text-[12.5px] font-medium text-emerald-600">Saved!</span>}
                </div>
              </>
            )}
          </div>
        </div>
    </>
  )
}


