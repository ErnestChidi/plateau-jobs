import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { Application, CandidateProfile, Job, Paginated } from '../../api/types'
import { Card } from '../../components/ui/Card'
import { DashboardShell } from '../../components/layout/DashboardShell'

export function CandidateHomePage() {
  const { data: profile } = useQuery({
    queryKey: ['candidate-profile'],
    queryFn: async () => (await api.get<{ data: CandidateProfile }>('/candidate/profile')).data.data,
  })
  const { data: rec } = useQuery({
    queryKey: ['candidate-recommendations'],
    queryFn: async () => (await api.get<{ data: Job[]; meta?: { total: number } }>('/candidate/recommendations')).data,
  })
  const { data: apps } = useQuery({
    queryKey: ['candidate-applications'],
    queryFn: async () => (await api.get<Paginated<Application>>('/candidate/applications')).data,
  })

  const nav = [
    { to: '/candidate', label: 'Overview' },
    { to: '/candidate/profile', label: 'Profile' },
    { to: '/candidate/recommendations', label: 'AI matches' },
    { to: '/candidate/applications', label: 'Applications' },
    { to: '/candidate/saved', label: 'Saved jobs' },
    { to: '/candidate/prep', label: 'Interview prep' },
  ]

  return (
    <DashboardShell title="Candidate" navItems={nav}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Your dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400">Track matches, applications, and interview prep in one place.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-5">
              <p className="text-sm text-slate-500 dark:text-slate-400">Profile completion</p>
              <p className="mt-2 text-3xl font-bold text-blue-600 dark:text-blue-400">{profile?.profile_completion_percent ?? 0}%</p>
              <Link to="/candidate/profile" className="mt-3 inline-block text-sm font-medium text-blue-600 dark:text-blue-400">
                Complete profile →
              </Link>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card className="p-5">
              <p className="text-sm text-slate-500 dark:text-slate-400">Top match roles</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{rec?.meta?.total ?? rec?.data?.length ?? 0}</p>
              <Link to="/candidate/recommendations" className="mt-3 inline-block text-sm font-medium text-blue-600 dark:text-blue-400">
                View recommendations →
              </Link>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="p-5">
              <p className="text-sm text-slate-500 dark:text-slate-400">Applications</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{apps?.meta?.total ?? apps?.data?.length ?? 0}</p>
              <Link to="/candidate/applications" className="mt-3 inline-block text-sm font-medium text-blue-600 dark:text-blue-400">
                View pipeline →
              </Link>
            </Card>
          </motion.div>
        </div>
      </div>
    </DashboardShell>
  )
}
