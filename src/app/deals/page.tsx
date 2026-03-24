'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getDeals } from '@/lib/queries'
import type { DealSummary } from '@/lib/types'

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

export default function DealsPage() {
  const [deals, setDeals] = useState<DealSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    getDeals()
      .then(setDeals)
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? deals : deals.filter((d) => d.status === filter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Deals</h1>
        <Link
          href="/deals/new"
          className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-md hover:bg-gray-700 transition-colors"
        >
          + New deal
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'open', 'soft_circle', 'closed', 'passed'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              filter === s
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
            }`}
          >
            {s === 'all' ? 'All' : s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-lg border border-dashed border-gray-300 p-12 text-center">
          <p className="text-sm text-gray-500">No deals found.</p>
          <Link href="/deals/new" className="mt-3 inline-block text-sm text-blue-600 hover:text-blue-800">
            Add a deal →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-2.5 font-medium text-gray-600">Company</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Stage</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Lead</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-600">Committed</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">LPs</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden lg:table-cell">Closed</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((deal, i) => (
                <tr key={deal.id} className={i < filtered.length - 1 ? 'border-b border-gray-100' : ''}>
                  <td className="px-4 py-3">
                    <Link href={`/deals/${deal.id}`} className="font-medium text-gray-900 hover:text-blue-600 transition-colors">
                      {deal.company_name}
                    </Link>
                    {deal.sector && (
                      <span className="ml-2 text-xs text-gray-400">{deal.sector}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{deal.stage}</td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{deal.lead_investor ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[deal.status]}`}>
                      {deal.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-700">{fmt(deal.total_committed)}</td>
                  <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">{deal.lp_count}</td>
                  <td className="px-4 py-3 text-right text-gray-400 hidden lg:table-cell">
                    {deal.date_closed
                      ? new Date(deal.date_closed).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
