import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { Application, Paginated } from '../../api/types'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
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

export function CandidateApplicationsPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['candidate-applications'],
    queryFn: async () => (await api.get<Paginated<Application>>('/candidate/applications')).data,
  })

  const offerMut = useMutation({
    mutationFn: async ({ appId, offerId, decision }: { appId: number; offerId: number; decision: string }) => {
      await api.post(`/candidate/applications/${appId}/offer-response`, { offer_id: offerId, decision })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['candidate-applications'] }),
  })

  return (
    <DashboardShell title="Candidate" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Applications</h1>
      {isLoading && <p className="mt-6 text-slate-500 dark:text-slate-400">Loading…</p>}
      <div className="mt-6 space-y-4">
        {data?.data?.map((app) => (
          <Card key={app.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Link
                  to={`/jobs/${app.job?.slug}`}
                  className="font-semibold text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-300"
                >
                  {app.job?.title}
                </Link>
                <p className="text-sm text-slate-500 dark:text-slate-400">{app.job?.company?.name}</p>
              </div>
              <Badge>{app.status}</Badge>
            </div>
            {app.match_score != null && (
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Match score: {app.match_score}</p>
            )}
            {app.interviews && app.interviews.length > 0 && (
              <div className="mt-3 rounded-xl bg-blue-50/80 p-3 text-sm text-slate-700 dark:text-slate-300">
                <p className="font-medium text-blue-800">Upcoming interview</p>
                {app.interviews.map((i) => (
                  <p key={i.id}>
                    {new Date(i.scheduled_at).toLocaleString()} · {i.type}
                  </p>
                ))}
              </div>
            )}
            {app.offers?.map((o) =>
              o.status === 'pending' ? (
                <div key={o.id} className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => offerMut.mutate({ appId: app.id, offerId: o.id, decision: 'accepted' })}>
                    Accept offer
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => offerMut.mutate({ appId: app.id, offerId: o.id, decision: 'declined' })}
                  >
                    Decline
                  </Button>
                </div>
              ) : null,
            )}
          </Card>
        ))}
      </div>
    </DashboardShell>
  )
}
