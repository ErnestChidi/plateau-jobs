import { motion } from 'framer-motion'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth, usePrimaryRole } from '../../auth/AuthContext'
import { cn } from '../../lib/cn'
import { isAdminHost, mainAppOrigin } from '../../lib/site'
import { Button } from '../ui/Button'
import type { ReactNode } from 'react'

type Item = { to: string; label: string; end?: boolean }

export function DashboardShell({
  title,
  navItems,
  children,
}: {
  title: string
  navItems: Item[]
  children: ReactNode
}) {
  const { user, logout } = useAuth()
  const role = usePrimaryRole(user)
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-100 transition-colors duration-300 dark:from-slate-800 dark:via-slate-800/95 dark:to-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row md:px-6">
        <motion.aside
          initial={{ x: -16, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-card w-full shrink-0 rounded-2xl p-4 md:w-56"
        >
          <div className="mb-6">
            {isAdminHost() ? (
              <a
                href={mainAppOrigin()}
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                ← Main site
              </a>
            ) : (
              <Link to="/" className="text-sm font-bold text-slate-900 dark:text-slate-100">
                ← Plateau Jobs
              </Link>
            )}
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-blue-600 dark:text-blue-400">
              {role}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={
                  item.end ??
                  (item.to === '/' || item.to === '/candidate' || item.to === '/employer')
                }
                className={({ isActive }) =>
                  cnNav(isActive)
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-8 border-t border-slate-200 pt-4 dark:border-slate-600/50">
            <p className="mb-2 truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'w-full justify-start !px-2',
                isAdminHost() &&
                  'rounded-xl border-2 border-slate-300 bg-white/60 hover:border-slate-400 hover:bg-white dark:border-slate-500 dark:bg-slate-700/50 dark:hover:border-slate-400 dark:hover:bg-slate-600/50',
              )}
              onClick={() => {
                void logout().then(() => {
                  if (isAdminHost()) {
                    window.location.href = `${mainAppOrigin()}/`
                  } else {
                    navigate('/')
                  }
                })
              }}
            >
              Log out
            </Button>
          </div>
        </motion.aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}

function cnNav(active: boolean) {
  return [
    'rounded-xl px-3 py-2 text-sm font-medium transition-colors',
    active
      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 dark:bg-blue-500 dark:shadow-blue-900/40'
      : 'text-slate-600 hover:bg-white/80 dark:text-slate-300 dark:hover:bg-slate-700/70',
  ].join(' ')
}
