import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [role, setRole] = useState<'candidate' | 'employer'>('candidate')
  const [err, setErr] = useState('')
  const [pending, setPending] = useState(false)

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Join Plateau Jobs</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-600 dark:text-blue-400">
            Sign in
          </Link>
        </p>
        <form
          className="mt-8 flex flex-col gap-4"
          onSubmit={async (e) => {
            e.preventDefault()
            setErr('')
            setPending(true)
            try {
              const user = await register({
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
                role,
              })
              const r = user.roles[0]
              const roleName = typeof r === 'string' ? r : (r as { name: string }).name
              navigate(roleName === 'employer' ? '/employer' : '/candidate')
            } catch (ex: unknown) {
              const ax = ex as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
              const msg = ax.response?.data?.message || 'Could not register. Check your inputs.'
              setErr(msg)
            } finally {
              setPending(false)
            }
          }}
        >
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">I am a</label>
            <div className="mt-2 flex gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="role"
                  checked={role === 'candidate'}
                  onChange={() => setRole('candidate')}
                />
                Candidate
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="role"
                  checked={role === 'employer'}
                  onChange={() => setRole('employer')}
                />
                Employer
              </label>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Name</label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </div>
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
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Confirm password</label>
            <Input
              type="password"
              required
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              className="mt-1"
            />
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
