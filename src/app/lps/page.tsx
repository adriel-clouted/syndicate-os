'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getLPs } from '@/lib/queries'
import type { LPSummary } from '@/lib/types'

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
  return `$${n}`
}

export default function LPsPage() {
  const [lps, setLPs] = useState<LPSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLPs().then(setLPs).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">LPs</h1>
        <Link
          href="/lps/new"
          className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-md hover:bg-gray-700 transition-colors"
        >
          + Add LP
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : lps.length === 0 ? (
        <div className="bg-white rounded-lg border border-dashed border-gray-300 p-12 text-center">
          <p className="text-sm text-gray-500">No LPs yet.</p>
          <Link href="/lps/new" className="mt-3 inline-block text-sm text-blue-600 hover:text-blue-800">
            Add your first LP →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-2.5 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Email</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Telegram</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-600">Deals</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-600">Total invested</th>
              </tr>
            </thead>
            <tbody>
              {lps.map((lp, i) => (
                <tr key={lp.id} className={i < lps.length - 1 ? 'border-b border-gray-100' : ''}>
                  <td className="px-4 py-3">
                    <Link href={`/lps/${lp.id}`} className="font-medium text-gray-900 hover:text-blue-600 transition-colors">
                      {lp.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{lp.email}</td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{lp.telegram_handle ?? '—'}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{lp.deal_count}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-700">{fmt(lp.total_invested)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
