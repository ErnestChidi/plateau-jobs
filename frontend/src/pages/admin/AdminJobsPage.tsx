import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import type { Job, Paginated } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { adminShellNav } from './adminNav'

type Filter = 'all' | 'draft' | 'published' | 'closed' | 'expired'

function isPastExpiry(iso: string | null | undefined): boolean {
  if (!iso) return false
  return new Date(iso).getTime() < Date.now()
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'draft', label: 'Draft' },
  { key: 'published', label: 'Published' },
  { key: 'closed', label: 'Closed' },
  { key: 'expired', label: 'Expired (date)' },
]

export function AdminJobsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [filter, setFilter] = useState<Filter>('all')

  const listParams = useMemo(() => {
    const p: Record<string, string> = {}
    if (filter === 'expired') p.expired_only = '1'
    else if (filter !== 'all') p.status = filter
    return p
  }, [filter])

  const { data: jobsPage, isLoading } = useQuery({
    queryKey: ['admin-jobs', listParams],
    queryFn: async () => (await api.get<Paginated<Job>>('/admin/jobs', { params: listParams })).data,
  })

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/jobs/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-jobs'] }),
  })

  return (
    <DashboardShell title="Admin" navItems={adminShellNav(user?.roles ?? [])}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Job postings</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create listings on a dedicated page, edit from the table, and remove jobs — including past expiry or
            closed.
          </p>
        </div>
        <Button onClick={() => navigate('/jobs/new')}>Create new job</Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map(({ key, label }) => (
          <Button
            key={key}
            size="sm"
            variant={filter === key ? 'primary' : 'secondary'}
            className="border border-slate-200"
            onClick={() => setFilter(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {isLoading && <p className="mt-6">Loading…</p>}

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-600/70 dark:bg-slate-800/75 dark:shadow-black/20">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-700/40">
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Job</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Company</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Status</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Expires</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!isLoading && (jobsPage?.data?.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    No jobs match this filter.
                  </td>
                </tr>
              )}
              {jobsPage?.data?.map((job) => {
                const dateExpired = isPastExpiry(job.expires_at)
                return (
                  <tr
                    key={job.id}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/80 dark:border-slate-600/50 dark:hover:bg-slate-700/35"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{job.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{job.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{job.company?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge>{job.status ?? '—'}</Badge>
                        {job.status === 'closed' && (
                          <Badge className="bg-amber-100 text-amber-900">Closed</Badge>
                        )}
                        {dateExpired && (
                          <Badge className="bg-rose-100 text-rose-800">Past expiry</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {job.expires_at
                        ? new Date(job.expires_at).toLocaleString(undefined, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="border border-slate-200"
                          onClick={() => navigate(`/jobs/${job.id}/edit`)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={deleteMut.isPending}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete “${job.title}”? This removes the job and its applications.`,
                              )
                            ) {
                              deleteMut.mutate(job.id)
                            }
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  )
}
