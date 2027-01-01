// The hero: one skeleton, a few skinned low-poly shells (skin, T-shirt, trousers, hair) and poses worked out in code.
// Pose = numbers (foot targets, arm angles, lean). States are mixed as numbers, then the legs are solved so that feet reach their targets.
import * as THREE from 'three';
import { rng, toTex, grainy, mat, noise } from './tex.js';
import { makeHead, TALL, facet } from './head.js';
import { W, START, SKINS } from './wear.js';

const HIP = 0.93, KNEE = 0.5, ANK = 0.085, L1 = HIP - KNEE, L2 = KNEE - ANK;
const BONES = [ // name, parent, x, y, z (metres, standing)
  ['hips', null, 0, 0.95, 0], ['spine', 'hips', 0, 1.1, 0], ['chest', 'spine', 0, 1.28, 0], ['neck', 'chest', 0, 1.49, -0.005], ['head', 'neck', 0, 1.575, 0.005],
  ['uaL', 'chest', 0.185, 1.425, 0], ['faL', 'uaL', 0.235, 1.15, 0], ['haL', 'faL', 0.253, 0.9, 0], ['uaR', 'chest', -0.185, 1.425, 0], ['faR', 'uaR', -0.235, 1.15, 0], ['haR', 'faR', -0.253, 0.9, 0],
  ['thL', 'hips', 0.092, HIP, 0], ['shL', 'thL', 0.092, KNEE, 0], ['ftL', 'shL', 0.092, ANK, 0], ['thR', 'hips', -0.092, HIP, 0], ['shR', 'thR', -0.092, KNEE, 0], ['ftR', 'shR', -0.092, ANK, 0]
];
for (const [q, m] of [['L', 1], ['R', -1]]) BONES.push(['fi' + q, 'ha' + q, m * 0.252, 0.82, 0.02], ['fk' + q, 'ha' + q, m * 0.252, 0.82, -0.015]);   // two pairs of fingers
const IDX = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

// a tube through rings [y, x, z, rx, rz, bone, bone2, share of bone2]; its vertices follow the bones
function shell(tubes, seg = 8) {
  const pos = [], uv = [], si = [], sw = [], idx = [], seams = [];
  for (const { rings, seg: s = seg, cap0, cap1, jit = 0.11, seed = 3, pow = 1 } of tubes) {
    const r = rng(seed), base = pos.length / 3, n = s + 1;
    rings.forEach(([y, x, z, rx, rz, b, b2, k = 0], j) => {
      const js = Array.from({ length: s }, () => 1 + (r() - 0.5) * jit);
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) / s * Math.PI * 2 - Math.PI, sn = Math.sin(a), cs = Math.cos(a), q = js[i % s], e = v => Math.sign(v) * Math.abs(v) ** pow;
        pos.push(x + e(sn) * rx * q, y + (j && j < rings.length - 1 ? (js[(i + 3) % s] - 1) * 0.12 : 0), z + e(cs) * rz * q); uv.push(i / s, y * 1.2); si.push(IDX[b], IDX[b2 || b], 0, 0); sw.push(1 - k, k, 0, 0);
      }
    });
    rings.forEach((_, j) => seams.push([base + j * n, base + j * n + s]));
    const up = rings[1][0] > rings[0][0];
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < s; i++) { const a = base + j * n + i, b = a + 1, c = a + n, d = c + 1; (i + j) % 2 ? (up ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d)) : (up ? idx.push(a, b, d, a, d, c) : idx.push(a, d, b, a, c, d)); }
    for (const [on, j] of [[cap0, 0], [cap1, rings.length - 1]]) if (on) {
      const [y, x, z, , , b, b2, k = 0] = rings[j], c = pos.length / 3; pos.push(x, y + (on === true ? 0 : on), z); uv.push(0.5, y * 1.2); si.push(IDX[b], IDX[b2 || b], 0, 0); sw.push(1 - k, k, 0, 0);
      for (let i = 0; i < s; i++) { const a = base + j * n + i; ((j === 0) === up) ? idx.push(a + 1, a, c) : idx.push(a, a + 1, c); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal, v = new THREE.Vector3(); for (const [a, b] of seams) { v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return g;
}

// creases of the cloth: soft slanting ridges, light on one side and dark on the other
const nA = noise(51, 5), nB = noise(52, 8), fold = (u, v) => { const a = nA(u, v), w = nB(u, v), t = Math.sin((v * 3 + u * 2 + a * 1.5) * Math.PI * 2), q = Math.sin((v * 2 - u * 3 + w * 1.1) * Math.PI * 2); return 0.97 + 0.085 * t * Math.max(0, w - 0.25) + 0.06 * q * Math.max(0, a - 0.35); };
const FO = {}, folds = (rx, ry) => FO[rx + '_' + ry] ||= Float32Array.from({ length: 16384 }, (_, i) => fold((i % 128) / 128 * rx, (i >> 7) / 128 * ry));
export const LOOK = { skin: 1, eyes: 0, hair: 'short', hairc: 0, beard: 'stubble' };
export function makeHero(outfit = START, look = LOOK) {
  const root = new THREE.Group(), B = {}, list = [];
  for (const [n, p, x, y, z] of BONES) { const b = new THREE.Bone(); b.name = n; const q = p && BONES[IDX[p]]; b.position.set(x - (q ? q[2] : 0), y - (q ? q[3] : 0), z - (q ? q[4] : 0)); (p ? B[p] : root).add(b); B[n] = b; list.push(b); }
  root.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(list), I = new THREE.Matrix4();
  const add = (g, m) => { const s = new THREE.SkinnedMesh(facet(g, m), m); s.bind(skel, I); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; root.add(s); return s; };
  const fix = (bone, geo, m, x, y, z) => { const o = new THREE.Mesh(facet(geo, m), m); const b = BONES[IDX[bone]]; o.position.set(x - b[2], y - b[3], z - b[4]); o.castShadow = o.receiveShadow = true; B[bone].add(o); return o; };

  const soft = t => t;   // pixels stay visible
  const tx = (c, o = {}, rx = 1, ry = 1, fo = folds(rx, ry)) => mat(soft(toTex(grainy(o.px || 128, o.px || 128, c, { stain: 12, seed: 9, ...o, grain: Math.min(15, 6 + (o.grain ?? 9) * 0.5), f: (u, v, p, r) => { p = (o.f && o.f(u, v, p, r)) || p; const k = fo[(v * 128 | 0) * 128 + (u * 128 | 0)]; return [p[0] * k, p[1] * k, p[2] * k]; } }), rx, ry)));
  // patterns; the body texture runs once round the waist (0.5 = front) and by height
  const PAT = { stripes: c2 => ({ f: (u, v, p) => v * 9 % 1 < 0.42 ? c2.map((q, i) => q + (p[1] % 9) - 4) : p }), plaid: () => ({ f: (u, v, p) => { const a = u * 4 % 1 < 0.45, b = v * 6 % 1 < 0.45, k = a && b ? 0.42 : a || b ? 0.72 : 1.12, l = Math.abs(u * 4 % 1 - 0.7) < 0.05 || Math.abs(v * 6 % 1 - 0.7) < 0.05 ? 46 : 0; return p.map(q => q * k + l); } }),
    camo: () => { const n = noise(33, 5), m = noise(34, 7); return { f: (u, v, p) => n(u, v) > 0.58 ? [52, 56, 40] : m(u, v) > 0.6 ? [122, 112, 78] : p }; }, denim: () => ({ grain: 20, stain: 30, f: (u, v, p) => { const k = Math.sin((u + v) * 200) * 5; return [p[0] + k, p[1] + k, p[2] + k]; } }) };
  const side = s => s > 0 ? ['uaL', 'faL', 'haL'] : ['uaR', 'faR', 'haR'], legB = s => s > 0 ? ['thL', 'shL', 'ftL'] : ['thR', 'shR', 'ftR'];
  let worn = [], base = [], skin, skinS;
  const keep = o => { worn.push(o); return o; };
  const sleeve = (s, e = 0) => ({ seg: 11, seed: 30 + s, rings: [[1.456 + e * 0.4, s * 0.11, -0.002, 0.0276 + e, 0.0502 + e, 'chest'], [1.433 + e * 0.4, s * 0.171, 0, 0.0405 + e, 0.0558 + e, 'chest', side(s)[0], 0.5], [1.385, s * 0.205, 0, 0.0488 + e, 0.0586 + e, side(s)[0]], [1.3, s * 0.219, 0, 0.0524 + e, 0.0605 + e, side(s)[0]], [1.215, s * 0.229, 0, 0.0561 + e, 0.0632 + e, side(s)[0]]] });
  const longArm = (s, e = 0) => { const [u, f, h] = side(s), a = sleeve(s, e); a.rings.pop(); a.rings.push([1.22, s * 0.229, 0, 0.0489 + e, 0.0536 + e, u], [1.15, s * 0.235, 0, 0.0451 + e, 0.0489 + e, u, f, 0.5], [1.07, s * 0.241, 0.002, 0.0451 + e, 0.0489 + e, f], [0.98, s * 0.247, 0.002, 0.0414 + e, 0.0451 + e, f], [0.915, s * 0.251, 0.002, 0.042 + e * 0.6, 0.046 + e * 0.6, f], [0.895, s * 0.252, 0.002, 0.031, 0.037, f, h, 0.4]); return a; };
  const torso = (e = 0, hem = 0.885, neck = 0) => ({ seg: 16, seed: 4, jit: 0.07, pow: 0.9, rings: [[hem, 0, 0, 0.178 + e, 0.134 + e, 'hips'], [0.985, 0, 0, 0.168 + e, 0.124 + e, 'hips', 'spine', 0.3], [1.09, 0, 0, 0.16 + e, 0.116 + e, 'spine'], [1.19, 0, 0.003, 0.162 + e, 0.115 + e, 'spine', 'chest', 0.6],
    [1.285, 0, 0.004, 0.169 + e, 0.117 + e, 'chest'], [1.355, 0, 0.003, 0.17 + e, 0.114 + e, 'chest'], [1.405, 0, -0.001, 0.163 + e, 0.104 + e, 'chest'], [1.443, 0, -0.005, 0.137 + e * 0.6, 0.092 + e, 'chest'], [1.472, 0, -0.008, 0.101 + e * 0.5, 0.08 + e * 0.6, 'chest'], [1.494 + neck, 0, -0.01, 0.075 + e * 0.4, 0.071 + e * 0.4, 'chest', 'neck', 0.3]] });
  const lump = (bone, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { if ((bone === 'chest' || bone === 'spine') && z > 0.12 && z < 0.16) z += 0.004; const o = keep(fix(bone, geo, typeof m === 'number' ? new THREE.MeshLambertMaterial({ color: m }) : m, x, y, z)); o.rotation.set(rx, ry, rz); return o; };
  const BX = (...a) => new THREE.BoxGeometry(...a);
  const TOPS = {
    tee(w) { const m = tx(w.c, w.tex ? PAT[w.tex](w.c2) : {}, 2, 2); m.side = THREE.DoubleSide; keep(add(shell([torso(), sleeve(1), sleeve(-1)]), m)); },
    tank(w) { const m = tx(w.c); m.side = THREE.DoubleSide; const t = torso(); t.rings = t.rings.slice(0, 6); t.rings.push([1.43, 0, 0, 0.135, 0.1, 'chest'], [1.445, 0, 0, 0.104, 0.09, 'chest']); keep(add(shell([t]), m)); keep(add(shell([{ seg: 18, pow: 0.86, rings: [[1.35, 0, 0, 0.17, 0.108, 'chest'], [1.412, 0, 0, 0.162, 0.098, 'chest'], [1.452, 0, -0.005, 0.134, 0.085, 'chest'], [1.478, 0, -0.01, 0.084, 0.072, 'chest', 'neck', 0.3]] }, ...[1, -1].map(s => { const a = sleeve(s, -0.012); a.rings = a.rings.slice(0, 4); return a; })]), skin)); },
    long(w) { const o = w.tex ? PAT[w.tex](w.c2) : {}, m = tx(w.c, o, 1, w.tex === 'plaid' ? 2 : 1), a = tx(w.tex ? w.c : w.c2 || w.c, o, 1, w.tex === 'plaid' ? 2 : 1); m.side = a.side = THREE.DoubleSide; keep(add(shell([torso(0.004)]), m)); keep(add(shell([longArm(1), longArm(-1)]), a)); if (w.tex === 'plaid') lump('chest', BX(0.02, 0.5, 0.006), 0x4a1d1d, 0, 1.2, 0.132); },
    hoodie(w) { const m = tx(w.c, { grain: 14 }, 2, 2); m.side = THREE.DoubleSide; keep(add(shell([torso(0.016, 0.875), longArm(1, 0.01), longArm(-1, 0.01), { seg: 14, seed: 8, rings: [[1.4, 0, -0.1, 0.08, 0.034, 'chest'], [1.45, 0, -0.085, 0.118, 0.064, 'chest'], [1.505, 0, -0.06, 0.122, 0.082, 'chest'], [1.54, 0, -0.045, 0.098, 0.074, 'chest'], [1.5, 0, -0.03, 0.082, 0.072, 'chest']] }]), m)); lump('spine', BX(0.2, 0.11, 0.02), m, 0, 1.03, 0.135, 0.02); for (const s of [-1, 1]) lump('chest', BX(0.008, 0.13, 0.008), 0xc9c6bc, s * 0.035, 1.39, 0.135, 0.12); },
    // open jackets: the shirt shows down the middle
    jacket(w) { const m = tx(w.c, { grain: 12, stain: 20, f: (u, v, p) => { const d = Math.abs(u - 0.5); return d < 0.055 ? w.c2 : d < 0.068 ? p.map(q => q * 0.5) : p; } }), a = tx(w.c, { grain: 12, stain: 20 }); m.side = a.side = THREE.DoubleSide; keep(add(shell([torso(0.016, 0.9)]), m)); keep(add(shell([longArm(1, 0.009), longArm(-1, 0.009), { seg: 10, rings: [[1.455, 0, -0.012, 0.13, 0.1, 'chest'], [1.52, 0, -0.016, 0.1, 0.092, 'chest']] }]), a)); for (const s of [-1, 1]) lump('chest', BX(0.06, 0.05, 0.01), a, s * 0.09, 1.31, 0.138, 0, s * 0.35); },
    puffer(w) { const m = tx(w.c, { grain: 8, f: (u, v, p) => { const k = Math.abs(u - 0.5) < 0.008 ? 0.4 : 1; return p.map(q => q * k); } }); m.side = THREE.DoubleSide; const puff = t => { const r = []; t.rings.forEach((q, i) => { if (i) { const o = t.rings[i - 1]; r.push(q.map((v, k) => typeof v === 'number' && k < 5 ? (v + o[k]) / 2 - (k > 2 ? 0.013 : 0) : v)); } r.push(q); }); t.rings = r; return t; }; keep(add(shell([puff(torso(0.036, 0.885, 0.035)), puff(longArm(1, 0.022)), puff(longArm(-1, 0.022))]), m)); },
    suit(w) { const m = tx(w.c, { px: 256, grain: 6, stain: 8, f: (u, v, p) => { const d = Math.abs(u - 0.5), y = (1 - v) / 1.2 + (v < 0.2 ? 0.8333 : 0.8333), k = Math.max(0, (y - 1.17) / 0.32); return y > 1.17 && d < 0.085 * k ? (d < 0.016 ? w.c2 : [204, 202, 196]) : y > 1.13 && d < 0.085 * k + 0.028 ? p.map(q => q * 0.72) : d < 0.006 ? p.map(q => q * 0.6) : p; } }), a = tx(w.c, { grain: 6, stain: 8 }); m.side = a.side = THREE.DoubleSide; keep(add(shell([torso(0.013, 0.84)]), m)); keep(add(shell([longArm(1, 0.004), longArm(-1, 0.004)]), a)); keep(add(shell([{ seg: 10, rings: [[1.47, 0, -0.01, 0.085, 0.079, 'chest'], [1.522, 0, -0.012, 0.07, 0.07, 'neck']] }]), tx([204, 202, 196], {}, 1, 1))); }
  };
  const pelvis = { seg: 14, pow: 0.86, rings: [[1.0, 0, 0, 0.145, 0.104, 'hips'], [0.93, 0, 0, 0.162, 0.114, 'hips'], [0.86, 0, 0, 0.158, 0.116, 'hips'], [0.81, 0, 0, 0.09, 0.08, 'hips']] };
  const LEG = { sweat: [[0.8, 0.089, 0.104], [0.68, 0.081, 0.093], [0.57, 0.075, 0.084, 0.12], [0.5, 0.072, 0.08, 0.5], [0.43, 0.071, 0.081], [0.31, 0.069, 0.08], [0.19, 0.066, 0.076], [0.125, 0.064, 0.074], [0.09, 0.046, 0.054, 0.4, 1]], jeans: [[0.8, 0.086, 0.1], [0.68, 0.077, 0.088], [0.57, 0.069, 0.078, 0.12], [0.5, 0.065, 0.074, 0.5], [0.43, 0.064, 0.074], [0.31, 0.062, 0.072], [0.19, 0.062, 0.072], [0.085, 0.065, 0.078]],
    shorts: [[0.8, 0.092, 0.107], [0.68, 0.092, 0.104], [0.58, 0.093, 0.104], [0.545, 0.094, 0.105]], skin: [[0.68, 0.068, 0.078], [0.57, 0.058, 0.066, 0.12], [0.5, 0.052, 0.058, 0.5], [0.42, 0.053, 0.064], [0.33, 0.054, 0.066], [0.2, 0.038, 0.044], [0.1, 0.032, 0.038], [0.07, 0.034, 0.04, 0.5, 1]] };
  const leg = (s, k) => { const [t, h, f] = legB(s), x = s * 0.092, top = k === 'skin' ? [[0.78, x, 0, 0.074, 0.088, t]] : [[0.96, x * 0.8, 0, 0.06, 0.09, 'hips'], [0.89, x * 0.96, 0, 0.078, 0.104, 'hips', t, 0.5]]; return { seg: 12, seed: 50 + s, rings: [...top, ...LEG[k].map(([y, a, b, q, ft]) => q ? [y, x, 0.001, a, b, ft ? h : t, ft ? f : h, q] : [y, x, 0, a + 0.001, b + 0.001, y > 0.5 ? t : h])] }; };
  const foot = (g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = (z + 0.13) / 0.26; if (y > 0) y *= t > 0.55 ? 1 - (t - 0.55) * 1.5 : 1.05; x *= t < 0.1 ? 0.7 : t > 0.95 ? 0.62 : 0.9 + 0.22 * Math.sin(t * 3); if (y < -0.02 && (t > 0.95 || t < 0.05)) y += 0.012; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; })(BX(0.082, 0.08, 0.26, 2, 2, 5));
  const HATS = {
    cap(w, h) { const m = tx(rgb(w.c), {}, 1, 1); dome(h, m, 0.086, 0.088, 0.108, 1.738); const b = new THREE.CylinderGeometry(0.084, 0.084, 0.01, 14, 1, false, -Math.PI / 2, Math.PI); put(h, b, m, 0, 1.745, 0.07, 0.12, 0, 0, [0.95, 1, 1.05]); put(h, new THREE.SphereGeometry(0.01, 6, 4), m, 0, 1.828, -0.006); },
    beanie(w, h) { const m = tx(rgb(w.c), { grain: 20, f: (u, v, p) => { const k = Math.sin(u * 125) * 12; return p.map(q => q + k); } }); dome(h, m, 0.089, 0.108, 0.112, 1.73); put(h, new THREE.CylinderGeometry(0.0915, 0.0925, 0.04, 14, 1, true), m, 0, 1.728, -0.006, 0.06, 0, 0, [1, 1, 1.24], 1); },
    bucket(w, h) { const m = tx(rgb(w.c)); m.side = THREE.DoubleSide; put(h, new THREE.CylinderGeometry(0.078, 0.092, 0.085, 12), m, 0, 1.79, -0.006, 0, 0, 0, [1, 1, 1.18]); put(h, new THREE.CylinderGeometry(0.093, 0.142, 0.05, 14, 1, true), m, 0, 1.727, -0.004, 0, 0, 0, [1, 1, 1.15]); },
    ushanka(w, h) { const f = tx(rgb(w.c), { grain: 40, stain: 30 }), m = tx([70, 74, 60]); dome(h, m, 0.092, 0.1, 0.114, 1.755); put(h, new THREE.CylinderGeometry(0.103, 0.1, 0.062, 12), f, 0, 1.752, -0.006, 0.05, 0, 0, [1, 1, 1.2]); for (const s of [-1, 1]) put(h, BX(0.026, 0.12, 0.075), f, s * 0.094, 1.67, -0.01, 0, 0, s * 0.1); },
  }, ACC = {
    glasses(w, h) { for (const s of [-1, 1]) { put(h, new THREE.TorusGeometry(0.0185, 0.0024, 5, 12), w.c, s * 0.029, 1.681, 0.0945, 0, s * 0.22, 0, [1.12, 0.92, 1]); put(h, BX(0.003, 0.005, 0.088), w.c, s * 0.0752, 1.687, 0.033); put(h, BX(0.032, 0.004, 0.004), w.c, s * 0.0628, 1.687, 0.0845, 0, s * 0.62); } put(h, BX(0.018, 0.004, 0.004), w.c, 0, 1.685, 0.0995); },
    shades(w, h) { const m = new THREE.MeshPhongMaterial({ color: 0x0c0d12, shininess: 90, specular: 0x8899aa }); for (const s of [-1, 1]) { put(h, BX(0.045, 0.029, 0.007), m, s * 0.029, 1.68, 0.0965, -0.08, s * 0.24); put(h, BX(0.003, 0.007, 0.088), w.c, s * 0.0752, 1.688, 0.033); put(h, BX(0.03, 0.006, 0.004), w.c, s * 0.0632, 1.689, 0.0845, 0, s * 0.62); } put(h, BX(0.02, 0.006, 0.005), w.c, 0, 1.688, 0.1005); },
    phones(w, h) { put(h, new THREE.TorusGeometry(0.096, 0.0075, 5, 14, Math.PI), w.c, 0, 1.715, -0.008, 0, 0, 0, [1, 1.28, 1.6]); for (const s of [-1, 1]) { put(h, new THREE.CylinderGeometry(0.034, 0.034, 0.026, 10), w.c, s * 0.096, 1.678, -0.008, 0, 0, Math.PI / 2); put(h, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 10), 0x9c342e, s * 0.111, 1.678, -0.008, 0, 0, Math.PI / 2); } },
    chain(w) { const m = new THREE.MeshPhongMaterial({ color: w.c, shininess: 60, specular: 0xffe6a0 }), n = 22; for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * 2.7, x = Math.sin(a) * 0.082, k = Math.cos(a); lump('chest', BX(0.013, 0.011, 0.009), m, x, 1.475 - Math.max(0, k) ** 1.5 * 0.13, 0.05 + Math.max(0, k) * 0.088 - 0.012 * (1 - Math.max(0, k)), -0.25, 0, i % 2 ? 0.6 : -0.3); } lump('chest', BX(0.03, 0.036, 0.01), m, 0, 1.325, 0.146, -0.05); },
    watch(w) { const [, f] = side(1); lump(f, new THREE.CylinderGeometry(0.0365, 0.0365, 0.022, 12), 0x2a2220, 0.252, 0.905, 0.002); lump(f, new THREE.CylinderGeometry(0.02, 0.02, 0.012, 10), w.c, 0.288, 0.905, 0.002, 0, 0, Math.PI / 2); },
    backpack(w) { const m = tx(rgb(w.c), { grain: 14, stain: 20 }), d = tx(rgb(w.c).map(q => q * 0.7)); const g = BX(0.3, 0.42, 0.15, 3, 3, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.21, z = p.getZ(i); p.setX(i, p.getX(i) * (1 - Math.max(0, y) ** 3 * 0.25)); if (z < 0) p.setZ(i, z * (1 - y * y * 0.35)); } g.computeVertexNormals(); lump('chest', g, m, 0, 1.24, -0.225); lump('chest', BX(0.22, 0.17, 0.05), d, 0, 1.15, -0.315); for (const s of [-1, 1]) { lump('chest', BX(0.045, 0.3, 0.012), d, s * 0.105, 1.31, 0.142, -0.08); lump('chest', BX(0.045, 0.014, 0.25), d, s * 0.105, 1.468, 0.01, 0.1); } }
  };
  const rgb = c => [c >> 16, c >> 8 & 255, c & 255];
  const put = (h, geo, m, x, y, z, rx = 0, ry = 0, rz = 0, sc, two) => { const o = new THREE.Mesh(geo, typeof m === 'number' ? new THREE.MeshLambertMaterial({ color: m }) : m); o.geometry = facet(o.geometry, o.material); if (two) o.material.side = THREE.DoubleSide; o.position.set(x, y - 1.575 + Math.min(0.07, Math.max(0, y - 1.708)) * TALL, z); o.rotation.set(rx, ry, rz); if (sc) o.scale.set(...sc); o.castShadow = o.receiveShadow = true; h.add(o); return o; };
  const dome = (h, m, rx, ry, rz, y) => put(h, new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, y, -0.006, 0, 0, 0, [rx, ry, rz]);
  let lastSkin = null, headKey = '', headG = null;
  // outfit: { top, bottom, shoes, hat, acc } ids; look: { skin, eyes, hair, hairc, beard } numbers and ids
  function dress(outfit, look) {
    for (const o of worn) { o.removeFromParent(); o.geometry.dispose(); if (o.material.map && o.material !== skin && o.material !== skinS) o.material.map.dispose(); } worn = [];
    if (lastSkin !== look.skin) { lastSkin = look.skin; for (const o of base) { o.removeFromParent(); o.geometry.dispose(); } base = []; skin = mat(soft(toTex(grainy(32, 128, SKINS[look.skin], { grain: 24, stain: 18, seed: 5 }), 1, 1))); skinS = mat(skin.map); headKey = '';
      const skinArm = s => { const [u, f, h] = side(s); return { seg: 10, cap1: true, seed: 40 + s, rings: [[1.32, s * 0.215, 0, 0.041, 0.045, u], [1.22, s * 0.229, 0, 0.04, 0.044, u], [1.15, s * 0.235, 0, 0.037, 0.04, u, f, 0.5],
        [1.08, s * 0.240, 0.002, 0.04, 0.043, f], [0.98, s * 0.247, 0.002, 0.034, 0.037, f], [0.905, s * 0.252, 0.002, 0.0255, 0.031, f, h, 0.5], [0.87, s * 0.253, 0.004, 0.024, 0.044, h], [0.835, s * 0.254, 0.004, 0.021, 0.049, h], [0.812, s * 0.252, 0.003, 0.0145, 0.044, h]] }; };
      const fingers = s => [[0.036, 0.082, 'fi'], [0.014, 0.092, 'fi'], [-0.008, 0.087, 'fk'], [-0.029, 0.071, 'fk']].map(([z, l, b]) => { const n = b + (s > 0 ? 'L' : 'R'); return { seg: 6, cap1: true, rings: [[0.826, s * 0.253, z, 0.0142, 0.0142, n], [0.822 - l * 0.5, s * 0.248, z, 0.0132, 0.0132, n], [0.822 - l, s * 0.233, z, 0.0098, 0.0105, n]] }; });
      base.push(add(shell([skinArm(1), skinArm(-1), ...fingers(1), ...fingers(-1), { seg: 14, rings: [[1.45, 0, -0.012, 0.078, 0.07, 'chest'], [1.5, 0, -0.012, 0.0625, 0.0625, 'chest', 'neck', 0.5], [1.545, 0, -0.014, 0.058, 0.06, 'neck', 'head', 0.4], [1.645, 0, -0.03, 0.053, 0.053, 'head']] }]), skin));
      for (const s of [1, -1]) { const t = fix(s > 0 ? 'haL' : 'haR', (() => { const g = new THREE.CapsuleGeometry(0.0135, 0.042, 3, 7); return g; })(), skin, s * 0.246, 0.838, 0.052); t.rotation.x = -0.45; base.push(t); } }
    const top = W[outfit.top], bot = W[outfit.bottom], sh = W[outfit.shoes], hat = W[outfit.hat], acc = W[outfit.acc];
    TOPS[top.style](top);
    { const o = bot.tex ? PAT[bot.tex]() : { grain: 16, stain: 26, seed: 11 }, m = tx(bot.c, o, 1, 1), k = bot.style; m.side = THREE.DoubleSide; keep(add(shell([pelvis, leg(1, k), leg(-1, k)]), m)); if (k === 'shorts') keep(add(shell([leg(1, 'skin'), leg(-1, 'skin')]), skin));
      for (const s of [1, -1]) { const [t, h] = legB(s); if (bot.pockets) lump(t, BX(0.03, 0.15, 0.11), m, s * 0.178, 0.63, 0); if (bot.c2) { lump(t, BX(0.006, 0.3, 0.02), 0xc8c8c4, s * 0.18, 0.7, 0, 0, 0, s * -0.05); lump(h, BX(0.006, 0.32, 0.02), 0xc8c8c4, s * 0.163, 0.32, 0); } } }
    { const sock = tx([206, 204, 198], { grain: 12, stain: 20, seed: 15 }), k = sh.style, B0 = k === 'boots';
      for (const s of [1, -1]) { const [, h, f] = legB(s), x = s * 0.092; if (k === 'socks' || k === 'slides') { lump(f, foot.clone(), sock, x, 0.041, 0.055); if (bot.style === 'shorts') keep(add(shell([{ seg: 9, rings: [[0.17, x, 0, 0.044, 0.05, h], [0.1, x, 0, 0.038, 0.044, h], [0.06, x, 0.004, 0.036, 0.046, f]] }]), sock)); if (k === 'slides') { lump(f, BX(0.098, 0.014, 0.275), 0x2a2c30, x, 0.007, 0.056); lump(f, BX(0.102, 0.02, 0.075), sh.c, x, 0.075, 0.092, 0.3); lump(f, BX(0.012, 0.055, 0.075), sh.c, x + 0.046, 0.045, 0.092); lump(f, BX(0.012, 0.055, 0.075), sh.c, x - 0.046, 0.045, 0.092); } }
        else { const g = foot.clone(); g.scale(k === 'dress' ? 1.08 : 1.2, k === 'dress' ? 1.0 : 1.18, k === 'dress' ? 1.1 : 1.08); lump(f, g, tx(rgb(sh.c), { grain: 10, stain: 16 }), x, k === 'dress' ? 0.045 : 0.054, 0.058); lump(f, BX(0.094, k === 'dress' ? 0.012 : 0.024, 0.272), sh.c2, x, k === 'dress' ? 0.006 : 0.012, 0.058);
          if (k === 'sneak') { for (let i = 0; i < 3; i++) lump(f, BX(0.046, 0.006, 0.008), sh.c2, x, 0.098 - i * 0.012, 0.07 + i * 0.028, 0.45); for (const q of [-1, 1]) lump(f, BX(0.004, 0.022, 0.06), sh.c2, x + q * 0.051, 0.05, 0.045, 0.5); }
          const y1 = B0 ? 0.23 : k === 'sneak' ? 0.125 : 0.1; keep(add(shell([{ seg: 9, rings: [[y1, x, -0.004, B0 ? 0.056 : 0.047, B0 ? 0.064 : 0.055, h], [Math.min(0.11, y1 - 0.01), x, -0.002, 0.051, 0.06, h, f, 0.6], [0.05, x, 0, 0.046, 0.06, f]] }]), tx(rgb(sh.c), { grain: 10, stain: 16 }))); if (B0) for (let i = 0; i < 3; i++) lump(h, BX(0.05, 0.006, 0.006), 0x1e1814, x, 0.15 + i * 0.026, 0.06); } } }
    const key = [look.hair, look.hairc, look.beard, look.eyes, look.skin, hat ? 1 : 0].join(); if (key !== headKey) { headKey = key; if (headG) { headG.removeFromParent(); headG.traverse(o => { if (o.geometry) { o.geometry.dispose(); if (o.material.map && o.material.map !== skin.map) o.material.map.dispose(); } }); } headG = makeHead(1.575, SKINS[look.skin], skinS, look, !!hat); B.head.add(headG); }
    const extra = new THREE.Group(); if (hat) HATS[hat.style](hat, extra); if (acc) (['glasses', 'shades', 'phones'].includes(acc.style) ? ACC[acc.style](acc, extra) : ACC[acc.style](acc)); extra.children.slice().forEach(o => { B.head.add(o); keep(o); });
  }
  if (outfit) dress(outfit, look);
  B.head.position.y -= 0.043; B.head.scale.setScalar(1.06);
  return { root, B, dress, animate: animator(root, B) };
}

// ---------- poses ----------
// y: hip height, hz: hips forward, lean/tw/roll: body, hx/hy: head, per leg: z (ankle forward), a (ankle height), p (foot pitch), per arm: u (forward), o (out), e (elbow)
const mix = (a, b, k) => { const o = {}; for (const q in a) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
const pose = o => ({ y: 0.922, hz: 0, lean: 0.03, tw: 0, roll: 0, sway: 0, hx: 0, hy: 0, zL: 0.02, aL: ANK, pL: 0, zR: -0.02, aR: ANK, pR: 0, uL: 0, oL: -0.07, eL: 0.26, uR: 0, oR: -0.07, eR: 0.26, f: 0.35, in: 0.3, ...o });
const idle = t => { const b = Math.sin(t * 1.7), s = Math.sin(t * 0.45); return pose({ y: 0.921 + b * 0.002, lean: 0.035 + b * 0.012, sway: s * 0.012, roll: s * 0.02, hy: Math.sin(t * 0.31) * 0.22, hx: Math.sin(t * 0.53) * 0.05, uL: -0.05 + b * 0.012 + s * 0.02, uR: -0.02 + b * 0.012 - s * 0.02, oL: -0.045 + b * 0.008, oR: -0.04 + b * 0.008, eL: 0.27 + b * 0.015, eR: 0.23 + b * 0.015 }); };
// one leg of the cycle: planted foot slides back exactly at walking speed, then swings forward
function foot(ph, duty, stride, lift, kick) {
  ph = (ph % 1 + 1) % 1;
  if (ph < duty) { const k = ph / duty, roll = Math.max(0, (k - 0.6) / 0.4); return { z: stride / 2 - stride * k, a: ANK + roll * roll * 0.075, p: k < 0.15 ? -0.3 * (1 - k / 0.15) : roll * roll * 0.65 }; }
  const k = (ph - duty) / (1 - duty), e = k * k * (3 - 2 * k), up = Math.sin(Math.PI * k ** 0.8);
  return { z: -stride / 2 + stride * e, a: ANK + 0.075 * (1 - k) ** 2 + lift * up, p: 0.65 + kick * up - (0.95) * e };
}
function gait(ph, run, v) {
  const duty = run ? 0.36 : 0.6, T = cycle(run, v), st = Math.min(0.92, v * T * duty), L = foot(ph, duty, st, run ? 0.26 : 0.07, run ? 0.7 : 0.15), R = foot(ph + 0.5, duty, st, run ? 0.26 : 0.07, run ? 0.7 : 0.15);
  const lag = Math.cos((ph - duty / 4 - 0.09) * Math.PI * 2), c = Math.cos((ph - duty / 2 * 0.5) * Math.PI * 2), b = Math.cos(ph * Math.PI * 4 - (run ? 1.9 : 0.9));
  return run ? pose({ y: 0.87 + b * 0.03, lean: 0.2, tw: -c * 0.2, roll: c * 0.05, hx: -0.12, zL: L.z, aL: L.a, pL: L.p, zR: R.z, aR: R.a, pR: R.p, uL: -0.15 - c * 0.85, uR: -0.15 + c * 0.85, oL: 0.16, oR: 0.16, eL: 1.55 - c * 0.25, eR: 1.55 + c * 0.25, f: 1.1, in: 0.25 })
    : pose({ y: 0.893 + b * -0.012, lean: 0.06, tw: -c * 0.1, roll: c * 0.035, sway: Math.sin(ph * Math.PI * 2) * 0.012, zL: L.z, aL: L.a, pL: L.p, zR: R.z, aR: R.a, pR: R.p, uL: -0.07 - c * 0.27, uR: -0.07 + c * 0.27, oL: -0.02, oR: -0.02, eL: 0.46 - lag * 0.2, eR: 0.46 + lag * 0.2, in: 0.42, f: 0.45 });
}
const cycle = (run, v) => run ? 0.62 : Math.max(0.85, Math.min(1.25, 1.35 / Math.max(0.5, v) + 0.05));
const air = vy => { const k = Math.max(-1, Math.min(1, vy / 3.5)), up = Math.max(0, k), dn = Math.max(0, -k), mid = 1 - Math.abs(k);
  return pose({ y: 0.93, lean: 0.08 + mid * 0.12, hx: -0.05 + dn * 0.2, zL: 0.1 * mid + 0.06 * dn + 0.08 * up, aL: ANK + 0.27 * mid + 0.16 * up + 0.05 * dn, pL: 0.35 * up + 0.2 * mid, zR: -0.12 * mid - 0.12 * up - 0.02 * dn, aR: ANK + 0.2 * mid + 0.02 * up + 0.04 * dn, pR: 0.8 * up + 0.5 * mid,
    uL: 0.9 * up + 0.35 * mid, uR: 0.7 * up + 0.25 * mid, oL: 0.35 + 0.45 * dn + 0.2 * mid, oR: 0.35 + 0.45 * dn + 0.2 * mid, eL: 0.7, eR: 0.8 }); };
const typing = t => { const k = Math.sin(t * 13) * Math.max(0, Math.sin(t * 0.9)) * 0.025, q = Math.sin(t * 10.3 + 1) * Math.max(0, Math.sin(t * 0.9 + 0.4)) * 0.025, b = Math.sin(t * 1.6);
  return pose({ y: 0.545, lean: 0.17 + b * 0.008, hx: -0.02 + Math.sin(t * 0.4) * 0.04, hy: Math.sin(t * 0.27) * 0.06, zL: 0.36, zR: 0.44, uL: 0.62, uR: 0.6, oL: 0.03, oR: 0.03, eL: 0.88 + k, eR: 0.9 + q }); };
const resting = t => { const b = Math.sin(t * 1.6); return pose({ y: 0.545, lean: 0.12 + b * 0.012, hx: 0.05, hy: Math.sin(t * 0.33) * 0.3, zL: 0.38, zR: 0.42, uL: 0.42, uR: 0.4, oL: 0.05, oR: 0.05, eL: 0.72, eR: 0.75, in: 0.35, f: 0.4 }); };
const driving = (t, d) => { const b = Math.sin(t * 1.6); return pose({ y: 0.545, lean: d.lean + b * 0.008, hx: -d.lean * 0.55 + 0.02, hy: d.turn * 0.25, zL: d.z, zR: d.z + (d.moto ? 0 : 0.05), aL: d.a, aR: d.a, pL: d.moto ? 0 : -0.45, pR: d.moto ? 0 : -0.35, uL: 0.8, uR: 0.8, oL: 0.1, oR: 0.1, eL: 0.6, eR: 0.6, f: 1.2 }); };
const lying = t => { const b = Math.sin(t * 1.3); return pose({ y: 0.94, lean: 0, hx: 0.12, hy: Math.sin(t * 0.2) * 0.25, zL: 0, zR: 0, aL: ANK - 0.0, aR: ANK, pL: 0.5, pR: 0.45, uL: -0.02 + b * 0.01, uR: -0.02 + b * 0.01, oL: 0.16, oR: 0.14, eL: 0.12, eR: 0.15 }); };

function animator(root, B) {
  let ph = 0, t = 0, tapL = [0, 0], tapR = [0, 0], reach = [0, 0], w = { move: 0, run: 0, air: 0, sit: 0, rest: 0, lie: 0, drive: 0 }, DR = null, squash = 0, sv = 0, lastAir = false;
  const legIK = (s, z, a, p, y, hz) => {
    const dz = z - hz, dy = Math.max(0.05, y - a), d = Math.min(L1 + L2 - 0.004, Math.max(0.2, Math.hypot(dz, dy))), dir = Math.atan2(dz, dy);
    const A = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), K = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
    B['th' + s].rotation.x = -(dir + A); B['sh' + s].rotation.x = K; B['ft' + s].rotation.x = p + dir + A - K;
  };
  // arm to a wrist position given in the hero's own space, palm down, fingers forward; k = how much of it to apply
  const v = () => new THREE.Vector3(), hold = [0, 0], KEYS = [0.853, 0.445], qr = new THREE.Quaternion(), qp = new THREE.Quaternion(), M = new THREE.Matrix4(), down = new THREE.Vector3(0, -1, 0);
  const frame = (dir, hint) => { const y = dir.clone().negate(), z = v().crossVectors(hint, y).normalize(); return new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(v().crossVectors(y, z), y, z)); };
  const put = (b, q, k) => { b.parent.getWorldQuaternion(qp); qp.premultiply(qr.clone().invert()); b.quaternion.slerp(qp.invert().multiply(q), k); b.updateMatrixWorld(true); };
  const armIK = (s, m, x, y, z, k) => {
    const ua = B['ua' + s], fa = B['fa' + s], ha = B['ha' + s], S = root.worldToLocal(ua.getWorldPosition(v())), T = v().set(x, y, z), D = T.clone().sub(S), A = fa.position.length(), C = ha.position.length(), d = Math.min(A + C - 0.005, D.length());
    root.getWorldQuaternion(qr); D.normalize(); const a = (A * A + d * d - C * C) / (2 * d), h = Math.sqrt(Math.max(0, A * A - a * a)), pole = v().set(m * 0.35, -1, -0.25); pole.addScaledVector(D, -pole.dot(D)).normalize();
    const E = S.clone().addScaledVector(D, a).addScaledVector(pole, h), W = S.clone().addScaledVector(D, d), rest = b => new THREE.Quaternion().setFromUnitVectors(b.position.clone().normalize(), down);
    put(ua, frame(E.clone().sub(S).normalize(), v().set(1, 0, 0)).multiply(rest(fa)), k); put(fa, frame(W.sub(E).normalize(), v().set(1, m, 0)).multiply(rest(ha)), k); put(ha, frame(v().set(m * -0.12, -0.1, 1).normalize(), v().set(0, m, 0)), k);
  };
  // s: { speed, run, air, vy, sit, lie }; returns true when a foot touches the ground
  // on a staircase each foot stands still on its own step while the body goes over it; s.stairs: { on 0..1, rise: body above the ground, tread(d) -> [distance ahead to the middle of the step, its height over the root], moved, T }
  const FT = { L: { z: 0, h: 0, z0: 0, h0: 0, up: true }, R: { z: 0, h: 0, z0: 0, h0: 0, up: true } };
  const climb = (p, s, dt) => { const k = s.stairs.on, duty = 0.6, S2 = s.stairs, v = S2.go; for (const [q, off] of [['L', 0], ['R', 0.5]]) { const f = FT[q], a = ((ph + off) % 1 + 1) % 1; f.z -= S2.moved; f.z0 -= S2.moved; f.h -= S2.dy; f.h0 -= S2.dy;
      if (a >= duty && v > 0.15) { const e = (a - duty) / (1 - duty); if (f.up) { f.up = false; f.z0 = f.z; f.h0 = f.h; } const [z1, h1] = S2.tread(v * S2.T * ((1 - duty) * (1 - e) + duty * 0.5)), m = e * e * (3 - 2 * e), u = Math.min(1, e * 1.55), rise = h1 > f.h0 ? u * u * (3 - 2 * u) : Math.max(0, e - 0.35) / 0.65; f.z = f.z0 + (z1 - f.z0) * m; f.h = f.h0 + (h1 - f.h0) * rise; f.lift = Math.sin(Math.PI * e) * (h1 > f.h0 ? 0.085 : 0.05); f.pitch = h1 > f.h0 ? 0.35 * (1 - e) : 0.45 * Math.sin(Math.PI * e); }
      else { if (!f.up || Math.abs(f.z) > 0.55 || v <= 0.15) { const b = v <= 0.15 ? 1 - Math.exp(-10 * dt) : 1, [z1, h1] = S2.tread(v <= 0.15 ? (q === 'L' ? 0.03 : -0.03) : f.z); if (v <= 0.15 || Math.abs(f.z) > 0.55) { f.z += (z1 * (v <= 0.15 ? 0 : 1) - f.z) * b; } f.h += (h1 - f.h) * b; f.up = true; } f.lift = 0; f.pitch = Math.max(0, -f.z - 0.12) * 1.3; }
      p['z' + q] += (f.z - p['z' + q]) * k; p['a' + q] += (ANK + f.h + f.lift + Math.max(0, f.pitch) * 0.07 - p['a' + q]) * k; p['p' + q] += (f.pitch - p['p' + q]) * k; }
    p.y += (S2.rise - (v > 0.15 ? 0.035 : 0.02)) * k; p.lean += Math.max(-0.02, S2.slope * 0.24) * k * (v > 0.15 ? 1 : 0); p.hx += (S2.slope < 0 ? 0.2 : -0.06) * k * Math.min(1, v); };
  const run = (s, dt) => {
    t += dt; const to = (k, v, r) => { w[k] += (v - w[k]) * (1 - Math.exp(-r * dt)); };
    to('move', Math.min(1, s.speed / 1.1), 11); to('run', s.run, 9); to('air', s.air ? 1 : 0, s.air ? 22 : 16); to('sit', s.sit ? 1 : 0, 7); to('lie', s.lie ? 1 : 0, 6); to('rest', s.rest ? 1 : 0, 7); if (s.drive) DR = s.drive; w.drive = s.drive ? 1 : 0;
    if (lastAir && !s.air) sv -= Math.min(2.4, 0.5 + Math.abs(s.vy) * 0.42); lastAir = s.air;
    sv += (-squash * 190 - sv * 19) * dt; squash += sv * dt;
    const old = ph, T = s.stairs ? s.stairs.T * s.stairs.on + (cycle(0, s.speed) * (1 - w.run) + cycle(1, s.speed) * w.run) * (1 - s.stairs.on) : cycle(0, s.speed) * (1 - w.run) + cycle(1, s.speed) * w.run; ph += s.air ? dt * 0.25 : s.speed > 0.15 ? dt / T : 0;
    let p = mix(idle(t), mix(gait(ph, 0, s.speed), gait(ph, 1, s.speed), w.run), w.move);
    if (s.stairs) climb(p, s, dt); p = mix(p, air(s.vy), w.air); p = mix(p, typing(t), w.sit); p = mix(p, resting(t), w.rest); p = mix(p, lying(t), w.lie); if (w.drive) p = driving(t, DR);
    const y = p.y + Math.max(-0.3, squash);
    B.hips.position.set(p.sway, y + 0.02, p.hz); B.hips.rotation.set(0, p.tw * -0.5, p.roll);
    B.spine.rotation.set(p.lean * 0.5 - squash * 0.9, p.tw * 0.6, -p.roll * 0.6); B.chest.rotation.set(p.lean * 0.5 - squash * 0.6, p.tw * 0.9, -p.roll * 0.4);
    B.neck.rotation.set(p.hx * 0.4 - p.lean * 0.3, p.hy * 0.4 - p.tw * 0.5, 0); B.head.rotation.set(p.hx * 0.6 - p.lean * 0.3, p.hy * 0.6 - p.tw * 0.5, 0);
    for (const [q, m] of [['L', 1], ['R', -1]]) {
      const e = p['e' + q], tap = m > 0 ? tapL : tapR; tap[0] *= Math.exp(-16 * dt); tap[1] *= Math.exp(-16 * dt);
      B['ua' + q].rotation.set(-p['u' + q], m * -p.in * 0.5, m * p['o' + q]); B['fa' + q].rotation.set(-e, m * -p.in * 0.6, m * -0.04); B['ha' + q].rotation.set(-0.06, m * -p.in * 0.5, m * -0.06);
      B['fi' + q].rotation.z = m * -(p.f * (1 - w.sit) + w.sit * (0.12 + tap[0] * 0.4)); B['fk' + q].rotation.z = m * -((p.f + 0.12) * (1 - w.sit) + w.sit * (0.16 + tap[1] * 0.4));
      legIK(q, p['z' + q], p['a' + q], p['p' + q], y, p.hz); B['th' + q].rotation.z = w.drive ? m * DR.sp : 0;
    }
    if (w.sit > 0.01) { root.updateMatrixWorld(true); for (const [q, m, i, tap] of [['L', 1, 0, tapL], ['R', -1, 1, tapR]]) { reach[i] *= Math.exp(-1.5 * dt); hold[i] += (reach[i] - hold[i]) * (1 - Math.exp(-14 * dt)); armIK(q, m, m * 0.098 + hold[i] - 0.01, KEYS[0] - (tap[0] + tap[1]) * 0.005, KEYS[1], w.sit); } }
    if (w.drive) { root.updateMatrixWorld(true); armIK('L', 1, ...DR.hands[0], 1); armIK('R', -1, ...DR.hands[1], 1); }
    return !s.air && s.speed > 0.4 && Math.floor(old * 2) !== Math.floor(ph * 2);
  };
  run.tap = () => { const l = Math.random() < 0.5; (l ? tapL : tapR)[Math.random() < 0.65 ? 0 : 1] = 1; if (Math.random() < 0.4) reach[l ? 0 : 1] = (Math.random() - 0.5) * 0.07; };   // press a key
  return run;
}
