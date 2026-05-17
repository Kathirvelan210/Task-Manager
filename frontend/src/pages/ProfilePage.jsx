import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { userAPI } from '../services/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({ fullName: user?.fullName || '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await userAPI.updateProfile(form)
      updateUser(form)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your account details</p>
      </div>

      {/* Avatar section */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {user?.username?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{user?.fullName || user?.username}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
          <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 ring-1 ring-inset ring-primary-200 dark:ring-primary-800">
            {user?.role}
          </span>
        </div>
      </div>

      {/* Edit form */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Edit Information</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
              placeholder="Your full name"
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Username</label>
            <input type="text" value={user?.username} disabled className="input-field opacity-60 cursor-not-allowed" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={user?.email} disabled className="input-field opacity-60 cursor-not-allowed" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Account info */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Account Information</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Member since</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {user?.createdAt ? format(new Date(user.createdAt), 'MMMM d, yyyy') : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Account role</span>
            <span className="font-medium text-slate-900 dark:text-white">{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
