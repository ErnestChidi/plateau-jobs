import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { adminAppOrigin, isSafeAdminHandoffUrl } from '../lib/site'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'

function redirectPath(role: string | undefined, from?: string) {
  if (from && from !== '/login') return from
  if (role === 'employer') return '/employer'
  if (role === 'candidate') return '/candidate'
  return '/'
}

function roleName(user: { roles: (string | { name: string })[] }) {
  const r = user.roles[0]
  return typeof r === 'string' ? r : r.name
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const loc = useLocation() as { state?: { from?: string } }
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [pending, setPending] = useState(false)

  const handoffToAdmin = (token: string, targetBase: string) => {
    const clean = targetBase.replace(/#.*$/, '')
    window.location.href = `${clean}#token=${encodeURIComponent(token)}`
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          No account?{' '}
          <Link to="/register" className="font-medium text-blue-600 dark:text-blue-400">
            Register
          </Link>
        </p>
        <form
          className="mt-8 flex flex-col gap-4"
          onSubmit={async (e) => {
            e.preventDefault()
            setErr('')
            setPending(true)
            try {
              const user = await login(email, password)
              const r = roleName(user)
              const token = localStorage.getItem('plateau_token')
              const redirectParam = searchParams.get('redirect')

              if (token && redirectParam && isSafeAdminHandoffUrl(redirectParam)) {
                handoffToAdmin(token, redirectParam)
                return
              }

              const staffRoles = user.roles
              const isStaff = staffRoles.includes('admin') || staffRoles.includes('super_admin')
              if (isStaff && token) {
                handoffToAdmin(token, adminAppOrigin())
                return
              }

              navigate(redirectPath(r, loc.state?.from))
            } catch {
              setErr('Invalid email or password.')
            } finally {
              setPending(false)
            }
          }}
        >
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Email</label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Password</label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1"
            />
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
