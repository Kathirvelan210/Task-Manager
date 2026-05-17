import { useState } from 'react'
import { format, isPast, isToday } from 'date-fns'
import { useTask } from '../../context/TaskContext'
import toast from 'react-hot-toast'

export default function TaskCard({ task, onEdit }) {
  const { updateTaskStatus, deleteTask } = useTask()
  const [deleting, setDeleting] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const statusConfig = {
    PENDING: { label: 'Pending', cls: 'badge-pending', next: 'IN_PROGRESS', nextLabel: 'Start' },
    IN_PROGRESS: { label: 'In Progress', cls: 'badge-in-progress', next: 'COMPLETED', nextLabel: 'Complete' },
    COMPLETED: { label: 'Completed', cls: 'badge-completed', next: 'PENDING', nextLabel: 'Reopen' },
  }

  const priorityConfig = {
    HIGH: { cls: 'badge-high', dot: 'bg-red-500' },
    MEDIUM: { cls: 'badge-medium', dot: 'bg-orange-400' },
    LOW: { cls: 'badge-low', dot: 'bg-slate-400' },
  }

  const sc = statusConfig[task.status]
  const pc = priorityConfig[task.priority]

  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'COMPLETED'
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate))

  const handleStatusChange = async () => {
    try {
      await updateTaskStatus(task.id, sc.next)
    } catch {
      toast.error('Failed to update status')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return
    setDeleting(true)
    try {
      await deleteTask(task.id)
    } catch {
      toast.error('Failed to delete task')
      setDeleting(false)
    }
  }

  return (
    <div className={`card p-5 hover:shadow-card-hover transition-all duration-200 animate-fade-in ${task.status === 'COMPLETED' ? 'opacity-80' : ''}`}>
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Checkbox */}
          <button
            onClick={handleStatusChange}
            className={`flex-shrink-0 w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center transition-all ${
              task.status === 'COMPLETED'
                ? 'border-emerald-500 bg-emerald-500'
                : 'border-slate-300 dark:border-slate-600 hover:border-primary-500'
            }`}
          >
            {task.status === 'COMPLETED' && (
              <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                <path d="M5 13l4 4L19 7"/>
              </svg>
            )}
          </button>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-semibold text-slate-900 dark:text-white leading-snug ${task.status === 'COMPLETED' ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
              {task.title}
            </p>
            {task.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
            )}
          </div>
        </div>

        {/* Menu */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setMenuOpen(m => !m)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
            </svg>
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-8 z-20 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 py-1 animate-slide-down">
                <button
                  onClick={() => { onEdit(task); setMenuOpen(false) }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Edit
                </button>
                <button
                  onClick={() => { handleStatusChange(); setMenuOpen(false) }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                  </svg>
                  {sc.nextLabel}
                </button>
                <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
                <button
                  onClick={() => { handleDelete(); setMenuOpen(false) }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                  </svg>
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tags row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className={sc.cls}>{sc.label}</span>
        <span className={pc.cls}>
          <span className={`w-1.5 h-1.5 rounded-full ${pc.dot} inline-block`} />
          {task.priority}
        </span>
        {task.dueDate && (
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${
            isOverdue ? 'text-red-600 dark:text-red-400'
            : isDueToday ? 'text-orange-600 dark:text-orange-400'
            : 'text-slate-500 dark:text-slate-400'
          }`}>
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            {isOverdue ? 'Overdue · ' : isDueToday ? 'Due today · ' : ''}
            {format(new Date(task.dueDate), 'MMM d, yyyy')}
          </span>
        )}
      </div>
    </div>
  )
}
