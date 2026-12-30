import * as THREE from 'three';

const PALETTE = {
  white: 0xFFFFFF,
  cream: 0xF6F1E7,
  black: 0x0E0E0E,
  yellow: 0xFFD400,
  ink: 0x4A473F,
  border: 0x1C1C1C
};

export const ORIGIN = Object.freeze({
  id: 'new-delhi',
  name: 'New Delhi',
  lat: 28.61,
  lon: 77.2
});

export const DESTINATIONS = Object.freeze([
  Object.freeze({ id: 'moscow', name: 'Moscow', lat: 55.7558, lon: 37.6173 }),
  Object.freeze({ id: 'kazan', name: 'Kazan', lat: 55.7961, lon: 49.1064 }),
  Object.freeze({ id: 'volgograd', name: 'Volgograd', lat: 48.708, lon: 44.5133 }),
  Object.freeze({ id: 'st-petersburg', name: 'Saint Petersburg', lat: 59.9311, lon: 30.3609 })
]);

const EARTH_RADIUS = 2.18;
const BASE_ROTATION_Y = Math.PI + 0.35;

// Coarse lat/lon outlines used only as procedural landmass reference lines.
const LANDMASS_LINES = [
  [[10, 30], [25, 35], [35, 30], [45, 40], [55, 40], [68, 60], [70, 100], [65, 140], [55, 140], [45, 135], [35, 130], [25, 110], [10, 105], [5, 80], [20, 70], [25, 55], [15, 45], [10, 30]],
  [[8, 77], [15, 73], [22, 68], [28, 70], [32, 78], [26, 88], [22, 88], [15, 80], [8, 77]],
  [[35, -10], [30, 10], [12, 43], [0, 42], [-15, 40], [-35, 20], [-34, 18], [-20, 12], [-5, 8], [5, -5], [15, -17], [30, -10], [35, -10]],
  [[70, -160], [60, -140], [50, -125], [32, -117], [25, -80], [45, -60], [60, -65], [70, -100], [70, -160]],
  [[10, -75], [0, -50], [-15, -38], [-35, -55], [-55, -68], [-45, -75], [-20, -70], [10, -75]],
  [[-12, 130], [-12, 142], [-25, 153], [-38, 145], [-35, 115], [-22, 114], [-12, 130]]
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function latLonToVector3(lat, lon, radius = EARTH_RADIUS) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function createGraticule(radius) {
  const points = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const ring = [];
    for (let lon = -180; lon <= 180; lon += 6) {
      ring.push(latLonToVector3(lat, lon, radius));
    }
    points.push(ring);
  }
  for (let lon = -180; lon < 180; lon += 30) {
    const ring = [];
    for (let lat = -90; lat <= 90; lat += 6) {
      ring.push(latLonToVector3(lat, lon, radius));
    }
    points.push(ring);
  }
  const segments = points.flatMap((ring) =>
    ring.slice(0, -1).flatMap((point, i) => [point, ring[i + 1]])
  );
  const geometry = new THREE.BufferGeometry().setFromPoints(segments);
  const material = new THREE.LineBasicMaterial({ color: PALETTE.border });
  return new THREE.LineSegments(geometry, material);
}

function createLandmassLines(radius) {
  const segments = [];
  for (const line of LANDMASS_LINES) {
    for (let i = 0; i < line.length - 1; i++) {
      segments.push(latLonToVector3(line[i][0], line[i][1], radius));
      segments.push(latLonToVector3(line[i + 1][0], line[i + 1][1], radius));
    }
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(segments);
  const material = new THREE.LineBasicMaterial({ color: PALETTE.ink });
  return new THREE.LineSegments(geometry, material);
}

function createArc(from, to, index) {
  const start = latLonToVector3(from.lat, from.lon, EARTH_RADIUS + 0.02);
  const end = latLonToVector3(to.lat, to.lon, EARTH_RADIUS + 0.02);
  const distance = start.distanceTo(end);
  const lift = 0.55 + distance * 0.32;
  const control = start.clone().add(end).normalize().multiplyScalar(EARTH_RADIUS + lift);
  const curve = new THREE.QuadraticBezierCurve3(start, control, end);
  const points = curve.getPoints(72);
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color: PALETTE.yellow });
  const line = new THREE.Line(geometry, material);
  line.geometry.setDrawRange(0, 0);

  const traveller = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 10, 10),
    new THREE.MeshBasicMaterial({ color: PALETTE.yellow })
  );
  traveller.visible = false;

  return { city: to, curve, line, traveller, travellerPhase: index * 0.31, segments: points.length };
}

function createMarker(city) {
  const group = new THREE.Group();
  const position = latLonToVector3(city.lat, city.lon, EARTH_RADIUS + 0.03);
  group.position.copy(position);
  group.lookAt(position.clone().multiplyScalar(2));

  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 12, 12),
    new THREE.MeshBasicMaterial({ color: PALETTE.yellow })
  );
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.095, 0.125, 24),
    new THREE.MeshBasicMaterial({ color: PALETTE.cream, side: THREE.DoubleSide })
  );
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.userData.city = city;

  group.add(dot, ring, hit);
  return { city, group, dot, ring, hit };
}

/**
 * Procedural Earth with New Delhi -> Moscow/Kazan/Volgograd arcs and clickable markers.
 */
export function createGlobeFlight() {
  const object = new THREE.Group();
  const globe = new THREE.Group();
  globe.rotation.y = BASE_ROTATION_Y;

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_RADIUS - 0.01, 40, 28),
    new THREE.MeshBasicMaterial({ color: PALETTE.black })
  );
  const graticule = createGraticule(EARTH_RADIUS);
  const landmass = createLandmassLines(EARTH_RADIUS + 0.005);
  globe.add(sphere, graticule, landmass);

  const originMarker = createMarker(ORIGIN);
  originMarker.dot.material.color.setHex(PALETTE.white);
  globe.add(originMarker.group);

  const arcs = DESTINATIONS.map((city, index) => {
    const arc = createArc(ORIGIN, city, index);
    globe.add(arc.line, arc.traveller);
    return arc;
  });

  const markers = DESTINATIONS.map((city) => {
    const marker = createMarker(city);
    globe.add(marker.group);
    return marker;
  });

  object.add(globe);
  object.visible = false;
  let lowQuality = false;
  let activeCityId = null;

  return {
    object,
    globe,
    hitTargets: markers.map((marker) => marker.hit),
    setCityActive(id) {
      activeCityId = id;
      for (const marker of markers) {
        marker.dot.material.color.setHex(marker.city.id === id ? PALETTE.white : PALETTE.yellow);
      }
    },
    setQuality(mode) {
      lowQuality = mode === 'low';
      if (lowQuality) {
        for (const arc of arcs) arc.traveller.visible = false;
      }
    },
    update(progress, elapsed, motionEnabled) {
      const reveal = smoothstep(0.45, 0.85, progress);
      object.visible = reveal > 0.001;
      if (!object.visible) return;

      const scale = 0.25 + 0.75 * reveal;
      globe.scale.setScalar(scale);
      globe.rotation.y = BASE_ROTATION_Y + (motionEnabled && !lowQuality ? elapsed * 0.025 : 0);

      const arcProgress = smoothstep(0.58, 0.95, progress);
      for (const arc of arcs) {
        const count = Math.floor(arc.segments * arcProgress);
        arc.line.geometry.setDrawRange(0, count);
        arc.traveller.visible = !lowQuality && motionEnabled && arcProgress > 0.98;
        if (arc.traveller.visible) {
          const t = (elapsed * 0.16 + arc.travellerPhase) % 1;
          arc.traveller.position.copy(arc.curve.getPoint(t));
        }
      }

      for (const marker of markers) {
        const active = marker.city.id === activeCityId;
        const pulse = motionEnabled && !lowQuality ? 1 + 0.16 * Math.sin(elapsed * 2.4 + marker.city.lon) : 1;
        marker.ring.scale.setScalar((active ? 1.5 : 1) * pulse);
        marker.ring.material.color.setHex(active ? PALETTE.yellow : PALETTE.cream);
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
