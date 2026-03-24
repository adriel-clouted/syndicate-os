'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createLP } from '@/lib/queries'

export default function NewLPPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const fd = new FormData(e.currentTarget)

    try {
      await createLP({
        name: fd.get('name') as string,
        email: fd.get('email') as string,
        telegram_handle: (fd.get('telegram_handle') as string) || null,
      })
      router.push('/lps')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create LP')
      setSaving(false)
    }
  }

  const inputCls = 'w-full text-sm border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

  return (
    <div className="max-w-md">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Add LP</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">{error}</div>
        )}

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Name <span className="text-red-500">*</span>
          </label>
          <input name="name" required placeholder="Jane Smith" className={inputCls} />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Email <span className="text-red-500">*</span>
          </label>
          <input name="email" type="email" required placeholder="jane@example.com" className={inputCls} />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">Telegram handle</label>
          <input name="telegram_handle" placeholder="@jane" className={inputCls} />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-gray-900 text-white text-sm px-4 py-2 rounded-md hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            {saving ? 'Saving…' : 'Add LP'}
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
