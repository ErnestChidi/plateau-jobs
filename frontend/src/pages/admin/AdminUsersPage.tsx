import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import type { Paginated, User } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { ADMIN_SHELL_NAV } from './adminNav'

const SECTIONS = [
  { role: 'candidate' as const, title: 'Candidates', description: 'Job seekers registered on the platform.' },
  { role: 'employer' as const, title: 'Employers', description: 'Company accounts posting jobs.' },
  { role: 'admin' as const, title: 'Administrators', description: 'Staff with full platform access.' },
]

const ASSIGNABLE_ROLES = ['candidate', 'employer', 'admin'] as const

const VALID_ROLES = new Set(SECTIONS.map((s) => s.role))

export function AdminUsersPage() {
  const { role: roleParam } = useParams<{ role: string }>()
  const qc = useQueryClient()

  if (!roleParam || !VALID_ROLES.has(roleParam as (typeof SECTIONS)[number]['role'])) {
    return <Navigate to="/users/candidate" replace />
  }

  const role = roleParam as (typeof SECTIONS)[number]['role']
  const section = SECTIONS.find((s) => s.role === role)!

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', role],
    queryFn: async () => (await api.get<Paginated<User>>('/admin/users', { params: { role } })).data,
  })

  const roleMut = useMutation({
    mutationFn: async ({ id, role: next }: { id: number; role: string }) => {
      await api.patch(`/admin/users/${id}/role`, { role: next })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  return (
    <DashboardShell title="Admin" navItems={[...ADMIN_SHELL_NAV]}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{section.title}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{section.description}</p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Use the sidebar to switch between Employer, Candidate, and Admin lists.</p>

      <div className="mt-8">
        <UserRoleTable
          paginated={data}
          isLoading={isLoading}
          onAssignRole={(id, r) => roleMut.mutate({ id, role: r })}
          pending={roleMut.isPending}
        />
      </div>
    </DashboardShell>
  )
}

function UserRoleTable({
  paginated,
  isLoading,
  onAssignRole,
  pending,
}: {
  paginated: Paginated<User> | undefined
  isLoading: boolean
  onAssignRole: (id: number, role: string) => void
  pending: boolean
}) {
  const users = paginated?.data ?? []
  const total = paginated?.meta?.total

  return (
    <section>
      {typeof total === 'number' && (
        <p className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-400">
          Total in this group: <span className="text-slate-900 dark:text-slate-100">{total}</span>
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-600/70 dark:bg-slate-800/75 dark:shadow-black/20">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-700/40">
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Name</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Email</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Roles</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">Set role</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && users.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                    No users in this group.
                  </td>
                </tr>
              )}
              {!isLoading &&
                users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/80 dark:border-slate-600/50 dark:hover:bg-slate-700/35"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{u.name}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td className="px-4 py-3 text-xs text-blue-600 dark:text-blue-400">{u.roles.join(', ') || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1">
                        {ASSIGNABLE_ROLES.map((r) => (
                          <Button
                            key={r}
                            size="sm"
                            variant="secondary"
                            disabled={pending}
                            className="border border-slate-200"
                            onClick={() => onAssignRole(u.id, r)}
                          >
                            {r}
                          </Button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
