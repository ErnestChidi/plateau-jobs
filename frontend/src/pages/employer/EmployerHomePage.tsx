import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { Job, Paginated } from '../../api/types'
import { Card } from '../../components/ui/Card'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/employer', label: 'Overview' },
  { to: '/employer/company', label: 'Company' },
  { to: '/employer/jobs', label: 'Jobs' },
]

export function EmployerHomePage() {
  const { data: jobs } = useQuery({
    queryKey: ['employer-jobs'],
    queryFn: async () => (await api.get<Paginated<Job>>('/employer/jobs')).data,
  })

  return (
    <DashboardShell title="Employer" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Employer hub</h1>
      <p className="text-slate-600 dark:text-slate-400">Post roles, review applicants, and discover AI-matched talent.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Active job posts</p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{jobs?.meta?.total ?? jobs?.data?.length ?? 0}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link to="/employer/jobs/new" className="text-sm font-medium text-blue-600 dark:text-blue-400">
              Post a new job →
            </Link>
            <Link to="/employer/jobs" className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Manage jobs →
            </Link>
          </div>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Company profile</p>
          <Link to="/employer/company" className="mt-3 inline-block text-sm font-medium text-blue-600 dark:text-blue-400">
            Edit company →
          </Link>
        </Card>
      </div>
    </DashboardShell>
  )
}
