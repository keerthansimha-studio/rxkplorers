/**
 * Explicit application entry module.
 * The 3D scene self-initializes on import; all feature modules attach here.
 */
import './three/sceneManager.js';
import { initLiveRussia } from './modules/liveRussia.js';
import { fetchColleges, initColleges } from './modules/colleges.js';
import { initBudgetCalc } from './modules/budgetCalc.js';
import { initEligibility } from './modules/eligibility.js';
import { initTrust } from './modules/trust.js';
import { initReels } from './modules/reels.js';
import { captureUtmSource, initLeadPipeline, initStickyCta } from './modules/leadPipeline.js';
import { initReadiness } from './modules/readiness.js';
import { initLivingSim } from './modules/livingSim.js';
import { initAssistant } from './modules/assistant.js';

async function boot() {
  captureUtmSource();
  initLiveRussia();
  initTrust();
  initReels();
  const colleges = await fetchColleges();
  initColleges();
  initEligibility(colleges);
  initBudgetCalc(colleges);
  initLeadPipeline(colleges);
  initStickyCta();
  initAssistant(colleges);
  initReadiness();
  initLivingSim(colleges);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
