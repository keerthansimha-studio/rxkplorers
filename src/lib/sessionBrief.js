/**
 * Module-level session brief shared between the calculators and the lead
 * tools (contact form, WhatsApp FAB, QR handoff). React state stays inside
 * components; this carries the small cross-section strings only.
 */

let budgetSummary = '';
let eligibilitySummary = '';
let utmSource = '';

export function setBudgetSummary(summary) {
  budgetSummary = typeof summary === 'string' ? summary.slice(0, 300) : '';
}

export function setEligibilitySummary(summary) {
  eligibilitySummary = typeof summary === 'string' ? summary.slice(0, 300) : '';
}

export function setUtmSource(value) {
  utmSource = typeof value === 'string' ? value.slice(0, 40) : '';
}

export function getUtmSource() {
  return utmSource;
}

export function getSessionBrief() {
  return { budgetSummary, eligibilitySummary, utmSource };
}

/** Human-readable prefill used by WhatsApp, the QR code, and lead payloads. */
export function buildWhatsAppPrefill(extraLines = []) {
  const lines = [
    'MBBS Russia enquiry via rxkplorers',
    ...extraLines,
    utmSource ? `UTM source: ${utmSource}` : 'UTM source: direct'
  ];
  if (budgetSummary) lines.push(`Budget: ${budgetSummary}`);
  if (eligibilitySummary) lines.push(`Eligibility: ${eligibilitySummary}`);
  return lines.join('\n');
}
