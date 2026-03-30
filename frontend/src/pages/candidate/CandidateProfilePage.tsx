import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../../api/client'
import type { CandidateProfile } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { DashboardShell } from '../../components/layout/DashboardShell'

const nav = [
  { to: '/candidate', label: 'Overview' },
  { to: '/candidate/profile', label: 'Profile' },
  { to: '/candidate/recommendations', label: 'AI matches' },
  { to: '/candidate/applications', label: 'Applications' },
  { to: '/candidate/saved', label: 'Saved jobs' },
  { to: '/candidate/prep', label: 'Interview prep' },
]

type SkillOption = { id: number; name: string }

function formatProfileError(err: unknown): string {
  if (isAxiosError(err)) {
    const d = err.response?.data as { message?: string; errors?: Record<string, string[]> }
    const firstField = d?.errors && Object.values(d.errors).flat()[0]
    if (firstField) return firstField
    if (d?.message && typeof d.message === 'string') return d.message
    if (err.response?.status === 422) return 'Please check the form and try again.'
  }
  if (err instanceof Error) return err.message
  return 'Something went wrong.'
}

export function CandidateProfilePage() {
  const qc = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    data: profile,
    isLoading,
    isError,
    error: loadError,
    refetch,
  } = useQuery({
    queryKey: ['candidate-profile'],
    queryFn: async () => (await api.get<{ data: CandidateProfile }>('/candidate/profile')).data.data,
  })

  const { data: skills = [] } = useQuery({
    queryKey: ['skills'],
    queryFn: async () => (await api.get<{ data: SkillOption[] }>('/skills')).data.data,
  })

  const [headline, setHeadline] = useState('')
  const [bio, setBio] = useState('')
  const [location, setLocation] = useState('')
  const [years, setYears] = useState('')
  const [smin, setSmin] = useState('')
  const [smax, setSmax] = useState('')
  const [remote, setRemote] = useState('flexible')
  const [selected, setSelected] = useState<number[]>([])
  const [saveBanner, setSaveBanner] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [cvBanner, setCvBanner] = useState<string | null>(null)
  const [cvError, setCvError] = useState<string | null>(null)
  const [downloadingCv, setDownloadingCv] = useState(false)
  const [pendingCvFile, setPendingCvFile] = useState<File | null>(null)
  const [skillSearch, setSkillSearch] = useState('')
  const [customSkillName, setCustomSkillName] = useState('')
  const [customSkillErr, setCustomSkillErr] = useState<string | null>(null)

  const skillsForCheckboxes = useMemo(() => {
    const q = skillSearch.trim().toLowerCase()
    if (!q) return skills
    return skills.filter((s) => s.name.toLowerCase().includes(q))
  }, [skills, skillSearch])

  useEffect(() => {
    if (!profile) return
    setHeadline(profile.headline || '')
    setBio(profile.bio || '')
    setLocation(profile.location || '')
    setYears(profile.years_experience != null ? String(profile.years_experience) : '')
    setSmin(profile.salary_expectation_min != null ? String(profile.salary_expectation_min) : '')
    setSmax(profile.salary_expectation_max != null ? String(profile.salary_expectation_max) : '')
    setRemote(profile.remote_preference)
    setSelected(profile.skills?.map((s) => s.id) ?? [])
  }, [profile])

  const profileMut = useMutation({
    mutationFn: async () => {
      await api.patch('/candidate/profile', {
        headline: headline.trim() || null,
        bio: bio.trim() || null,
        location: location.trim() || null,
        years_experience: years !== '' ? Number(years) : null,
        salary_expectation_min: smin !== '' ? Number(smin) : null,
        salary_expectation_max: smax !== '' ? Number(smax) : null,
        remote_preference: remote,
        skill_ids: selected,
      })
    },
    onMutate: () => {
      setSaveError(null)
      setSaveBanner(null)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate-profile'] })
      setSaveBanner('Profile saved. This is what employers see when you apply.')
    },
    onError: (err) => setSaveError(formatProfileError(err)),
  })

  const addCustomSkillMut = useMutation({
    mutationFn: async (name: string) => {
      const r = await api.post<{ data: SkillOption }>('/candidate/skills', { name })
      return r.data.data
    },
    onMutate: () => setCustomSkillErr(null),
    onSuccess: (row) => {
      qc.setQueryData(['skills'], (prev: SkillOption[] | undefined) => {
        const list = prev ?? []
        if (list.some((s) => s.id === row.id)) {
          return [...list].sort((a, b) => a.name.localeCompare(b.name))
        }
        return [...list, row].sort((a, b) => a.name.localeCompare(b.name))
      })
      setSelected((prev) => (prev.includes(row.id) ? prev : [...prev, row.id]))
      setCustomSkillName('')
      setCustomSkillErr(null)
    },
    onError: (err) => setCustomSkillErr(formatProfileError(err)),
  })

  const resumeMut = useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData()
      body.append('resume', file)
      await api.post('/candidate/resume', body)
    },
    onMutate: () => {
      setCvError(null)
      setCvBanner(null)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate-profile'] })
      setCvBanner('CV uploaded. You can replace it anytime with a new file.')
      setPendingCvFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    },
    onError: (err) => setCvError(formatProfileError(err)),
  })

  function addCustomTypedSkill() {
    const raw = customSkillName.trim()
    if (raw.length < 2) return

    const lower = raw.toLowerCase()
    const existing = skills.find((s) => s.name.toLowerCase() === lower)
    if (existing) {
      setSelected((prev) => (prev.includes(existing.id) ? prev : [...prev, existing.id]))
      setCustomSkillName('')
      return
    }

    addCustomSkillMut.mutate(raw)
  }

  async function downloadCv() {
    setCvError(null)
    setDownloadingCv(true)
    try {
      const r = await api.get('/candidate/resume', { responseType: 'blob' })
      const blob = r.data as Blob
      const name =
        profile?.resume_stored_filename ||
        (r.headers['content-disposition']?.match(/filename="?([^";]+)"?/)?.[1] ?? 'cv.pdf')
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setCvError(formatProfileError(err))
    } finally {
      setDownloadingCv(false)
    }
  }

  if (isLoading) {
    return (
      <DashboardShell title="Candidate" navItems={nav}>
        <p className="text-slate-500 dark:text-slate-400">Loading your profile…</p>
      </DashboardShell>
    )
  }

  if (isError || !profile) {
    return (
      <DashboardShell title="Candidate" navItems={nav}>
        <Card className="p-6">
          <p className="text-red-600 dark:text-red-400">
            {formatProfileError(loadError)} We could not load your profile.
          </p>
          <Button className="mt-4" variant="secondary" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title="Candidate" navItems={nav}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Your profile</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Save your details here and keep your CV up to date. This information is used for applications and
        matching.
      </p>

      <Card className="mt-6 border-blue-100 bg-blue-50/40 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-blue-800 dark:text-blue-200">
              Profile completion
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {profile.profile_completion_percent}%
            </p>
          </div>
          <div className="text-right text-sm text-slate-600 dark:text-slate-400">
            <p>
              CV:{' '}
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {profile.has_resume ? 'On file' : 'Not uploaded yet'}
              </span>
            </p>
            {profile.has_resume && profile.resume_stored_filename && (
              <p className="mt-0.5 text-xs text-slate-500">{profile.resume_stored_filename}</p>
            )}
          </div>
        </div>
      </Card>

      <Card className="mt-6 space-y-4 p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Saved details</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Edit the fields below, then click <strong>Save profile</strong>. Your overview above updates after a
          successful save.
        </p>

        {saveBanner && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
            {saveBanner}
          </p>
        )}
        {saveError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            {saveError}
          </p>
        )}

        <div>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Headline</label>
          <Input value={headline} onChange={(e) => setHeadline(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 min-h-[120px] w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-slate-900 transition-colors dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-100"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Location</label>
            <Input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Years experience</label>
            <Input type="number" min={0} max={60} value={years} onChange={(e) => setYears(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Salary expectation (min)</label>
            <Input type="number" min={0} value={smin} onChange={(e) => setSmin(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Salary expectation (max)</label>
            <Input type="number" min={0} value={smax} onChange={(e) => setSmax(e.target.value)} className="mt-1" />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Remote preference</label>
          <select
            value={remote}
            onChange={(e) => setRemote(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-100"
          >
            {['remote', 'hybrid', 'onsite', 'flexible'].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Skills</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Tick skills you have. If something is missing, add it below — it is saved for everyone and appears in your
            list.
          </p>
          {skills.length > 12 && (
            <Input
              className="mt-2"
              placeholder="Filter skills by name…"
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              aria-label="Filter skills"
            />
          )}
          <div className="mt-2 flex max-h-48 flex-wrap gap-2 overflow-y-auto">
            {skillsForCheckboxes.map((s) => (
              <label
                key={s.id}
                className="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-sm dark:border-slate-600 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(s.id)}
                  onChange={() =>
                    setSelected((prev) => (prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]))
                  }
                />
                {s.name}
              </label>
            ))}
          </div>
          {skillSearch.trim() !== '' && skills.length > 0 && skillsForCheckboxes.length === 0 && (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">No skills match that filter.</p>
          )}

          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-600">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Not in the list?</p>
            <div className="mt-2 flex flex-wrap items-stretch gap-2 sm:items-center">
              <Input
                className="min-w-[200px] flex-1 sm:max-w-md"
                placeholder="Type a skill (e.g. Forklift operation)"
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
                {addCustomSkillMut.isPending ? 'Adding…' : 'Add skill'}
              </button>
            </div>
            {customSkillErr && (
              <p className="mt-2 text-xs text-red-600 dark:text-red-400">{customSkillErr}</p>
            )}
          </div>
        </div>
        <Button onClick={() => profileMut.mutate()} disabled={profileMut.isPending}>
          {profileMut.isPending ? 'Saving…' : 'Save profile'}
        </Button>
      </Card>

      <Card className="mt-6 space-y-4 p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">CV / résumé</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          PDF, Word (.doc, .docx), up to 10&nbsp;MB. Uploading a new file replaces your previous CV.
        </p>

        {cvBanner && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
            {cvBanner}
          </p>
        )}
        {cvError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            {cvError}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="block w-full max-w-md text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-200 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800 hover:file:bg-slate-300 dark:text-slate-400 dark:file:bg-slate-600 dark:file:text-slate-100 dark:hover:file:bg-slate-500"
            disabled={resumeMut.isPending}
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null
              setPendingCvFile(f)
              setCvError(null)
            }}
          />
          <Button
            type="button"
            disabled={!pendingCvFile || resumeMut.isPending}
            onClick={() => pendingCvFile && resumeMut.mutate(pendingCvFile)}
          >
            {resumeMut.isPending ? 'Uploading…' : profile.has_resume ? 'Replace CV' : 'Upload CV'}
          </Button>
        </div>
        {pendingCvFile && (
          <p className="text-xs text-slate-500 dark:text-slate-400">Selected: {pendingCvFile.name}</p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            className="border border-slate-200 dark:border-slate-600"
            disabled={!profile.has_resume || downloadingCv}
            onClick={() => downloadCv()}
          >
            {downloadingCv ? 'Downloading…' : 'Download current CV'}
          </Button>
        </div>
      </Card>
    </DashboardShell>
  )
}
