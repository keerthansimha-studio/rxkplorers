import * as THREE from 'three';

const PALETTE = {
  white: 0xFFFFFF,
  surface: 0x131F35,
  night: 0x1B2740,
  day: 0x32476F,
  gold: 0xF59E0B,
  goldLight: 0xFBBF24,
  graticule: 0xFFFFFF,
  land: 0x44597E,
  rim: 0x3B5480,
  ring: 0xF8FAFC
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
  Object.freeze({ id: 'st-petersburg', name: 'Saint Petersburg', lat: 59.9311, lon: 30.3609 }),
  Object.freeze({ id: 'yoshkar-ola', name: 'Yoshkar-Ola', lat: 56.6344, lon: 47.8999 })
]);

const EARTH_RADIUS = 2.18;
// Angle the corridor toward ~55E so New Delhi sits low and the Russian
// medical hubs arc clearly above it (corridor framing, no spin drift).
const BASE_ROTATION_Y = Math.PI / 2 - ((55 + 180) * Math.PI) / 180;
const BASE_TILT_X = 0.3;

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

/**
 * Subsolar point for a given date, in globe-local geographic coordinates.
 * Declination via the day-of-year cosine approximation; longitude from UTC
 * hours (solar noon at 12:00 UTC sits on the Greenwich meridian).
 */
export function subsolarLatLon(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start) / 86400000) + 1;
  const declination = -23.44 * Math.cos((2 * Math.PI / 365) * (dayOfYear + 10));
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  let lon = (12 - utcHours) * 15;
  while (lon > 180) lon -= 360;
  while (lon < -180) lon += 360;
  return { lat: declination, lon };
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

function createGraticule(radius) { /* lat/lon graticule, 16% white */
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
  const material = new THREE.LineBasicMaterial({ color: PALETTE.graticule, transparent: true, opacity: 0.16 });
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
  const material = new THREE.LineBasicMaterial({ color: PALETTE.land, transparent: true, opacity: 0.85 });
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
  const material = new THREE.LineBasicMaterial({ color: PALETTE.goldLight, transparent: true, opacity: 0.9 });
  const line = new THREE.Line(geometry, material);
  line.geometry.setDrawRange(0, 0);

  const traveller = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 10, 10),
    new THREE.MeshBasicMaterial({ color: PALETTE.gold })
  );
  traveller.visible = false;

  return { city: to, curve, line, traveller, travellerPhase: index * 0.31, segments: points.length };
}

function createDayNightDots(radius) {
  const count = 1500;
  const positions = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const ringRadius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const v = new THREE.Vector3(
      Math.cos(theta) * ringRadius,
      y,
      Math.sin(theta) * ringRadius
    ).multiplyScalar(radius);
    positions[i * 3] = v.x;
    positions[i * 3 + 1] = v.y;
    positions[i * 3 + 2] = v.z;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const colors = new Float32Array(count * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size: 0.028,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    sizeAttenuation: true
  });
  return new THREE.Points(geometry, material);
}

function createMarker(city) {
  const group = new THREE.Group();
  const position = latLonToVector3(city.lat, city.lon, EARTH_RADIUS + 0.03);
  group.position.copy(position);
  group.lookAt(position.clone().multiplyScalar(2));

  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 12, 12),
    new THREE.MeshBasicMaterial({ color: PALETTE.gold, transparent: true, opacity: 1 })
  );
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.095, 0.125, 24),
    new THREE.MeshBasicMaterial({ color: PALETTE.ring, side: THREE.DoubleSide, transparent: true, opacity: 1 })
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
    new THREE.SphereGeometry(EARTH_RADIUS - 0.01, 48, 32),
    new THREE.MeshBasicMaterial({ color: PALETTE.surface })
  );
  const graticule = createGraticule(EARTH_RADIUS);
  const landmass = createLandmassLines(EARTH_RADIUS + 0.005);
  const dayNightDots = createDayNightDots(EARTH_RADIUS + 0.015);
  globe.add(sphere, graticule, landmass, dayNightDots);
  // Matte edge rim: a larger back-side shell, no neon bloom.
  const rim = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_RADIUS + 0.055, 48, 32),
    new THREE.MeshBasicMaterial({ color: PALETTE.rim, transparent: true, opacity: 0.22, side: THREE.BackSide })
  );
  object.add(rim);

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
  object.visible = true;
  object.rotation.x = BASE_TILT_X;
  let lowQuality = false;
  let activeCityId = null;
  let lastTerminatorAt = 0;
  const DAY_COLOR = new THREE.Color(PALETTE.day);
  const NIGHT_COLOR = new THREE.Color(PALETTE.night);

  function updateTerminator(now) {
    const interval = lowQuality ? 300000 : 30000;
    if (now - lastTerminatorAt < interval) return;
    lastTerminatorAt = now;

    const sun = subsolarLatLon(new Date());
    const sunDir = latLonToVector3(sun.lat, sun.lon, 1).normalize();
    const positions = dayNightDots.geometry.getAttribute('position');
    const colors = dayNightDots.geometry.getAttribute('color');
    const dir = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      dir.set(positions.getX(i), positions.getY(i), positions.getZ(i)).normalize();
      const daylight = smoothstep(-0.12, 0.12, dir.dot(sunDir));
      colors.setXYZ(i,
        NIGHT_COLOR.r + (DAY_COLOR.r - NIGHT_COLOR.r) * daylight,
        NIGHT_COLOR.g + (DAY_COLOR.g - NIGHT_COLOR.g) * daylight,
        NIGHT_COLOR.b + (DAY_COLOR.b - NIGHT_COLOR.b) * daylight
      );
    }
    colors.needsUpdate = true;

    for (const marker of markers) {
      const local = marker.group.position.clone().normalize();
      const daylight = smoothstep(-0.05, 0.05, local.dot(sunDir));
      // Night half: full-strength beacons; day half: dimmed so beacons read at night.
      marker.dot.material.opacity = 1 - 0.35 * daylight;
      marker.ring.material.opacity = 1 - 0.5 * daylight;
    }
  }

  return {
    object,
    globe,
    hitTargets: markers.map((marker) => marker.hit),
    setCityActive(id) {
      activeCityId = id;
      for (const marker of markers) {
        marker.dot.material.color.setHex(marker.city.id === id ? PALETTE.goldLight : PALETTE.gold);
      }
    },
    setQuality(mode) {
      lowQuality = mode === 'low';
      if (lowQuality) {
        for (const arc of arcs) arc.traveller.visible = false;
      }
    },
    update(progress, elapsed, motionEnabled) {
      updateTerminator(Date.now());
      // Grounded corridor view: the globe is always fully present, angled to
      // the India -> Russia corridor with a slow framing sway (never a spin).
      object.visible = true;
      globe.scale.setScalar(1);
      globe.rotation.y = BASE_ROTATION_Y + (motionEnabled && !lowQuality ? Math.sin(elapsed * 0.07) * 0.05 : 0);

      for (const arc of arcs) {
        arc.line.geometry.setDrawRange(0, arc.segments);
        arc.traveller.visible = !lowQuality && motionEnabled;
        if (arc.traveller.visible) {
          const t = (elapsed * 0.16 + arc.travellerPhase) % 1;
          arc.traveller.position.copy(arc.curve.getPoint(t));
        }
      }

      for (const marker of markers) {
        const active = marker.city.id === activeCityId;
        const pulse = motionEnabled && !lowQuality ? 1 + 0.16 * Math.sin(elapsed * 2.4 + marker.city.lon) : 1;
        marker.ring.scale.setScalar((active ? 1.5 : 1) * pulse);
        marker.ring.material.color.setHex(active ? PALETTE.goldLight : PALETTE.ring);
      }
    },
    getMarkerWorldPositions() {
      object.updateMatrixWorld(true);
      const positions = markers.map((marker) => ({
        city: marker.city,
        world: marker.group.getWorldPosition(new THREE.Vector3())
      }));
      return { markers: positions, scale: globe.scale.x };
    },
    dispose() {
      object.traverse((child) => { /* geometries + materials */
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
    }
  };
}
