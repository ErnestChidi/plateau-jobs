import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { Job, Paginated } from '../../api/types'
import { Card } from '../../components/ui/Card'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/candidate', label: 'Overview' },
  { to: '/candidate/profile', label: 'Profile' },
  { to: '/candidate/recommendations', label: 'AI matches' },
  { to: '/candidate/applications', label: 'Applications' },
  { to: '/candidate/saved', label: 'Saved jobs' },
  { to: '/candidate/prep', label: 'Interview prep' },
]

export function CandidateSavedPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['candidate-saved'],
    queryFn: async () => (await api.get<Paginated<Job>>('/candidate/saved-jobs')).data,
  })

  return (
    <DashboardShell title="Candidate" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Saved jobs</h1>
      {isLoading && <p className="mt-6 text-slate-500 dark:text-slate-400">Loading…</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {data?.data?.map((job) => (
          <Link key={job.id} to={`/jobs/${job.slug}`}>
            <Card className="p-5 hover:ring-2 hover:ring-blue-200">
              <p className="text-xs text-blue-600 dark:text-blue-400">{job.company?.name}</p>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">{job.title}</h2>
            </Card>
          </Link>
        ))}
      </div>
    </DashboardShell>
  )
}
