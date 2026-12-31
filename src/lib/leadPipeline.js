import { ENV } from '../config/env.js';

/**
 * Lead pipeline, ported from the V1 Sprint 4 module with identical
 * validation, timing, and delivery semantics. Submission is always
 * best-effort: an empty or failing endpoint never blocks the user flow.
 */

export const UTM_PATTERN = /^[a-zA-Z0-9_-]{1,40}$/;
export const MOBILE_PATTERN = /^[6-9]\d{9}$/;
export const HONEYPOT_NAME = 'company_website';
export const FETCH_TIMEOUT_MS = 5000;
export const SUBMIT_COOLDOWN_MS = 30000;
export const PDF_CHECKLIST_PATH = './assets/docs/checklist-2026.pdf';

let lastSubmitAt = 0;

/** Capture ?src= on load; invalid values are discarded, valid ones persist. */
export function captureUtmSource(search = window.location.search) {
  let raw = '';
  try {
    raw = new URLSearchParams(search).get('src') || '';
  } catch {
    raw = '';
  }
  const value = String(raw).slice(0, 40);
  return UTM_PATTERN.test(value) ? value : '';
}

/** Normalize +91 / leading-zero formats into a bare 10-digit Indian mobile. */
export function normalizeIndianMobile(raw) {
  if (typeof raw !== 'string') return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return MOBILE_PATTERN.test(digits) ? digits : '';
}

export function secondsLeftInCooldown(now = Date.now()) {
  const elapsed = now - lastSubmitAt;
  if (elapsed >= SUBMIT_COOLDOWN_MS) return 0;
  return Math.ceil((SUBMIT_COOLDOWN_MS - elapsed) / 1000);
}

export function markSubmitTime(now = Date.now()) {
  lastSubmitAt = now;
}

async function postJson(url, payload, timeoutMs) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    return { ok: response.ok, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  } finally {
    window.clearTimeout(timer);
  }
}

/** Apps Script / Telegram bridge: plain-text body keeps CORS preflight away. */
async function postLeadEndpoint(payload) {
  if (!ENV.LEAD_ENDPOINT) return { ok: false, skipped: true };
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(ENV.LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    return { ok: response.ok, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Fire the lead at every configured channel. Returns the best delivery
 * verdict: 'sent' when any channel confirmed, 'failed' when configured
 * channels rejected, 'skipped' when nothing is configured.
 */
export async function submitLead(fields, utmSource, budgetSummary, eligibilitySummary) {
  const payload = {
    name: fields.name,
    callingNumber: fields.mobile,
    message: fields.message || '',
    utmSource: utmSource || 'direct',
    budgetSummary,
    eligibilitySummary,
    page: 'rxkplorers-v2',
    submittedAt: new Date().toISOString()
  };

  const attempts = [];
  if (ENV.LEAD_ENDPOINT) attempts.push(postLeadEndpoint(payload));
  if (ENV.WEB3FORMS_KEY) {
    attempts.push(postJson('https://api.web3forms.com/submit', {
      access_key: ENV.WEB3FORMS_KEY,
      subject: 'RxKplorers lead',
      from_name: 'RxKplorers V2',
      ...payload
    }, FETCH_TIMEOUT_MS));
  }

  if (!attempts.length) return 'skipped';
  const results = await Promise.all(attempts);
  return results.some((result) => result.ok) ? 'sent' : 'failed';
}

/** Pre-filled WhatsApp handoff; number-free wa.me keeps the user in control. */
export function createWhatsAppHandoff(briefText) {
  const text = String(briefText || '').slice(0, 1800);
  if (!text.trim()) return '';
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
