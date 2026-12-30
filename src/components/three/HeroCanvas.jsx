import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createMorphParticles } from './core/morphParticles.js';
import { createGlobeFlight, DESTINATIONS } from './core/globeFlight.js';
import { createStudyElements } from './core/studyElements.js';

const FPS_THRESHOLD = 40;
const SAMPLE_DURATION_MS = 1800;
const WARMUP_MS = 400;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Lazy-loaded Three.js hero: particle morph (DNA -> medical cross -> Earth),
 * New Delhi -> 5 Russian city flight arcs with a real-time UTC solar
 * terminator, projected city labels, FPS auto-scaler, reduced-motion static
 * mode, WebGL fallback, and a startup curtain. Zero markup-injection APIs.
 */
export default function HeroCanvas({ activeCityId, onSelectCity }) {
  const containerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const labelRefs = useRef(new Map());
  const tooltipRef = useRef(null);
  const progressRef = useRef(0);
  const selectCityRef = useRef(onSelectCity);
  const [status, setStatus] = useState('Starting 3D scene…');
  const [failed, setFailed] = useState(false);
  const [tooltip, setTooltip] = useState(null);

  selectCityRef.current = onSelectCity;

  const [showCanvas] = useState(() => typeof window !== 'undefined');

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host || !showCanvas) return undefined;

    let disposed = false;
    let cleanupFns = [];

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let motionAllowed = !reducedMotionQuery.matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      setStatus('3D unavailable on this device. The guide below works without it.');
      return undefined;
    }

    renderer.setClearColor(0x0E0E0E, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    host.appendChild(renderer.domElement);
    renderer.domElement.className = 'hero-canvas-surface';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0.35, 9.2);
    camera.lookAt(0, 0, 0);

    const morph = createMorphParticles({ count: 4200 });
    const globe = createGlobeFlight();
    const study = createStudyElements();
    scene.add(morph.object, globe.object, study.object);

    const state = {
      quality: 'standard',
      firstFrameAt: undefined,
      sampleStarted: undefined,
      frameCount: 0,
      sampled: false,
      running: false,
      rafId: 0
    };

    const startClock = performance.now();

    function resize() {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (!state.running) renderFrame();
    });
    observer.observe(host);

    function applyLowQuality() {
      if (state.quality === 'low') return;
      state.quality = 'low';
      renderer.setPixelRatio(1);
      morph.setDensity(0.5);
      globe.setQuality('low');
      study.setQuality('low');
      setStatus('3D route · reduced quality (low FPS detected)');
    }

    function sampleFps(now) {
      if (state.sampled || state.quality === 'low') return;
      if (state.firstFrameAt === undefined) state.firstFrameAt = now;
      if (now - state.firstFrameAt < WARMUP_MS) return;
      if (state.sampleStarted === undefined) {
        state.sampleStarted = now;
        state.frameCount = 0;
        return;
      }
      state.frameCount += 1;
      const elapsed = now - state.sampleStarted;
      if (elapsed < SAMPLE_DURATION_MS) return;
      state.sampled = true;
      const fps = Math.round((state.frameCount * 1000) / elapsed);
      if (fps < FPS_THRESHOLD) applyLowQuality();
      else setStatus(`3D route · standard quality (${fps} FPS)`);
    }

    // ---- projected city labels (direct style updates, no per-frame React state) ----
    const worldHelper = new THREE.Vector3();
    const labelScreens = new Map();

    function showTooltipFor(cityId) {
      const city = DESTINATIONS.find((item) => item.id === cityId);
      setTooltip(city ? city.name : null);
    }

    function updateLabels() {
      const positions = globe.getMarkerWorldPositions();
      const scale = positions.scale || 1;
      const radius = 2.18 * scale;
      const cameraDistance = camera.position.length();
      const horizonCos = Math.min(0.999, radius / cameraDistance);
      const cameraDir = worldHelper.copy(camera.position).normalize();
      const rect = host.getBoundingClientRect();
      for (const entry of positions.markers) {
        const label = labelRefs.current.get(entry.city.id);
        if (!label) continue;
        const normalized = entry.world.clone().normalize();
        const facing = normalized.dot(cameraDir);
        if (globe.object.visible !== true || facing <= horizonCos + 0.02) {
          label.style.display = 'none';
          labelScreens.delete(entry.city.id);
          continue;
        }
        const projected = entry.world.clone().project(camera);
        const x = Math.round((projected.x * 0.5 + 0.5) * rect.width);
        const y = Math.round((-projected.y * 0.5 + 0.5) * rect.height);
        labelScreens.set(entry.city.id, { x, y });
        label.style.display = 'block';
        label.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    }

    // ---- pointer picking ----
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function hitTest(event) {
      if (progressRef.current < 0.6) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(globe.hitTargets, false);
      return hits.length ? hits[0].object.userData.city : null;
    }

    function onPointerMove(event) {
      renderer.domElement.style.cursor = hitTest(event) ? 'pointer' : 'default';
    }

    function onClick(event) {
      const city = hitTest(event);
      if (city && selectCityRef.current) selectCityRef.current(city);
    }

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);
    cleanupFns.push(() => {
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
    });

    // ---- render loop ----
    let curtainRemoved = false;

    function renderFrame() {
      const progress = progressRef.current;
      const elapsed = (performance.now() - startClock) / 1000;
      morph.update(progress, elapsed, motionAllowed);
      globe.update(progress, elapsed, motionAllowed);
      study.update(progress, elapsed, motionAllowed);
      renderer.render(scene, camera);
      updateLabels();
    }

    function tick(now) {
      if (!state.running || disposed) return;
      renderFrame();
      sampleFps(now);
      state.rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (!motionAllowed || state.running || document.hidden) return;
      state.running = true;
      state.rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      state.running = false;
      if (state.rafId) window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }

    function renderStatic() {
      renderFrame();
      fadeCurtain();
    }

    const container = containerRef.current;
    const curtain = container?.querySelector('.hero-curtain');

    function fadeCurtain() {
      if (curtainRemoved || !curtain) return;
      curtainRemoved = true;
      curtain.classList.add('hero-curtain--hidden');
      window.setTimeout(() => curtain.remove(), 900);
    }

    function onVisibility() {
      if (document.hidden) stop();
      else if (motionAllowed) start();
    }

    function syncMotionPreference() {
      motionAllowed = !reducedMotionQuery.matches;
      if (!motionAllowed) {
        stop();
        renderStatic();
        setStatus('Reduced motion · static 3D view');
      } else {
        start();
      }
    }

    document.addEventListener('visibilitychange', onVisibility);
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', syncMotionPreference);
    }
    cleanupFns.push(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (reducedMotionQuery.addEventListener) {
        reducedMotionQuery.removeEventListener('change', syncMotionPreference);
      }
    });

    setStatus(motionAllowed ? '3D route · standard quality' : 'Reduced motion · static 3D view');
    renderStatic();
    syncMotionPreference();

    // expose progress setter for the Lenis/ScrollTrigger sync in App
    cleanupFns.push(() => {
      observer.disconnect();
      stop();
      scene.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    });

    window.__rxHeroScene = {
      setProgress(value) {
        progressRef.current = clamp(value, 0, 1);
        if (!state.running) renderFrame();
      },
      refresh() {
        if (!state.running) renderFrame();
      }
    };

    return () => {
      disposed = true;
      for (const fn of cleanupFns) fn();
      delete window.__rxHeroScene;
    };
  }, [showCanvas]);

  // keep the globe's active-city highlight in sync with app state
  useEffect(() => {
    window.__rxHeroScene?.refresh();
  }, [activeCityId]);

  if (!showCanvas) return null;

  return (
    <div ref={containerRef} className="hero-canvas" data-testid="hero-canvas">
      <div ref={canvasHostRef} className="hero-canvas-host" />
      <div className="hero-labels" aria-label="Russian city map markers">
        {DESTINATIONS.map((city) => (
          <button
            key={city.id}
            type="button"
            ref={(el) => {
              if (el) labelRefs.current.set(city.id, el);
              else labelRefs.current.delete(city.id);
            }}
            className={`hero-city-label${activeCityId === city.id ? ' is-active' : ''}`}
            style={{ display: 'none' }}
            onClick={() => onSelectCity?.(city)}
            onMouseEnter={() => showTooltipFor(city.id)}
            onFocus={() => showTooltipFor(city.id)}
            onMouseLeave={() => setTooltip(null)}
            onBlur={() => setTooltip(null)}
            aria-label={`Focus ${city.name}`}
          >
            {city.name}
          </button>
        ))}
        <div ref={tooltipRef} className="hero-tooltip font-mono" hidden={!tooltip} aria-hidden="true">
          {tooltip || ''}
        </div>
      </div>
      <p className="hero-status font-mono" role="status" aria-live="polite">{status}</p>
      {failed ? (
        <div className="hero-webgl-fallback" role="note">
          3D globe unavailable on this device. Every calculator, checklist, and guide on this page works without it.
        </div>
      ) : null}
      {failed ? null : <div className="hero-curtain" />}
    </div>
  );
}
