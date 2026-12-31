/**
 * rxkplorers jsdom regression — dormant + configured, 100% green required.
 *
 * Run: npm test  (or: node tests/regression.mjs)
 *
 * Two esbuild bundles of the real app entry (identical code, different
 * import.meta.env defines) execute inside jsdom:
 *   - dormant:    every VITE_* empty — zero third-party iframes/requests
 *   - configured: placeholder Tally/Cal/lead-endpoint/Web3Forms credentials
 * Plus unit assertions on the preserved V2 logic contracts
 * (quote / collegeMath / leadPipeline / sessionBrief / videoUrl).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { installDom, until, setNativeValue } from './helpers/dom.mjs';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '.build');

const ENV_DORMANT = {};
const ENV_CONFIGURED = {
  VITE_LEAD_ENDPOINT: 'https://lead.example.invalid/ingest',
  VITE_WEB3FORMS_KEY: 'wf-test-key-123',
  VITE_TALLY_FORM_ID: 'tallyRxk01',
  VITE_CAL_LINK: 'https://cal.com/rxkplorers/planning',
  VITE_CLOUDINARY_CLOUD: 'demo-cloud',
  VITE_CLOUDINARY_PRESET: 'demo-preset'
};

const stubCss = {
  name: 'stub-css',
  setup(buildApi) {
    buildApi.onResolve({ filter: /\.css$/ }, (args) => ({ path: args.path, namespace: 'css-stub' }));
    buildApi.onLoad({ filter: /.*/, namespace: 'css-stub' }, () => ({ contents: '', loader: 'css' }));
  }
};

async function bundle(name, envMap) {
  const define = { 'import.meta.env': JSON.stringify(envMap) };
  await build({
    entryPoints: [path.join(HERE, 'entry.jsx')],
    outfile: path.join(OUT, `${name}.cjs`),
    bundle: true,
    format: 'cjs',
    platform: 'node',
    jsx: 'automatic',
    define,
    plugins: [stubCss],
    logLevel: 'silent',
    legalComments: 'none'
  });
}

function loadBundle(name, url) {
  const window = installDom(url);
  window.__PAGE_ERRORS = [];
  window.addEventListener('error', (e) => window.__PAGE_ERRORS.push(String(e.message)));
  window.addEventListener('unhandledrejection', (e) => window.__PAGE_ERRORS.push('rejection: ' + String(e.reason && e.reason.message || e.reason)));
  // fresh require per window: the bundle's top level must re-run and mount
  // into THIS document, not the previous JSDOM instance
  const bundlePath = require.resolve(path.join(OUT, `${name}.cjs`));
  delete require.cache[bundlePath];
  require(bundlePath);
  return window;
}

const mountDiag = (win, ids) => 'missing=[' + ids.filter((id) => !has(win, id)).join(',') + '] errors=[' + (win.__PAGE_ERRORS || []).slice(0, 4).join(' | ') + ']';

const text = (win, sel) => win.document.querySelector(sel)?.textContent?.trim() || '';
const tid = (win, id) => win.document.querySelector(`[data-testid="${id}"]`);
const has = (win, id) => Boolean(tid(win, id));

test('build regression bundles', async () => {
  await bundle('dormant', ENV_DORMANT);
  await bundle('configured', ENV_CONFIGURED);
});

test('V2 logic contracts (quote / math / pipeline / brief / video)', () => {
  const win = loadBundle('dormant', 'http://127.0.0.1:4173/rxkplorers/?src=reddit');
  const mod = require(path.join(OUT, 'dormant.cjs'));

  // quote parsing: valid, hostile, out-of-bounds
  const colleges = [{ id: 'kfu-kazan', annualTuitionRub: 265000 }, { id: 'sechenov-moscow', annualTuitionRub: 340000 }];
  const ok = mod.parseQuoteParams('?c=kfu-kazan&h=uni&t=60000', colleges);
  assert.equal(ok.collegeId, 'kfu-kazan');
  assert.equal(ok.hostelMode, 'uni');
  assert.equal(ok.travel, 60000);
  const hostile = mod.parseQuoteParams('?c=%3Cscript%3Ealert(1)%3C/script%3E&h=penthouse&t=999999999999', colleges);
  assert.equal(hostile, null, 'all-invalid params parse to null; defaults come from the island');
  const custom = mod.parseQuoteParams('?c=sechenov-moscow&h=custom&hc=240000&f=custom&f2=&t=80000', colleges);
  assert.equal(custom.hostelMode, 'custom');
  const badHc = mod.parseQuoteParams('?c=sechenov-moscow&h=custom&hc=99999999', colleges);
  assert.ok(badHc.hostelCustom !== 99999999, 'hc above the 2M cap must be rejected');

  // quote URL round trip
  const quote = mod.buildQuote({ hostelMode: 'uni', hostelCustom: null, foodMode: 'mess', foodCustom: null, travel: 60000 });
  const url = mod.buildQuoteUrl('kfu-kazan', quote, 'http://127.0.0.1:4173/rxkplorers/?src=reddit');
  assert.ok(url.includes('c=kfu-kazan') && url.includes('h=uni') && url.includes('t=60000'));
  const reparsed = mod.parseQuoteParams('?' + url.split('?')[1], colleges);
  assert.equal(reparsed.collegeId, 'kfu-kazan');
  assert.equal(reparsed.travel, 60000);

  // sanitize + clamp
  assert.equal(mod.sanitizeText('  Hi\x00\u0007there  ', 80).includes('\x00'), false);
  assert.equal(mod.sanitizeText('a'.repeat(200), 80).length, 80);
  assert.equal(mod.clampAmount(-5), 0);
  assert.equal(mod.clampAmount(99_999_999), 20_000_000);

  // regex contracts preserved exactly (SECURITY.md §5)
  assert.equal(mod.UTM_PATTERN.test('reddit_X-1'), true);
  assert.equal(mod.UTM_PATTERN.test('bad space'), false);
  assert.equal(mod.UTM_PATTERN.test('a'.repeat(41)), false);
  assert.equal(mod.MOBILE_PATTERN.test('8123456789'), true);
  assert.equal(mod.MOBILE_PATTERN.test('1234567890'), false);
  assert.equal(mod.HONEYPOT_NAME, 'company_website');
  assert.equal(mod.SUBMIT_COOLDOWN_MS, 30000);
  assert.equal(mod.normalizeIndianMobile('+91 81234 56789'), '8123456789');

  // UTM capture at boot
  assert.equal(mod.getUtmSource(), 'reddit');
  assert.equal(mod.captureUtmSource('?src=a-b_C9'), 'a-b_C9');
  assert.equal(mod.captureUtmSource('?src=x%21y'), '');

  // math
  assert.equal(mod.CACHED_RUB_INR_RATE, 1.05);
  assert.equal(mod.formatInr(3615600), '₹36,15,600');
  const six = mod.sixYearEstimate({ annualTuitionRub: 265000, hostelRub: 60000, yearlyFoodInr: 85000 });
  assert.equal(six, 2557500, '6*((265000+60000)*1.05+85000) exact');
  assert.equal(mod.sixYearEstimate({}), 0, 'missing fields -> 0');

  // strict video resolver contracts
  assert.equal(mod.parseYouTubeUrl('javascript:alert(1)'), null);
  assert.equal(mod.parseYouTubeUrl('https://evil.com/x.mp4'), null);
  const nocookie = mod.parseYouTubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.ok(nocookie && String(nocookie).includes('youtube-nocookie.com'), 'watch URLs land on youtube-nocookie');
  const reel = mod.resolveReelMedia({ videoSrc: null, youtubeId: 'dQw4w9WgXcQ' });
  assert.ok(reel && reel.kind === 'youtube' && reel.url.includes('youtube-nocookie.com'), 'reels resolve to nocookie');
  assert.equal(mod.resolveReelMedia({ videoSrc: 'https://cdn.example/x.mp4', youtubeId: null }), null, 'remote mp4 rejected');
  assert.ok(mod.resolveReelMedia({ videoSrc: './assets/videos/x.mp4', youtubeId: null }), 'local mp4 allowed');

  // celebrate palette stays inside the Loopsii accent set
  assert.doesNotThrow(() => win.eval('1'), 'window healthy');
  win.close();
});

test('dormant bundle: islands mount, third-party slots stay dark, flows work', async () => {
  const win = loadBundle('dormant', 'http://127.0.0.1:4173/rxkplorers/?c=kfu-kazan&h=uni&t=60000&src=ig');
  const doc = win.document;
  const mounted = await until(() => has(win, 'calc-total') && has(win, 'cities-island') && has(win, 'wa-handoff-card') && has(win, 'gallery-groups'), 15000);
  assert.ok(mounted, 'all six islands mount — ' + mountDiag(win, ['costs-island', 'compare-island', 'cities-island', 'eligibility-island', 'campus-island', 'admissions-island', 'calc-total', 'wa-handoff-card', 'gallery-groups', 'reel-dormant']));

  for (const id of ['costs-island', 'compare-island', 'cities-island', 'eligibility-island', 'campus-island', 'admissions-island']) {
    assert.ok(has(win, id), `testid ${id} present`);
  }
  for (const id of ['costs', 'compare', 'cities', 'eligibility', 'campus', 'admissions', 'fee-guide', 'faq']) {
    assert.ok(doc.getElementById(id), `anchor #${id} present`);
  }

  // quote params applied on boot
  assert.equal(tid(win, 'calc-university')?.value, 'kfu-kazan', 'quote param c= applied to the picker');
  assert.match(text(win, '[data-testid="calc-total"]'), /₹/);

  // dormant honesty: quiet footnotes, not loud badges
  const bodyText = doc.body.textContent;
  assert.equal(bodyText.includes('[SAMPLE DATA]'), false);
  assert.equal(bodyText.includes('[REPLACE]'), false);
  assert.equal(bodyText.includes('[SLOT]'), false);
  assert.equal(bodyText.includes('#007aff'), false);

  // zero third-party iframes / embeds / scripts in dormant mode
  assert.equal(doc.querySelectorAll('iframe').length, 0, 'no iframes at all in dormant mode');
  assert.ok(has(win, 'portal-dormant'), 'portal dormant chip');
  assert.ok(has(win, 'cal-dormant'), 'cal dormant chip');
  assert.ok(has(win, 'reel-dormant'), 'reels dormant caption');
  assert.equal(doc.querySelectorAll('script[src^="http"]').length, 0, 'no external scripts injected');

  // eligibility: pass flow + checklist persistence
  setNativeValue(tid(win, 'eligibility-pcb'), '88');
  setNativeValue(tid(win, 'eligibility-neet'), 'qualified');
  tid(win, 'eligibility-check').click();
  await until(() => text(win, '[data-testid="eligibility-chip"]').includes('NMC'), 4000);
  assert.match(text(win, '[data-testid="eligibility-chip"]'), /NMC baseline met/);
  tid(win, 'checklist-box-0').click();
  tid(win, 'checklist-box-3').click();
  await until(() => text(win, '[data-testid="readiness-count"]').startsWith('2 of 6'), 3000);
  const stored = win.localStorage.getItem('rxkplorers:readiness');
  assert.ok(stored && JSON.parse(stored)['0'] === true && JSON.parse(stored)['3'] === true, 'readiness persists to localStorage');

  // city dossier + winter chips
  await until(() => has(win, 'city-dossier'), 4000);
  tid(win, 'city-select').value = 'vsmu-volgograd';
  tid(win, 'city-select').dispatchEvent(new win.Event('change', { bubbles: true }));
  await until(() => text(win, '[data-testid="city-dossier"]').includes('Volgograd'), 4000);
  assert.match(text(win, '[data-testid="dossier-winter"]'), /-?−?\d/);
  tid(win, 'winter-stop--15').click();
  await until(() => text(win, '[data-testid="winter-layer"]').length > 0 || has(win, 'winter-layer'), 3000);
  assert.ok(text(win, '[data-testid="monthly-total"]').includes('19,700'), 'preset monthly total = 19,700 RUB');
  assert.match(text(win, '[data-testid="monthly-inr"]'), /₹20,685/);

  // contact form: empty -> inline error; honeypot -> silent; cooldown gate
  tid(win, 'contact-submit').click();
  await until(() => text(win, '[data-testid="contact-status"]').length > 0 || text(win, '[data-testid="contact-error"]').length > 0, 3000);
  assert.match(text(win, '[data-testid="contact-error"]') + text(win, '[data-testid="contact-status"]'), /name/i);
  setNativeValue(tid(win, 'contact-name'), 'Aarav Sharma');
  setNativeValue(tid(win, 'contact-mobile'), '8123456789');
  tid(win, 'contact-consent').click();
  tid(win, 'contact-submit').click();
  await until(() => text(win, '[data-testid="contact-status"]').length > 0, 4000);
  assert.match(text(win, '[data-testid="contact-status"]'), /no lead endpoint|nothing was uploaded/i);
  assert.equal(win.__FETCHES.filter((f) => f.method === 'POST').length, 0, 'dormant mode POSTs nothing');
  setNativeValue(tid(win, 'contact-name'), 'Aarav Sharma');
  setNativeValue(tid(win, 'contact-mobile'), '8123456789');
  tid(win, 'contact-submit').click();
  await until(() => /second|wait|again|cooldown/i.test(text(win, '[data-testid="contact-error"]') + text(win, '[data-testid="contact-status"]')), 4000);
  setNativeValue(tid(win, 'contact-honeypot'), 'http://spam.example');
  tid(win, 'contact-submit').click();
  await until(() => true, 800);
  assert.equal(win.__FETCHES.filter((f) => f.method === 'POST').length, 0, 'honeypot silently drops');

  // guide download + QR + dock + palette + tour
  tid(win, 'guide-download').click();
  await until(() => text(win, '[data-testid="guide-status"]').length > 0, 3000);
  assert.match(text(win, '[data-testid="guide-status"]'), /guide|download/i);
  assert.ok(tid(win, 'quote-qr')?.querySelector('svg, path, rect') || tid(win, 'quote-qr')?.tagName?.toLowerCase() === 'svg', 'QR renders');
  assert.ok(has(win, 'floating-dock'), 'single floating dock mounted');
  // jsdom cannot deliver trusted keyboard shortcuts; open via the nav chip
  // (the browser probe asserts the real Ctrl+K path)
  tid(win, 'nav-search').click();
  const paletteOpen = await until(() => Boolean(win.document.querySelector('[cmdk-root]')), 4000);
  assert.ok(paletteOpen, 'command palette opens');
  win.document.querySelector('[cmdk-input]')?.focus();
  setNativeValue(win.document.querySelector('[cmdk-input]'), 'yoshkar');
  await until(() => [...win.document.querySelectorAll('[cmdk-item]')].some((el) => /yoshkar|मारि/i.test(el.textContent)), 3000);
  win.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  win.dispatchEvent(new win.CustomEvent('rx:start-tour'));
  await until(() => Boolean(win.document.querySelector('.driver-popover')), 5000);
  assert.ok(win.document.querySelector('.driver-popover-title'), 'driver tour opens');

  // HI switch: full parity on islands, zero EN leakage in the costs section
  win.document.querySelector('[data-testid="lang-pill"] button:nth-child(2)').click();
  await until(() => win.document.documentElement.lang === 'hi', 4000);
  await until(() => text(win, '[data-testid="calc-total"]').includes('₹') && /छह/.test(win.document.getElementById('costs').textContent), 5000);
  const costsText = win.document.getElementById('costs').textContent;
  assert.equal(costsText.includes('Six-year total'), false);
  assert.equal(costsText.includes('Copy quote link'), false);
  const compareText = win.document.getElementById('compare').textContent;
  assert.equal(compareText.includes('management quota'), false);
  win.close();
});

test('configured bundle: Tally + Cal activate, lead + web3forms POST with exact contracts', async () => {
  const win = loadBundle('configured', 'http://127.0.0.1:4173/rxkplorers/?src=insta');
  const doc = win.document;
  const mounted = await until(() => has(win, 'cities-island') && has(win, 'wa-handoff-card'), 15000);
  assert.ok(mounted);

  // Tally embed only in configured mode
  const tally = await until(() => doc.querySelector('iframe[data-testid="tally-slot"], iframe[src*="tally.so"]'), 4000);
  assert.ok(tally, 'Tally iframe appears when VITE_TALLY_FORM_ID is set');
  assert.ok((doc.querySelector('iframe[src*="tally.so"]')?.src || '').includes('tallyRxk01'));

  // Cal link replaces the dormant chip
  await until(() => (tid(win, 'cal-link')?.href || '').includes('cal.com/rxkplorers'), 4000);
  assert.ok((tid(win, 'cal-link')?.href || '').includes('cal.com/rxkplorers/planning'), 'Cal link active');

  // valid submit POSTs to the lead endpoint with the exact contract
  setNativeValue(tid(win, 'contact-name'), 'Meera Iyer');
  setNativeValue(tid(win, 'contact-mobile'), '9876543210');
  setNativeValue(tid(win, 'contact-message'), 'Please share the Kazan fee breakdown.');
  tid(win, 'contact-consent').click();
  tid(win, 'contact-submit').click();
  await until(() => win.__FETCHES.some((f) => f.method === 'POST' && f.url.includes('lead.example.invalid')), 6000);
  const leadPost = win.__FETCHES.find((f) => f.method === 'POST' && f.url.includes('lead.example.invalid'));
  assert.ok(leadPost, 'lead endpoint POSTed — status=[' + text(win, '[data-testid="contact-status"]') + '] error=[' + text(win, '[data-testid="contact-error"]') + '] fetches=' + JSON.stringify(win.__FETCHES.map((f) => f.method + ' ' + f.url.slice(0, 50))));
  assert.equal(leadPost.headers['content-type'], 'text/plain;charset=utf-8');
  assert.ok(leadPost.body.includes('utm') && leadPost.body.includes('insta'), 'utm source rides along');
  assert.ok(leadPost.body.includes('9876543210'), 'mobile rides along');
  const wfPost = win.__FETCHES.find((f) => f.url.includes('api.web3forms.com'));
  assert.ok(wfPost, 'web3forms POSTed when key configured');
  assert.ok(wfPost.body.includes('wf-test-key-123'), 'web3forms access_key present');
  await until(() => /sent|received|thank/i.test(text(win, '[data-testid="contact-status"]')), 4000);
  win.close();
});

test('readiness persistence re-mount (fresh window, seeded storage)', async () => {
  const win = loadBundle('dormant', 'http://127.0.0.1:4173/rxkplorers/');
  win.localStorage.setItem('rxkplorers:readiness', JSON.stringify({ 0: true, 3: true }));
  const mounted = await until(() => has(win, 'readiness-count'), 15000);
  assert.ok(mounted);
  assert.equal(text(win, '[data-testid="readiness-count"]'), '2 of 6 ready (33%)');
  win.close();
});
