import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createGlobeFlight, DESTINATIONS } from './core/globeFlight.js';

// Small screen-space nudges so nearby corridor cities (Moscow, Kazan,
// Yoshkar-Ola) never overwrite each other's labels.
const LABEL_OFFSETS = {
  moscow: { dx: -58, dy: -30 },
  kazan: { dx: 40, dy: -36 },
  'yoshkar-ola': { dx: -118, dy: 30 },
  'st-petersburg': { dx: -108, dy: 12 },
  volgograd: { dx: 68, dy: 38 }
};

const FPS_THRESHOLD = 40;
const SAMPLE_DURATION_MS = 1800;
const WARMUP_MS = 400;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Lazy-loaded Three.js hero: one grounded interactive Earth globe centered on
 * the New Delhi -> 5 Russian medical hub corridor, with animated gold flight
 * arcs, projected city labels, raycast picking, an FPS auto-scaler, a live
 * day/night terminator, reduced-motion static mode, and a WebGL fallback.
 * Zero markup-injection APIs.
 */
export default function HeroCanvas({ activeCityId, onSelectCity }) {
  const containerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const labelRefs = useRef(new Map());
  const selectCityRef = useRef(onSelectCity);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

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
      return undefined;
    }

    renderer.setClearColor(0x0B111E, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    host.appendChild(renderer.domElement);
    renderer.domElement.className = 'hero-canvas-surface';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0.35, 9.2);
    camera.lookAt(0, 0, 0);

    const globe = createGlobeFlight();
    scene.add(globe.object);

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
      globe.setQuality('low');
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
    }

    // ---- projected city labels (direct style updates, no per-frame React state) ----
    const worldHelper = new THREE.Vector3();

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
          continue;
        }
        const projected = entry.world.clone().project(camera);
        const base = LABEL_OFFSETS[entry.city.id] || { dx: 0, dy: 0 };
        const k = Math.max(0.62, Math.min(1, rect.width / 1100));
        const x = Math.round((projected.x * 0.5 + 0.5) * rect.width) + Math.round(base.dx * k);
        const y = Math.round((-projected.y * 0.5 + 0.5) * rect.height) + Math.round(base.dy * k);
        label.style.display = 'block';
        label.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    }

    // ---- pointer picking ----
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function hitTest(event) {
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
      const elapsed = (performance.now() - startClock) / 1000;
      globe.update(1, elapsed, motionAllowed);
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

    renderStatic();
    syncMotionPreference();
    setReady(true);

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
      refresh() {
        globe.setCityActive(window.__rxActiveCityId || null);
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
    window.__rxActiveCityId = activeCityId || null;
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
            aria-label={`Focus ${city.name}`}
          >
            {city.name}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {ready ? 'Interactive globe ready' : 'Loading the interactive globe'}
      </p>
      {failed ? (
        <div className="hero-webgl-fallback" role="note">
          3D globe unavailable on this device. Every calculator, checklist, and guide on this page works without it.
        </div>
      ) : null}
      {failed ? null : <div className="hero-curtain" />}
    </div>
  );
}
