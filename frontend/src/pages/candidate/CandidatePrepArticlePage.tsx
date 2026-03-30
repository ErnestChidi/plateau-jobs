import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api/client'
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

export function CandidatePrepArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['interview-prep', slug],
    queryFn: async () => (await api.get<{ data: { title: string; body: string; category: string | null } }>(`/candidate/interview-prep/${slug}`)).data.data,
    enabled: !!slug,
  })

  return (
    <DashboardShell title="Candidate" navItems={nav}>
      <Link to="/candidate/prep" className="text-sm text-blue-600 dark:text-blue-400">
        ← Back
      </Link>
      {isLoading && <p className="mt-6">Loading…</p>}
      {data && (
        <Card className="mt-6 p-6">
          {data.category && <p className="text-xs text-blue-600 dark:text-blue-400">{data.category}</p>}
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{data.title}</h1>
          <div className="prose prose-slate mt-6 max-w-none whitespace-pre-wrap">{data.body}</div>
        </Card>
      )}
    </DashboardShell>
  )
}
