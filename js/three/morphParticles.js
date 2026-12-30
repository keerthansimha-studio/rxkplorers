import * as THREE from 'three';

const PALETTE = {
  white: 0xFFFFFF,
  cream: 0xF6F1E7,
  yellow: 0xFFD400
};

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDNA(count, rand) {
  const positions = new Float32Array(count * 3);
  const strandCount = Math.floor(count * 0.4);
  const height = 3.8;
  const radius = 0.78;
  const turns = 3.25;

  for (let i = 0; i < count; i++) {
    let x;
    let y;
    let z;

    if (i < strandCount * 2) {
      const strand = i % 2;
      const index = Math.floor(i / 2);
      const t = (index / Math.max(1, strandCount - 1)) * 2 - 1;
      const angle = t * Math.PI * 2 * turns + strand * Math.PI;
      x = Math.cos(angle) * radius;
      y = t * height * 0.5;
      z = Math.sin(angle) * radius;
    } else {
      // Base-pair rungs between the two strands.
      const rungIndex = i - strandCount * 2;
      const rungCount = count - strandCount * 2;
      const t = ((rungIndex % 26) / 25) * 2 - 1;
      const angle = t * Math.PI * 2 * turns;
      const mix = Math.floor(rungIndex / 26) / Math.max(1, Math.ceil(rungCount / 26));
      const ax = Math.cos(angle) * radius;
      const az = Math.sin(angle) * radius;
      x = ax * (1 - 2 * mix);
      y = t * height * 0.5;
      z = az * (1 - 2 * mix);
    }

    positions[i * 3] = x + (rand() - 0.5) * 0.03;
    positions[i * 3 + 1] = y + (rand() - 0.5) * 0.03;
    positions[i * 3 + 2] = z + (rand() - 0.5) * 0.03;
  }
  return positions;
}

function buildMedicalCross(count, rand) {
  const positions = new Float32Array(count * 3);
  const armLength = 1.95;
  const armHalfWidth = 0.36;
  const halfDepth = 0.32;

  for (let i = 0; i < count; i++) {
    const vertical = rand() < 0.5;
    let x;
    let y;
    if (vertical) {
      x = (rand() * 2 - 1) * armHalfWidth;
      y = (rand() * 2 - 1) * armLength;
    } else {
      x = (rand() * 2 - 1) * armLength;
      y = (rand() * 2 - 1) * armHalfWidth;
    }
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = (rand() * 2 - 1) * halfDepth;
  }
  return positions;
}

function buildEarth(count, rand) {
  const positions = new Float32Array(count * 3);
  const radius = 2.18;

  for (let i = 0; i < count; i++) {
    const yUnit = 1 - (2 * (i + 0.5)) / count;
    const ringRadius = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
    const theta = GOLDEN_ANGLE * i;
    const r = radius + (rand() - 0.5) * 0.04;
    positions[i * 3] = Math.cos(theta) * ringRadius * r;
    positions[i * 3 + 1] = yUnit * r;
    positions[i * 3 + 2] = Math.sin(theta) * ringRadius * r;
  }
  return positions;
}

function shuffledCopy(source, count, rand) {
  const order = new Uint32Array(count);
  for (let i = 0; i < count; i++) order[i] = i;
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    out[i * 3] = source[order[i] * 3];
    out[i * 3 + 1] = source[order[i] * 3 + 1];
    out[i * 3 + 2] = source[order[i] * 3 + 2];
  }
  return out;
}

function lerpArrays(from, to, t, out) {
  for (let i = 0; i < out.length; i++) {
    out[i] = from[i] + (to[i] - from[i]) * t;
  }
}

/**
 * Particle field that morphs DNA double helix -> medical cross -> Earth sphere.
 * Positions are shuffled once so reducing drawRange for low-FPS devices keeps
 * every formation's shape intact.
 */
export function createMorphParticles({ count = 4200, seed = 2026 } = {}) {
  const rand = seededRandom(seed);
  const dna = shuffledCopy(buildDNA(count, rand), count, rand);
  const cross = shuffledCopy(buildMedicalCross(count, rand), count, rand);
  const earth = shuffledCopy(buildEarth(count, rand), count, rand);

  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const roll = rand();
    color.setHex(roll < 0.1 ? PALETTE.yellow : roll < 0.55 ? PALETTE.white : PALETTE.cream);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  const positionAttr = new THREE.BufferAttribute(new Float32Array(dna), 3);
  geometry.setAttribute('position', positionAttr);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.032,
    sizeAttenuation: true,
    vertexColors: true
  });

  const object = new THREE.Points(geometry, material);
  const intermediate = new Float32Array(count * 3);
  const result = new Float32Array(count * 3);
  let density = 1;

  return {
    object,
    update(progress, elapsed, motionEnabled) {
      const p = clamp(progress, 0, 1);
      const toCross = smoothstep(0.02, 0.42, p);
      const toEarth = smoothstep(0.40, 0.88, p);

      lerpArrays(dna, cross, toCross, intermediate);
      lerpArrays(intermediate, earth, toEarth, result);
      positionAttr.array.set(result);
      positionAttr.needsUpdate = true;

      const preEarth = 1 - toEarth;
      object.rotation.y = motionEnabled ? elapsed * 0.06 * preEarth : 0;
      object.rotation.x = motionEnabled ? Math.sin(elapsed * 0.35) * 0.05 * preEarth : 0;
      object.visible = p < 0.995;
    },
    setDensity(scale) {
      density = clamp(scale, 0.1, 1);
      geometry.setDrawRange(0, Math.floor(count * density));
    },
    getCount() {
      return Math.floor(count * density);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    }
  };
}
