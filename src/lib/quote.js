import { formatInr } from './collegeMath.js';

/**
 * Shareable quote params, preserving V1 semantics exactly:
 *   ?c=collegeId&h=uni|custom&hc=customHostelInr&f=customFoodInr&t=travelInr
 * Every param is validated independently against a strict allowlist:
 * unknown values are discarded, never rendered raw, never trusted.
 */

const INT_PARAM_RE = /^\d{1,7}$/;
const HOUSING_MODES = new Set(['uni', 'custom']);

export function sanitizeText(value, maxLength = 500) {
  const raw = value === null || value === undefined ? '' : String(value);
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLength);
}

export function clampAmount(value, max = 20000000) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.min(Math.round(number), max);
}

export function parseQuoteParams(search, colleges) {
  let params;
  try {
    params = new URLSearchParams(search || '');
  } catch {
    return null;
  }
  const quote = { collegeId: null, hostelMode: null, hostelCustom: null, foodCustom: null, travel: null };
  const c = sanitizeText(params.get('c') || '', 60);
  if (c && colleges.some((item) => item.id === c)) quote.collegeId = c;
  const h = sanitizeText(params.get('h') || '', 10);
  if (HOUSING_MODES.has(h)) quote.hostelMode = h;
  const hc = sanitizeText(params.get('hc') || '', 10);
  if (INT_PARAM_RE.test(hc) && Number(hc) <= 2000000) quote.hostelCustom = Number(hc);
  const f = sanitizeText(params.get('f') || '', 10);
  if (INT_PARAM_RE.test(f) && Number(f) <= 2000000) quote.foodCustom = Number(f);
  const t = sanitizeText(params.get('t') || '', 10);
  if (INT_PARAM_RE.test(t) && Number(t) <= 1000000) quote.travel = Number(t);
  const applied = Object.values(quote).some((value) => value !== null);
  return applied ? quote : null;
}

export function buildQuote({ hostelMode, hostelCustom, foodMode, foodCustom, travel }) {
  return {
    hostelMode: hostelMode === 'custom' ? 'custom' : 'uni',
    hostelCustom: hostelMode === 'custom' ? clampAmount(hostelCustom) : null,
    foodCustom: foodMode === 'custom' ? clampAmount(foodCustom) : null,
    travel: clampAmount(travel)
  };
}

export function buildQuoteUrl(collegeId, quote, href = window.location.href) {
  try {
    const url = new URL(href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('c', collegeId);
    url.searchParams.set('h', quote.hostelMode);
    if (quote.hostelCustom !== null) url.searchParams.set('hc', String(quote.hostelCustom));
    if (quote.foodCustom !== null) url.searchParams.set('f', String(quote.foodCustom));
    url.searchParams.set('t', String(quote.travel));
    return url.href;
  } catch {
    return '';
  }
}

export function buildQuoteBrief(college, totals, rateLine, quoteUrl) {
  return [
    '6-year MBBS budget quote (RxKplorers):',
    `University: ${college.name}, ${college.city} [SAMPLE DATA]`,
    `Tuition: ${formatInr(totals.tuition)} over 6 years`,
    `Housing: ${formatInr(totals.hostel)} over 6 years`,
    `Food: ${formatInr(totals.food)} over 6 years`,
    `Visa and flights: ${formatInr(totals.travel)} over 6 years`,
    `Six-year total: ${formatInr(totals.total)}`,
    `Rate: ${rateLine}`,
    `Open this exact quote: ${quoteUrl}`
  ].join('\n');
}

export function createWhatsAppShareLink(briefText) {
  const text = sanitizeText(briefText, 1800);
  if (!text) return null;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
