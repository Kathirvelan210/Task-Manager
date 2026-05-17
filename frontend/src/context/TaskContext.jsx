import { createContext, useContext, useState, useCallback, useReducer } from 'react'
import { taskAPI } from '../services/api'
import toast from 'react-hot-toast'

const TaskContext = createContext(null)

const initialState = {
  tasks: [],
  stats: null,
  loading: false,
  totalPages: 0,
  totalElements: 0,
  currentPage: 0,
  filters: {
    status: '',
    priority: '',
    dueDateFrom: '',
    dueDateTo: '',
    search: '',
    sortBy: 'createdAt',
    sortDir: 'desc',
    page: 0,
    size: 10,
  }
}

function taskReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload }
    case 'SET_TASKS': return {
      ...state,
      tasks: action.payload.tasks,
      totalPages: action.payload.totalPages,
      totalElements: action.payload.totalElements,
      currentPage: action.payload.currentPage,
      loading: false
    }
    case 'SET_STATS': return { ...state, stats: action.payload }
    case 'ADD_TASK': return { ...state, tasks: [action.payload, ...state.tasks] }
    case 'UPDATE_TASK': return {
      ...state,
      tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t)
    }
    case 'DELETE_TASK': return {
      ...state,
      tasks: state.tasks.filter(t => t.id !== action.payload)
    }
    case 'SET_FILTERS': return {
      ...state,
      filters: { ...state.filters, ...action.payload, page: 0 }
    }
    case 'SET_PAGE': return {
      ...state,
      filters: { ...state.filters, page: action.payload }
    }
    default: return state
  }
}

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState)

  const fetchTasks = useCallback(async (overrideFilters = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const params = { ...state.filters, ...overrideFilters }
      // Remove empty params
      Object.keys(params).forEach(k => !params[k] && params[k] !== 0 && delete params[k])
      const res = await taskAPI.getAll(params)
      dispatch({ type: 'SET_TASKS', payload: res.data.data })
    } catch (err) {
      toast.error('Failed to fetch tasks')
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }, [state.filters])

  const fetchStats = useCallback(async () => {
    try {
      const res = await taskAPI.getStats()
      dispatch({ type: 'SET_STATS', payload: res.data.data })
    } catch {}
  }, [])

  const createTask = useCallback(async (data) => {
    const res = await taskAPI.create(data)
    dispatch({ type: 'ADD_TASK', payload: res.data.data })
    toast.success('Task created successfully!')
    fetchStats()
    return res.data.data
  }, [fetchStats])

  const updateTask = useCallback(async (id, data) => {
    const res = await taskAPI.update(id, data)
    dispatch({ type: 'UPDATE_TASK', payload: res.data.data })
    toast.success('Task updated successfully!')
    fetchStats()
    return res.data.data
  }, [fetchStats])

  const updateTaskStatus = useCallback(async (id, status) => {
    const res = await taskAPI.updateStatus(id, status)
    dispatch({ type: 'UPDATE_TASK', payload: res.data.data })
    fetchStats()
    return res.data.data
  }, [fetchStats])

  const deleteTask = useCallback(async (id) => {
    await taskAPI.delete(id)
    dispatch({ type: 'DELETE_TASK', payload: id })
    toast.success('Task deleted successfully!')
    fetchStats()
  }, [fetchStats])

  const setFilters = useCallback((filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters })
  }, [])

  const setPage = useCallback((page) => {
    dispatch({ type: 'SET_PAGE', payload: page })
  }, [])

  return (
    <TaskContext.Provider value={{
      ...state,
      fetchTasks,
      fetchStats,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      setFilters,
      setPage,
    }}>
      {children}
    </TaskContext.Provider>
  )
}

export const useTask = () => {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTask must be used within TaskProvider')
  return ctx
}
