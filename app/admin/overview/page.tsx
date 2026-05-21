import { OverviewClient } from '@/modules/analytics/components/overview-client';
import React from 'react'

const OverviewPage = async() => {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Analytics Overview</h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Track your profile visits, link performance, and engagement metrics
          </p>
        </div>

        <OverviewClient />
      </div>
    </div>
  )
}

export default OverviewPage