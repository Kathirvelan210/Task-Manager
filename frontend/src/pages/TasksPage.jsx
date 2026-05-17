import { useEffect, useState } from 'react'
import { useTask } from '../context/TaskContext'
import TaskCard from '../components/tasks/TaskCard'
import TaskFilters from '../components/tasks/TaskFilters'
import TaskModal from '../components/tasks/TaskModal'

export default function TasksPage() {
  const { tasks, loading, totalPages, currentPage, totalElements, filters, fetchTasks, setPage } = useTask()
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState(null)

  useEffect(() => {
    fetchTasks()
  }, [filters])

  const handleEdit = (task) => {
    setEditTask(task)
    setShowModal(true)
  }

  const handleCreate = () => {
    setEditTask(null)
    setShowModal(true)
  }

  const handleClose = () => {
    setShowModal(false)
    setEditTask(null)
    fetchTasks()
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">My Tasks</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {totalElements} {totalElements === 1 ? 'task' : 'tasks'} total
          </p>
        </div>
        <button onClick={handleCreate} className="btn-primary">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Task
        </button>
      </div>

      {/* Filters */}
      <TaskFilters />

      {/* Task Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 h-36 animate-pulse">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-3" />
              <div className="h-3 bg-slate-100 dark:bg-slate-700/60 rounded w-full mb-2" />
              <div className="h-3 bg-slate-100 dark:bg-slate-700/60 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary-500 dark:text-primary-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No tasks found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            {filters.search || filters.status || filters.priority
              ? 'Try adjusting your filters or search query.'
              : 'Create your first task to get started!'}
          </p>
          <button onClick={handleCreate} className="btn-primary mx-auto">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Task
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} onEdit={handleEdit} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 0}
                className="btn-secondary px-4 py-2 disabled:opacity-40"
              >
                ← Prev
              </button>
              <div className="flex gap-1">
                {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                  const page = totalPages <= 7 ? i : Math.max(0, Math.min(currentPage - 3, totalPages - 7)) + i
                  return (
                    <button
                      key={page}
                      onClick={() => setPage(page)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                        page === currentPage
                          ? 'bg-primary-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                      }`}
                    >
                      {page + 1}
                    </button>
                  )
                })}
              </div>
              <button
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="btn-secondary px-4 py-2 disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {showModal && (
        <TaskModal task={editTask} onClose={handleClose} />
      )}
    </div>
  )
}
