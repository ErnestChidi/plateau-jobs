import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import type { Company } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/employer', label: 'Overview' },
  { to: '/employer/company', label: 'Company' },
  { to: '/employer/jobs', label: 'Jobs' },
]

export function EmployerCompanyPage() {
  const qc = useQueryClient()
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['employer-company'],
    queryFn: async () => {
      const res = await api.get<{ data: Company | null }>('/employer/company')
      return res.data.data
    },
  })

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [website, setWebsite] = useState('')
  const [location, setLocation] = useState('')

  useEffect(() => {
    if (!data) return
    setName(data.name || '')
    setDescription(data.description || '')
    setWebsite(data.website || '')
    setLocation(data.location || '')
  }, [data])

  const save = useMutation({
    mutationFn: async () => {
      const body = {
        name,
        description: description || null,
        website: website || null,
        location: location || null,
      }
      if (data) {
        await api.patch('/employer/company', body)
      } else {
        await api.post('/employer/company', body)
      }
    },
    onSuccess: () => {
      void refetch()
      void qc.invalidateQueries({ queryKey: ['employer-company'] })
    },
  })

  if (isLoading) {
    return (
      <DashboardShell title="Employer" navItems={nav}>
        <p>Loading…</p>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title="Employer" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Company profile</h1>
      <Card className="mt-6 space-y-4 p-6">
        {!data && <p className="text-sm text-slate-600 dark:text-slate-400">Create your company to post jobs.</p>}
        <div>
          <label className="text-xs text-slate-600 dark:text-slate-400">Company name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" required />
        </div>
        <div>
          <label className="text-xs text-slate-600 dark:text-slate-400">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 min-h-[100px] w-full rounded-xl border border-slate-200 px-4 py-2 text-slate-900 transition-colors dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs text-slate-600 dark:text-slate-400">Website</label>
          <Input value={website} onChange={(e) => setWebsite(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-xs text-slate-600 dark:text-slate-400">Location</label>
          <Input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1" />
        </div>
        <Button onClick={() => save.mutate()} disabled={save.isPending || !name}>
          {data ? 'Update company' : 'Create company'}
        </Button>
      </Card>
    </DashboardShell>
  )
}
