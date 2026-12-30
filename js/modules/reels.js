import {
  createElement,
  clearNode,
  createSafeVideo,
  createSafeYouTubeEmbed,
  sanitizeText
} from '../utils/sanitize.js';

const REELS_URL = './data/reels.json';
const FETCH_TIMEOUT_MS = 5000;
const ALLOWED_THEMES = new Set(['cream', 'black', 'yellow', 'white']);

const FALLBACK_REELS = [
  {
    id: 'dorm-tour', dataLabel: '[SAMPLE DATA]', category: 'Dorm Tour',
    title: 'Hostel room and shared corridors',
    caption: 'Poster slot for a vertical walkthrough of a sample student hostel room and common area.',
    posterTheme: 'cream', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/dorm-tour.mp4 or an 11-char YouTube ID'
  },
  {
    id: 'snow-check', dataLabel: '[SAMPLE DATA]', category: 'Snow Check',
    title: 'January walk to class',
    caption: 'Poster slot for a winter morning clip showing snow cover, boots, and the walk to campus.',
    posterTheme: 'black', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/snow-check.mp4 or an 11-char YouTube ID'
  },
  {
    id: 'indian-mess', dataLabel: '[SAMPLE DATA]', category: 'Indian Mess',
    title: 'What the mess counter serves',
    caption: 'Poster slot for a vertical clip of an Indian mess counter and weekly meal routine.',
    posterTheme: 'yellow', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/indian-mess.mp4 or an 11-char YouTube ID'
  },
  {
    id: 'classes', dataLabel: '[SAMPLE DATA]', category: 'Classes',
    title: 'A lecture and anatomy lab',
    caption: 'Poster slot for a classroom and dissection-lab preview from the first year.',
    posterTheme: 'white', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/classes.mp4 or an 11-char YouTube ID'
  }
];

let modalHandle = null;
let returnFocusTarget = null;

function themeClass(theme) {
  const clean = sanitizeText(theme, 20);
  return ALLOWED_THEMES.has(clean) ? `poster-${clean}` : 'poster-white';
}

async function fetchReels() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(REELS_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return Array.isArray(data) && data.length ? data : FALLBACK_REELS;
  } catch {
    return FALLBACK_REELS;
  } finally {
    window.clearTimeout(timer);
  }
}

function buildPlayer(reel) {
  const video = reel?.videoSrc ? createSafeVideo(reel.videoSrc) : null;
  if (video) return video;
  const embed = reel?.youtubeId ? createSafeYouTubeEmbed(reel.youtubeId, reel.title) : null;
  if (embed) return embed;
  return createElement('p', {
    className: 'reel-placeholder mono',
    text: 'No video attached in Phase 1. Add a local MP4 path or a validated 11-character YouTube ID in data/reels.json.'
  });
}

function createModal() {
  const root = document.getElementById('reel-modal-root');
  if (!root) return null;

  const title = createElement('h3', { className: 'reel-modal-title mono', text: 'Preview' });
  title.id = 'reel-modal-title';
  const closeBtn = createElement('button', {
    className: 'btn btn-primary reel-close',
    text: 'Close ×'
  });
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close video preview');

  const body = createElement('div', { className: 'reel-modal-body' });
  const dialog = createElement('div', { className: 'reel-modal' }, [
    createElement('div', { className: 'reel-modal-head' }, [title, closeBtn]),
    body
  ]);
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'reel-modal-title');

  const backdrop = createElement('div', { className: 'reel-modal-backdrop' }, [dialog]);
  backdrop.hidden = true;
  root.append(backdrop);

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = [...dialog.querySelectorAll('button, video, iframe, a[href]')]
      .filter((el) => !el.disabled && el.tabIndex !== -1);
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

  function open(reel, trigger) {
    returnFocusTarget = trigger || null;
    clearNode(body);
    body.className = `reel-modal-body ${themeClass(reel.posterTheme)}`;
    body.append(
      createElement('span', { className: 'sample-badge mono', text: reel.dataLabel || '[SAMPLE DATA]' }),
      createElement('p', { className: 'reel-category mono', text: reel.category }),
      createElement('h4', { className: 'reel-title', text: reel.title }),
      createElement('p', { className: 'reel-caption', text: reel.caption }),
      createElement('div', { className: 'reel-player' }, [buildPlayer(reel)]),
      createElement('p', { className: 'reel-hint mono', text: reel.assetHint })
    );
    backdrop.hidden = false;
    document.body.classList.add('modal-open');
    document.addEventListener('keydown', onKeyDown);
    closeBtn.focus();
  }

  function close() {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.classList.remove('modal-open');
    document.removeEventListener('keydown', onKeyDown);
    const video = body.querySelector('video');
    if (video) video.pause();
    if (returnFocusTarget && typeof returnFocusTarget.focus === 'function') {
      returnFocusTarget.focus();
    }
    returnFocusTarget = null;
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });

  return { open, close };
}

export async function initReels() {
  const reels = await fetchReels();
  modalHandle = createModal();
  const grid = document.getElementById('reel-grid');
  if (!grid) return;
  clearNode(grid);

  for (const reel of reels) {
    const card = createElement('button', {
      className: `reel-card ${themeClass(reel.posterTheme)}`
    });
    card.type = 'button';
    card.setAttribute('aria-label', `Open preview: ${reel.category}, ${reel.title}`);
    card.append(
      createElement('span', { className: 'sample-badge mono', text: reel.dataLabel || '[SAMPLE DATA]' }),
      createElement('span', { className: 'reel-category mono', text: reel.category }),
      createElement('span', { className: 'reel-title', text: reel.title }),
      createElement('span', { className: 'reel-caption', text: reel.caption }),
      createElement('span', { className: 'reel-action mono', text: 'OPEN PREVIEW →' })
    );
    card.addEventListener('click', () => modalHandle?.open(reel, card));
    grid.append(card);
  }
}
