import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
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

type Article = { id: number; title: string; slug: string; excerpt: string | null; category: string | null }

export function CandidatePrepPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['interview-prep'],
    queryFn: async () => (await api.get<{ data: Article[] }>('/candidate/interview-prep')).data,
  })

  return (
    <DashboardShell title="Candidate" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Interview prep</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Guides to help you perform your best.</p>
      {isLoading && <p className="mt-6 text-slate-500 dark:text-slate-400">Loading…</p>}
      <div className="mt-6 space-y-4">
        {data?.data?.map((a) => (
          <Link key={a.id} to={`/candidate/prep/${a.slug}`}>
            <Card className="p-5 hover:ring-2 hover:ring-blue-200">
              {a.category && <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{a.category}</p>}
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{a.title}</h2>
              {a.excerpt && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{a.excerpt}</p>}
            </Card>
          </Link>
        ))}
      </div>
    </DashboardShell>
  )
}
