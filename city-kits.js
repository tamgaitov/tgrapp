// 3D kits for City: Kenney city kits (buildings, roads, nature, cars).
// Files live in assets/city. loadKits() starts loading once; kitPut() places a model now or as soon as it loads.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const FILES = { commercial: 'kit-commercial', suburban: 'kit-suburban', roads: 'kit-roads', industrial: 'kit-industrial', building: 'kit-building', furniture: 'kit-furniture', pets: 'kit-pets', nature: 'kit-nature', cars: 'kit-cars' };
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
// suburban houses: the kit's own brick-and-terracotta and white-and-grey colour variations instead of the green default
const SKINS = ['suburban-b', 'suburban-c'], skinTex = {};
function skin(o, v) {
  if (!skinTex[v]) { const t = new THREE.TextureLoader().load('./assets/city/' + v + '.png'); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; skinTex[v] = { t, mats: new Map() }; }
  const S = skinTex[v];
  o.traverse(c => { if (!c.isMesh) return; c.material = [].concat(c.material).map(m => { if (!m.map) return m;
    if (!S.mats.has(m)) { const n = m.clone(); n.map = S.t; S.mats.set(m, n); } return S.mats.get(m); }); if (c.material.length === 1) c.material = c.material[0]; });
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
  onKits(() => { const o = kitModel(k, name, size); if (!o) return; if (k === 'suburban') skin(o, SKINS[Math.abs(Math.round(x * 3 + z * 7 + name.length)) % SKINS.length]); g.add(o); });
  return g;
}

// ---------- recoloured kits: the building kit walls are lavender; repaint them in natural colours ----------
const tints = new Map();
function tintMap(map, col) {
  const key = map.uuid + col; if (tints.has(key)) return tints.get(key);
  const img = map.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0); const d = cx.getImageData(0, 0, cv.width, cv.height), p = d.data;
  const tr = (col >> 16) & 255, tg = (col >> 8) & 255, tb = col & 255;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx < 40 || b !== mx || (mx - mn) / mx > 0.32 || (mx - mn) / mx < 0.08 || b - r < 12 || g > b - 8) continue;   // only the greyish lavender wall shades
    const k = Math.min(1.15, (r + g + b) / (172 + 180 + 216));
    p[i] = Math.min(255, tr * k); p[i + 1] = Math.min(255, tg * k); p[i + 2] = Math.min(255, tb * k);
  }
  cx.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.flipY = map.flipY; t.colorSpace = map.colorSpace; t.magFilter = map.magFilter; t.minFilter = map.minFilter;
  const m = new Map(); tints.set(key, m); m.tex = t; return m;
}
function tint(o, col) {
  o.traverse(c => { if (!c.isMesh) return; const ms = [].concat(c.material).map(mt => {
    if (!mt.map) return mt; const tm = tintMap(mt.map, col); if (!tm.mat) { tm.mat = mt.clone(); tm.mat.map = tm.tex; } return tm.mat; });
    c.material = Array.isArray(c.material) ? ms : ms[0]; });
  return o;
}

// ---------- a building shell from the building kit ----------
// w × d footprint, h tall, front at +z. door: x of the door on the front (or null). wall/roof: colours. win: window piece for the front.
export function kitShell(g, { w, d, h, door = null, wall = 0xf1e4cc, trim = 0x8d8679, win = 'wall-window-square-detailed', side = 'wall-window-square', back = 'wall-window-square' }) {
  onKits(() => {
    const B = lib.building; if (!B) return;
    const floors = Math.max(1, Math.round(h / 3.6)), sy = h / floors / 2.4;
    const put = (name, x, y, z, ry, sx, syy, sz) => { const t = B[name]; if (!t) return null; const o = tint(t.clone(), wall);
      o.position.set(x, y, z); o.rotation.y = ry; o.scale.set(sx, syy, sz); o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); g.add(o); return o; };
    // one side: n segments of a wall piece along it
    let dc = null, dseg = 3;
    const run = (len, place, pick) => { const n = Math.max(1, Math.round(len / 3)), seg = len / n;
      for (let i = 0; i < n; i++) { const c = -len / 2 + seg * (i + 0.5); for (let f = 0; f < floors; f++) place(pick(c, f, seg), c, f * 2.4 * sy, seg / 2); } };
    run(w, (name, c, y, s) => put(name, c, y, d / 2, Math.PI / 2, 1.5, sy, s), (c, f, seg) => { if (f === 0 && door !== null && Math.abs(c - door) <= seg / 2 + 0.001 && dc === null) { dc = c; dseg = seg; return 'wall-doorway-square'; } return win; });
    run(w, (name, c, y, s) => put(name, c, y, -d / 2, -Math.PI / 2, 1.5, sy, s), () => back);
    for (const sx of [-1, 1]) run(d, (name, c, y, s) => put(name, sx * w / 2, y, c, sx > 0 ? 0 : Math.PI, 1.5, sy, s), () => side);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put('column', sx * w / 2, 0, sz * d / 2, 0, 0.9, h / 2.4, 0.9);
    put('roof-flat-center', 0, h, 0, 0, w / 2 + 0.05, 1, d / 2 + 0.05);
    for (const sx of [-1, 1]) put('border-high', sx * (w / 2 - 0.15), h, 0, sx > 0 ? 0 : Math.PI, 1.5, 1, d / 2 + 0.15);
    for (const sz of [-1, 1]) put('border-high', 0, h, sz * (d / 2 - 0.15), sz > 0 ? -Math.PI / 2 : Math.PI / 2, 1.5, 1, w / 2 + 0.15);
    if (dc !== null) put('door-rotate-square-a', dc - 0.45 * dseg / 2, 0, d / 2 + 0.02, Math.PI / 2, 1.5, sy, dseg / 2);
  });
}

// the old hand-made model until the kit loads, then the kit model in its place (fit into the item's w × d footprint)
export function kitSwap(g, parts, fallback) {
  const fb = new THREE.Group(); g.add(fb); fallback(fb);
  onKits(() => {
    const got = parts.map(([k, name, x = 0, z = 0, ry = 0, size]) => { const o = kitModel(k, name, size); if (!o) return null; const w = new THREE.Group(); w.position.set(x, 0, z); w.rotation.y = ry; w.add(o); return w; });
    if (got.some(o => !o)) return;
    g.remove(fb); fb.traverse(c => { if (c.geometry) c.geometry.dispose(); }); got.forEach(o => g.add(o));
  });
}
