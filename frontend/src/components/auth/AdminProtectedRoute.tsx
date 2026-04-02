import { useEffect } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { adminAppOrigin, mainAppOrigin } from '../../lib/site'
import type { ReactNode } from 'react'

function isAdminAreaRole(roles: string[]) {
  return roles.includes('admin') || roles.includes('super_admin')
}

export function AdminProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading) return
    if (!user) {
      const here = `${adminAppOrigin()}${window.location.pathname}${window.location.search}`
      window.location.href = `${mainAppOrigin()}/login?redirect=${encodeURIComponent(here)}`
      return
    }
    if (!isAdminAreaRole(user.roles)) {
      window.location.href = mainAppOrigin()
    }
  }, [user, loading])

  if (loading || !user || !isAdminAreaRole(user.roles)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
        Checking access…
      </div>
    )
  }

  return <>{children}</>
}
