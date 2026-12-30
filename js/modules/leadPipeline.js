import {
  createElement,
  clearNode,
  createSafeWhatsAppLink
} from '../utils/sanitize.js';
import { CONFIG, isLeadEndpointConfigured, isWhatsAppConfigured } from '../config.js';
import { setSharedValue, getSharedValue, dispatchSharedEvent } from '../utils/state.js';

const UTM_PATTERN = /^[a-zA-Z0-9_-]{1,40}$/;
const MOBILE_PATTERN = /^[6-9]\d{9}$/;
const HONEYPOT_NAME = 'company_website';
const COOLDOWN_SECONDS = Math.round(CONFIG.SUBMIT_COOLDOWN_MS / 1000);

let lastSubmitAt = 0;

/** Capture ?src= on load; invalid values are discarded, valid ones persist. */
export function captureUtmSource() {
  let raw = '';
  try {
    raw = new window.URLSearchParams(window.location.search).get('src') || '';
  } catch {
    raw = '';
  }
  const value = String(raw).slice(0, 40);
  if (!UTM_PATTERN.test(value)) return getSharedValue('utmSource');
  setSharedValue('utmSource', value);
  dispatchSharedEvent('rx:utmcaptured', { utmSource: value });
  return value;
}

/** Normalize +91 / leading-zero formats into a bare 10-digit Indian mobile. */
export function normalizeIndianMobile(raw) {
  if (typeof raw !== 'string') return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return MOBILE_PATTERN.test(digits) ? digits : '';
}

function buildBrief(fields, utmSource) {
  const budget = getSharedValue('budgetSummary') || 'Budget calculator not used yet';
  const eligibility = getSharedValue('eligibilitySummary') || 'Eligibility checker not used yet';
  return [
    'MBBS Russia enquiry via rxkplorers',
    `Name: ${fields.name}`,
    `Calling number: ${fields.callingNumber}`,
    `WhatsApp number: ${fields.whatsappNumber}`,
    `State/City: ${fields.stateCity}`,
    `NEET status: ${fields.neetStatus}`,
    `Preferred college: ${fields.preferredCollege}`,
    `UTM source: ${utmSource || 'direct'}`,
    `Budget summary: ${budget}`,
    `Eligibility summary: ${eligibility}`
  ].join('\n');
}

async function postLead(payload) {
  if (!isLeadEndpointConfigured()) return { skipped: true };
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CONFIG.FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(CONFIG.LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    return { skipped: false, ok: response.ok };
  } catch {
    return { skipped: false, ok: false };
  } finally {
    window.clearTimeout(timer);
  }
}

function unlockPdf(slot) {
  if (!slot) return;
  clearNode(slot);
  const link = createElement('a', {
    className: 'btn btn-primary',
    text: 'Download the 2026 checklist (PDF)'
  });
  link.setAttribute('href', CONFIG.PDF_CHECKLIST_PATH);
  link.setAttribute('download', 'checklist-2026.pdf');
  slot.append(link);
}

function renderConfirmation(container, fields, brief, utmSource, delivery) {
  clearNode(container);
  const panel = createElement('div', { className: 'panel panel-white lead-confirm' }, [
    createElement('p', { className: 'section-index mono', text: 'REQUEST READY / CHECKLIST UNLOCKED' }),
    createElement('h3', { className: 'subheadline', text: 'Your brief is prepared' }),
    createElement('p', {
      className: 'lead-delivery mono',
      text: delivery === 'sent'
        ? 'Lead sent to the admissions endpoint.'
        : delivery === 'failed'
          ? 'The endpoint did not respond in time. Your brief is intact below and the WhatsApp handoff works on click.'
          : 'No lead endpoint is configured in Phase 1, so nothing was uploaded. Your brief is intact below.'
    })
  ]);

  const waLink = createSafeWhatsAppLink(CONFIG.WHATSAPP_NUMBER, brief);
  if (waLink) {
    const anchor = createElement('a', { className: 'btn btn-primary', text: 'Continue to WhatsApp →' });
    anchor.setAttribute('href', waLink);
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noopener noreferrer');
    panel.append(anchor);
  } else {
    panel.append(createElement('p', {
      className: 'lead-notice mono',
      text: 'WhatsApp handoff activates once the number is configured in js/config.js. The encoded brief stays verifiable below.'
    }));
  }

  const briefBlock = createElement('pre', { className: 'lead-brief mono', text: brief });
  briefBlock.setAttribute('aria-label', 'Pre-filled WhatsApp brief (plain text)');
  panel.append(
    createElement('p', { className: 'filter-label mono', text: 'EXACT BRIEF TEXT' }),
    briefBlock,
    createElement('p', {
      className: 'lead-utm mono',
      text: `UTM SOURCE: ${utmSource || 'direct'} · COOLDOWN: 1 SUBMIT / ${COOLDOWN_SECONDS}S`
    })
  );
  container.append(panel);
}

function renderNotice(container, text) {
  clearNode(container);
  container.append(createElement('p', { className: 'panel panel-white lead-error', text }));
}

function populateColleges(select, colleges) {
  if (!select) return;
  clearNode(select);
  select.append(createElement('option', { attrs: { value: 'undecided' }, text: 'Undecided, recommend for me' }));
  for (const college of colleges) {
    select.append(createElement('option', {
      attrs: { value: college.id },
      text: `${college.name}, ${college.city} [SAMPLE DATA]`
    }));
  }
}

function readForm(form) {
  const same = form.querySelector('#lead-same')?.checked;
  const callingRaw = form.querySelector('#lead-calling')?.value || '';
  const whatsappRaw = same ? callingRaw : (form.querySelector('#lead-whatsapp')?.value || '');
  const collegeId = form.querySelector('#lead-college')?.value || 'undecided';
  const collegeSelect = form.querySelector('#lead-college');
  const collegeText = collegeId === 'undecided'
    ? 'Undecided, recommend for me'
    : collegeSelect?.selectedOptions?.[0]?.textContent?.trim() || collegeId;
  return {
    name: (form.querySelector('#lead-name')?.value || '').trim(),
    callingNumber: callingRaw.trim(),
    whatsappNumber: whatsappRaw.trim(),
    stateCity: (form.querySelector('#lead-state')?.value || '').trim(),
    neetStatus: form.querySelector('#lead-neet')?.value || 'unknown',
    preferredCollegeId: collegeId,
    preferredCollege: collegeText
  };
}

export async function initLeadPipeline(colleges) {
  const form = document.getElementById('lead-form');
  if (!form) return;
  const output = document.getElementById('lead-output');
  const pdfSlot = document.getElementById('pdf-slot');
  const list = colleges && colleges.length ? colleges : [];

  populateColleges(form.querySelector('#lead-college'), list);

  const sameBox = form.querySelector('#lead-same');
  const whatsappField = form.querySelector('#lead-whatsapp');
  if (sameBox && whatsappField) {
    sameBox.addEventListener('change', () => {
      whatsappField.disabled = sameBox.checked;
      if (sameBox.checked) whatsappField.value = '';
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!output) return;

    // Honeypot: humans never fill this. Abort with zero UI, network, or WhatsApp activity.
    const honeypot = form.querySelector(`input[name="${HONEYPOT_NAME}"]`);
    if (honeypot && honeypot.value.trim() !== '') return;

    if (Date.now() - lastSubmitAt < CONFIG.SUBMIT_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((CONFIG.SUBMIT_COOLDOWN_MS - (Date.now() - lastSubmitAt)) / 1000);
      renderNotice(output, `Submitted moments ago. Wait ${waitSeconds}s before submitting again.`);
      return;
    }

    const fields = readForm(form);
    const utmSource = getSharedValue('utmSource');
    if (fields.name.length < 2 || fields.name.length > 80) {
      renderNotice(output, 'Enter your full name (2 to 80 characters).');
      return;
    }
    const calling = normalizeIndianMobile(fields.callingNumber);
    if (!calling) {
      renderNotice(output, 'Enter a valid 10-digit Indian calling number starting with 6, 7, 8, or 9.');
      return;
    }
    const whatsapp = normalizeIndianMobile(fields.whatsappNumber);
    if (!whatsapp) {
      renderNotice(output, 'Enter a valid 10-digit Indian WhatsApp number, or tick "Same as calling number".');
      return;
    }
    if (fields.stateCity.length < 2 || fields.stateCity.length > 80) {
      renderNotice(output, 'Enter your state or city (2 to 80 characters).');
      return;
    }

    const cleanFields = { ...fields, callingNumber: calling, whatsappNumber: whatsapp };
    const brief = buildBrief(cleanFields, utmSource);
    const payload = {
      ...cleanFields,
      utmSource,
      budgetSummary: getSharedValue('budgetSummary'),
      eligibilitySummary: getSharedValue('eligibilitySummary'),
      submittedAt: new Date().toISOString(),
      honeypot: ''
    };

    lastSubmitAt = Date.now();
    setSharedValue('lastLeadBrief', brief);
    dispatchSharedEvent('rx:leadsubmit', { name: cleanFields.name, utmSource });

    // Never block the user on the network path.
    const delivery = await postLead(payload);

    unlockPdf(pdfSlot);
    renderConfirmation(document.getElementById('lead-output'), cleanFields, brief, utmSource, delivery.skipped ? 'skipped' : (delivery.ok ? 'sent' : 'failed'));

    // Optional immediate handoff attempt inside the user gesture, so popup
    // blockers never trap the flow; the explicit anchor remains as fallback.
    const waLink = createSafeWhatsAppLink(CONFIG.WHATSAPP_NUMBER, brief);
    if (waLink && isWhatsAppConfigured()) {
      try { window.open(waLink, '_blank', 'noopener,noreferrer'); } catch { /* anchor fallback */ }
    }
  });
}

/** Sticky CTA + assistant toggle live in one floating column. */
export function initStickyCta() {
  const target = document.getElementById('lead');
  const host = document.getElementById('float-actions');
  if (!target || !host) return;
  const cta = createElement('button', {
    className: 'btn btn-primary float-btn',
    text: 'Get the 2026 checklist'
  });
  cta.type = 'button';
  cta.setAttribute('aria-controls', 'lead');
  cta.addEventListener('click', () => {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const name = document.getElementById('lead-name');
    if (name) name.focus({ preventScroll: true });
  });
  host.append(cta);
}
