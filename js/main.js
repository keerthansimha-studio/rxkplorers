/**
 * Explicit application entry module.
 * The 3D scene self-initializes on import; Sprint 2 modules attach their listeners here.
 */
import './three/sceneManager.js';
import { initLiveRussia } from './modules/liveRussia.js';
import { initColleges } from './modules/colleges.js';

function boot() {
  initLiveRussia();
  initColleges();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
