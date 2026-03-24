'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { getDeal, getLPs, createCommitment, updateCommitment, deleteCommitment, updateDeal } from '@/lib/queries'
import type { DealSummary, LPSummary, Commitment, DealStatus } from '@/lib/types'
import BulkSideLetters from '@/components/BulkSideLetters'

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  soft_circle: 'bg-yellow-100 text-yellow-700',
  closed: 'bg-green-100 text-green-700',
  passed: 'bg-gray-100 text-gray-500',
}

const COMMITMENT_STATUS_COLORS: Record<string, string> = {
  committed: 'bg-blue-50 text-blue-600',
  signed: 'bg-yellow-50 text-yellow-600',
  wired: 'bg-green-50 text-green-600',
}

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
  return `$${n.toLocaleString()}`
}

export default function DealDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [deal, setDeal] = useState<DealSummary | null>(null)
  const [lps, setLPs] = useState<LPSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddCommitment, setShowAddCommitment] = useState(false)
  const [editingCommitmentId, setEditingCommitmentId] = useState<string | null>(null)
  const [savingCommitment, setSavingCommitment] = useState(false)
  const [commitmentError, setCommitmentError] = useState<string | null>(null)

  const refresh = useCallback(() => {
    return getDeal(id).then((d) => { if (d) setDeal(d) })
  }, [id])

  useEffect(() => {
    Promise.all([getDeal(id), getLPs()])
      .then(([d, l]) => {
        if (d) setDeal(d)
        setLPs(l)
      })
      .finally(() => setLoading(false))
  }, [id])

  async function handleAddCommitment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSavingCommitment(true)
    setCommitmentError(null)
    const fd = new FormData(e.currentTarget)

    try {
      await createCommitment({
        deal_id: id,
        lp_id: fd.get('lp_id') as string,
        amount: Number(fd.get('amount')),
        fee_pct: Number(fd.get('fee_pct') || 2),
        carry_pct: Number(fd.get('carry_pct') || 20),
        status: 'committed',
      })
      setShowAddCommitment(false)
      await refresh()
    } catch (err: unknown) {
      setCommitmentError(err instanceof Error ? err.message : 'Failed to add commitment')
    } finally {
      setSavingCommitment(false)
    }
  }

  async function handleUpdateCommitmentStatus(commitment: Commitment, newStatus: string) {
    await updateCommitment(commitment.id, { status: newStatus as Commitment['status'] })
    await refresh()
  }

  async function handleDeleteCommitment(commitmentId: string) {
    if (!confirm('Remove this commitment?')) return
    await deleteCommitment(commitmentId)
    await refresh()
  }

  async function handleStatusChange(newStatus: DealStatus) {
    if (!deal) return
    await updateDeal(id, { status: newStatus })
    setDeal({ ...deal, status: newStatus })
  }

  const availableLPs = lps.filter(
    (lp) => !deal?.commitments.some((c) => c.lp_id === lp.id)
  )

  if (loading) return <p className="text-sm text-gray-500">Loading…</p>
  if (!deal) return <p className="text-sm text-red-500">Deal not found.</p>

  const inputCls = 'w-full text-sm border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link href="/deals" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          ← Deals
        </Link>
        <div className="flex items-start justify-between mt-2">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{deal.company_name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-gray-500">{deal.stage}</span>
              {deal.sector && <span className="text-sm text-gray-400">· {deal.sector}</span>}
              {deal.lead_investor && <span className="text-sm text-gray-400">· Led by {deal.lead_investor}</span>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={deal.status}
              onChange={(e) => handleStatusChange(e.target.value as DealStatus)}
              className={`text-xs px-2 py-1 rounded border-0 font-medium cursor-pointer ${STATUS_COLORS[deal.status]}`}
            >
              <option value="open">Open</option>
              <option value="soft_circle">Soft circle</option>
              <option value="closed">Closed</option>
              <option value="passed">Passed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Deal stats */}
      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
        {[
          { label: 'Allocation', value: deal.our_allocation ? fmt(deal.our_allocation) : '—' },
          { label: 'Committed', value: fmt(deal.total_committed) },
          { label: 'LPs', value: deal.lp_count },
          { label: 'Round size', value: deal.total_raise ? fmt(deal.total_raise) : '—' },
          { label: 'Round type', value: deal.round_type ?? '—' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg border border-gray-200 p-3">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className="text-lg font-semibold text-gray-900 mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Commitments */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            Commitments ({deal.commitments.length})
          </h2>
          <button
            onClick={() => setShowAddCommitment(true)}
            disabled={availableLPs.length === 0}
            className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            + Add commitment
          </button>
        </div>

        {/* Add commitment form */}
        {showAddCommitment && (
          <form onSubmit={handleAddCommitment}
            className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 space-y-3">
            {commitmentError && (
              <p className="text-xs text-red-600">{commitmentError}</p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="md:col-span-1">
                <label className="block text-xs font-medium text-gray-600 mb-1">LP</label>
                <select name="lp_id" required className={inputCls}>
                  <option value="">Select LP…</option>
                  {availableLPs.map((lp) => (
                    <option key={lp.id} value={lp.id}>{lp.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Amount ($)</label>
                <input name="amount" type="number" min="1" required placeholder="25000" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Fee %</label>
                <input name="fee_pct" type="number" min="0" max="100" step="0.1" defaultValue="2" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Carry %</label>
                <input name="carry_pct" type="number" min="0" max="100" step="0.1" defaultValue="20" className={inputCls} />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={savingCommitment}
                className="bg-gray-900 text-white text-xs px-3 py-1.5 rounded hover:bg-gray-700 disabled:opacity-50 transition-colors">
                {savingCommitment ? 'Adding…' : 'Add'}
              </button>
              <button type="button" onClick={() => { setShowAddCommitment(false); setCommitmentError(null) }}
                className="text-xs px-3 py-1.5 rounded border border-gray-300 hover:bg-white transition-colors">
                Cancel
              </button>
            </div>
          </form>
        )}

        {deal.commitments.length === 0 ? (
          <div className="bg-white rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-500">No commitments yet.</p>
            <button onClick={() => setShowAddCommitment(true)}
              className="mt-2 text-sm text-blue-600 hover:text-blue-800">
              Add the first commitment →
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600">LP</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600">Amount</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Fee</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Carry</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-600">Status</th>
                  <th className="text-right px-4 py-2.5 font-medium text-gray-600">Side letter</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {deal.commitments.map((c, i) => (
                  <tr key={c.id} className={i < deal.commitments.length - 1 ? 'border-b border-gray-100' : ''}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {c.lp?.name ?? '—'}
                      {c.lp?.telegram_handle && (
                        <span className="ml-1.5 text-xs text-gray-400">{c.lp.telegram_handle}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800">
                      {fmt(c.amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">{c.fee_pct}%</td>
                    <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">{c.carry_pct}%</td>
                    <td className="px-4 py-3">
                      <select
                        value={c.status}
                        onChange={(e) => handleUpdateCommitmentStatus(c, e.target.value)}
                        className={`text-xs px-2 py-0.5 rounded border-0 font-medium cursor-pointer ${COMMITMENT_STATUS_COLORS[c.status]}`}
                      >
                        <option value="committed">Committed</option>
                        <option value="signed">Signed</option>
                        <option value="wired">Wired</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.side_letter?.pdf_url ? (
                        <a
                          href={c.side_letter.pdf_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-800"
                        >
                          View PDF
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteCommitment(c.id)}
                        className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-gray-200 bg-gray-50">
                  <td className="px-4 py-2.5 text-xs font-semibold text-gray-600">Total</td>
                  <td className="px-4 py-2.5 text-right text-sm font-bold text-gray-900">
                    {fmt(deal.total_committed)}
                  </td>
                  <td colSpan={5}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Bulk side letter generation */}
      {deal.commitments.length > 0 && (
        <BulkSideLetters deal={deal} />
      )}

      {/* Notes */}
      {deal.notes && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Notes</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-sm text-gray-700 whitespace-pre-wrap">
            {deal.notes}
          </div>
        </div>
      )}
    </div>
  )
}
