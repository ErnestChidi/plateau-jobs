export type User = {
  id: number
  name: string
  email: string
  phone: string | null
  roles: string[]
}

export type Company = {
  id: number
  name: string
  slug: string
  description: string | null
  website: string | null
  logo_url: string | null
  location: string | null
  status?: string
}

export type Job = {
  id: number
  title: string
  slug: string
  description: string
  employment_type: string
  location: string | null
  salary_min: number | null
  salary_max: number | null
  remote_policy: string
  min_years_experience: number
  status?: string
  published_at: string | null
  expires_at?: string | null
  company?: Company
  category?: { id: number; name: string; slug: string }
  skills?: { id: number; name: string; slug: string; required?: boolean }[]
  match_score?: number
  match_breakdown?: Record<string, number>
  saved?: boolean
  applications_count?: number
}

export type Application = {
  id: number
  status: string
  match_score: string | null
  match_breakdown: Record<string, number> | null
  has_cover_letter: boolean
  created_at: string
  job?: Job
  candidate?: User
  candidate_profile?: CandidateProfile
  stage_histories?: { id: number; from_status: string | null; to_status: string; note: string | null; created_at: string }[]
  interviews?: Interview[]
  offers?: Offer[]
}

export type CandidateProfile = {
  id: number
  headline: string | null
  bio: string | null
  years_experience: number | null
  location: string | null
  salary_expectation_min: number | null
  salary_expectation_max: number | null
  remote_preference: string
  has_resume: boolean
  /** Server-stored file name (e.g. resume_123.pdf); use for download label */
  resume_stored_filename?: string | null
  profile_completion_percent: number
  skills?: { id: number; name: string; slug: string }[]
}

export type Interview = {
  id: number
  scheduled_at: string
  duration_minutes: number
  type: string
  location_or_link: string | null
  notes: string | null
  status: string
}

export type Offer = {
  id: number
  salary_amount: number | null
  compensation_summary: string | null
  start_date: string | null
  status: string
  message: string | null
  created_at: string
}

export type Paginated<T> = {
  data: T[]
  links?: { first: string | null; last: string | null; prev: string | null; next: string | null }
  meta?: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export type ActivityLog = {
  id: number
  action: string
  description: string | null
  properties: Record<string, unknown> | null
  ip_address: string | null
  user_agent: string | null
  created_at: string | null
  actor?: { id: number; name: string; email: string }
  subject_user?: { id: number; name: string; email: string }
}

export type Stats = {
  open_jobs: number
  companies: number
  candidates: number
  applications: number
}
