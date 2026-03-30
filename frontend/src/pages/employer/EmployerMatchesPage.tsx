import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { api } from '../../api/client'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/employer', label: 'Overview' },
  { to: '/employer/company', label: 'Company' },
  { to: '/employer/jobs', label: 'Jobs' },
]

type Row = {
  match_score: number
  match_breakdown: Record<string, number>
  user: { name: string; email: string }
  profile: { headline: string | null; location: string | null }
}

export function EmployerMatchesPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['employer-matches', jobId],
    queryFn: async () => (await api.get<{ data: Row[] }>(`/employer/jobs/${jobId}/matched-candidates`)).data,
    enabled: !!jobId,
  })

  return (
    <DashboardShell title="Employer" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">AI-matched candidates</h1>
      <p className="text-slate-600 dark:text-slate-400">Ranked for this role using the same scoring engine candidates see.</p>
      {isLoading && <p className="mt-6">Loading…</p>}
      <div className="mt-6 space-y-3">
        {data?.data?.map((row, i) => (
          <Card key={i} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{row.user.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{row.user.email}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{row.profile.headline}</p>
                <p className="text-xs text-slate-400">{row.profile.location}</p>
              </div>
              <span className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-xs font-bold text-white">
                {row.match_score.toFixed(0)}%
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(row.match_breakdown).map(([k, v]) => (
                <Badge key={k} className="bg-slate-100 text-slate-600 dark:text-slate-400">
                  {k}: {v.toFixed(0)}
                </Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  )
}
