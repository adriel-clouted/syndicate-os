'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createDeal } from '@/lib/queries'
import type { DealStage, DealStatus, RoundType } from '@/lib/types'

export default function NewDealPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const fd = new FormData(e.currentTarget)
    const get = (k: string) => fd.get(k) as string | null

    try {
      const deal = await createDeal({
        company_name: get('company_name')!,
        stage: get('stage') as DealStage,
        sector: get('sector') || null,
        round_type: (get('round_type') || null) as RoundType | null,
        total_raise: get('total_raise') ? Number(get('total_raise')) : null,
        our_allocation: get('our_allocation') ? Number(get('our_allocation')) : null,
        lead_investor: get('lead_investor') || null,
        date_closed: get('date_closed') || null,
        status: (get('status') || 'open') as DealStatus,
        notes: get('notes') || null,
      })
      router.push(`/deals/${deal.id}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create deal')
      setSaving(false)
    }
  }

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">New deal</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">{error}</div>
        )}

        <Field label="Company name" required>
          <input name="company_name" required placeholder="Acme Inc." className={inputCls} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Stage" required>
            <select name="stage" required className={inputCls}>
              <option value="pre-seed">Pre-seed</option>
              <option value="seed">Seed</option>
              <option value="series-a">Series A</option>
              <option value="series-b">Series B</option>
              <option value="growth">Growth</option>
            </select>
          </Field>
          <Field label="Status">
            <select name="status" className={inputCls}>
              <option value="open">Open</option>
              <option value="soft_circle">Soft circle</option>
              <option value="closed">Closed</option>
              <option value="passed">Passed</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Sector">
            <input name="sector" placeholder="SaaS, Fintech…" className={inputCls} />
          </Field>
          <Field label="Round type">
            <select name="round_type" className={inputCls}>
              <option value="">—</option>
              <option value="priced">Priced</option>
              <option value="safe">SAFE</option>
              <option value="convertible-note">Convertible note</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Total round size ($)">
            <input name="total_raise" type="number" min="0" placeholder="2000000" className={inputCls} />
          </Field>
          <Field label="Our allocation ($)">
            <input name="our_allocation" type="number" min="0" placeholder="250000" className={inputCls} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Lead investor">
            <input name="lead_investor" placeholder="Sequoia" className={inputCls} />
          </Field>
          <Field label="Date closed">
            <input name="date_closed" type="date" className={inputCls} />
          </Field>
        </div>

        <Field label="Notes">
          <textarea name="notes" rows={3} placeholder="Any notes about the deal…" className={inputCls} />
        </Field>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-gray-900 text-white text-sm px-4 py-2 rounded-md hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            {saving ? 'Saving…' : 'Create deal'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-sm px-4 py-2 rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

const inputCls = 'w-full text-sm border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}
