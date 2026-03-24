import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Lazy singleton — not initialized until first use (safe for Next.js SSG)
let _client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!_client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) throw new Error('Missing Supabase env vars — copy .env.local.example to .env.local')
    _client = createClient(url, key)
  }
  return _client
}

// Alias for ergonomic use in queries
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabase() as unknown as Record<string | symbol, unknown>)[prop]
  },
})
