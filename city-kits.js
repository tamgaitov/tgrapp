// 3D kits for City: Kenney city kits (buildings, roads, nature, cars).
// Files live in assets/city. loadKits() starts loading once; kitPut() places a model now or as soon as it loads.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

import { MeshoptDecoder } from './vendor/meshopt_decoder.js';

const FILES = { commercial: 'kit-commercial', suburban: 'kit-suburban', roads: 'kit-roads', industrial: 'kit-industrial', building: 'kit-building', furniture: 'kit-furniture',
  pets: 'kit-pets', nature: 'kit-nature', cars: 'kit-cars', home: 'kit-home', town: 'kit-town' };
const lib = {};
let ready = false, started = null;
const queue = [];

// the nature kit comes in teal; these are the natural colours it is shown in
const NATURE = { leafsGreen: 0x6fa544, leafsDark: 0x4f8440, leafsFall: 0xd98a3a, grass: 0x7fb254, woodBark: 0x8a6242, woodBarkDark: 0x6d4a33, woodBirch: 0xe6dcc6, woodInner: 0xd9b98a,
  stone: 0xa9a598, stoneDark: 0x7f7b70, colorRed: 0xd9534a, colorYellow: 0xf2c14b, colorPurple: 0x9b78cf, _defaultMat: 0xf1ece0 };
export function loadKits() {
  if (started) return started;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  started = Promise.all(Object.entries(FILES).map(([k, f]) => loader.loadAsync('./assets/city/kits/' + f.replace('kit-', '') + '.glb').then(g => {
    const m = lib[k] = {}, seen = new Set();
    for (const o of g.scene.children) {
      o.position.set(0, 0, 0);
      o.traverse(c => { if (!c.isMesh) return; c.castShadow = true; c.receiveShadow = true; if (!c.geometry.attributes.normal) c.geometry.computeVertexNormals();
        const mt = c.material; if (!mt || seen.has(mt)) return; seen.add(mt); mt.metalness = 0; mt.roughness = 0.85;
        if (k === 'nature' && NATURE[mt.name]) mt.color.set(NATURE[mt.name]); });
      m[o.name] = o;
    }
  }).catch(e => console.warn('City kit failed', f, e)))).then(() => { ready = true; queue.splice(0).forEach(f => f()); });
  return started;
}
// house and shop colours: the kits share one colour chart, so a new roof and wall colour is a repainted chart
const LOOKS = [
  { roof: 0xb4573a, wall: 0xf3e6cd }, { roof: 0x4c5561, wall: 0xf1efe9 }, { roof: 0x6b4a34, wall: 0xe0c9a2 }, { roof: 0x3d4f68, wall: 0xdfe1e2 },
  { roof: 0x43403f, wall: 0xc08a68 }, { roof: 0x8c4a33, wall: 0xead3b0 }, { roof: 0x5a4636, wall: 0xf5efe2 }, { roof: 0x3a3d42, wall: 0xcdb692 }
];
const lookMats = new Map();
export const nightMats = [];   // house materials whose windows light up in the evening
function chart(map, L) {   // 8 × 4 cells: the roof is cell (0, 1), the walls cell (3, 2), greenery (1, 3)
  const img = map.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0); const cw = cv.width / 8, ch = cv.height / 4;
  const cell = (i, j, col) => { const d = cx.getImageData(i * cw, j * ch, cw, ch), p = d.data; let m = 0; for (let k = 0; k < p.length; k += 4) m += p[k] + p[k + 1] + p[k + 2]; m /= p.length / 4;
    const t = [(col >> 16) & 255, (col >> 8) & 255, col & 255];
    for (let k = 0; k < p.length; k += 4) { const f = (p[k] + p[k + 1] + p[k + 2]) / m; for (let q = 0; q < 3; q++) p[k + q] = Math.min(255, t[q] * f); } cx.putImageData(d, i * cw, j * ch); };
  cell(0, 1, L.roof); cell(3, 2, L.wall); cell(1, 3, 0x6b9a48);
  const t = new THREE.CanvasTexture(cv); t.flipY = map.flipY; t.colorSpace = map.colorSpace; t.magFilter = map.magFilter; t.minFilter = map.minFilter; return t;
}
const glass = new Map();
function glassMap(map) {   // only the window glass, for the evening light: the light blue squares of the chart
  if (glass.has(map.uuid)) return glass.get(map.uuid);
  const img = map.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, cv.width, cv.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const on = p[i + 2] > 170 && p[i + 2] - p[i] > 70 && p[i + 1] > p[i]; p[i] = p[i + 1] = p[i + 2] = on ? 255 : 0; } cx.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.flipY = map.flipY; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = map.magFilter; t.minFilter = map.minFilter; glass.set(map.uuid, t); return t;
}
function skin(o, v) {
  o.traverse(c => { if (!c.isMesh || !c.material.map) return; const key = c.material.uuid + v;
    if (!lookMats.has(key)) { const n = c.material.clone(); n.map = chart(c.material.map, LOOKS[v]); n.emissiveMap = glassMap(c.material.map); n.emissive = new THREE.Color(0xffc877); n.emissiveIntensity = 0; n.userData.keep = true; nightMats.push(n); lookMats.set(key, n); }
    c.material = lookMats.get(key); });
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
// size.look: which house colours to use (0-7); picked from the place when not given
export function kitPut(parent, k, name, x = 0, y = 0, z = 0, ry = 0, size = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  onKits(() => { const o = kitModel(k, name, size); if (!o) return; if (k === 'suburban' || k === 'commercial') skin(o, size.look ?? Math.abs(Math.round(x * 3 + z * 7 + name.length + name.charCodeAt(name.length - 1))) % LOOKS.length); g.add(o); });
  return g;
}

// ---------- recoloured kits: the building kit walls are lavender; repaint them in natural colours ----------
const tints = new Map();
function tintMap(map, col) {
  const key = map.uuid + col; if (tints.has(key)) return tints.get(key);
  const img = map.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0); const d = cx.getImageData(0, 0, cv.width, cv.height), p = d.data;
  const tr = (col >> 16) & 255, tg = (col >> 8) & 255, tb = col & 255;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx < 40 || b !== mx || (mx - mn) / mx > 0.32 || (mx - mn) / mx < 0.08 || b - r < 12 || g > b - 8) continue;   // only the greyish lavender wall shades
    const k = Math.min(1.15, (r + g + b) / 560);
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
    const got = parts.map(([k, name, x = 0, z = 0, ry = 0, size, y = 0]) => { const o = kitModel(k, name, size); if (!o) return null; const w = new THREE.Group(); w.position.set(x, y, z); w.rotation.y = ry; w.add(o); return w; });
    if (got.some(o => !o)) return;
    g.remove(fb); fb.traverse(c => { if (c.geometry) c.geometry.dispose(); }); got.forEach(o => g.add(o));
  });
}

// ---------- drivable cars from the car kit: painted body, wheels that spin about their axle ----------
let texData = null;
function texels(map) {   // the colormap's pixels, to find a car's body colour
  if (texData && texData.map === map) return texData;
  const img = map.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0); texData = { map, w: img.width, h: img.height, d: cx.getImageData(0, 0, img.width, img.height).data }; return texData;
}
function bodyColour(mesh, T) {   // the most used saturated colour under the body's UVs
  const uv = mesh.geometry.attributes.uv, cnt = new Map(); if (!uv) return null;
  for (let i = 0; i < uv.count; i++) {
    const x = Math.min(T.w - 1, Math.max(0, Math.floor(uv.getX(i) * T.w))), y = Math.min(T.h - 1, Math.max(0, Math.floor(uv.getY(i) * T.h))), o = (y * T.w + x) * 4;
    const r = T.d[o], g = T.d[o + 1], b = T.d[o + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 50 || (mx - mn) < 40) continue;
    const k = (r << 16) | (g << 8) | b; cnt.set(k, (cnt.get(k) || 0) + 1);
  }
  let best = null, n = 0; for (const [k, v] of cnt) if (v > n) { n = v; best = k; } return best;
}
const paints = new Map();
function paintMat(mat, from, to) {
  const key = mat.uuid + ':' + from + ':' + to; if (paints.has(key)) return paints.get(key);
  const T = texels(mat.map), cv = document.createElement('canvas'); cv.width = T.w; cv.height = T.h;
  const cx = cv.getContext('2d'), id = cx.createImageData(T.w, T.h), p = id.data; p.set(T.d);
  const fr = (from >> 16) & 255, fg = (from >> 8) & 255, fb = from & 255, tr = (to >> 16) & 255, tg = (to >> 8) & 255, tb = to & 255;
  for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - fr) + Math.abs(p[i + 1] - fg) + Math.abs(p[i + 2] - fb) < 60) {
    const k = (p[i] + p[i + 1] + p[i + 2]) / Math.max(1, fr + fg + fb); p[i] = Math.min(255, tr * k); p[i + 1] = Math.min(255, tg * k); p[i + 2] = Math.min(255, tb * k);
  }
  cx.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.flipY = mat.map.flipY; t.colorSpace = mat.map.colorSpace; t.magFilter = mat.map.magFilter; t.minFilter = mat.map.minFilter;
  const m = mat.clone(); m.map = t; m.side = THREE.FrontSide; paints.set(key, m); return m;
}
// a kit car along +x (front), length L and width W; paint: body colour or null. Returns the wheel pivots (spin with rotation.y) or null.
export function kitCar(g, name, L, W, paint) {
  const t = lib.cars && lib.cars[name]; if (!t) return null;
  const o = kitModel('cars', name, { fit: [W, L] }); if (!o) return null;
  const wrap = new THREE.Group(); wrap.rotation.y = Math.PI / 2; wrap.add(o); g.add(wrap);
  const wheels = [];
  o.updateMatrixWorld(true);
  const ws = []; o.traverse(c => { if (/wheel-(front|back)-/.test(c.name) && !/wheel/.test(c.parent.name)) ws.push(c); });
  for (const w of ws) {   // a pivot whose local y is the wheel's axle (kit x), so rotation.y spins it like the hand-made wheels
    const pv = new THREE.Group(); pv.rotation.order = 'ZYX'; pv.rotation.z = Math.PI / 2; const steer = new THREE.Group(); steer.position.copy(w.position); w.parent.add(steer); steer.add(pv); if (/front/.test(w.name)) pv.userData.steer = steer;
    const inner = new THREE.Group(); inner.rotation.z = -Math.PI / 2; pv.add(inner); w.position.set(0, 0, 0); inner.add(w); wheels.push(pv);
  }
  o.traverse(c => { if (!c.isMesh || /wheel/.test(c.name) || /wheel/.test(c.parent.name)) return; const m = [].concat(c.material)[0]; if (!m.map) return;
    if (paint == null) { const n = m.clone(); n.side = THREE.FrontSide; c.material = n; return; }
    const from = bodyColour(c, texels(m.map)); if (from != null) c.material = paintMat(m, from, paint); });
  return wheels;
}
// ---------- one mesh instead of hundreds ----------
// Merges everything under root by material (and by map square when cell is set). Plain colours become vertex colours, so a whole street is a few draws.
// Objects with userData.dyn, and everything inside them, are left alone.
const flatMats = new Map();
const flatMat = m => { const k = (m.flatShading ? 1 : 0) + ':' + m.side; if (!flatMats.has(k)) flatMats.set(k, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: m.flatShading, roughness: 0.85, side: m.side })); return flatMats.get(k); };
const isPlain = m => m.isMeshStandardMaterial && !m.map && !m.transparent && !m.userData.keep && !m.vertexColors && !(m.emissive && m.emissive.getHex() && m.emissiveIntensity);
export function bake(root, cell = 0) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M4 = new THREE.Matrix4(), N3 = new THREE.Matrix3(), v = new THREE.Vector3(), groups = new Map(), gone = [];
  (function walk(o) {
    if (o !== root && o.userData.dyn) return;
    if (o.isMesh && !Array.isArray(o.material) && o.visible && !o.isSkinnedMesh) {
      M4.multiplyMatrices(inv, o.matrixWorld);
      const plain = isPlain(o.material), mat = plain ? flatMat(o.material) : o.material, e = M4.elements;
      const key = mat.uuid + (cell ? ':' + Math.floor(e[12] / cell) + ':' + Math.floor(e[14] / cell) : '') + (o.castShadow ? 's' : '') + (o.renderOrder || '');
      if (!groups.has(key)) groups.set(key, { mat, plain, cast: o.castShadow, order: o.renderOrder, list: [], nv: 0, ni: 0 });
      const G = groups.get(key), geo = o.geometry, n = geo.attributes.position.count;
      G.list.push([geo, M4.clone(), o.material.color, geo.attributes.color]); G.nv += n; G.ni += geo.index ? geo.index.count : n; gone.push(o);
    }
    for (const c of o.children) walk(c);
  })(root);
  const out = [];
  for (const G of groups.values()) {
    const pos = new Float32Array(G.nv * 3), nor = new Int8Array(G.nv * 4), uv = G.mat.map ? new Float32Array(G.nv * 2) : null, col = G.mat.vertexColors ? new Float32Array(G.nv * 3) : null;
    const idx = G.nv > 65535 ? new Uint32Array(G.ni) : new Uint16Array(G.ni); let vo = 0, io = 0;
    for (const [geo, m, c, vc] of G.list) {
      const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, n = P.count, flip = m.determinant() < 0; N3.getNormalMatrix(m);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m); const a = (vo + i) * 3; pos[a] = v.x; pos[a + 1] = v.y; pos[a + 2] = v.z;
        if (N) { v.fromBufferAttribute(N, i).applyMatrix3(N3).normalize(); const b = (vo + i) * 4; nor[b] = v.x * 127; nor[b + 1] = v.y * 127; nor[b + 2] = v.z * 127; }
        if (uv && U) { uv[(vo + i) * 2] = U.getX(i); uv[(vo + i) * 2 + 1] = U.getY(i); }
        if (col) { const q = !G.plain && vc; col[a] = q ? vc.getX(i) : c.r; col[a + 1] = q ? vc.getY(i) : c.g; col[a + 2] = q ? vc.getZ(i) : c.b; }
      }
      const I = geo.index, k = I ? I.count : n; for (let i = 0; i < k; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, d = I ? I.getX(i + 2) : i + 2; idx[io++] = vo + a; idx[io++] = vo + (flip ? d : b); idx[io++] = vo + (flip ? b : d); }
      vo += n;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
    if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const mesh = new THREE.Mesh(g, G.mat); mesh.castShadow = G.cast; mesh.receiveShadow = true; mesh.renderOrder = G.order; mesh.userData.baked = true; out.push(mesh);
  }
  for (const o of gone) o.removeFromParent();
  (function prune(o) { for (const c of [...o.children]) if (!c.userData.dyn) { prune(c); if (!c.children.length && !c.isMesh && !c.isLight && !c.isSprite && !c.isPoints && !c.name) c.removeFromParent(); } })(root);
  out.forEach(m => root.add(m));
  return root;
}
// a drivable or passing car as few meshes: the body in one, the wheels apart so they turn
export function bakeCar(g, wheels) { for (const w of wheels) { w.userData.dyn = true; bake(w); } bake(g); return g; }

export function hasKit(k, name) { return !!(lib[k] && lib[k][name]); }
