import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { Job, Paginated } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/employer', label: 'Overview' },
  { to: '/employer/company', label: 'Company' },
  { to: '/employer/jobs', label: 'Jobs' },
]

export function EmployerJobsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['employer-jobs'],
    queryFn: async () => (await api.get<Paginated<Job>>('/employer/jobs')).data,
  })

  return (
    <DashboardShell title="Employer" navItems={nav}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Jobs</h1>
        <Link to="/employer/jobs/new">
          <Button>Post a new job</Button>
        </Link>
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Create listings for your company, then review applicants and AI-matched candidates.
      </p>

      {isLoading && <p className="mt-6 text-slate-500 dark:text-slate-400">Loading…</p>}
      <div className="mt-6 space-y-3">
        {data?.data?.map((job) => (
          <Card key={job.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{job.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {job.status} · {job.applications_count ?? 0} applicants
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={`/employer/jobs/${job.id}/edit`}>
                <Button size="sm" variant="secondary" className="border border-slate-200 dark:border-slate-600">
                  Edit
                </Button>
              </Link>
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
      {!isLoading && (data?.data?.length ?? 0) === 0 && (
        <Card className="mt-8 p-8 text-center">
          <p className="text-slate-600 dark:text-slate-400">No jobs yet.</p>
          <Link to="/employer/jobs/new" className="mt-4 inline-block">
            <Button>Post your first job</Button>
          </Link>
        </Card>
      )}
    </DashboardShell>
  )
}
