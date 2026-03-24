'use client'

import { useState } from 'react'
import { pdf } from '@react-pdf/renderer'
import JSZip from 'jszip'
import { SideLetterDocument } from './SideLetterPDF'
import type { DealSummary } from '@/lib/types'

interface Props {
  deal: DealSummary
}

export default function BulkSideLetters({ deal }: Props) {
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState<string | null>(null)

  // Generate a single side letter PDF blob for one commitment
  async function generateOne(commitment: DealSummary['commitments'][number]): Promise<{ blob: Blob; filename: string }> {
    if (!commitment.lp) throw new Error(`No LP data for commitment ${commitment.id}`)

    const blob = await pdf(
      <SideLetterDocument commitment={commitment} deal={deal} />
    ).toBlob()

    const safeName = commitment.lp.name.replace(/[^a-zA-Z0-9]/g, '_')
    const filename = `${deal.company_name.replace(/[^a-zA-Z0-9]/g, '_')}_${safeName}_SideLetter.pdf`
    return { blob, filename }
  }

  // Generate + download a single PDF
  async function handleSingleDownload(commitment: DealSummary['commitments'][number]) {
    if (!commitment.lp) return
    setGenerating(true)
    setProgress(`Generating for ${commitment.lp.name}…`)
    try {
      const { blob, filename } = await generateOne(commitment)
      triggerDownload(blob, filename)
    } finally {
      setGenerating(false)
      setProgress(null)
    }
  }

  // Generate all PDFs and zip them
  async function handleBulkDownload() {
    const eligible = deal.commitments.filter((c) => c.lp)
    if (eligible.length === 0) return

    setGenerating(true)
    const zip = new JSZip()
    const folder = zip.folder(deal.company_name) ?? zip

    for (let i = 0; i < eligible.length; i++) {
      const c = eligible[i]
      setProgress(`Generating ${i + 1} / ${eligible.length}: ${c.lp!.name}…`)
      const { blob, filename } = await generateOne(c)
      folder.file(filename, blob)
    }

    setProgress('Zipping…')
    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const zipFilename = `${deal.company_name.replace(/[^a-zA-Z0-9]/g, '_')}_SideLetters.zip`
    triggerDownload(zipBlob, zipFilename)

    setGenerating(false)
    setProgress(null)
  }

  function triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const eligible = deal.commitments.filter((c) => c.lp)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Side Letters</h2>
        {eligible.length > 1 && (
          <button
            onClick={handleBulkDownload}
            disabled={generating}
            className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-md hover:bg-gray-700 disabled:opacity-50 transition-colors flex items-center gap-1.5"
          >
            {generating ? (
              <>
                <span className="animate-spin text-xs">⟳</span>
                {progress}
              </>
            ) : (
              <>↓ Download all ({eligible.length}) as ZIP</>
            )}
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-2.5 font-medium text-gray-600">LP</th>
              <th className="text-right px-4 py-2.5 font-medium text-gray-600">Amount</th>
              <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Fee</th>
              <th className="text-right px-4 py-2.5 font-medium text-gray-600 hidden md:table-cell">Carry</th>
              <th className="text-right px-4 py-2.5 font-medium text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {eligible.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-gray-400">
                  No commitments with LP data yet.
                </td>
              </tr>
            ) : (
              eligible.map((c, i) => (
                <tr key={c.id} className={i < eligible.length - 1 ? 'border-b border-gray-100' : ''}>
                  <td className="px-4 py-3 font-medium text-gray-900">{c.lp!.name}</td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(c.amount)}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">{c.fee_pct}%</td>
                  <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">{c.carry_pct}%</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleSingleDownload(c)}
                      disabled={generating}
                      className="text-xs text-blue-600 hover:text-blue-800 disabled:text-gray-400 transition-colors"
                    >
                      ↓ PDF
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {generating && progress && (
        <p className="text-xs text-gray-500 mt-2 text-center">{progress}</p>
      )}
    </div>
  )
}
