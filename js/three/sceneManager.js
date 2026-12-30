import * as THREE from 'three';
import { createMorphParticles } from './morphParticles.js';
import { createGlobeFlight, DESTINATIONS } from './globeFlight.js';
import { createStudyElements } from './studyElements.js';

const PALETTE = {
  black: 0x0E0E0E
};

const FPS_THRESHOLD = 40;
const SAMPLE_DURATION_MS = 1800;
const WARMUP_MS = 400;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

let state = null;

function setStatus(message) {
  const statusEl = document.getElementById('scene-status');
  if (statusEl) statusEl.textContent = message;
}

function updateCityPanel(city) {
  const titleEl = document.getElementById('city-focus-title');
  const coordsEl = document.getElementById('city-focus-coords');
  const noteEl = document.getElementById('city-focus-note');

  if (titleEl) titleEl.textContent = city.name;
  if (coordsEl) {
    coordsEl.textContent = `${city.lat.toFixed(4)}° N, ${city.lon.toFixed(4)}° E`;
  }
  if (noteEl) {
    noteEl.textContent = 'Live weather from open-meteo.com and university cards connect here in Sprint 2.';
  }

  for (const button of document.querySelectorAll('[data-city]')) {
    button.setAttribute('aria-pressed', String(button.dataset.city === city.id));
  }
}

function selectCity(city, scroll = true) {
  if (!city) return;
  updateCityPanel(city);
  if (state) state.globe.setCityActive(city.id);

  window.dispatchEvent(new CustomEvent('rx:cityselect', { detail: city }));

  if (scroll) {
    const focus = document.getElementById('city-focus');
    if (focus) {
      focus.scrollIntoView({
        behavior: state && !state.motionAllowed ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }
}

function bindCityButtons() {
  for (const button of document.querySelectorAll('[data-city]')) {
    button.addEventListener('click', () => {
      const city = DESTINATIONS.find((item) => item.id === button.dataset.city);
      if (city) selectCity(city);
    });
  }
}

function getScrollProgress() {
  const destinations = document.getElementById('destinations');
  const destinationTop = destinations ? destinations.offsetTop : window.innerHeight * 1.6;
  const range = Math.max(1, destinationTop - window.innerHeight * 0.4);
  return clamp(window.scrollY / range, 0, 1);
}

/**
 * Load a user-supplied GLB/GLTF model on demand for Phase 2 assets.
 * `container` may be a THREE.Object3D or an HTMLElement (a Group is attached to
 * the shared scene and stored as `container.__rxGroup`). No HTML injection.
 */
export async function loadCustomGLB(url, container) {
  if (typeof url !== 'string' || !url.trim()) {
    throw new Error('loadCustomGLB: a model URL is required');
  }
  let resolved;
  try {
    resolved = new URL(url, window.location.href);
  } catch {
    throw new Error('loadCustomGLB: invalid URL');
  }
  if (resolved.protocol !== 'https:' && resolved.protocol !== 'http:') {
    throw new Error('loadCustomGLB: only http(s) URLs are allowed');
  }

  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const gltf = await new GLTFLoader().loadAsync(resolved.href);

  let target = null;
  if (container instanceof THREE.Object3D) {
    target = container;
  } else if (container && typeof container.appendChild === 'function') {
    target = new THREE.Group();
    target.name = 'rx-custom-glb';
    container.__rxGroup = target;
    if (state) state.scene.add(target);
  }
  if (target) target.add(gltf.scene);
  return gltf;
}

export function initScene() {
  bindCityButtons();

  const root = document.getElementById('scene-root');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isNarrow = window.innerWidth < 720;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isNarrow,
      powerPreference: 'high-performance'
    });
  } catch {
    setStatus('3D unavailable · static guide active');
    return null;
  }

  renderer.setClearColor(PALETTE.black, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.35, isNarrow ? 10.6 : 8.6);
  camera.lookAt(0, 0, 0);

  const morph = createMorphParticles({ count: isNarrow ? 2600 : 4200 });
  const globe = createGlobeFlight();
  const study = createStudyElements();
  scene.add(morph.object, globe.object, study.object);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const sceneState = {
    renderer,
    scene,
    camera,
    morph,
    globe,
    study,
    quality: 'standard',
    postProcessingEnabled: false,
    lastMeasuredFps: null,
    motionAllowed: !reducedMotionQuery.matches,
    running: false
  };
  state = sceneState;

  function disablePostProcessing() {
    sceneState.postProcessingEnabled = false;
  }

  function applyLowQuality() {
    if (sceneState.quality === 'low') return;
    sceneState.quality = 'low';
    disablePostProcessing();
    renderer.setPixelRatio(1);
    morph.setDensity(0.5);
    globe.setQuality('low');
    study.setQuality('low');
    setStatus('3D route · reduced quality (low FPS detected)');
    window.dispatchEvent(new CustomEvent('rx:qualitychange', {
      detail: { quality: 'low', fps: sceneState.lastMeasuredFps, postProcessingEnabled: false }
    }));
  }

  function sampleFps(now) {
    if (sceneState.sampled || sceneState.quality === 'low') return;
    if (sceneState.firstFrameAt === undefined) sceneState.firstFrameAt = now;
    if (now - sceneState.firstFrameAt < WARMUP_MS) return;
    if (sceneState.sampleStarted === undefined) {
      sceneState.sampleStarted = now;
      sceneState.frameCount = 0;
      return;
    }
    sceneState.frameCount += 1;
    const elapsed = now - sceneState.sampleStarted;
    if (elapsed < SAMPLE_DURATION_MS) return;

    sceneState.sampled = true;
    const fps = Math.round((sceneState.frameCount * 1000) / elapsed);
    sceneState.lastMeasuredFps = fps;
    if (fps < FPS_THRESHOLD) {
      applyLowQuality();
    } else {
      setStatus(`3D route · standard quality (${fps} FPS)`);
      window.dispatchEvent(new CustomEvent('rx:qualitychange', {
        detail: { quality: 'standard', fps, postProcessingEnabled: false }
      }));
    }
  }

  function updateScene(progress, elapsed, motionEnabled) {
    morph.update(progress, elapsed, motionEnabled);
    globe.update(progress, elapsed, motionEnabled);
    study.update(progress, elapsed, motionEnabled);
  }

  function renderStatic() {
    updateScene(getScrollProgress(), 0, false);
    renderer.render(scene, camera);
  }

  let rafId = 0;
  const startTime = performance.now();

  function tick(now) {
    if (!sceneState.running) return;
    const elapsed = (now - startTime) / 1000;
    updateScene(getScrollProgress(), elapsed, true);
    renderer.render(scene, camera);
    sampleFps(now);
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (!sceneState.motionAllowed || sceneState.running || document.hidden) return;
    sceneState.running = true;
    rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    sceneState.running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function syncMotionPreference() {
    sceneState.motionAllowed = !reducedMotionQuery.matches;
    if (!sceneState.motionAllowed) {
      stop();
      renderStatic();
      setStatus('Reduced motion · static 3D view');
    } else {
      setStatus(sceneState.quality === 'low'
        ? '3D route · reduced quality (low FPS detected)'
        : '3D route · standard quality');
      start();
    }
  }

  function hitTest(event) {
    if (getScrollProgress() < 0.6) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(globe.hitTargets, false);
    return hits.length ? hits[0].object.userData.city : null;
  }

  renderer.domElement.addEventListener('pointermove', (event) => {
    renderer.domElement.style.cursor = hitTest(event) ? 'pointer' : 'default';
  });

  renderer.domElement.addEventListener('click', (event) => {
    const city = hitTest(event);
    if (city) selectCity(city);
  });

  let resizePending = false;
  window.addEventListener('resize', () => {
    if (resizePending) return;
    resizePending = true;
    window.requestAnimationFrame(() => {
      resizePending = false;
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.position.z = width < 720 ? 10.6 : 8.6;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      if (!sceneState.running) renderStatic();
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (sceneState.motionAllowed) start();
  });

  if (reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', syncMotionPreference);
  } else if (reducedMotionQuery.addListener) {
    reducedMotionQuery.addListener(syncMotionPreference);
  }

  renderStatic();
  syncMotionPreference();

  return sceneState;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScene, { once: true });
} else {
  initScene();
}
