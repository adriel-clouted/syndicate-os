'use client'

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer'
import type { Commitment, Deal } from '@/lib/types'

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  page: {
    paddingTop: 72,
    paddingBottom: 72,
    paddingHorizontal: 72,
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.6,
    color: '#1a1a1a',
  },
  header: {
    marginBottom: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 16,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: '#6b7280',
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    marginTop: 20,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#374151',
  },
  body: {
    fontSize: 10,
    lineHeight: 1.7,
    color: '#374151',
    marginBottom: 8,
  },
  table: {
    marginTop: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tableRowLast: {
    flexDirection: 'row',
  },
  tableHeader: {
    backgroundColor: '#f9fafb',
  },
  tableCell: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    flex: 1,
    fontSize: 9,
    color: '#374151',
  },
  tableCellBold: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    flex: 1,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
  },
  tableCellLabel: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    flex: 1,
    fontSize: 9,
    color: '#6b7280',
    fontFamily: 'Helvetica-Bold',
  },
  signature: {
    marginTop: 40,
    flexDirection: 'row',
    gap: 40,
  },
  signatureBlock: {
    flex: 1,
  },
  signatureLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    marginBottom: 4,
    height: 32,
  },
  signatureLabel: {
    fontSize: 8,
    color: '#9ca3af',
  },
  footer: {
    position: 'absolute',
    bottom: 36,
    left: 72,
    right: 72,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#9ca3af',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 8,
  },
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function today() {
  return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

// ─── Document ────────────────────────────────────────────────────────────────

interface Props {
  commitment: Commitment
  deal: Deal
  syndicateName?: string
  gpName?: string
}

export function SideLetterDocument({ commitment, deal, syndicateName = 'Smol Cheques', gpName = 'Adriel Yong' }: Props) {
  const lp = commitment.lp!
  const dateStr = today()

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Side Letter Agreement</Text>
          <Text style={styles.subtitle}>{deal.company_name} · {dateStr}</Text>
        </View>

        {/* Parties */}
        <Text style={styles.sectionTitle}>Parties</Text>
        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <Text style={styles.tableCellLabel}>Role</Text>
            <Text style={styles.tableCellLabel}>Name</Text>
            <Text style={styles.tableCellLabel}>Contact</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>General Partner</Text>
            <Text style={styles.tableCell}>{gpName}</Text>
            <Text style={styles.tableCell}>{syndicateName}</Text>
          </View>
          <View style={styles.tableRowLast}>
            <Text style={styles.tableCell}>Limited Partner</Text>
            <Text style={styles.tableCell}>{lp.name}</Text>
            <Text style={styles.tableCell}>{lp.email}</Text>
          </View>
        </View>

        {/* Investment terms */}
        <Text style={styles.sectionTitle}>Investment Terms</Text>
        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <Text style={styles.tableCellLabel}>Term</Text>
            <Text style={styles.tableCellLabel}>Detail</Text>
          </View>
          {[
            ['Portfolio Company', deal.company_name],
            ['Investment Stage', deal.stage],
            ['Round Type', deal.round_type ?? '—'],
            ['LP Commitment', fmt(commitment.amount)],
            ['Management Fee', `${commitment.fee_pct}% per annum`],
            ['Carried Interest', `${commitment.carry_pct}% of profits`],
            ...(deal.lead_investor ? [['Lead Investor', deal.lead_investor] as [string, string]] : []),
            ...(deal.our_allocation ? [['Syndicate Allocation', fmt(deal.our_allocation)] as [string, string]] : []),
          ].map(([term, detail], i, arr) => (
            <View key={term} style={i === arr.length - 1 ? styles.tableRowLast : styles.tableRow}>
              <Text style={styles.tableCellLabel}>{term}</Text>
              <Text style={styles.tableCellBold}>{detail}</Text>
            </View>
          ))}
        </View>

        {/* Terms */}
        <Text style={styles.sectionTitle}>Terms & Conditions</Text>
        <Text style={styles.body}>
          This Side Letter Agreement (&ldquo;Agreement&rdquo;) is entered into as of {dateStr} between {gpName} (&ldquo;GP&rdquo;) and {lp.name} (&ldquo;LP&rdquo;) in connection with an investment in {deal.company_name} (&ldquo;the Company&rdquo;).
        </Text>
        <Text style={styles.body}>
          1. <Text style={{ fontFamily: 'Helvetica-Bold' }}>Investment.</Text> LP hereby commits {fmt(commitment.amount)} to be invested in {deal.company_name} through the Syndicate. The investment will be made on substantially similar terms as other syndicate members.
        </Text>
        <Text style={styles.body}>
          2. <Text style={{ fontFamily: 'Helvetica-Bold' }}>Fees.</Text> LP agrees to pay a management fee of {commitment.fee_pct}% per annum on committed capital, and carried interest of {commitment.carry_pct}% on net profits generated from this investment, after return of LP&rsquo;s capital.
        </Text>
        <Text style={styles.body}>
          3. <Text style={{ fontFamily: 'Helvetica-Bold' }}>Representations.</Text> LP represents that it is an accredited investor as defined under applicable securities laws, and has sufficient knowledge and experience in financial matters to evaluate the merits and risks of this investment.
        </Text>
        <Text style={styles.body}>
          4. <Text style={{ fontFamily: 'Helvetica-Bold' }}>Confidentiality.</Text> LP agrees to keep all non-public information regarding the Company and the terms of this investment strictly confidential.
        </Text>
        <Text style={styles.body}>
          5. <Text style={{ fontFamily: 'Helvetica-Bold' }}>Risk.</Text> LP acknowledges that early-stage investments are highly speculative and illiquid, and that LP may lose the entire amount of its investment.
        </Text>

        {/* Signatures */}
        <Text style={styles.sectionTitle}>Signatures</Text>
        <View style={styles.signature}>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', marginBottom: 2 }}>{gpName}</Text>
            <Text style={styles.signatureLabel}>General Partner · Date: ___________</Text>
          </View>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', marginBottom: 2 }}>{lp.name}</Text>
            <Text style={styles.signatureLabel}>Limited Partner · Date: ___________</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>{deal.company_name} Side Letter · {lp.name}</Text>
          <Text>Confidential · {dateStr}</Text>
        </View>
      </Page>
    </Document>
  )
}
