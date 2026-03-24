import { supabase } from './supabase'
import type { Deal, LP, Commitment, DealSummary, LPSummary } from './types'

// ─── Deals ───────────────────────────────────────────────────────────────────

export async function getDeals(): Promise<DealSummary[]> {
  const { data, error } = await supabase
    .from('deals')
    .select(`
      *,
      commitments (
        *,
        lp:lps(*),
        side_letter:side_letters(*)
      )
    `)
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data ?? []).map((deal) => ({
    ...deal,
    commitments: deal.commitments ?? [],
    total_committed: (deal.commitments ?? []).reduce(
      (sum: number, c: Commitment) => sum + c.amount,
      0
    ),
    lp_count: (deal.commitments ?? []).length,
  }))
}

export async function getDeal(id: string): Promise<DealSummary | null> {
  const { data, error } = await supabase
    .from('deals')
    .select(`
      *,
      commitments (
        *,
        lp:lps(*),
        side_letter:side_letters(*)
      )
    `)
    .eq('id', id)
    .single()

  if (error) return null

  return {
    ...data,
    commitments: data.commitments ?? [],
    total_committed: (data.commitments ?? []).reduce(
      (sum: number, c: Commitment) => sum + c.amount,
      0
    ),
    lp_count: (data.commitments ?? []).length,
  }
}

export async function createDeal(
  deal: Omit<Deal, 'id' | 'created_at'>
): Promise<Deal> {
  const { data, error } = await supabase
    .from('deals')
    .insert(deal)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateDeal(
  id: string,
  updates: Partial<Omit<Deal, 'id' | 'created_at'>>
): Promise<Deal> {
  const { data, error } = await supabase
    .from('deals')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── LPs ─────────────────────────────────────────────────────────────────────

export async function getLPs(): Promise<LPSummary[]> {
  const { data, error } = await supabase
    .from('lps')
    .select(`
      *,
      commitments (
        *,
        deal:deals(*)
      )
    `)
    .order('name')

  if (error) throw error

  return (data ?? []).map((lp) => ({
    ...lp,
    commitments: lp.commitments ?? [],
    total_invested: (lp.commitments ?? []).reduce(
      (sum: number, c: Commitment) => sum + c.amount,
      0
    ),
    deal_count: (lp.commitments ?? []).length,
  }))
}

export async function createLP(
  lp: Omit<LP, 'id' | 'created_at'>
): Promise<LP> {
  const { data, error } = await supabase
    .from('lps')
    .insert(lp)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateLP(
  id: string,
  updates: Partial<Omit<LP, 'id' | 'created_at'>>
): Promise<LP> {
  const { data, error } = await supabase
    .from('lps')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Commitments ─────────────────────────────────────────────────────────────

export async function createCommitment(
  commitment: Omit<Commitment, 'id' | 'created_at' | 'lp' | 'deal' | 'side_letter'>
): Promise<Commitment> {
  const { data, error } = await supabase
    .from('commitments')
    .insert(commitment)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCommitment(
  id: string,
  updates: Partial<Pick<Commitment, 'amount' | 'fee_pct' | 'carry_pct' | 'status'>>
): Promise<Commitment> {
  const { data, error } = await supabase
    .from('commitments')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCommitment(id: string): Promise<void> {
  const { error } = await supabase.from('commitments').delete().eq('id', id)
  if (error) throw error
}

// ─── Side Letters ─────────────────────────────────────────────────────────────

export async function upsertSideLetter(
  commitmentId: string,
  pdfUrl: string
) {
  const { data, error } = await supabase
    .from('side_letters')
    .upsert({
      commitment_id: commitmentId,
      pdf_url: pdfUrl,
      generated_at: new Date().toISOString(),
    }, { onConflict: 'commitment_id' })
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Portfolio stats ──────────────────────────────────────────────────────────

export async function getPortfolioStats() {
  const deals = await getDeals()
  const lps = await getLPs()

  const totalDeployed = deals
    .filter((d) => d.status === 'closed')
    .reduce((sum, d) => sum + d.total_committed, 0)

  const activeDeals = deals.filter(
    (d) => d.status === 'open' || d.status === 'soft_circle'
  ).length

  return {
    totalDeals: deals.length,
    activeDeals,
    closedDeals: deals.filter((d) => d.status === 'closed').length,
    totalDeployed,
    totalLPs: lps.length,
    deals,
    lps,
  }
}
