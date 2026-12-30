import { createElement, clearNode, createSafeWhatsAppLink, sanitizeText, setSafeText } from '../utils/sanitize.js';
import { CONFIG, isWhatsAppConfigured } from '../config.js';
import { formatInr, sixYearEstimate } from '../utils/collegeMath.js';
import { fetchJson, FALLBACK_SCAMS } from './trust.js';
import { getSharedValue } from '../utils/state.js';

const FAQ_URL = './data/faq.json';
const SCAM_URL = './data/scamTraps.json';

const FALLBACK_FAQ = [
  {
    id: 'fees', category: 'FEES',
    question: 'What does the full programme cost?',
    keywords: ['fee', 'fees', 'cost', 'tuition', 'budget'],
    answer: 'The explorer lists four sample universities with per-year tuition, hostel, and food figures, and the budget calculator converts them into a six-year rupee total at the current exchange rate. Ask every university for an official year-wise fee sheet before transferring anything.'
  },
  {
    id: 'nmc-rules', category: 'NMC RULES',
    question: 'What does NMC require to practice in India afterwards?',
    keywords: ['nmc', 'fmge', 'next', 'screening', 'practice', 'register'],
    answer: 'For Indian students planning to practice in India, the baseline is NEET-UG qualification plus 50% PCB aggregate (40% for reserved categories), and clearing the FMGE or NExT after graduation. Verify the current NMC notice before applying.'
  },
  {
    id: 'winter-gear', category: 'WINTER GEAR',
    question: 'What winter clothing should I pack?',
    keywords: ['winter', 'cold', 'snow', 'jacket', 'thermal', 'pack', 'boots'],
    answer: 'Sample cities stay below zero for months: pack thermal base layers, a heavy insulated jacket, waterproof boots, gloves, a cap covering the ears, and moisturiser for dry indoor heating. Bulky items can be bought locally after arrival.'
  },
  {
    id: 'visa', category: 'VISA',
    question: 'How does the student visa process work?',
    keywords: ['visa', 'embassy', 'invitation', 'passport', 'consulate'],
    answer: 'After the university issues the official invitation letter, apply for the student visa at the Russian consulate or visa centre with your passport, invitation, proof of funds, and medical documents. Check the consulate document list for current requirements.'
  }
];

const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'am', 'do', 'does', 'did', 'what', 'how', 'when', 'where', 'which',
  'i', 'my', 'me', 'we', 'you', 'your', 'for', 'of', 'in', 'on', 'to', 'and', 'or', 'it', 'its',
  'can', 'should', 'will', 'about', 'with', 'at', 'be', 'have', 'has', 'there', 'that', 'this',
  'from', 'after', 'before', 'if', 'so', 'any', 'get', 'got', 'like', 'want', 'need'
]);

let corpus = [];
let drawerHandle = null;

function tokenize(query) {
  return sanitizeText(query, 200)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

function scoreEntry(entry, tokens) {
  let score = 0;
  const question = entry.question.toLowerCase();
  const answer = entry.answer.toLowerCase();
  const keywordSet = new Set(entry.keywords.map((word) => word.toLowerCase()));
  for (const token of tokens) {
    if (keywordSet.has(token)) score += 4;
    else if (question.includes(token)) score += 2;
    else if (answer.includes(token)) score += 1;
  }
  return score;
}

function collegeEntries(colleges) {
  const entries = [];
  for (const college of colleges) {
    const nameWords = `${college.name} ${college.city}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    entries.push({
      source: 'COLLEGES [SAMPLE DATA]',
      question: `${college.name}, ${college.city}`,
      answer: `Sample listing: tuition ${college.annualTuitionRub} RUB per year, hostel ${college.hostelRub} RUB, medium ${college.medium}, NMC status "${college.nmcStatus}". Sample six-year total ${formatInr(sixYearEstimate(college))} at the active exchange rate. The budget calculator turns these figures into a rupee total with your own hostel, food, and travel inputs.`,
      keywords: [...new Set([...nameWords, (college.city || '').toLowerCase(), 'college', 'university', 'universities'])]
    });
  }
  return entries;
}

function buildCorpus(faqEntries, colleges, scamEntries) {
  const entries = [];
  for (const item of faqEntries) {
    entries.push({
      source: 'FAQ',
      question: item.question,
      answer: item.answer,
      keywords: Array.isArray(item.keywords) ? item.keywords : []
    });
  }
  for (const item of scamEntries) {
    entries.push({
      source: 'SCAM WARNING',
      question: item.title,
      answer: item.warning,
      keywords: [item.category, ...(item.title || '').toLowerCase().split(/[^a-z0-9]+/)].filter(Boolean)
    });
  }
  entries.push(...collegeEntries(colleges));
  return entries;
}

function search(query) {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  return corpus
    .map((entry) => ({ entry, score: scoreEntry(entry, tokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.entry);
}

function renderAnswers(list, results, query) {
  clearNode(list);
  if (!results.length) {
    list.append(createElement('li', { className: 'assistant-answer' }, [
      createElement('span', { className: 'sample-badge mono', text: 'NO MATCH' }),
      createElement('p', {
        className: 'assistant-answer-text',
        text: 'No saved answer matches that wording. Try a shorter keyword such as fees, NMC, hostel, winter, or visa, or send the question directly on WhatsApp.'
      })
    ]));
    return;
  }
  list.append(createElement('li', {
    className: 'assistant-query mono',
    text: `SEARCHED: ${sanitizeText(query, 60)} · ${results.length} RESULT${results.length === 1 ? '' : 'S'}`
  }));
  for (const entry of results) {
    list.append(createElement('li', { className: 'assistant-answer' }, [
      createElement('span', { className: 'sample-badge mono', text: entry.source }),
      createElement('p', { className: 'assistant-answer-title', text: entry.question }),
      createElement('p', { className: 'assistant-answer-text', text: entry.answer })
    ]));
  }
}

function isAssistantEndpointConfigured() {
  return typeof CONFIG.ASSISTANT_ENDPOINT === 'string'
    && /^https:\/\/\S+/.test(CONFIG.ASSISTANT_ENDPOINT);
}

function buildContextSummary() {
  const budget = getSharedValue('budgetSummary');
  const eligibility = getSharedValue('eligibilitySummary');
  const target = getSharedValue('targetCollegeId');
  return cleanParts([budget, eligibility, target ? `target university id: ${target}` : '']);
}

function cleanParts(parts) {
  return sanitizeText(parts.filter(Boolean).join(' | '), 600);
}

let chatHistory = [];

async function askWorker(message) {
  if (!isAssistantEndpointConfigured()) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(CONFIG.ASSISTANT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: sanitizeText(message, 500),
        history: chatHistory.slice(-4),
        contextSummary: buildContextSummary()
      }),
      signal: controller.signal
    });
    if (!response.ok) return null;
    const data = await response.json();
    const reply = sanitizeText(data && data.reply, 1200);
    return reply || null;
  } catch {
    // Network error, CSP block, timeout, or malformed reply all land here.
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function renderWorkerReply(list, reply, query) {
  clearNode(list);
  list.append(createElement('li', {
    className: 'assistant-query mono',
    text: `ASKED: ${sanitizeText(query, 60)}`
  }));
  list.append(createElement('li', { className: 'assistant-answer' }, [
    createElement('span', { className: 'sample-badge mono', text: 'AI COUNSELOR' }),
    createElement('p', { className: 'assistant-answer-title', text: 'Counselor reply' }),
    createElement('p', { className: 'assistant-answer-text', text: reply })
  ]));
  chatHistory.push({ role: 'user', content: sanitizeText(query, 500) });
  chatHistory.push({ role: 'assistant', content: reply });
  chatHistory = chatHistory.slice(-4);
}

function createDrawer(colleges) {
  const host = document.getElementById('float-actions');
  const root = document.getElementById('assistant-root');
  if (!host || !root) return null;

  const toggle = createElement('button', {
    className: 'btn btn-outline float-btn mono',
    text: 'ASK / ?'
  });
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', 'assistant-drawer');
  toggle.setAttribute('aria-expanded', 'false');
  host.append(toggle);

  const title = createElement('h3', { className: 'assistant-title mono', text: 'KNOWLEDGE ASSISTANT' });
  title.id = 'assistant-title';

  const chipsWrap = createElement('div', { className: 'assistant-chips' });
  const chipQuestions = [];
  for (const entry of corpus) {
    if (entry.source === 'FAQ' && chipQuestions.length < 4) chipQuestions.push(entry.question);
  }

  const input = createElement('input', {
    attrs: { type: 'text', id: 'assistant-input', maxlength: '500', placeholder: 'Type fees, NMC, hostel, winter, visa…' }
  });
  input.setAttribute('aria-label', 'Ask a question about MBBS in Russia');

  const askBtn = createElement('button', { className: 'btn btn-primary', text: 'Ask' });
  askBtn.type = 'button';

  const form = createElement('form', { className: 'assistant-form' }, [input, askBtn]);

  const waLink = createSafeWhatsAppLink(
    isWhatsAppConfigured() ? CONFIG.WHATSAPP_NUMBER : '',
    'Hi, I have a question about MBBS admissions in Russia.'
  );
  const handoff = createElement('a', { className: 'assistant-handoff', text: 'Talk on WhatsApp →' });
  if (waLink) {
    handoff.setAttribute('href', waLink);
    handoff.setAttribute('target', '_blank');
    handoff.setAttribute('rel', 'noopener noreferrer');
  } else {
    handoff.setAttribute('href', '#lead');
    handoff.append(createElement('span', {
      className: 'mono assistant-handoff-note',
      text: ' (activates once the WhatsApp number is configured)'
    }));
  }

  const closeBtn = createElement('button', { className: 'btn btn-outline assistant-close', text: 'Close ×' });
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close knowledge assistant');

  const resultsList = createElement('ul', { className: 'assistant-results' });

  const modeBadge = createElement('span', { className: 'sample-badge mono assistant-mode', text: 'LOCAL GUIDE' });
  const statusNote = createElement('p', { className: 'assistant-status mono', text: '' });
  const drawer = createElement('div', { className: 'assistant-drawer panel panel-white' }, [
    createElement('div', { className: 'assistant-head' }, [title, modeBadge, closeBtn]),
    chipsWrap,
    form,
    resultsList,
    statusNote,
    handoff
  ]);
  drawer.id = 'assistant-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'false');
  drawer.setAttribute('aria-labelledby', 'assistant-title');
  drawer.hidden = true;
  root.append(drawer);

  for (const question of chipQuestions) {
    const chip = createElement('button', { className: 'chip assistant-chip', text: question });
    chip.type = 'button';
    chip.addEventListener('click', () => {
      input.value = question;
      renderAnswers(resultsList, search(question), question);
    });
    chipsWrap.append(chip);
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = [...drawer.querySelectorAll('button, input, a[href]')];
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function open() {
    drawer.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.addEventListener('keydown', onKeyDown);
    input.focus();
  }

  function close() {
    if (drawer.hidden) return;
    drawer.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKeyDown);
    toggle.focus();
  }

  toggle.addEventListener('click', () => (drawer.hidden ? open() : close()));
  closeBtn.addEventListener('click', close);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = input.value;
    if (!sanitizeText(query, 500)) return;
    if (isAssistantEndpointConfigured()) {
      modeBadge.textContent = 'AI COUNSELOR';
      const reply = await askWorker(query);
      if (reply) {
        renderWorkerReply(resultsList, reply, query);
        setSafeText(statusNote, 'Reply from AI counselor. Verify current figures with the university before acting.', 140);
        return;
      }
      setSafeText(statusNote, 'AI counselor did not respond in time. Showing the offline guide below.', 140);
    } else {
      setSafeText(statusNote, '', 140);
    }
    modeBadge.textContent = 'LOCAL GUIDE';
    renderAnswers(resultsList, search(query), query);
  });

  return { open, close };
}

export async function initAssistant(colleges) {
  const [faqEntries, scamEntries] = await Promise.all([
    fetchJson(FAQ_URL, FALLBACK_FAQ),
    fetchJson(SCAM_URL, FALLBACK_SCAMS)
  ]);
  corpus = buildCorpus(faqEntries, colleges && colleges.length ? colleges : [], scamEntries);
  drawerHandle = createDrawer(Array.isArray(colleges) ? colleges : []);
}
