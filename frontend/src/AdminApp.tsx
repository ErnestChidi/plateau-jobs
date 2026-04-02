import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminSiteHeader } from './components/layout/AdminSiteHeader'
import { AdminProtectedRoute } from './components/auth/AdminProtectedRoute'
import { SuperAdminRoute } from './components/auth/SuperAdminRoute'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminJobFormPage } from './pages/admin/AdminJobFormPage'
import { AdminJobsPage } from './pages/admin/AdminJobsPage'
import { AdminActivityPage } from './pages/admin/AdminActivityPage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'

export default function AdminApp() {
  return (
    <div className="min-h-screen transition-[color] duration-300 ease-out">
      <AdminSiteHeader />
      <Routes>
        <Route
          path="/"
          element={
            <AdminProtectedRoute>
              <AdminDashboardPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/jobs/new"
          element={
            <AdminProtectedRoute>
              <AdminJobFormPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/jobs/:id/edit"
          element={
            <AdminProtectedRoute>
              <AdminJobFormPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/jobs"
          element={
            <AdminProtectedRoute>
              <AdminJobsPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/activity"
          element={
            <AdminProtectedRoute>
              <SuperAdminRoute>
                <AdminActivityPage />
              </SuperAdminRoute>
            </AdminProtectedRoute>
          }
        />
        <Route path="/users" element={<Navigate to="/users/candidate" replace />} />
        <Route
          path="/users/:role"
          element={
            <AdminProtectedRoute>
              <AdminUsersPage />
            </AdminProtectedRoute>
          }
        />
      </Routes>
    </div>
  )
}
