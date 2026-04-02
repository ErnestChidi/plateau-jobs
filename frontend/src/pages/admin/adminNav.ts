/** Sidebar links for admin dashboard (AdminApp routes). */
export const ADMIN_SHELL_NAV = [
  { to: '/', label: 'Analytics', end: true as const },
  { to: '/jobs', label: 'Jobs' },
  { to: '/users/employer', label: 'Employer' },
  { to: '/users/candidate', label: 'Candidate' },
  { to: '/users/admin', label: 'Admin' },
  { to: '/users/super_admin', label: 'Super admin' },
] as const

export type AdminNavItem = { to: string; label: string; end?: boolean }

/** Inserts Activity after Analytics for super admins. */
export function adminShellNav(roles: string[]): AdminNavItem[] {
  const nav: AdminNavItem[] = [...ADMIN_SHELL_NAV]
  if (roles.includes('super_admin')) {
    nav.splice(1, 0, { to: '/activity', label: 'Activity' })
  }
  return nav
}
