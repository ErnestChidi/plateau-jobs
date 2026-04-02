import { Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { LegacyAdminRedirect } from './components/routing/LegacyAdminRedirect'
import { SiteHeader } from './components/layout/SiteHeader'
import { LandingPage } from './pages/LandingPage'
import { JobsPage } from './pages/JobsPage'
import { JobDetailPage } from './pages/JobDetailPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { CandidateHomePage } from './pages/candidate/CandidateHomePage'
import { CandidateProfilePage } from './pages/candidate/CandidateProfilePage'
import { CandidateRecommendationsPage } from './pages/candidate/CandidateRecommendationsPage'
import { CandidateApplicationsPage } from './pages/candidate/CandidateApplicationsPage'
import { CandidateSavedPage } from './pages/candidate/CandidateSavedPage'
import { CandidatePrepPage } from './pages/candidate/CandidatePrepPage'
import { CandidatePrepArticlePage } from './pages/candidate/CandidatePrepArticlePage'
import { EmployerHomePage } from './pages/employer/EmployerHomePage'
import { EmployerCompanyPage } from './pages/employer/EmployerCompanyPage'
import { EmployerJobsPage } from './pages/employer/EmployerJobsPage'
import { EmployerApplicantsPage } from './pages/employer/EmployerApplicantsPage'
import { EmployerMatchesPage } from './pages/employer/EmployerMatchesPage'
import { EmployerJobFormPage } from './pages/employer/EmployerJobFormPage'
export default function App() {
  return (
    <div className="min-h-screen transition-[color] duration-300 ease-out">
      <SiteHeader />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:slug" element={<JobDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/candidate"
          element={
            <ProtectedRoute roles={['candidate']}>
              <CandidateHomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/profile"
          element={
            <ProtectedRoute roles={['candidate']}>
              <CandidateProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/recommendations"
          element={
            <ProtectedRoute roles={['candidate']}>
              <CandidateRecommendationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/applications"
          element={
            <ProtectedRoute roles={['candidate']}>
              <CandidateApplicationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/saved"
          element={
            <ProtectedRoute roles={['candidate']}>
              <CandidateSavedPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/prep"
          element={
            <ProtectedRoute roles={['candidate']}>
              <CandidatePrepPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/prep/:slug"
          element={
            <ProtectedRoute roles={['candidate']}>
              <CandidatePrepArticlePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employer"
          element={
            <ProtectedRoute roles={['employer']}>
              <EmployerHomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/company"
          element={
            <ProtectedRoute roles={['employer']}>
              <EmployerCompanyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs"
          element={
            <ProtectedRoute roles={['employer']}>
              <EmployerJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/new"
          element={
            <ProtectedRoute roles={['employer']}>
              <EmployerJobFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/:jobId/edit"
          element={
            <ProtectedRoute roles={['employer']}>
              <EmployerJobFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/:jobId/applicants"
          element={
            <ProtectedRoute roles={['employer']}>
              <EmployerApplicantsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/:jobId/matches"
          element={
            <ProtectedRoute roles={['employer']}>
              <EmployerMatchesPage />
            </ProtectedRoute>
          }
        />

        <Route path="/admin/*" element={<LegacyAdminRedirect />} />
      </Routes>
    </div>
  )
}
