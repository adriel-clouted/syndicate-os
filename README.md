# Syndicate OS

Private GP-facing tool for managing your angel syndicate: deal CRM, LP registry, commitment tracking, and one-click side letter generation.

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Supabase** (Postgres + file storage)
- **react-pdf** (client-side PDF generation, no server needed)
- **JSZip** (bulk ZIP download)
- **Tailwind CSS**
- **Vercel** (deploy)

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. In **SQL Editor**, run `supabase/migrations/001_initial.sql`
3. Copy your project URL and API keys from **Settings → API**

### 2. Environment

```bash
cp .env.local.example .env.local
# Fill in your Supabase URL and keys
```

### 3. Run locally

```bash
bun install
bun dev
```

Open http://localhost:3000

### 4. Deploy to Vercel

Push to GitHub, connect repo in Vercel dashboard. Add these env vars:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Features

| Feature | Status |
|---|---|
| Deal CRM (create, status, notes) | ✅ |
| LP registry | ✅ |
| Commitment tracking (amount, fee %, carry %) | ✅ |
| Commitment status (committed → signed → wired) | ✅ |
| Side letter PDF generation (single) | ✅ |
| Side letter PDF generation (bulk ZIP) | ✅ |
| Portfolio dashboard (totals, deployed capital) | ✅ |
| LP detail view (all investments) | ✅ |

## Roadmap

- [ ] Telegram bot for commitment capture from group chat
- [ ] Soft-circle tracker (interested / maybe / passing)
- [ ] Year-end LP summary PDF for tax time
- [ ] LP portal (per-LP login, their own portfolio view)
- [ ] DocuSign / HelloSign e-signing integration

## Customizing the side letter template

Edit `src/components/SideLetterPDF.tsx`. The `SideLetterDocument` accepts:

- `syndicateName` — your syndicate name (default: "Smol Cheques")
- `gpName` — your name on the signature line (default: "Adriel Yong")

Pass these as props from `BulkSideLetters.tsx` to customize per-deal.
