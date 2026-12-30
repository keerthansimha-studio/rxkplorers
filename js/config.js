/**
 * Central Phase 1 configuration. Digits-only international format for WhatsApp
 * (for example 9198XXXXXXXX). Phase 2: paste the deployed Google Apps Script Web
 * App URL into LEAD_ENDPOINT and, optionally, a Cloudflare Worker URL into
 * ASSISTANT_ENDPOINT. Bot tokens, chat IDs, and Sheet IDs never live in this
 * file — the Apps Script reads them from PropertiesService.getScriptProperties().
 */
export const CONFIG = {
  WHATSAPP_NUMBER: 'REPLACE_WITH_WHATSAPP_NUMBER',
  LEAD_ENDPOINT: '',
  ASSISTANT_ENDPOINT: '',
  PDF_CHECKLIST_PATH: './assets/docs/checklist-2026.pdf',
  FETCH_TIMEOUT_MS: 5000,
  SUBMIT_COOLDOWN_MS: 30000
};

/** True only when WHATSAPP_NUMBER is a digits-only international number. */
export function isWhatsAppConfigured() {
  return /^\d{10,15}$/.test(CONFIG.WHATSAPP_NUMBER);
}

/** True only when LEAD_ENDPOINT points at a Google Apps Script deployment. */
export function isLeadEndpointConfigured() {
  return /^https:\/\/script\.google\.com\//.test(CONFIG.LEAD_ENDPOINT);
}
