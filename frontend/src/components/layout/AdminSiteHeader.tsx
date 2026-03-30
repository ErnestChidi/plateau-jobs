import { motion } from 'framer-motion'
import { Link as RouterLink } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { mainAppOrigin } from '../../lib/site'
import { ThemeToggle } from '../theme/ThemeToggle'
import { Button } from '../ui/Button'

export function AdminSiteHeader() {
  const { user, logout, loading } = useAuth()

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 border-b border-slate-200/80 bg-slate-900 text-white backdrop-blur-xl transition-colors duration-300 dark:border-slate-600/60 dark:bg-slate-800 dark:text-slate-100"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <RouterLink to="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sm font-bold text-white">
            AD
          </span>
          <span>Plateau Jobs Admin</span>
        </RouterLink>
        <div className="flex items-center gap-3">
          <ThemeToggle className="border-white/25 bg-white/10 text-amber-200 hover:bg-white/15 dark:border-white/20" />
          <a
            href={mainAppOrigin()}
            className="text-sm font-medium text-slate-300 hover:text-white"
          >
            Main site
          </a>
          {!loading && user && (
            <>
              <span className="hidden max-w-[160px] truncate text-xs text-slate-400 sm:inline">{user.email}</span>
              <Button
                size="sm"
                variant="secondary"
                className="!border-2 !border-white/45 !bg-slate-800 !text-white hover:!border-white/80 hover:!bg-slate-700"
                onClick={() => void logout().then(() => {
                  window.location.href = `${mainAppOrigin()}/`
                })}
              >
                Log out
              </Button>
            </>
          )}
        </div>
      </div>
    </motion.header>
  )
}
