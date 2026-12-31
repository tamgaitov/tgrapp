// Building blocks shared by every place: one grainy vertex-coloured material, boxes, rods, glows, and merging into a few meshes.
import * as THREE from 'three';
import { canvas, toTex, grainy, mat } from './tex.js';
import { weathered } from './env.js';

const grain = toTex(grainy(64, 64, [226, 226, 230], { grain: 26, stain: 26, cells: 4, seed: 77 }));
export const SOLID = new THREE.MeshLambertMaterial({ map: grain, vertexColors: true, flatShading: true });
export const TWO = new THREE.MeshLambertMaterial({ map: grain, vertexColors: true, flatShading: true, side: THREE.DoubleSide });
weathered(SOLID); weathered(TWO);
export const LEAF = weathered(new THREE.MeshLambertMaterial({ map: grain, vertexColors: true, flatShading: true }), 1, 'leaf'), HILL = weathered(new THREE.MeshLambertMaterial({ map: grain, vertexColors: true, flatShading: true }), 1, 'hill');
export const LIT = new THREE.MeshBasicMaterial({ vertexColors: true });
const C = new THREE.Color();
export function paint(geo, color) {   // colour in the vertices, grain laid on by the side a face looks to
  if (geo.index && !geo.userData.keep) geo = geo.toNonIndexed(); geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2); C.set(color);
  for (let i = 0; i < p.count; i++) { c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i)), X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), q = y >= x && y >= z ? [X, Z] : x > z ? [Z, Y] : [X, Y]; uv[i * 2] = q[0] * 0.8; uv[i * 2 + 1] = q[1] * 0.8; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
// m: a colour number, or a material (then the shape keeps its own uv)
export function mesh(geo, m, p) { const o = typeof m === 'number' ? new THREE.Mesh(paint(geo, m), SOLID) : new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; }
export const box = (w, h, d, m, x, y, z, p) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m, p); o.position.set(x, y, z); return o; };
export const cyl = (a, b, h, m, x, y, z, p, seg = 8) => { const o = mesh(new THREE.CylinderGeometry(a, b, h, seg), m, p); o.position.set(x, y, z); return o; };
export const rod = (a, b, r, m, p, seg = 5) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), o = mesh(new THREE.CylinderGeometry(r, r, D.length(), seg), m, p); o.position.copy(A).addScaledVector(D, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()); return o; };
export const grp = (x, y, z, ry, p) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; p.add(g); return g; };
export const lit = (w, h, d, c, x, y, z, p) => { const o = mesh(new THREE.BoxGeometry(w, h, d), c, p); o.material = LIT; o.castShadow = false; o.position.set(x, y, z); return o; };
export const plane = (w, h, m, x, y, z, rx, ry, p) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, p); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.castShadow = false; return o; };
export const dyn = o => { o.userData.dyn = true; return o; };
const glows = {};
export function glow(rgb, size, x, y, z, p, op = 0.5) {
  const t = glows[rgb] ||= toTex(canvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},.9)`); q.addColorStop(0.25, `rgba(${rgb},.35)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); })); t.magFilter = THREE.LinearFilter;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(size, size, 1); s.position.set(x, y, z); p.add(s); return s;
}
export function pool(rgb, size, x, y, z, p, op = 0.5) { const s = glow(rgb, 1, 0, 0, 0, p, 1), m = new THREE.MeshBasicMaterial({ map: s.material.map, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 }); p.remove(s); const o = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); dyn(o); p.add(o); return o; }
export const sign = (w, h, text, o = {}) => { const k = o.px || 28, c = canvas(Math.round(w * k), Math.round(h * k), (g, W, H) => { g.fillStyle = o.bg || '#20242c'; g.fillRect(0, 0, W, H); if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = 2; g.strokeRect(2, 2, W - 4, H - 4); } g.fillStyle = o.fg || '#fff'; let s = H * 0.74; g.textAlign = 'center'; g.textBaseline = 'middle'; do { g.font = `bold ${s}px "Arial Narrow",Arial,sans-serif`; s -= 1; } while (g.measureText(text).width > W * 0.92 && s > 5); g.fillText(text, W / 2, H * 0.54); }); return o.lit === false ? mat(toTex(c)) : new THREE.MeshBasicMaterial({ map: toTex(c) }); };
// invisible, but light can't pass it
const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export const ghost = (x0, y0, z0, x1, y1, z1, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), GHOST); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = true; dyn(o); p.add(o); return o; };

// everything still under root becomes one mesh per material (and per map square)
export function bake(root, cell = 0) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), groups = new Map(), gone = [];
  (function walk(o) { if (o !== root && o.userData.dyn) return;
    if (o.isMesh && !Array.isArray(o.material)) { M.multiplyMatrices(inv, o.matrixWorld); const e = M.elements, key = o.material.uuid + (o.castShadow ? 's' : '') + (cell ? ':' + Math.floor(e[12] / cell) + ':' + Math.floor(e[14] / cell) : ''); if (!groups.has(key)) groups.set(key, { m: o.material, s: o.castShadow, r: o.receiveShadow, list: [], n: 0 }); const g = groups.get(key), geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; g.list.push([geo, M.clone()]); g.n += geo.attributes.position.count; gone.push(o); }
    for (const c of o.children) walk(c); })(root);
  const out = []; for (const g of groups.values()) {
    const col = g.m.vertexColors, P = new Float32Array(g.n * 3), Q = new Float32Array(g.n * 3), U = new Float32Array(g.n * 2), K = col ? new Float32Array(g.n * 3) : null; let i = 0;
    for (const [geo, m] of g.list) { const a = geo.attributes; N.getNormalMatrix(m); for (let j = 0; j < a.position.count; j++, i++) { v.fromBufferAttribute(a.position, j).applyMatrix4(m).toArray(P, i * 3); v.fromBufferAttribute(a.normal, j).applyMatrix3(N).normalize().toArray(Q, i * 3); if (a.uv) { U[i * 2] = a.uv.getX(j); U[i * 2 + 1] = a.uv.getY(j); } if (K) { K[i * 3] = a.color.getX(j); K[i * 3 + 1] = a.color.getY(j); K[i * 3 + 2] = a.color.getZ(j); } } geo.dispose(); }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); b.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (K) b.setAttribute('color', new THREE.BufferAttribute(K, 3)); const o = new THREE.Mesh(b, g.m); o.castShadow = g.s; o.receiveShadow = g.r; out.push(o); }
  for (const o of gone) o.removeFromParent(); (function prune(o) { for (const c of [...o.children]) if (!c.userData.dyn && c.type === 'Group') { prune(c); if (!c.children.length) c.removeFromParent(); } })(root); out.forEach(o => root.add(o)); return root;
}
