import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { Job } from '../../api/types'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/candidate', label: 'Overview' },
  { to: '/candidate/profile', label: 'Profile' },
  { to: '/candidate/recommendations', label: 'AI matches' },
  { to: '/candidate/applications', label: 'Applications' },
  { to: '/candidate/saved', label: 'Saved jobs' },
  { to: '/candidate/prep', label: 'Interview prep' },
]

export function CandidateRecommendationsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['candidate-recommendations'],
    queryFn: async () => (await api.get<{ data: Job[] }>('/candidate/recommendations')).data,
  })

  return (
    <DashboardShell title="Candidate" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">AI job matches</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Ranked by skills, experience, salary fit, location, and work style.</p>
      {isLoading && <p className="mt-8 text-slate-500 dark:text-slate-400">Computing your matches…</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {data?.data?.map((job) => (
          <Link key={job.id} to={`/jobs/${job.slug}`}>
            <Card className="h-full p-5 transition hover:ring-2 hover:ring-blue-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-blue-600 dark:text-blue-400">{job.company?.name}</p>
                  <h2 className="font-semibold text-slate-900 dark:text-slate-100">{job.title}</h2>
                </div>
                {job.match_score != null && (
                  <span className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-xs font-bold text-white shadow">
                    {Number(job.match_score).toFixed(0)}% match
                  </span>
                )}
              </div>
              {job.match_breakdown && (
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {Object.entries(job.match_breakdown).map(([k, v]) => (
                    <Badge key={k} className="bg-slate-100 font-normal text-slate-600 dark:text-slate-400">
                      {k}: {Number(v).toFixed(0)}
                    </Badge>
                  ))}
                </div>
              )}
            </Card>
          </Link>
        ))}
      </div>
    </DashboardShell>
  )
}
