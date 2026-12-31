import { JSDOM } from 'jsdom';

/**
 * jsdom harness globals for the rxkplorers regression suite.
 * One JSDOM per mode (dormant / configured / persistence re-mount) so each
 * bundle boots against a fresh document with its own URL and storage.
 */
export function installDom(url = 'http://127.0.0.1:4173/rxkplorers/') {
  const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="root"></div></body></html>', {
    url,
    pretendToBeVisual: true,
    runScripts: 'outside-only'
  });
  const { window } = dom;

  // --- fetch capture: every request the app makes is recorded ---
  window.__FETCHES = [];
  window.__FETCH_FAIL_ONCE = false;
  window.fetch = async (input, init = {}) => {
    const urlStr = typeof input === 'string' ? input : input.url;
    const record = {
      url: urlStr,
      method: init.method || 'GET',
      headers: {},
      body: typeof init.body === 'string' ? init.body : ''
    };
    if (init.headers) {
      if (typeof init.headers.forEach === 'function') {
        init.headers.forEach((v, k) => { record.headers[k.toLowerCase()] = v; });
      } else if (Array.isArray(init.headers)) {
        for (const [k, v] of init.headers) record.headers[k.toLowerCase()] = v;
      } else {
        Object.assign(record.headers, Object.fromEntries(Object.entries(init.headers).map(([k, v]) => [k.toLowerCase(), v])));
      }
    }
    window.__FETCHES.push(record);
    if (window.__FETCH_FAIL_ONCE) {
      window.__FETCH_FAIL_ONCE = false;
      throw new TypeError('simulated network failure');
    }
    return {
      ok: true,
      status: 200,
      headers: new window.Headers({ 'content-type': 'application/json' }),
      json: async () => ({}),
      text: async () => ''
    };
  };

  // --- canvas 2D no-op proxy (canvas-confetti needs a usable context) ---
  const makeCtx = () => new Proxy({}, {
    get(target, prop) {
      if (prop === 'canvas') return { width: 300, height: 150 };
      if (!(prop in target)) target[prop] = (...args) => makeCtx();
      return target[prop];
    },
    set() { return true; }
  });
  window.HTMLCanvasElement.prototype.getContext = function getContext() { return makeCtx(); };

  // --- observers / scrolling / media ---
  class IntersectionObserverStub {
    constructor(cb) { this.cb = cb; }
    observe(el) { this.cb([{ isIntersecting: true, intersectionRatio: 1, target: el, time: 0 }], this); }
    unobserve() {} disconnect() {} takeRecords() { return []; }
  }
  class ResizeObserverStub {
    constructor(cb) { this.cb = cb; }
    observe(el) {
      const r = el.getBoundingClientRect();
      this.cb([{ target: el, contentRect: { width: r.width || 1024, height: r.height || 300, top: 0, left: 0 } }], this);
    }
    unobserve() {} disconnect() {}
  }
  window.IntersectionObserver = IntersectionObserverStub;
  window.ResizeObserver = ResizeObserverStub;
  if (!window.matchMedia) {
    window.matchMedia = (query) => ({
      matches: false, media: query, onchange: null,
      addEventListener() {}, removeEventListener() {},
      addListener() {}, removeListener() {}, dispatchEvent() { return false; }
    });
  }
  window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
  if (!window.Element.prototype.scrollTo) window.Element.prototype.scrollTo = function scrollTo() {};
  window.scrollTo = () => {};
  window.HTMLElement.prototype.focus = window.HTMLElement.prototype.focus || function focus() {};

  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:jsdom-mock';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  // --- publish onto the node global scope so the bundled app sees them ---
  const globals = ['window', 'document', 'navigator', 'location', 'history', 'localStorage', 'sessionStorage',
    'HTMLElement', 'Element', 'Node', 'SVGElement', 'HTMLCanvasElement', 'HTMLInputElement', 'HTMLTextAreaElement',
    'HTMLSlotElement', 'HTMLIFrameElement', 'HTMLSelectElement', 'HTMLButtonElement', 'HTMLLabelElement',
    'HTMLImageElement', 'HTMLAnchorElement', 'HTMLFormElement', 'CustomEvent', 'Event', 'MouseEvent', 'KeyboardEvent',
    'InputEvent', 'Headers', 'FormData', 'File', 'Blob', 'DocumentFragment', 'Text', 'DOMParser', 'XMLSerializer',
    'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'matchMedia', 'IntersectionObserver',
    'ResizeObserver', 'MutationObserver', 'NodeFilter', 'TreeWalker', 'NodeIterator', 'Range', 'scrollTo', 'getSelection', 'CustomElementRegistry', 'EventTarget', 'AbortController', 'AbortSignal', 'DOMException', 'DOMRect', 'DOMRectReadOnly', 'DOMPoint', 'DOMMatrix', 'DOMMatrixReadOnly', 'ClientRect', 'ClientRectList'];
  for (const key of globals) {
    if (window[key] === undefined) continue;
    try {
      globalThis[key] = window[key];
    } catch {
      try { Object.defineProperty(globalThis, key, { value: window[key], configurable: true, writable: true }); } catch { /* keep the node native */ }
    }
  }
  try { globalThis.scrollTo = window.scrollTo; } catch { /* node native */ }
  // jsdom window methods require this === window; app code may call them bare
  for (const key of ['matchMedia', 'getComputedStyle', 'getSelection']) {
    if (typeof window[key] === 'function') globalThis[key] = window[key].bind(window);
  }
  // bare `fetch(...)` in app code must hit the capture stub, not node's real fetch
  globalThis.fetch = window.fetch;
  if (typeof window.AbortSignal?.timeout !== 'function') {
    window.AbortSignal.timeout = (ms) => {
      const controller = new window.AbortController();
      setTimeout(() => controller.abort(new window.DOMException('signal timed out', 'TimeoutError')), ms);
      return controller.signal;
    };
  }
  return window;
}

/** React 19 renders outside act(); poll until the predicate holds. */
export async function until(predicate, timeoutMs = 8000, stepMs = 60) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return true;
    await new Promise((r) => setTimeout(r, stepMs));
  }
  return predicate();
}

/** React onChange needs the native setter dance for controlled inputs. */
export function setNativeValue(el, value) {
  const proto = el.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : el.tagName === 'SELECT'
      ? window.HTMLSelectElement.prototype
      : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
  if (el.tagName === 'SELECT') el.dispatchEvent(new window.Event('change', { bubbles: true }));
}
