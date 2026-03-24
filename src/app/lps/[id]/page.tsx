'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getLPs } from '@/lib/queries'
import type { LPSummary } from '@/lib/types'

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
  return `$${n.toLocaleString()}`
}

const STATUS_COLORS: Record<string, string> = {
  committed: 'bg-blue-50 text-blue-600',
  signed: 'bg-yellow-50 text-yellow-600',
  wired: 'bg-green-50 text-green-600',
}

export default function LPDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [lp, setLP] = useState<LPSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLPs().then((all) => {
      setLP(all.find((l) => l.id === id) ?? null)
    }).finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="text-sm text-gray-500">Loading…</p>
  if (!lp) return <p className="text-sm text-red-500">LP not found.</p>

  return (
    <div className="space-y-8">
      <div>
        <Link href="/lps" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          ← LPs
        </Link>
        <div className="mt-2">
          <h1 className="text-2xl font-semibold text-gray-900">{lp.name}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-sm text-gray-500">{lp.email}</span>
            {lp.telegram_handle && (
              <span className="text-sm text-gray-400">{lp.telegram_handle}</span>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total invested', value: fmt(lp.total_invested) },
          { label: 'Deals', value: lp.deal_count },
          { label: 'Member since', value: new Date(lp.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className="text-xl font-semibold text-gray-900 mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Deals */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
          Investments ({lp.deal_count})
        </h2>
        {lp.commitments.length === 0 ? (
          <div className="bg-white rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-500">No investments yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600">Company</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Stage</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600">Amount</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Fee</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Carry</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {lp.commitments.map((c, i) => (
                  <tr key={c.id} className={i < lp.commitments.length - 1 ? 'border-b border-gray-100' : ''}>
                    <td className="px-4 py-3">
                      <Link href={`/deals/${c.deal.id}`} className="font-medium text-gray-900 hover:text-blue-600 transition-colors">
                        {c.deal.company_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{c.deal.stage}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800">{fmt(c.amount)}</td>
                    <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">{c.fee_pct}%</td>
                    <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">{c.carry_pct}%</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[c.status]}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-gray-200 bg-gray-50">
                  <td className="px-4 py-2.5 text-xs font-semibold text-gray-600">Total</td>
                  <td className="hidden md:table-cell"></td>
                  <td className="px-4 py-2.5 text-right text-sm font-bold text-gray-900">{fmt(lp.total_invested)}</td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
