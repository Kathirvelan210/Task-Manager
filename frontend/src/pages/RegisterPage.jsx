import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()

  const validate = () => {
    const e = {}

    if (!form.username || form.username.length < 3) {
      e.username = 'Username must be at least 3 characters'
    }

    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) {
      e.email = 'Valid email is required'
    }

    if (!form.password || form.password.length < 6) {
      e.password = 'Password must be at least 6 characters'
    }

    if (form.password !== form.confirmPassword) {
      e.confirmPassword = 'Passwords do not match'
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()

    if (!validate()) return

    setLoading(true)

    try {
      await register({
        username: form.username,
        email: form.email,
        password: form.password,
        fullName: form.fullName
      })

      toast.success('Account created! Welcome to TaskFlow.')
      navigate('/dashboard')
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Registration failed. Please try again.'

      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const Field = ({
    name,
    label,
    type = 'text',
    placeholder
  }) => (
    <div className="min-w-0">
      <label className="label">
        {label}
      </label>

      <input
        type={type}
        value={form[name]}
        onChange={(e) => {
          setForm((f) => ({
            ...f,
            [name]: e.target.value
          }))

          setErrors((err) => ({
            ...err,
            [name]: ''
          }))
        }}
        placeholder={placeholder}
        className={`input-field w-full ${
          errors[name]
            ? 'border-red-400 focus:ring-red-400'
            : ''
        }`}
      />

      {errors[name] && (
        <p className="mt-1.5 text-xs text-red-500">
          {errors[name]}
        </p>
      )}
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M9 11l3 3L22 4"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <span className="text-xl font-bold text-slate-900 dark:text-white">
            TaskFlow
          </span>
        </div>

        {/* Card */}
        <div className="card p-8 overflow-hidden">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
            Create your account
          </h1>

          <p className="text-slate-500 dark:text-slate-400 mb-6">
            Start organizing your tasks today — free forever.
          </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

            {/* Responsive Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                name="username"
                label="Username"
                placeholder="johndoe"
              />

              <Field
                name="fullName"
                label="Full Name"
                placeholder="John Doe"
              />
            </div>

            <Field
              name="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
            />

            <Field
              name="password"
              label="Password"
              type="password"
              placeholder="Min. 6 characters"
            />

            <Field
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Repeat password"
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />

                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 
                      0 0 5.373 0 12h4z"
                    />
                  </svg>

                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}

          <Link
            to="/login"
            className="font-semibold text-primary-600 dark:text-primary-400 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}