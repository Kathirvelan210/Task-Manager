import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTask } from '../context/TaskContext'
import { useAuth } from '../context/AuthContext'
import { format } from 'date-fns'

function StatCard({ label, value, color, icon, sub }) {
  return (
    <div className="card p-6 animate-fade-in">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{value ?? '—'}</p>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

function TaskRow({ task }) {
  const statusClass = {
    PENDING: 'badge-pending',
    IN_PROGRESS: 'badge-in-progress',
    COMPLETED: 'badge-completed',
  }[task.status] || 'badge-pending'

  const priorityClass = {
    HIGH: 'badge-high',
    MEDIUM: 'badge-medium',
    LOW: 'badge-low',
  }[task.priority] || 'badge-medium'

  return (
    <div className="flex items-center gap-4 py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/20 -mx-4 px-4 rounded-xl transition-colors">
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium text-slate-900 dark:text-white truncate ${task.status === 'COMPLETED' ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
          {task.title}
        </p>
        {task.dueDate && (
          <p className="text-xs text-slate-400 mt-0.5">Due {format(new Date(task.dueDate), 'MMM d, yyyy')}</p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={priorityClass}>{task.priority}</span>
        <span className={statusClass}>{task.status.replace('_', ' ')}</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { stats, tasks, fetchStats, fetchTasks, loading } = useTask()

  useEffect(() => {
    fetchStats()
    fetchTasks({ size: 5, sortBy: 'createdAt', sortDir: 'desc' })
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {greeting}, {user?.fullName?.split(' ')[0] || user?.username} 👋
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {format(new Date(), "EEEE, MMMM d, yyyy")} · Here's your task overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Tasks"
          value={stats?.total}
          color="bg-primary-100 dark:bg-primary-900/30"
          icon={<svg className="w-5 h-5 text-primary-600 dark:text-primary-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 12h6M9 8h6M9 16h4"/></svg>}
        />
        <StatCard
          label="Pending"
          value={stats?.pending}
          color="bg-amber-100 dark:bg-amber-900/30"
          icon={<svg className="w-5 h-5 text-amber-600 dark:text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
        />
        <StatCard
          label="In Progress"
          value={stats?.inProgress}
          color="bg-blue-100 dark:bg-blue-900/30"
          icon={<svg className="w-5 h-5 text-blue-600 dark:text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg>}
        />
        <StatCard
          label="Completed"
          value={stats?.completed}
          color="bg-emerald-100 dark:bg-emerald-900/30"
          icon={<svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
        />
        <StatCard
          label="Overdue"
          value={stats?.overdue}
          color="bg-red-100 dark:bg-red-900/30"
          icon={<svg className="w-5 h-5 text-red-600 dark:text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
        />
      </div>

      {/* Progress bar */}
      {stats && stats.total > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Overall Progress</h3>
            <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
              {Math.round((stats.completed / stats.total) * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
            <div
              className="bg-gradient-to-r from-primary-500 to-emerald-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${(stats.completed / stats.total) * 100}%` }}
            />
          </div>
          <div className="flex gap-6 mt-3">
            {[
              { label: 'Pending', val: stats.pending, color: 'bg-amber-400' },
              { label: 'In Progress', val: stats.inProgress, color: 'bg-blue-400' },
              { label: 'Completed', val: stats.completed, color: 'bg-emerald-400' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className={`w-2 h-2 rounded-full ${item.color}`} />
                {item.label}: {item.val}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent tasks */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Tasks</h3>
          <Link to="/tasks" className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 rounded-lg bg-slate-100 dark:bg-slate-700 animate-pulse" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">No tasks yet.</p>
            <Link to="/tasks" className="mt-2 inline-block text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
              Create your first task
            </Link>
          </div>
        ) : (
          <div>
            {tasks.map(task => <TaskRow key={task.id} task={task} />)}
          </div>
        )}
      </div>
    </div>
  )
}
