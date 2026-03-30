import { motion } from 'framer-motion'
import { Link, NavLink } from 'react-router-dom'
import { useAuth, usePrimaryRole } from '../../auth/AuthContext'
import { adminAppOrigin } from '../../lib/site'
import { ThemeToggle } from '../theme/ThemeToggle'
import { Button } from '../ui/Button'

export function SiteHeader() {
  const { user, logout, loading } = useAuth()
  const role = usePrimaryRole(user)

  const dash =
    role === 'employer' ? '/employer' : role === 'candidate' ? '/candidate' : null

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 border-b border-white/40 bg-white/70 backdrop-blur-xl transition-colors duration-300 dark:border-slate-600/50 dark:bg-slate-800/85 dark:backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-md">
            PJ
          </span>
          <span>
            Plateau<span className="gradient-text"> Jobs</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 sm:flex">
          <NavLink
            to="/jobs"
            className={({ isActive }) =>
              `text-sm font-medium ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`
            }
          >
            Browse jobs
          </NavLink>
          {user && role === 'admin' && (
            <a
              href={adminAppOrigin()}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              Admin dashboard
            </a>
          )}
          {user && dash && (
            <NavLink
              to={dash}
              className={({ isActive }) =>
                `text-sm font-medium ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`
              }
            >
              Dashboard
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!loading && !user && (
            <>
              <Link to="/login">
                <Button size="sm" variant="ghost" className="!py-2">
                  Sign in
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm" variant="primary" className="!py-2">
                  Get started
                </Button>
              </Link>
            </>
          )}
          {user && (
            <>
              <span className="hidden max-w-[140px] truncate text-xs text-slate-500 dark:text-slate-400 sm:inline">
                {user.email}
              </span>
              <Button size="sm" variant="secondary" onClick={() => void logout()}>
                Log out
              </Button>
            </>
          )}
        </div>
      </div>
    </motion.header>
  )
}
