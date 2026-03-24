export type DealStatus = 'open' | 'soft_circle' | 'closed' | 'passed'
export type CommitmentStatus = 'committed' | 'signed' | 'wired'
export type DealStage = 'pre-seed' | 'seed' | 'series-a' | 'series-b' | 'growth'
export type RoundType = 'priced' | 'safe' | 'convertible-note'

export interface LP {
  id: string
  name: string
  email: string
  telegram_handle: string | null
  created_at: string
}

export interface Deal {
  id: string
  company_name: string
  stage: DealStage
  sector: string | null
  round_type: RoundType | null
  total_raise: number | null
  our_allocation: number | null
  lead_investor: string | null
  date_closed: string | null
  status: DealStatus
  notes: string | null
  created_at: string
}

export interface Commitment {
  id: string
  deal_id: string
  lp_id: string
  amount: number
  fee_pct: number
  carry_pct: number
  status: CommitmentStatus
  created_at: string
  // joined
  lp?: LP
  deal?: Deal
  side_letter?: SideLetter | null
}

export interface SideLetter {
  id: string
  commitment_id: string
  template_version: string
  pdf_url: string | null
  generated_at: string
  signed_at: string | null
}

// View model for portfolio dashboard
export interface DealSummary extends Deal {
  commitments: Commitment[]
  total_committed: number
  lp_count: number
}

export interface LPSummary extends LP {
  commitments: (Commitment & { deal: Deal })[]
  total_invested: number
  deal_count: number
}
