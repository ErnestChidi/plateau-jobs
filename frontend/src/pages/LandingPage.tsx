import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Job, Stats } from '../api/types'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { LandingHeroSection } from '../components/landing/LandingHeroSection'

export function LandingPage() {
  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => (await api.get<Stats>('/stats')).data,
  })
  const { data: featured } = useQuery({
    queryKey: ['jobs-featured'],
    queryFn: async () => (await api.get<{ data: Job[] }>('/jobs/featured')).data.data,
  })

  return (
    <div>
      <LandingHeroSection />

      {stats && (
        <section className="mx-auto grid max-w-5xl grid-cols-2 gap-4 px-4 pb-12 pt-10 sm:grid-cols-4 sm:px-6">
          {[
            { label: 'Open roles', v: stats.open_jobs },
            { label: 'Companies', v: stats.companies },
            { label: 'Candidates', v: stats.candidates },
            { label: 'Applications', v: stats.applications },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="p-5 text-center">
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{s.v}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
              </Card>
            </motion.div>
          ))}
        </section>
      )}

      {featured?.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-slate-100">Featured roles</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((job, i) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
              >
                <Link to={`/jobs/${job.slug}`}>
                  <Card className="h-full p-5 transition hover:shadow-xl hover:shadow-blue-500/10">
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{job.company?.name}</p>
                    <h3 className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{job.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{job.location}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge>{job.remote_policy}</Badge>
                      {job.salary_min != null && (
                        <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/45 dark:text-emerald-200">
                          ${(job.salary_min / 1000).toFixed(0)}k+
                        </Badge>
                      )}
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      ) : null}

      <footer className="border-t border-slate-200/80 bg-white/50 py-10 text-center text-sm text-slate-500 transition-colors dark:border-slate-600/60 dark:bg-slate-800/50 dark:text-slate-400">
        Plateau Jobs — built for scalable, intelligent hiring.
      </footer>
    </div>
  )
}
