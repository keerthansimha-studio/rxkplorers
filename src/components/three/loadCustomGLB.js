import * as THREE from 'three';

/**
 * Load a user-supplied GLB/GLTF model on demand (Phase 2 asset drop).
 * http(s) URLs only; the loader is imported lazily so the addons chunk never
 * loads until a model is actually requested.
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

  if (container && typeof container.add === 'function') {
    const group = new THREE.Group();
    group.name = 'rx-custom-glb';
    group.add(gltf.scene);
    container.add(group);
  }
  return gltf;
}
