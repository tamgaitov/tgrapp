// 3D kits for City: Kenney city kits (buildings, roads, nature, cars).
// Files live in assets/city. loadKits() starts loading once; kitPut() places a model now or as soon as it loads.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const FILES = { commercial: 'kit-commercial', suburban: 'kit-suburban', roads: 'kit-roads', industrial: 'kit-industrial', nature: 'kit-nature', cars: 'kit-cars' };
const lib = {};
let ready = false, started = null;
const queue = [];

export function loadKits() {
  if (started) return started;
  const loader = new GLTFLoader();
  started = Promise.all(Object.entries(FILES).map(([k, f]) => loader.loadAsync('./assets/city/' + f + '.glb').then(g => {
    const m = lib[k] = {};
    for (const o of g.scene.children) {
      o.position.set(0, 0, 0);
      o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; if (!c.geometry.attributes.normal) c.geometry.computeVertexNormals(); } });
      m[o.name] = o;
    }
  }).catch(e => console.warn('City kit failed', f, e)))).then(() => { ready = true; queue.splice(0).forEach(f => f()); });
  return started;
}
export const kitsLoaded = () => ready;
export const onKits = f => { if (ready) f(); else queue.push(f); };

// a model from a kit, sized: w = widest side, h = height, fit = [w, d] box. Bottom sits on y = 0, centred.
export function kitModel(k, name, { w, h, fit } = {}) {
  const t = lib[k] && lib[k][name]; if (!t) return null;
  const o = t.clone(); o.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3());
  const sc = fit ? Math.min(fit[0] / s.x, fit[1] / s.z) : h ? h / s.y : (w || 1) / Math.max(s.x, s.z);
  o.scale.multiplyScalar(sc); o.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(o), c = b2.getCenter(new THREE.Vector3());
  o.position.set(-c.x, -b2.min.y, -c.z);
  return o;
}
export function kitPut(parent, k, name, x = 0, y = 0, z = 0, ry = 0, size = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  onKits(() => { const o = kitModel(k, name, size); if (o) g.add(o); });
  return g;
}
