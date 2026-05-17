import { useState } from 'react'
import { useTask } from '../../context/TaskContext'

export default function TaskFilters() {
  const { filters, setFilters } = useTask()
  const [search, setSearch] = useState(filters.search || '')

  const handleSearch = (e) => {
    e.preventDefault()
    setFilters({ search })
  }

  const handleFilter = (key, value) => {
    setFilters({ [key]: value })
  }

  const clearAll = () => {
    setSearch('')
    setFilters({ status: '', priority: '', dueDateFrom: '', dueDateTo: '', search: '', sortBy: 'createdAt', sortDir: 'desc' })
  }

  const hasActiveFilters = filters.status || filters.priority || filters.search || filters.dueDateFrom

  return (
    <div className="card p-4 space-y-4">
      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="input-field pl-10"
          />
        </div>
        <button type="submit" className="btn-primary px-4 py-2.5">Search</button>
      </form>

      {/* Filter row */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Status filter */}
        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Status:</span>
          {['', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map(s => (
            <button
              key={s}
              onClick={() => handleFilter('status', s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filters.status === s
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {s === '' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Priority filter */}
        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Priority:</span>
          {['', 'HIGH', 'MEDIUM', 'LOW'].map(p => (
            <button
              key={p}
              onClick={() => handleFilter('priority', p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filters.priority === p
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {p === '' ? 'All' : p}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1 ml-auto">
          <select
            value={`${filters.sortBy}:${filters.sortDir}`}
            onChange={e => {
              const [sortBy, sortDir] = e.target.value.split(':')
              setFilters({ sortBy, sortDir })
            }}
            className="input-field py-1.5 text-xs"
          >
            <option value="createdAt:desc">Newest first</option>
            <option value="createdAt:asc">Oldest first</option>
            <option value="dueDate:asc">Due date (asc)</option>
            <option value="dueDate:desc">Due date (desc)</option>
            <option value="priority:desc">Priority (high)</option>
            <option value="title:asc">Title (A–Z)</option>
          </select>

          {hasActiveFilters && (
            <button onClick={clearAll} className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
