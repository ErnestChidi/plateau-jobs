/** Hostname for the admin SPA (no port). */
export function adminHostname(): string {
  return import.meta.env.VITE_ADMIN_HOSTNAME || 'admin.localhost'
}

export function isAdminHost(): boolean {
  if (typeof window === 'undefined') return false
  return window.location.hostname === adminHostname()
}

/** Full origin for the admin dashboard (e.g. http://admin.localhost:5173). */
export function adminAppOrigin(): string {
  const explicit = import.meta.env.VITE_ADMIN_ORIGIN as string | undefined
  if (explicit) return explicit.replace(/\/$/, '')
  if (typeof window === 'undefined') return ''
  const proto = window.location.protocol
  const port = window.location.port ? `:${window.location.port}` : ''
  return `${proto}//${adminHostname()}${port}`
}

/** Main marketing app origin (for login redirects from the admin host). */
export function mainAppOrigin(): string {
  const explicit = import.meta.env.VITE_MAIN_ORIGIN as string | undefined
  if (explicit) return explicit.replace(/\/$/, '')
  if (typeof window === 'undefined') return ''
  if (isAdminHost()) {
    const proto = window.location.protocol
    const port = window.location.port ? `:${window.location.port}` : ''
    return `${proto}//localhost${port}`
  }
  return window.location.origin
}

/** Allow handing off the session to the admin origin after login (local dev only). */
export function isSafeAdminHandoffUrl(url: string): boolean {
  try {
    const u = new URL(url)
    const expectedHost = adminHostname()
    return u.hostname === expectedHost && (u.protocol === 'http:' || u.protocol === 'https:')
  } catch {
    return false
  }
}
