import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { Job, Paginated } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/employer', label: 'Overview' },
  { to: '/employer/company', label: 'Company' },
  { to: '/employer/jobs', label: 'Jobs' },
]

export function EmployerJobsPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['employer-jobs'],
    queryFn: async () => (await api.get<Paginated<Job>>('/employer/jobs')).data,
  })

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [open, setOpen] = useState(false)

  const create = useMutation({
    mutationFn: async () => {
      await api.post('/employer/jobs', {
        title,
        description,
        status: 'published',
        employment_type: 'full_time',
        remote_policy: 'remote',
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employer-jobs'] })
      setTitle('')
      setDescription('')
      setOpen(false)
    },
  })

  return (
    <DashboardShell title="Employer" navItems={nav}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Jobs</h1>
        <Button onClick={() => setOpen((o) => !o)}>{open ? 'Cancel' : 'New job'}</Button>
      </div>
      {open && (
        <Card className="mt-6 space-y-4 p-6">
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[120px] w-full rounded-xl border border-slate-200 px-4 py-2 text-slate-900 transition-colors dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-100"
          />
          <Button onClick={() => create.mutate()} disabled={create.isPending || !title || !description}>
            Publish job
          </Button>
        </Card>
      )}
      {isLoading && <p className="mt-6">Loading…</p>}
      <div className="mt-6 space-y-3">
        {data?.data?.map((job) => (
          <Card key={job.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{job.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {job.status} · {job.applications_count ?? 0} applicants
              </p>
            </div>
            <div className="flex gap-2">
              <Link to={`/employer/jobs/${job.id}/applicants`}>
                <Button size="sm" variant="secondary">
                  Applicants
                </Button>
              </Link>
              <Link to={`/employer/jobs/${job.id}/matches`}>
                <Button size="sm" variant="primary">
                  AI matches
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  )
}
