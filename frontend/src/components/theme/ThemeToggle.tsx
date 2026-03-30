import { useTheme } from '../../theme/ThemeContext'
import { cn } from '../../lib/cn'

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-300 ease-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
        'border-slate-200/80 bg-white/80 text-amber-500 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700/80 dark:text-amber-300 dark:hover:bg-slate-600/80',
        'dark:focus-visible:ring-offset-slate-900',
        className,
      )}
    >
      <span className="sr-only">Toggle theme</span>
      {theme === 'dark' ? (
        <svg className="h-[1.15rem] w-[1.15rem]" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path d="M12 3a1 1 0 0 0-1 1v1a1 1 0 0 0 2 0V4a1 1 0 0 0-1-1zm0 15a1 1 0 0 0-1 1v1a1 1 0 0 0 2 0v-1a1 1 0 0 0-1-1zm8-7a1 1 0 0 0-1-1h-1a1 1 0 0 0 0 2h1a1 1 0 0 0 1-1zM7 12a1 1 0 0 0-1-1H5a1 1 0 0 0 0 2h1a1 1 0 0 0 1-1zm11.657-5.657a1 1 0 0 0-1.414 0l-.707.707a1 1 0 1 0 1.414 1.414l.707-.707a1 1 0 0 0 0-1.414zM8.464 15.536a1 1 0 0 0-1.414 0l-.707.707a1 1 0 1 0 1.414 1.414l.707-.707a1 1 0 0 0 0-1.414zM8.464 8.464a1 1 0 0 0 0-1.414L7.757 6.343a1 1 0 0 0-1.414 1.414l.707.707a1 1 0 0 0 1.414 0zm7.072 7.072a1 1 0 0 0 0 1.414l.707.707a1 1 0 1 0 1.414-1.414l-.707-.707a1 1 0 0 0-1.414 0zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
        </svg>
      ) : (
        <svg className="h-[1.15rem] w-[1.15rem]" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path d="M21.64 13a1 1 0 0 0-1.05-.14 8.05 8.05 0 0 1-3.37.73 8.15 8.15 0 0 1-8.14-8.1 8.59 8.59 0 0 1 .25-2A1 1 0 0 0 8 2.36a10.14 10.14 0 1 0 14 11.28 1 1 0 0 0-.36-1.64z" />
        </svg>
      )}
    </button>
  )
}
