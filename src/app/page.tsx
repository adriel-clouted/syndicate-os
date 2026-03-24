'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getPortfolioStats } from '@/lib/queries'
import type { DealSummary, LPSummary } from '@/lib/types'

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  soft_circle: 'bg-yellow-100 text-yellow-700',
  closed: 'bg-green-100 text-green-700',
  passed: 'bg-gray-100 text-gray-500',
}

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
  return `$${n}`
}

export default function DashboardPage() {
  const [stats, setStats] = useState<{
    totalDeals: number
    activeDeals: number
    closedDeals: number
    totalDeployed: number
    totalLPs: number
    deals: DealSummary[]
    lps: LPSummary[]
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getPortfolioStats()
      .then(setStats)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-sm text-gray-500">Loading…</p>
  if (error) return <p className="text-sm text-red-500">{error}</p>
  if (!stats) return null

  const recentDeals = stats.deals.slice(0, 8)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Portfolio</h1>
        <p className="text-sm text-gray-500 mt-1">
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total deals', value: stats.totalDeals },
          { label: 'Active', value: stats.activeDeals },
          { label: 'Closed', value: stats.closedDeals },
          { label: 'Total deployed', value: fmt(stats.totalDeployed) },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide">{s.label}</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Recent deals */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Recent deals</h2>
          <Link href="/deals" className="text-sm text-blue-600 hover:text-blue-800">View all →</Link>
        </div>
        {recentDeals.length === 0 ? (
          <div className="bg-white rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-500">No deals yet.</p>
            <Link href="/deals/new" className="mt-3 inline-block text-sm text-blue-600 hover:text-blue-800">
              Add your first deal →
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600">Company</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600">Stage</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600">Status</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600">Committed</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600">LPs</th>
                </tr>
              </thead>
              <tbody>
                {recentDeals.map((deal, i) => (
                  <tr key={deal.id} className={i < recentDeals.length - 1 ? 'border-b border-gray-100' : ''}>
                    <td className="px-4 py-3">
                      <Link href={`/deals/${deal.id}`} className="font-medium text-gray-900 hover:text-blue-600 transition-colors">
                        {deal.company_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{deal.stage}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[deal.status]}`}>
                        {deal.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700">{fmt(deal.total_committed)}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{deal.lp_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* LP summary */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            LPs ({stats.totalLPs})
          </h2>
          <Link href="/lps" className="text-sm text-blue-600 hover:text-blue-800">Manage →</Link>
        </div>
        {stats.lps.length === 0 ? (
          <div className="bg-white rounded-lg border border-dashed border-gray-300 p-6 text-center">
            <p className="text-sm text-gray-500">No LPs yet.</p>
            <Link href="/lps/new" className="mt-2 inline-block text-sm text-blue-600 hover:text-blue-800">
              Add your first LP →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {stats.lps.slice(0, 6).map((lp) => (
              <Link key={lp.id} href={`/lps/${lp.id}`}
                className="bg-white rounded-lg border border-gray-200 p-3 hover:border-blue-300 transition-colors">
                <p className="font-medium text-gray-900 text-sm">{lp.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {lp.deal_count} deal{lp.deal_count !== 1 ? 's' : ''} · {fmt(lp.total_invested)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
