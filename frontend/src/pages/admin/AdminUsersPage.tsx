import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import type { Paginated, User } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { adminShellNav } from './adminNav'

const SECTIONS = [
  { role: 'candidate' as const, title: 'Candidates', description: 'Job seekers registered on the platform.' },
  { role: 'employer' as const, title: 'Employers', description: 'Company accounts posting jobs.' },
  { role: 'admin' as const, title: 'Administrators', description: 'Staff with platform management access.' },
  {
    role: 'super_admin' as const,
    title: 'Super administrators',
    description: 'Full control over staff accounts and audit activity.',
  },
]

type SectionRole = (typeof SECTIONS)[number]['role']

type CreateMode = 'user' | 'admin'

const VALID_ROLES = new Set<SectionRole>(SECTIONS.map((s) => s.role))

export function AdminUsersPage() {
  const { role: roleParam } = useParams<{ role: string }>()
  const qc = useQueryClient()
  const { user: currentUser } = useAuth()
  const roles = currentUser?.roles ?? []
  const isSuperAdmin = roles.includes('super_admin')
  const isAdminOnly = roles.includes('admin') && !isSuperAdmin

  const [createMode, setCreateMode] = useState<CreateMode | null>(null)
  const [editUser, setEditUser] = useState<User | null>(null)

  const { data: platformSettings, isLoading: settingsLoading } = useQuery({
    queryKey: ['admin-platform-settings'],
    queryFn: async () =>
      (await api.get<{ admins_can_create_admins: boolean }>('/admin/platform-settings')).data,
    enabled: Boolean(currentUser && (isSuperAdmin || isAdminOnly)),
  })

  const adminsCanCreateAdmins = Boolean(platformSettings?.admins_can_create_admins)
  const canOpenCreateModal = isSuperAdmin || (isAdminOnly && adminsCanCreateAdmins)

  if (!roleParam || !VALID_ROLES.has(roleParam as SectionRole)) {
    return <Navigate to="/users/candidate" replace />
  }

  const role = roleParam as SectionRole
  const section = SECTIONS.find((s) => s.role === role)!

  const assignableRoles = useMemo(() => {
    if (isSuperAdmin) {
      return ['candidate', 'employer', 'admin', 'super_admin'] as const
    }
    const base = ['candidate', 'employer'] as const
    if (adminsCanCreateAdmins) {
      return [...base, 'admin'] as const
    }
    return base
  }, [isSuperAdmin, adminsCanCreateAdmins])

  const settingsMut = useMutation({
    mutationFn: async (next: boolean) => {
      await api.patch('/admin/platform-settings', { admins_can_create_admins: next })
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-platform-settings'] })
    },
  })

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

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/users/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  const updateProfileMut = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number
      payload: { name?: string; email?: string; phone?: string | null }
    }) => {
      await api.patch(`/admin/users/${id}`, payload)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      setEditUser(null)
    },
  })

  return (
    <DashboardShell title="Admin" navItems={adminShellNav(roles)}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{section.title}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{section.description}</p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Use the sidebar to switch lists. Super admins can add staff, edit profiles, remove accounts, and view the Activity
        page.
      </p>

      {isSuperAdmin && (
        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-600/70 dark:bg-slate-800/50">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 max-w-xl">
              <p className="font-medium text-slate-900 dark:text-slate-100">Let administrators create admin accounts</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                When this is on, regular admins can add users with the administrator role from Users. They still cannot
                create super admins or change platform settings.
              </p>
            </div>
            <Button
              type="button"
              variant={adminsCanCreateAdmins ? 'secondary' : 'primary'}
              disabled={settingsMut.isPending || settingsLoading}
              onClick={() => settingsMut.mutate(!adminsCanCreateAdmins)}
            >
              {settingsLoading ? 'Loading…' : adminsCanCreateAdmins ? 'Turn off' : 'Turn on'}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-600/70">
            <Button type="button" onClick={() => setCreateMode('user')}>
              Create user
            </Button>
            <Button type="button" variant="secondary" onClick={() => setCreateMode('admin')}>
              Create admin
            </Button>
          </div>
        </div>
      )}

      {isAdminOnly && adminsCanCreateAdmins && (
        <div className="mt-6">
          <Button type="button" onClick={() => setCreateMode('user')}>
            Create user
          </Button>
        </div>
      )}

      <div className="mt-8">
        <UserRoleTable
          paginated={data}
          isLoading={isLoading}
          assignableRoles={assignableRoles}
          isSuperAdmin={isSuperAdmin}
          currentUserId={currentUser?.id}
          onAssignRole={(id, r) => roleMut.mutate({ id, role: r })}
          onEdit={(u) => setEditUser(u)}
          onDelete={(id) => {
            if (!window.confirm('Remove this user permanently?')) return
            deleteMut.mutate(id)
          }}
          pending={roleMut.isPending || deleteMut.isPending}
        />
      </div>

      {createMode !== null && canOpenCreateModal && (
        <CreateUserModal
          key={createMode}
          initialRole={createMode === 'admin' ? 'admin' : 'candidate'}
          allowedRoles={
            isSuperAdmin
              ? (['candidate', 'employer', 'admin', 'super_admin'] as const)
              : (['candidate', 'employer', 'admin'] as const)
          }
          title={createMode === 'admin' ? 'Create administrator' : 'Create user'}
          onClose={() => setCreateMode(null)}
          onCreated={() => {
            setCreateMode(null)
            void qc.invalidateQueries({ queryKey: ['admin-users'] })
          }}
        />
      )}

      {editUser && isSuperAdmin && (
        <EditUserModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSave={(payload) => updateProfileMut.mutate({ id: editUser.id, payload })}
          pending={updateProfileMut.isPending}
        />
      )}
    </DashboardShell>
  )
}

type StaffRole = 'candidate' | 'employer' | 'admin' | 'super_admin'

function CreateUserModal({
  onClose,
  onCreated,
  initialRole,
  allowedRoles,
  title,
}: {
  onClose: () => void
  onCreated: () => void
  initialRole: StaffRole
  allowedRoles: readonly StaffRole[]
  title: string
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<StaffRole>(initialRole)
  const [err, setErr] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    setRole(initialRole)
  }, [initialRole])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-600 dark:bg-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault()
            setErr('')
            setPending(true)
            try {
              await api.post('/admin/users', {
                name,
                email,
                password,
                role,
                phone: phone.trim() || null,
              })
              onCreated()
            } catch (ex: unknown) {
              const msg =
                ex && typeof ex === 'object' && 'response' in ex
                  ? (ex as { response?: { data?: { message?: string } } }).response?.data?.message
                  : undefined
              setErr(msg ?? 'Could not create user.')
            } finally {
              setPending(false)
            }
          }}
        >
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Name</label>
            <Input className="mt-1" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Email</label>
            <Input className="mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Password</label>
            <Input
              className="mt-1"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Phone (optional)</label>
            <Input className="mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Role</label>
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
            >
              {allowedRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Creating…' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function EditUserModal({
  user,
  onClose,
  onSave,
  pending,
}: {
  user: User
  onClose: () => void
  onSave: (payload: { name?: string; email?: string; phone?: string | null }) => void
  pending: boolean
}) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [phone, setPhone] = useState(user.phone ?? '')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-600 dark:bg-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Edit user</h2>
        <p className="mt-1 text-xs text-slate-500">{user.email}</p>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            onSave({
              name,
              email,
              phone: phone.trim() || null,
            })
          }}
        >
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Name</label>
            <Input className="mt-1" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Email</label>
            <Input className="mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Phone</label>
            <Input className="mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function UserRoleTable({
  paginated,
  isLoading,
  assignableRoles,
  isSuperAdmin,
  currentUserId,
  onAssignRole,
  onEdit,
  onDelete,
  pending,
}: {
  paginated: Paginated<User> | undefined
  isLoading: boolean
  assignableRoles: readonly string[]
  isSuperAdmin: boolean
  currentUserId: number | undefined
  onAssignRole: (id: number, role: string) => void
  onEdit: (user: User) => void
  onDelete: (id: number) => void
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
          <table className="w-full min-w-[800px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-700/40">
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Name</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Email</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Roles</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">Actions</th>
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
                      <div className="flex flex-col items-end gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
                        <div className="flex flex-wrap justify-end gap-1">
                          {assignableRoles.map((r) => (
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
                        {isSuperAdmin && (
                          <div className="flex gap-1">
                            <Button size="sm" variant="secondary" disabled={pending} onClick={() => onEdit(u)}>
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={pending || u.id === currentUserId}
                              className="border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
                              onClick={() => onDelete(u.id)}
                            >
                              Remove
                            </Button>
                          </div>
                        )}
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
