import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { ActivityLog, Paginated } from '../../api/types'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { useAuth } from '../../auth/AuthContext'
import { adminShellNav } from './adminNav'

export function AdminActivityPage() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-activity-logs'],
    queryFn: async () => (await api.get<Paginated<ActivityLog>>('/admin/activity-logs')).data,
  })

  const rows = data?.data ?? []

  return (
    <DashboardShell title="Admin" navItems={adminShellNav(user?.roles ?? [])}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Activity</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Sign-ins, role changes, and account actions performed by staff accounts.
      </p>

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-600/70 dark:bg-slate-800/75">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-700/40">
                <th className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">When</th>
                <th className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">Action</th>
                <th className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">Details</th>
                <th className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">Actor</th>
                <th className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">Subject</th>
                <th className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">IP</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    No activity recorded yet.
                  </td>
                </tr>
              )}
              {!isLoading &&
                rows.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-slate-100 last:border-b-0 dark:border-slate-600/50"
                  >
                    <td className="whitespace-nowrap px-3 py-2 text-xs text-slate-600 dark:text-slate-400">
                      {log.created_at ? new Date(log.created_at).toLocaleString() : '—'}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-blue-700 dark:text-blue-400">{log.action}</td>
                    <td className="max-w-[240px] px-3 py-2 text-xs text-slate-700 dark:text-slate-300">
                      {log.description ?? '—'}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">
                      {log.actor ? `${log.actor.name} (${log.actor.email})` : '—'}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">
                      {log.subject_user ? `${log.subject_user.name}` : '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-slate-500">{log.ip_address ?? '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  )
}
