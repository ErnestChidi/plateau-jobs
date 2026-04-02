import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { adminAppOrigin, mainAppOrigin } from '../../lib/site'
import type { ReactNode } from 'react'

export function SuperAdminRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading) return
    if (!user) {
      const here = `${adminAppOrigin()}${window.location.pathname}${window.location.search}`
      window.location.href = `${mainAppOrigin()}/login?redirect=${encodeURIComponent(here)}`
    }
  }, [user, loading])

  if (loading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
        Checking access…
      </div>
    )
  }

  if (!user.roles.includes('super_admin')) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
