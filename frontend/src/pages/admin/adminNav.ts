/** Sidebar links for admin dashboard (AdminApp routes). */
export const ADMIN_SHELL_NAV = [
  { to: '/', label: 'Analytics', end: true as const },
  { to: '/jobs', label: 'Jobs' },
  { to: '/users/employer', label: 'Employer' },
  { to: '/users/candidate', label: 'Candidate' },
  { to: '/users/admin', label: 'Admin' },
] as const
