import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import type { Company, Job } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { DashboardShell } from '../../components/layout/DashboardShell'
import {
  adminJobSelectClass,
  formatMutationError,
  type Category,
  type SkillRow,
} from '../admin/adminJobFormUtils'
import {
  emptyEmployerJobForm,
  employerFormToPayload,
  jobToEmployerForm,
  type EmployerJobForm,
} from './employerJobFormUtils'

const nav = [
  { to: '/employer', label: 'Overview' },
  { to: '/employer/company', label: 'Company' },
  { to: '/employer/jobs', label: 'Jobs' },
]

export function EmployerJobFormPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { jobId: jobIdParam } = useParams<{ jobId?: string }>()
  const isNew = jobIdParam === undefined
  const jobId = jobIdParam != null ? Number(jobIdParam) : NaN

  const [form, setForm] = useState<EmployerJobForm>(emptyEmployerJobForm)
  const [skillToAdd, setSkillToAdd] = useState('')
  const [skillSearch, setSkillSearch] = useState('')
  const [customSkillName, setCustomSkillName] = useState('')
  const [customSkillErr, setCustomSkillErr] = useState<string | null>(null)

  const { data: company, isLoading: companyLoading } = useQuery({
    queryKey: ['employer-company'],
    queryFn: async () => {
      const res = await api.get<{ data: Company | null }>('/employer/company')
      return res.data.data
    },
  })

  const { data: existingJob, isLoading: jobLoading } = useQuery({
    queryKey: ['employer-job', jobId],
    enabled: !isNew && Number.isFinite(jobId) && jobId > 0,
    queryFn: async () => (await api.get<{ data: Job }>(`/employer/jobs/${jobId}`)).data.data,
  })

  useEffect(() => {
    if (existingJob) setForm(jobToEmployerForm(existingJob))
  }, [existingJob])

  const { data: categories = [] } = useQuery({
    queryKey: ['taxonomy-categories'],
    queryFn: async () => {
      const r = await api.get<{ data: Category[] }>('/categories')
      return r.data.data ?? []
    },
  })

  const { data: skills = [] } = useQuery({
    queryKey: ['taxonomy-skills'],
    queryFn: async () => {
      const r = await api.get<{ data: SkillRow[] }>('/skills')
      return r.data.data ?? []
    },
  })

  const availableToAdd = useMemo(
    () => skills.filter((s) => !form.skill_ids.includes(s.id)),
    [skills, form.skill_ids],
  )

  const filteredSkillsToPick = useMemo(() => {
    const q = skillSearch.trim().toLowerCase()
    if (!q) return availableToAdd
    return availableToAdd.filter((s) => s.name.toLowerCase().includes(q))
  }, [availableToAdd, skillSearch])

  const createMut = useMutation({
    mutationFn: async () => {
      const payload = employerFormToPayload(form)
      if (!String(payload.title).trim() || !String(payload.description).trim()) {
        throw new Error('Title and description are required.')
      }
      await api.post('/employer/jobs', payload)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employer-jobs'] })
      navigate('/employer/jobs')
    },
  })

  const updateMut = useMutation({
    mutationFn: async () => {
      const payload = employerFormToPayload(form)
      if (!String(payload.title).trim() || !String(payload.description).trim()) {
        throw new Error('Title and description are required.')
      }
      await api.patch(`/employer/jobs/${jobId}`, payload)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employer-jobs'] })
      qc.invalidateQueries({ queryKey: ['employer-job', jobId] })
      navigate('/employer/jobs')
    },
  })

  const addCustomSkillMut = useMutation({
    mutationFn: async (name: string) => {
      const r = await api.post<{ data: SkillRow }>('/employer/skills', { name })
      return r.data.data
    },
    onMutate: () => setCustomSkillErr(null),
    onSuccess: (row) => {
      qc.setQueryData(['taxonomy-skills'], (prev: SkillRow[] | undefined) => {
        const list = prev ?? []
        if (list.some((s) => s.id === row.id)) {
          return [...list].sort((a, b) => a.name.localeCompare(b.name))
        }
        return [...list, row].sort((a, b) => a.name.localeCompare(b.name))
      })
      setForm((f) => ({
        ...f,
        skill_ids: f.skill_ids.includes(row.id) ? f.skill_ids : [...f.skill_ids, row.id],
      }))
      setCustomSkillName('')
      setCustomSkillErr(null)
    },
    onError: (err) => setCustomSkillErr(formatMutationError(err)),
  })

  const saveError = formatMutationError(createMut.error ?? updateMut.error)

  function saveJob() {
    if (isNew) createMut.mutate()
    else updateMut.mutate()
  }

  const savePending = isNew ? createMut.isPending : updateMut.isPending

  function addSelectedSkill() {
    const id = skillToAdd === '' ? NaN : Number(skillToAdd)
    if (!Number.isFinite(id) || form.skill_ids.includes(id)) return
    setForm((f) => ({ ...f, skill_ids: [...f.skill_ids, id] }))
    setSkillToAdd('')
  }

  function addCustomTypedSkill() {
    const raw = customSkillName.trim()
    if (raw.length < 2) return

    const lower = raw.toLowerCase()
    const existing = skills.find((s) => s.name.toLowerCase() === lower)
    if (existing) {
      if (!form.skill_ids.includes(existing.id)) {
        setForm((f) => ({ ...f, skill_ids: [...f.skill_ids, existing.id] }))
      }
      setCustomSkillName('')
      return
    }

    addCustomSkillMut.mutate(raw)
  }

  function removeSkill(id: number) {
    setForm((f) => ({
      ...f,
      skill_ids: f.skill_ids.filter((x) => x !== id),
      required_skill_ids: f.required_skill_ids.filter((x) => x !== id),
    }))
  }

  function toggleRequired(id: number) {
    setForm((f) => ({
      ...f,
      required_skill_ids: f.required_skill_ids.includes(id)
        ? f.required_skill_ids.filter((x) => x !== id)
        : [...f.required_skill_ids, id],
    }))
  }

  const skillName = (id: number) => skills.find((s) => s.id === id)?.name ?? `#${id}`

  if (companyLoading || (!isNew && jobLoading)) {
    return (
      <DashboardShell title="Employer" navItems={nav}>
        <p className="text-slate-500 dark:text-slate-400">Loading…</p>
      </DashboardShell>
    )
  }

  if (!isNew && !jobLoading && !existingJob) {
    return (
      <DashboardShell title="Employer" navItems={nav}>
        <p className="text-slate-600 dark:text-slate-400">Job not found or you do not have access.</p>
        <Link to="/employer/jobs" className="mt-4 inline-block text-sm font-medium text-blue-600 dark:text-blue-400">
          ← Back to jobs
        </Link>
      </DashboardShell>
    )
  }

  if (!company) {
    return (
      <DashboardShell title="Employer" navItems={nav}>
        <Card className="p-6">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Company profile required</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Create your company before posting a job listing.
          </p>
          <Link
            to="/employer/company"
            className="mt-4 inline-block text-sm font-medium text-blue-600 dark:text-blue-400"
          >
            Go to company profile →
          </Link>
        </Card>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title="Employer" navItems={nav}>
      <div className="mb-6">
        <Link
          to="/employer/jobs"
          className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800"
        >
          ← Back to jobs
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
          {isNew ? 'Post a new job' : 'Edit job'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {isNew ? (
            <>
              This listing will appear under <strong>{company.name}</strong>.
            </>
          ) : (
            <>
              Update <strong>{existingJob?.title}</strong> for <strong>{company.name}</strong>.
            </>
          )}
        </p>
      </div>

      <Card className="p-6 shadow-md">
        {saveError && <p className="mb-4 text-sm text-red-600 dark:text-red-400">{saveError}</p>}

        <div className="space-y-4">
          <Input
            placeholder="Job title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="min-h-[160px] w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-900 transition-colors dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-100"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Category</label>
              <select
                className={adminJobSelectClass}
                value={form.category_id === '' ? '' : String(form.category_id)}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category_id: e.target.value === '' ? '' : Number(e.target.value),
                  }))
                }
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Status</label>
              <select
                className={adminJobSelectClass}
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Employment</label>
              <select
                className={adminJobSelectClass}
                value={form.employment_type}
                onChange={(e) => setForm((f) => ({ ...f, employment_type: e.target.value }))}
              >
                <option value="full_time">Full time</option>
                <option value="part_time">Part time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Remote policy</label>
              <select
                className={adminJobSelectClass}
                value={form.remote_policy}
                onChange={(e) => setForm((f) => ({ ...f, remote_policy: e.target.value }))}
              >
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>
          </div>

          <Input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              placeholder="Salary min"
              type="number"
              min={0}
              value={form.salary_min}
              onChange={(e) => setForm((f) => ({ ...f, salary_min: e.target.value }))}
            />
            <Input
              placeholder="Salary max"
              type="number"
              min={0}
              value={form.salary_max}
              onChange={(e) => setForm((f) => ({ ...f, salary_max: e.target.value }))}
            />
            <Input
              placeholder="Min years exp."
              type="number"
              min={0}
              max={60}
              value={form.min_years_experience}
              onChange={(e) => setForm((f) => ({ ...f, min_years_experience: e.target.value }))}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Job expiry date
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Optional. After this moment, the job is hidden from public listings. Leave empty for no expiry.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                type="datetime-local"
                className={`${adminJobSelectClass} max-w-md flex-1`}
                value={form.expires_at}
                onChange={(e) => setForm((f) => ({ ...f, expires_at: e.target.value }))}
                aria-label="Job expiry date"
              />
              {form.expires_at.trim() !== '' && (
                <button
                  type="button"
                  className="text-sm font-medium text-slate-600 underline hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  onClick={() => setForm((f) => ({ ...f, expires_at: '' }))}
                >
                  Clear expiry
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-600 dark:bg-slate-700/30">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Skills</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Add skills from the list or type a custom skill. Mark key skills as required if needed.
            </p>

            {form.skill_ids.length > 0 && (
              <ul className="mt-3 space-y-2">
                {form.skill_ids.map((sid) => (
                  <li
                    key={sid}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800/60"
                  >
                    <span className="min-w-0 flex-1 font-medium text-slate-800 dark:text-slate-100">{skillName(sid)}</span>
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <input
                        type="checkbox"
                        checked={form.required_skill_ids.includes(sid)}
                        onChange={() => toggleRequired(sid)}
                      />
                      Required
                    </label>
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-600/50"
                      onClick={() => removeSkill(sid)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {availableToAdd.length > 12 && (
              <Input
                className="mt-3"
                placeholder="Filter skills by name…"
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
                aria-label="Filter skills list"
              />
            )}

            <div className="mt-3 flex flex-wrap items-stretch gap-2 sm:items-center">
              <select
                className={`${adminJobSelectClass} min-w-[200px] flex-1 sm:max-w-md`}
                value={skillToAdd}
                onChange={(e) => setSkillToAdd(e.target.value)}
                aria-label="Skill to add"
              >
                <option value="">Choose a skill to add…</option>
                {filteredSkillsToPick.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                title="Add skill"
                aria-label="Add selected skill"
                disabled={skillToAdd === '' || filteredSkillsToPick.length === 0}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-blue-600 bg-blue-600 text-lg font-bold leading-none text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-400"
                onClick={addSelectedSkill}
              >
                +
              </button>
            </div>
            {skillSearch.trim() !== '' && availableToAdd.length > 0 && filteredSkillsToPick.length === 0 && (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">No skills match that filter.</p>
            )}

            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-600">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Not in the list?</p>
              <div className="mt-2 flex flex-wrap items-stretch gap-2 sm:items-center">
                <Input
                  className="min-w-[200px] flex-1 sm:max-w-md"
                  placeholder="Type a skill name"
                  value={customSkillName}
                  onChange={(e) => setCustomSkillName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addCustomTypedSkill()
                    }
                  }}
                  aria-label="Custom skill name"
                  disabled={addCustomSkillMut.isPending}
                />
                <button
                  type="button"
                  disabled={addCustomSkillMut.isPending || customSkillName.trim().length < 2}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-700 bg-slate-800 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-400 dark:border-slate-500 dark:bg-slate-600 dark:hover:bg-slate-500 dark:disabled:border-slate-600 dark:disabled:bg-slate-700 dark:disabled:text-slate-500"
                  onClick={addCustomTypedSkill}
                >
                  {addCustomSkillMut.isPending ? 'Adding…' : 'Add custom'}
                </button>
              </div>
              {customSkillErr && (
                <p className="mt-2 text-xs text-red-600 dark:text-red-400">{customSkillErr}</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-6 dark:border-slate-700">
          <Button variant="secondary" className="border border-slate-200 dark:border-slate-600" onClick={() => navigate('/employer/jobs')}>
            Cancel
          </Button>
          <Button
            onClick={() => saveJob()}
            disabled={savePending || !form.title.trim() || !form.description.trim()}
          >
            {savePending ? 'Saving…' : 'Save job'}
          </Button>
        </div>
      </Card>
    </DashboardShell>
  )
}
