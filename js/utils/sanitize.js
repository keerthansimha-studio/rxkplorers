/**
 * DOM-safety utilities. Markup-injection APIs are never used.
 * All dynamic values become text nodes through textContent or strict escaping.
 */

const SAFE_TAGS = new Set([
  'a', 'abbr', 'article', 'aside', 'b', 'button', 'caption', 'code', 'dd', 'div',
  'dl', 'dt', 'em', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4',
  'header', 'hr', 'input', 'label', 'legend', 'li', 'main', 'nav', 'ol', 'option', 'p', 'pre',
  'section', 'select', 'small', 'span', 'strong', 'sub', 'sup', 'table', 'tbody',
  'td', 'textarea', 'th', 'thead', 'time', 'tr', 'ul'
]);

const SAFE_ATTRS = new Set([
  'aria-hidden', 'aria-controls', 'aria-expanded', 'aria-label', 'aria-live',
  'aria-pressed', 'aria-selected', 'checked', 'class', 'colspan', 'for', 'href',
  'id', 'inputmode', 'max', 'maxlength', 'min', 'name', 'placeholder', 'rel',
  'role', 'rowspan', 'scope', 'selected', 'step', 'tabindex', 'target', 'title',
  'type', 'value'
]);

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;',
  '`': '&#x60;',
  '=': '&#x3D;'
};

/** Strict HTML escaping for any string that must be serialized as text. */
export function escapeHtml(value, maxLength = 2000) {
  return sanitizeText(value, maxLength).replace(/[&<>"'/`=]/g, (ch) => HTML_ESCAPES[ch]);
}

/** Strip control characters, coerce to string, and cap length. */
export function sanitizeText(value, maxLength = 500) {
  const raw = value === null || value === undefined ? '' : String(value);
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLength);
}

/**
 * Validate a URL against http/https only. Relative URLs are allowed when
 * `allowRelative` is true and resolve to the current origin unless
 * `allowedHosts` is provided. Credentials and dangerous schemes are rejected.
 */
export function isValidSafeUrl(url, { allowRelative = true, allowedHosts = null } = {}) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (/^(javascript|data|vbscript|blob|file):/i.test(trimmed)) return false;

  let parsed;
  try {
    parsed = new URL(trimmed, allowRelative ? globalThis.location?.href || 'https://example.invalid/' : undefined);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
  if (parsed.username || parsed.password) return false;
  if (!allowRelative && !/^https?:\/\//i.test(trimmed)) return false;
  if (allowedHosts && !allowedHosts.includes(parsed.hostname)) return false;
  return true;
}

/** Returns a validated absolute/relative href, or '#' when invalid. */
export function safeHref(url, options = {}) {
  if (!isValidSafeUrl(url, options)) return '#';
  return String(url).trim();
}

/** Set an attribute only if it is on the safe allowlist. Never sets event handlers. */
export function setSafeAttribute(element, name, value) {
  if (!element || !SAFE_ATTRS.has(name)) return false;
  if (value === null || value === undefined || value === false) {
    element.removeAttribute(name);
    return true;
  }
  if (name === 'href') {
    element.setAttribute('href', safeHref(value));
    return true;
  }
  element.setAttribute(name, sanitizeText(value, 300));
  return true;
}

/**
 * Build a DOM element with textContent only.
 * `props` supports: className, text, attrs, dataset, and safe href.
 */
export function createElement(tag, props = {}, children = []) {
  const lowerTag = String(tag).toLowerCase();
  if (!SAFE_TAGS.has(lowerTag)) {
    throw new Error(`createElement: disallowed tag "${tag}"`);
  }
  const element = document.createElement(lowerTag);

  if (props.className) element.className = sanitizeText(props.className, 200);
  if (props.text !== undefined && props.text !== null) {
    element.textContent = sanitizeText(props.text, props.maxLength ?? 2000);
  }
  if (props.attrs && typeof props.attrs === 'object') {
    for (const [key, value] of Object.entries(props.attrs)) {
      setSafeAttribute(element, key, value);
    }
  }
  if (props.dataset && typeof props.dataset === 'object') {
    for (const [key, value] of Object.entries(props.dataset)) {
      element.dataset[sanitizeText(key, 40)] = sanitizeText(value, 200);
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    element.append(child instanceof Node ? child : document.createTextNode(sanitizeText(child)));
  }
  return element;
}

/** Replace an element's children with one safe text node. */
export function setSafeText(element, value, maxLength = 500) {
  if (!element) return;
  element.textContent = sanitizeText(value, maxLength);
}

/** Clear all child nodes of an element without touching its attributes. */
export function clearNode(element) {
  if (!element) return;
  while (element.firstChild) element.removeChild(element.firstChild);
}

/** Format an integer for display without injecting any markup. */
export function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  return Math.round(number).toLocaleString('en-IN');
}

/**
 * Local MP4 player for Phase 2 reel assets. Only relative ./assets/videos/*.mp4
 * paths are accepted; no external or arbitrary URLs.
 */
export function createSafeVideo(src) {
  const value = sanitizeText(src, 200);
  if (!/^\.\/assets\/videos\/[A-Za-z0-9._-]+\.mp4$/.test(value) || !isValidSafeUrl(value)) {
    return null;
  }
  const video = document.createElement('video');
  video.setAttribute('controls', '');
  video.setAttribute('preload', 'none');
  video.setAttribute('src', value);
  return video;
}

/** Privacy-enhanced YouTube embed for validated 11-character video IDs. */
export function createSafeYouTubeEmbed(id, title = 'Video preview') {
  const value = sanitizeText(id, 11);
  if (!/^[A-Za-z0-9_-]{11}$/.test(value)) return null;
  const iframe = document.createElement('iframe');
  iframe.setAttribute('src', `https://www.youtube-nocookie.com/embed/${value}`);
  iframe.setAttribute('title', sanitizeText(title, 120));
  iframe.setAttribute('allow', 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  iframe.setAttribute('allowfullscreen', '');
  return iframe;
}

/**
 * wa.me deep link for a digits-only international number with an encoded brief.
 * Returns null for placeholder or malformed numbers so broken links never render.
 */
export function createSafeWhatsAppLink(number, briefText) {
  const digits = sanitizeText(number, 15).replace(/\D/g, '');
  if (!/^\d{10,15}$/.test(digits)) return null;
  const text = sanitizeText(briefText, 1800);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * Number-less wa.me share link: https://wa.me/?text=<encoded brief>.
 * Opens the visitor's own WhatsApp share picker instead of a fixed chat.
 * Only the sanitized, length-capped text goes into the query string.
 */
export function createSafeWhatsAppShareLink(briefText) {
  const text = sanitizeText(briefText, 1800);
  if (!text) return null;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
