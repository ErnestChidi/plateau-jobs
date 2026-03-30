import { cn } from '../../lib/cn'
import type { HTMLAttributes } from 'react'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/60 bg-white/80 backdrop-blur-md shadow-lg shadow-slate-200/50 transition-colors duration-300',
        'dark:border-slate-600/40 dark:bg-slate-800/70 dark:shadow-black/25',
        className,
      )}
      {...props}
    />
  )
}
