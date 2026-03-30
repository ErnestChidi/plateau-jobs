import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Job } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

export function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { user } = useAuth()
  const qc = useQueryClient()
  const navigate = useNavigate()

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', slug],
    queryFn: async () => (await api.get<{ data: Job }>(`/jobs/${slug}`)).data.data,
    enabled: !!slug,
  })

  const saveMut = useMutation({
    mutationFn: async () => {
      if (!job) return
      if (job.saved) await api.delete(`/candidate/saved-jobs/${job.id}`)
      else await api.post(`/candidate/saved-jobs/${job.id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job', slug] }),
  })

  const applyMut = useMutation({
    mutationFn: async () => {
      if (!job) return
      await api.post(`/candidate/jobs/${job.id}/apply`, {})
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate-applications'] })
      navigate('/candidate/applications')
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not apply.'
      window.alert(msg)
    },
  })

  if (isLoading || !job) {
    return <div className="p-10 text-center text-slate-500 dark:text-slate-400">Loading…</div>
  }

  const isCandidate = user?.roles.includes('candidate')

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/jobs" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
        ← Back to jobs
      </Link>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="mt-6 p-6 sm:p-8">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{job.company?.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{job.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge>{job.remote_policy}</Badge>
            <Badge className="bg-slate-100 text-slate-700 dark:text-slate-300">{job.employment_type}</Badge>
            {job.category && (
              <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-900/45 dark:text-violet-200">
                {job.category.name}
              </Badge>
            )}
          </div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">{job.location}</p>
          {job.salary_min != null && (
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
              ${job.salary_min.toLocaleString()} — ${job.salary_max?.toLocaleString() ?? '—'}
            </p>
          )}
          <div className="prose prose-slate mt-8 max-w-none whitespace-pre-wrap text-slate-700 dark:text-slate-300">
            {job.description}
          </div>
          {job.skills && job.skills.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Skills</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {job.skills.map((s) => (
                  <Badge key={s.id}>{s.name}</Badge>
                ))}
              </div>
            </div>
          )}
          {isCandidate && (
            <div className="mt-10 flex flex-wrap gap-3">
              <Button
                variant={job.saved ? 'secondary' : 'primary'}
                onClick={() => saveMut.mutate()}
                disabled={saveMut.isPending}
              >
                {job.saved ? 'Remove from saved' : 'Save job'}
              </Button>
              <Button variant="primary" onClick={() => applyMut.mutate()} disabled={applyMut.isPending}>
                Apply now
              </Button>
            </div>
          )}
          {!user && (
            <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">
              <Link className="font-medium text-blue-600 dark:text-blue-400" to="/login">
                Sign in
              </Link>{' '}
              as a candidate to save and apply.
            </p>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
