import type { Job } from '../../api/types'
import type { JobForm } from '../admin/adminJobFormUtils'
import { emptyJobForm, jobToForm } from '../admin/adminJobFormUtils'

export type EmployerJobForm = Omit<JobForm, 'company_id'>

/** Map API job to employer form (no company picker). */
export function jobToEmployerForm(job: Job): EmployerJobForm {
  const full = jobToForm(job)
  const { company_id: _, ...rest } = full
  return rest
}

export function emptyEmployerJobForm(): EmployerJobForm {
  const { company_id: _, ...rest } = emptyJobForm()
  return { ...rest, status: 'published' }
}

export function employerFormToPayload(form: EmployerJobForm): Record<string, unknown> {
  const salaryMin = form.salary_min.trim() ? parseInt(form.salary_min, 10) : null
  const salaryMax = form.salary_max.trim() ? parseInt(form.salary_max, 10) : null
  const minYears = parseInt(form.min_years_experience, 10)
  const expires =
    form.expires_at.trim() === '' ? null : new Date(form.expires_at).toISOString()

  return {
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
