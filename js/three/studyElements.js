import * as THREE from 'three';

const PALETTE = {
  white: 0xFFFFFF,
  cream: 0xF6F1E7,
  yellow: 0xFFD400,
  ink: 0x4A473F
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function wireBox(width, height, depth, color) {
  const mesh = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(width, height, depth)),
    new THREE.LineBasicMaterial({ color })
  );
  return mesh;
}

function createBook() {
  const group = new THREE.Group();
  const pageGeometry = new THREE.PlaneGeometry(0.95, 0.68, 3, 2);

  for (const side of [-1, 1]) {
    const page = new THREE.LineSegments(
      new THREE.EdgesGeometry(pageGeometry),
      new THREE.LineBasicMaterial({ color: PALETTE.cream })
    );
    page.position.x = side * 0.5;
    page.rotation.y = side * 0.32;
    group.add(page);
  }
  const spine = wireBox(0.05, 0.7, 0.05, PALETTE.yellow);
  group.add(spine);
  return group;
}

function createCross() {
  const group = new THREE.Group();
  group.add(wireBox(1.15, 0.3, 0.22, PALETTE.yellow));
  group.add(wireBox(0.3, 1.15, 0.22, PALETTE.yellow));
  return group;
}

function createStethoscope() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.4, 0.5, 0),
    new THREE.Vector3(-0.45, -0.25, 0.08),
    new THREE.Vector3(0, -0.55, 0.12),
    new THREE.Vector3(0.42, -0.2, 0.05),
    new THREE.Vector3(0.35, 0.45, 0)
  ]);
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
    new THREE.LineBasicMaterial({ color: PALETTE.white })
  );
}

function createOrbit() {
  const group = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.008, 6, 40),
      new THREE.MeshBasicMaterial({ color: PALETTE.ink })
    );
    ring.rotation.x = i === 0 ? 0.9 : -0.6;
    ring.rotation.y = i * 1.1;
    group.add(ring);
  }
  return group;
}

/**
 * Floating procedural study and medical line geometry around the opening morph.
 */
export function createStudyElements() {
  const object = new THREE.Group();
  const primary = [];
  const secondary = [];

  const book = createBook();
  book.position.set(-3.2, 1.25, -1.1);
  book.rotation.set(0.25, 0.55, -0.12);
  primary.push(book);

  const cross = createCross();
  cross.position.set(3.1, -1.15, -0.8);
  cross.rotation.set(0.2, -0.4, 0.15);
  primary.push(cross);

  const stethoscope = createStethoscope();
  stethoscope.position.set(3.35, 1.35, -1.5);
  secondary.push(stethoscope);

  const orbit = createOrbit();
  orbit.position.set(-3.15, -1.4, -1.3);
  secondary.push(orbit);

  const prism = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.TetrahedronGeometry(0.36)),
    new THREE.LineBasicMaterial({ color: PALETTE.cream })
  );
  prism.position.set(0.2, 2.7, -1.8);
  secondary.push(prism);

  object.add(...primary, ...secondary);

  return {
    object,
    setQuality(mode) {
      const low = mode === 'low';
      for (const item of secondary) item.visible = !low;
    },
    update(progress, elapsed, motionEnabled) {
      const visibility = 1 - clamp((progress - 0.5) / 0.32, 0, 1);
      object.visible = visibility > 0.01;
      if (!object.visible) return;
      object.scale.setScalar(visibility);

      const items = [...primary, ...secondary];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const baseY = item.userData.baseY ?? item.position.y;
        item.userData.baseY = baseY;
        item.position.y = baseY + (motionEnabled ? Math.sin(elapsed * 0.8 + i * 1.3) * 0.14 : 0);
        if (motionEnabled) item.rotation.y += 0.0012 * (i % 2 === 0 ? 1 : -1);
      }
    },
    dispose() {
      object.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
    }
  };
}
