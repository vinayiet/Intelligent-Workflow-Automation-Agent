'use client'

import { ROIDashboard } from '@/components/ROIDashboard'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-primary p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">ROI Dashboard</h1>
        <ROIDashboard />
      </div>
    </div>
  )
}
