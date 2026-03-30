import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { adminAppOrigin } from '../../lib/site'

/** Sends `/admin` and `/admin/*` on the main host to the admin subdomain. */
export function LegacyAdminRedirect() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    const rest = pathname.replace(/^\/admin\/?/, '') || ''
    const path = rest ? `/${rest}` : '/'
    window.location.replace(`${adminAppOrigin()}${path}${search}`)
  }, [pathname, search])

  return (
    <div className="flex min-h-[40vh] items-center justify-center text-slate-500">
      Opening admin dashboard…
    </div>
  )
}
