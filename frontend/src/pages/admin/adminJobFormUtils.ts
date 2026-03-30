import { isAxiosError } from 'axios'
import type { Job } from '../../api/types'

export type Category = { id: number; name: string; slug: string }
export type SkillRow = { id: number; name: string; slug: string }

export type JobForm = {
  company_id: number | ''
  title: string
  description: string
  category_id: number | ''
  employment_type: string
  location: string
  salary_min: string
  salary_max: string
  remote_policy: string
  min_years_experience: string
  status: string
  expires_at: string
  skill_ids: number[]
  required_skill_ids: number[]
}

export function emptyJobForm(): JobForm {
  return {
    company_id: '',
    title: '',
    description: '',
    category_id: '',
    employment_type: 'full_time',
    location: '',
    salary_min: '',
    salary_max: '',
    remote_policy: 'flexible',
    min_years_experience: '0',
    status: 'draft',
    expires_at: '',
    skill_ids: [],
    required_skill_ids: [],
  }
}

export function jobToForm(job: Job): JobForm {
  return {
    company_id: job.company?.id ?? '',
    title: job.title,
    description: job.description,
    category_id: job.category?.id ?? '',
    employment_type: job.employment_type,
    location: job.location ?? '',
    salary_min: job.salary_min != null ? String(job.salary_min) : '',
    salary_max: job.salary_max != null ? String(job.salary_max) : '',
    remote_policy: job.remote_policy,
    min_years_experience: String(job.min_years_experience ?? 0),
    status: job.status ?? 'draft',
    expires_at: job.expires_at ? isoToDatetimeLocalValue(job.expires_at) : '',
    skill_ids: job.skills?.map((s) => s.id) ?? [],
    required_skill_ids: job.skills?.filter((s) => s.required).map((s) => s.id) ?? [],
  }
}

export function isoToDatetimeLocalValue(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formToPayload(form: JobForm): Record<string, unknown> {
  if (form.company_id === '') {
    throw new Error('Select a company.')
  }
  const salaryMin = form.salary_min.trim() ? parseInt(form.salary_min, 10) : null
  const salaryMax = form.salary_max.trim() ? parseInt(form.salary_max, 10) : null
  const minYears = parseInt(form.min_years_experience, 10)
  const expires =
    form.expires_at.trim() === '' ? null : new Date(form.expires_at).toISOString()

  return {
    company_id: Number(form.company_id),
    title: form.title.trim(),
    description: form.description,
    category_id: form.category_id === '' ? null : Number(form.category_id),
    employment_type: form.employment_type,
    location: form.location.trim() || null,
    salary_min: Number.isFinite(salaryMin as number) ? salaryMin : null,
    salary_max: Number.isFinite(salaryMax as number) ? salaryMax : null,
    remote_policy: form.remote_policy,
    min_years_experience: Number.isFinite(minYears) ? minYears : 0,
    status: form.status,
    expires_at: expires,
    skill_ids: form.skill_ids,
    required_skill_ids: form.required_skill_ids.filter((id) => form.skill_ids.includes(id)),
  }
}

export function formatMutationError(err: unknown): string | null {
  if (!err) return null
  if (err instanceof Error) return err.message
  if (isAxiosError(err)) {
    const d = err.response?.data as { message?: string }
    if (d?.message) return d.message
    if (err.response?.status === 422) return 'Please check the form fields and try again.'
  }
  return 'Something went wrong.'
}

export const adminJobSelectClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800/85 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-400/25'

/** Laravel JsonResource single payload is usually `{ data: T }`. */
export function unwrapJobResource(data: unknown): Job {
  if (data && typeof data === 'object' && 'data' in data && (data as { data: Job }).data?.id != null) {
    return (data as { data: Job }).data
  }
  return data as Job
}
