import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Syndicate OS',
  description: 'Angel syndicate management',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-8">
            <Link href="/" className="font-semibold text-gray-900 text-sm tracking-tight">
              Syndicate OS
            </Link>
            <div className="flex items-center gap-6">
              <Link href="/deals" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Deals
              </Link>
              <Link href="/lps" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                LPs
              </Link>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
