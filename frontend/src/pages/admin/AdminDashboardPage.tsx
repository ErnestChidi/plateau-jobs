import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { Card } from '../../components/ui/Card'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { adminShellNav } from './adminNav'

type Analytics = {
  counts: Record<string, number>
  applications_by_status: { status: string; count: number }[]
  users_by_month: { month: string; count: number }[]
}

export function AdminDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await api.get<Analytics>('/admin/analytics')).data,
  })

  return (
    <DashboardShell title="Admin" navItems={adminShellNav(user?.roles ?? [])}>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Platform analytics</h1>
      {isLoading && <p className="mt-6">Loading…</p>}
      {data && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Object.entries(data.counts).map(([k, v], i) => (
              <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Card className="p-4 text-center">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{v}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{k.replace(/_/g, ' ')}</p>
                </Card>
              </motion.div>
            ))}
          </div>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Applications by status</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.applications_by_status.map((r) => ({ name: r.status, count: Number(r.count) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">New users by month</h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.users_by_month}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  )
}
