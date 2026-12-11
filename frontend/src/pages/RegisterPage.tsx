import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { extractApiErrorMessage } from '../services/api'
import { Button } from '../components/ui/Button'
import { AlertBanner } from '../components/ui/FeedbackStates'
import { GrabASeatLogo } from '../components/ui/GrabASeatLogo'
import { Input } from '../components/ui/Input'

interface RegisterErrors {
  name?: string
  email?: string
  password?: string
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = (): boolean => {
    const errors: RegisterErrors = {}
    if (!name.trim()) {
      errors.name = 'Full name is required.'
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    if (!validate()) return

    setIsSubmitting(true)
    try {
      await register({ name: name.trim(), email: email.trim(), password })
      navigate('/login?registered=1', { replace: true })
    } catch (err) {
      setSubmitError(extractApiErrorMessage(err, 'Unable to create account.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="grid w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200/80 md:grid-cols-2">
        {/* Left Topographic Feature Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-8 text-white md:flex">
          <svg
            aria-hidden="true"
            viewBox="0 0 320 400"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            fill="none"
          >
            <path d="M-20 80 C 60 40, 140 140, 240 90 S 340 40, 360 100" stroke="white" strokeWidth="1.5" />
            <path d="M-20 140 C 80 100, 150 210, 260 150 S 340 120, 360 170" stroke="white" strokeWidth="1.5" />
            <path d="M-20 210 C 70 180, 160 270, 250 220 S 340 190, 360 240" stroke="white" strokeWidth="1.5" />
            <path d="M-20 290 C 90 250, 170 330, 270 280 S 340 260, 360 310" stroke="white" strokeWidth="1.5" />
            <circle cx="250" cy="70" r="64" stroke="white" strokeWidth="1.2" />
            <circle cx="60" cy="340" r="80" stroke="white" strokeWidth="1.2" />
          </svg>

          <div className="relative">
            <span className="inline-block rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold tracking-wider uppercase">
              Join GrabASeat
            </span>
            <h2 className="mt-6 text-2xl font-bold leading-snug">
              Reserve your seat
              <br />
              in seconds.
            </h2>
            <p className="mt-3 text-sm text-indigo-100">
              Create a free account to browse upcoming shows, book tickets, and manage cancellations effortlessly.
            </p>
          </div>

          <p className="relative text-xs text-indigo-200">
            Transparent pricing · Instant cancellation refunds
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-9">
          <div className="flex items-center gap-2">
            <GrabASeatLogo size="md" />
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
            Create your GrabASeat account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Fill in your details to get started.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {submitError && <AlertBanner tone="error" message={submitError} />}

            <Input
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldErrors.name}
            />

            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              rightElement={
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="rounded p-1 text-slate-400 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
