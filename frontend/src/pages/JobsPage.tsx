import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Job, Paginated } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { cn } from '../lib/cn'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

const jobCardBtnBase =
  'inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 px-4 py-2.5'
const jobCardBtnSecondary =
  'border border-slate-200 bg-white text-slate-800 hover:border-blue-200 hover:bg-blue-50/80 dark:border-slate-600 dark:bg-slate-700/90 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-600/90'
const jobCardBtnPrimary =
  'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50'

export function JobsPage() {
  const [sp, setSp] = useSearchParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user } = useAuth()
  const q = sp.get('q') || ''
  const page = Number(sp.get('page') || '1')

  const isCandidate = user?.roles.includes('candidate') ?? false

  const applyMut = useMutation({
    mutationFn: async (jobId: number) => {
      await api.post(`/candidate/jobs/${jobId}/apply`, {})
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate-applications'] })
      qc.invalidateQueries({ queryKey: ['jobs'] })
      navigate('/candidate/applications')
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not apply.'
      window.alert(msg)
    },
  })

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', q, page],
    queryFn: async () =>
      (await api.get<Paginated<Job>>('/jobs', { params: { q: q || undefined, page } })).data,
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Open positions</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Filter and discover roles matched to your trajectory.</p>

      <form
        className="mt-8 flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          const fd = new FormData(e.currentTarget)
          const nq = String(fd.get('q') || '')
          setSp({ q: nq, page: '1' })
        }}
      >
        <Input name="q" placeholder="Search title or description…" defaultValue={q} className="flex-1" />
        <Button type="submit" variant="primary">
          Search
        </Button>
      </form>

      {isLoading && <p className="mt-10 text-slate-500 dark:text-slate-400">Loading jobs…</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {data?.data?.map((job, i) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <Card className="flex h-full flex-col p-5 transition hover:ring-2 hover:ring-blue-200 dark:hover:ring-blue-500/35">
              <Link to={`/jobs/${job.slug}`} className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{job.company?.name}</p>
                    <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{job.title}</h2>
                  </div>
                  {job.saved && <Badge className="shrink-0 bg-amber-100 text-amber-900">Saved</Badge>}
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{job.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge>{job.remote_policy}</Badge>
                  <Badge className="bg-slate-100 text-slate-700 dark:text-slate-300">{job.employment_type}</Badge>
                </div>
              </Link>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-700/80">
                <Link to={`/jobs/${job.slug}`} className={cn(jobCardBtnBase, jobCardBtnSecondary)}>
                  View details
                </Link>
                {isCandidate ? (
                  <Button
                    variant="primary"
                    disabled={applyMut.isPending && applyMut.variables === job.id}
                    onClick={() => applyMut.mutate(job.id)}
                  >
                    {applyMut.isPending && applyMut.variables === job.id ? 'Applying…' : 'Apply'}
                  </Button>
                ) : !user ? (
                  <Link
                    to="/login"
                    state={{ from: `/jobs/${job.slug}` }}
                    className={cn(jobCardBtnBase, jobCardBtnPrimary)}
                  >
                    Apply
                  </Link>
                ) : null}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {data?.meta && data.meta.last_page > 1 && (
        <div className="mt-10 flex justify-center gap-2">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setSp({ q, page: String(page - 1) })}
          >
            Previous
          </Button>
          <span className="flex items-center px-2 text-sm text-slate-600 dark:text-slate-400">
            Page {data.meta.current_page} / {data.meta.last_page}
          </span>
          <Button
            variant="secondary"
            disabled={page >= data.meta.last_page}
            onClick={() => setSp({ q, page: String(page + 1) })}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
