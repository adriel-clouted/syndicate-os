-- Syndicate OS — initial schema
-- Run this in your Supabase SQL editor or via supabase db push

-- LPs (syndicate members)
create table lps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  telegram_handle text,
  created_at timestamptz not null default now()
);

-- Deals
create table deals (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  stage text not null,          -- pre-seed | seed | series-a | series-b | growth
  sector text,
  round_type text,              -- priced | safe | convertible-note
  total_raise numeric,          -- total round size
  our_allocation numeric,       -- syndicate allocation
  lead_investor text,
  date_closed date,
  status text not null default 'open',  -- open | soft_circle | closed | passed
  notes text,
  created_at timestamptz not null default now()
);

-- Commitments (LP <-> Deal)
create table commitments (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references deals(id) on delete cascade,
  lp_id uuid not null references lps(id) on delete cascade,
  amount numeric not null,
  fee_pct numeric not null default 2,    -- management fee %
  carry_pct numeric not null default 20, -- carry %
  status text not null default 'committed', -- committed | signed | wired
  created_at timestamptz not null default now(),
  unique(deal_id, lp_id)
);

-- Side letters
create table side_letters (
  id uuid primary key default gen_random_uuid(),
  commitment_id uuid not null references commitments(id) on delete cascade,
  template_version text not null default 'v1',
  pdf_url text,
  generated_at timestamptz not null default now(),
  signed_at timestamptz,
  unique(commitment_id)  -- one side letter per commitment
);

-- Audit log (immutable — insert only, no updates/deletes)
create table audit_log (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id uuid not null,
  action text not null,   -- created | updated | deleted
  changes jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index on commitments(deal_id);
create index on commitments(lp_id);
create index on side_letters(commitment_id);
create index on audit_log(table_name, record_id);
