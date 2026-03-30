import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { api } from '../../api/client'
import type { Application, Paginated } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/employer', label: 'Overview' },
  { to: '/employer/company', label: 'Company' },
  { to: '/employer/jobs', label: 'Jobs' },
]

export function EmployerApplicantsPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['employer-applicants', jobId],
    queryFn: async () =>
      (await api.get<Paginated<Application>>(`/employer/jobs/${jobId}/applications`)).data,
    enabled: !!jobId,
  })

  const statusMut = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await api.patch(`/employer/applications/${id}/status`, { status })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employer-applicants', jobId] }),
  })

  const interviewMut = useMutation({
    mutationFn: async (applicationId: number) => {
      const when = new Date()
      when.setDate(when.getDate() + 2)
      await api.post(`/employer/applications/${applicationId}/interviews`, {
        scheduled_at: when.toISOString(),
        type: 'video',
        location_or_link: 'https://meet.example.com/room',
      })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employer-applicants', jobId] }),
  })

  const offerMut = useMutation({
    mutationFn: async (applicationId: number) => {
      await api.post(`/employer/applications/${applicationId}/offers`, {
        salary_amount: 95000,
        message: 'We are excited to extend this offer.',
        start_date: new Date().toISOString().slice(0, 10),
      })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employer-applicants', jobId] }),
  })

  return (
    <DashboardShell title="Employer" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Applicants</h1>
      {isLoading && <p className="mt-6">Loading…</p>}
      <div className="mt-6 space-y-4">
        {data?.data?.map((app) => (
          <Card key={app.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{app.candidate?.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{app.candidate?.email}</p>
                {app.candidate_profile?.headline && (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{app.candidate_profile.headline}</p>
                )}
              </div>
              <Badge>{app.status}</Badge>
            </div>
            {app.match_score != null && <p className="mt-2 text-sm">Match: {app.match_score}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => statusMut.mutate({ id: app.id, status: 'shortlisted' })}>
                Shortlist
              </Button>
              <Button size="sm" variant="secondary" onClick={() => statusMut.mutate({ id: app.id, status: 'rejected' })}>
                Reject
              </Button>
              <Button size="sm" onClick={() => interviewMut.mutate(app.id)}>
                Schedule interview
              </Button>
              <Button size="sm" variant="primary" onClick={() => offerMut.mutate(app.id)}>
                Send offer
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  )
}
