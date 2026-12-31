// The head: sculpted from profiles (width, face line, back line) with a drawn face, ears and a hair shell that follows the skull.
import * as THREE from 'three';
import { rng, toTex, grainy, noise, mat } from './tex.js';
import { HAIRC, EYES } from './wear.js';
const Y0 = 1.545, YH = 0.27, RAD = Math.PI / 180;
// height, half width, front, back, nose, squareness (1 = oval, less = boxier)
const ROWS = [[1.556, 0.037, 0.08, -0.045, 0, 0.9], [1.567, 0.0505, 0.0945, -0.055, 0, 0.85], [1.585, 0.061, 0.0885, -0.068, 0, 0.88], [1.605, 0.0655, 0.0945, -0.08, 0, 0.9], [1.622, 0.068, 0.0915, -0.088, 0.004, 0.92], [1.634, 0.0685, 0.0915, -0.091, 0.0215, 0.92],
  [1.658, 0.0725, 0.0925, -0.096, 0.0155, 0.9], [1.684, 0.0725, 0.0885, -0.1, 0.007, 0.9], [1.701, 0.073, 0.0965, -0.102, 0.002, 0.9], [1.735, 0.0735, 0.094, -0.102, 0, 0.95], [1.768, 0.066, 0.075, -0.092, 0, 1], [1.795, 0.036, 0.035, -0.05, 0, 1]];
const COLS = [0, 9, 24, 42, 62, 90, 125, 180];      // few columns on purpose: the planes of the face should show
const jaw = (y, d) => y + Math.max(0, Math.min(1, (Math.abs(d) - 26) / 64)) * Math.max(0, 1.61 - y) * 0.6;   // the jawline climbs from the chin to the ear
function skull(y, deg) { // point on the head at a height and an angle (0 = face, 180 = back)
  let i = 0; while (i < ROWS.length - 2 && ROWS[i + 1][0] < y) i++; const A = ROWS[i], B = ROWS[i + 1], k = Math.max(0, Math.min(1, (y - A[0]) / (B[0] - A[0]))), [, w, f, b, n, p] = A.map((v, j) => v + (B[j] - v) * k);
  const a = deg * RAD, s = Math.sin(a), c = Math.cos(a), e = v => Math.sign(v) * Math.abs(v) ** p, d = Math.abs(deg); let z = c > 0 ? e(c) * f : -((-c) ** 0.9) * -b, x = e(s) * w;
  z += n * (d < 1 ? 1 : d < 10 ? 0.4 : 0);
  if (d > 10 && d < 45) z -= 0.006 * Math.max(0, 1 - Math.abs(y - 1.684) / 0.014);             // eye sockets
  if (d > 36 && d < 75) x += Math.sign(x) * (0.0035 * Math.max(0, 1 - Math.abs(y - 1.658) / 0.02) - 0.004 * Math.max(0, 1 - Math.abs(y - 1.612) / 0.02)); // cheekbones
  return [x, y, z];
}
const HAIRLINE = [[0, 1.75], [28, 1.757], [50, 1.742], [64, 1.71], [76, 1.668], [90, 1.668], [98, 1.694], [114, 1.696], [128, 1.65], [150, 1.612], [180, 1.604]];
const hairline = d => { d = Math.abs(d); let i = 0; while (i < HAIRLINE.length - 2 && HAIRLINE[i + 1][0] < d) i++; const a = HAIRLINE[i], b = HAIRLINE[i + 1]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); };

// v: volume on top, f: front swept up, j: mess, s: thickness at the sides, all: thickness everywhere, low: fringe
const CUT = { short: {}, buzz: { v: 0.08, f: 0, j: 0.12, s: 0.3 }, fade: { v: 1.25, f: 1, j: 1, s: 0.15 }, quiff: { v: 1.35, f: 1.75, j: 0.8, s: 0.4 }, slick: { v: 0.55, f: 0.1, j: 0.12, s: 0.8 }, messy: { v: 1.5, f: 1.3, j: 2.8, s: 1.3 }, fringe: { v: 1.1, f: -0.1, j: 1.3, s: 1.2, low: 0.046 }, curly: { v: 1.7, f: 1.2, j: 3, s: 1.5, all: 0.012 }, afro: { v: 1.4, f: 0.6, j: 1.6, s: 1, all: 0.044 }, long: { v: 0.8, f: 0.3, j: 0.6, s: 1.8, all: 0.004 }, pony: { v: 0.5, f: 0.1, j: 0.2, s: 0.8 }, bun: { v: 0.5, f: 0.1, j: 0.2, s: 0.8 }, mohawk: { v: 0.05, f: 0, j: 0.1, s: 0.2 } };
function faceTex(skin, hair, look) { const bald = look.hair === 'bald', stub = look.beard === 'none' ? 0.08 : look.beard === 'stubble' ? 0.3 : 0.2;
  const W = 256, H = 128, nz = noise(5, 40), c = grainy(W, H, skin, { grain: 6, stain: 9, cells: 5, seed: 21, f: (u, v, p) => {
    const d = (u - 0.5) * 360, y = Y0 + (1 - v) * YH, ad = Math.abs(d), x = Math.sin(d * RAD) * 0.075; let [r, g, b] = p; const m = (k, q) => { r += (q[0] - r) * k; g += (q[1] - g) * k; b += (q[2] - b) * k; }, bell = (v2, w) => Math.exp(-((v2 / w) ** 2));
    m(0.2 * bell(y - 1.648, 0.016) * bell(Math.abs(x) - 0.045, 0.018), [205, 105, 85]); m(0.16 * bell(y - 1.64, 0.012) * bell(x, 0.014), [205, 100, 80]);       // warm cheeks and nose
    if (ad < 100) m(stub * Math.max(0, Math.min(1, (1.63 - y + Math.max(0, ad - 40) * 0.0007) / 0.014)) * (1 - 0.6 * bell(y - 1.611, 0.007) * bell(x, 0.022)), [92, 74, 66]);                         // shaved beard
    m(0.32 * bell(y - 1.692, 0.0065) * bell(Math.abs(x) - 0.024, 0.017), [110, 62, 46]); m(0.22 * bell(Math.abs(x) - 0.0135, 0.004) * bell(y - 1.655, 0.02), [120, 70, 52]);  // under the brows, sides of the nose
    m(0.3 * bell(y - 1.6285, 0.003) * bell(x, 0.014), [110, 58, 44]); m(0.2 * bell(y - 1.599, 0.003) * bell(x, 0.018), [110, 62, 48]);
    if (!bald && y > hairline(d) + (nz(u * 1, v) - 0.5) * 0.006 - 0.001) { const k = (nz(u, v * 0.3) - 0.5) * 26; return [hair[0] + k, hair[1] + k * 0.7, hair[2] + k * 0.5]; } return [r, g, b]; } });
  const g = c.getContext('2d'), X = x => W * (0.5 + Math.asin(x / 0.075) / Math.PI / 2), Y = y => H * (1 - (y - Y0) / YH), poly = (col, pts, s) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(s * x), Y(y))); g.fill(); };
  for (const s of [-1, 1]) {
    poly(`rgb(${hair.map(q => q * 0.62 | 0)})`, [[0.0115, 1.6955], [0.024, 1.7], [0.036, 1.7025], [0.047, 1.694], [0.036, 1.6965], [0.024, 1.693], [0.0115, 1.6885]], s);
    poly('#ded6cc', [[0.0165, 1.6805], [0.023, 1.6845], [0.033, 1.685], [0.0415, 1.6815], [0.033, 1.677], [0.023, 1.677]], s);
    const ix = Math.round(X(s * 0.0285)), iy = Math.round(Y(1.6855)); g.fillStyle = EYES[look.eyes][0]; g.fillRect(ix - 2, iy, 5, 4); g.fillStyle = '#0f0c0c'; g.fillRect(ix - 1, iy, 3, 3); g.fillStyle = '#fff'; g.fillRect(ix, iy, 1, 1);
    poly('#22150f', [[0.0155, 1.681], [0.023, 1.6865], [0.033, 1.6872], [0.0435, 1.6825], [0.033, 1.6845], [0.023, 1.6838]], s);
    g.fillStyle = 'rgba(70,34,24,.5)'; g.fillRect(Math.round(X(s * 0.0065)) - 1, Math.round(Y(1.6285)), 2, 1);
  }
  poly('#a9695a', [[-0.023, 1.6115], [-0.008, 1.617], [0, 1.6155], [0.008, 1.617], [0.023, 1.6115]], 1); poly('#b97a69', [[-0.02, 1.6105], [0.02, 1.6105], [0.009, 1.6035], [-0.009, 1.6035]], 1); poly('#5e3029', [[-0.0245, 1.6125], [0, 1.6125], [0.0245, 1.6125], [0.0245, 1.6105], [0, 1.609], [-0.0245, 1.6105]], 1);
  const t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
const mesh = (pos, uv, ix, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

export function makeHead(pivotY, skin, skinM, look, hat) {
  const hc = HAIRC[look.hairc], hairM = mat(toTex(grainy(32, 32, hc, { grain: 10, stain: 16, seed: 13, f: (u, v, p) => { const k = Math.sin(u * 75) * 7; return [p[0] + k, p[1] + k * 0.7, p[2] + k * 0.5]; } }), 1, 1), { side: THREE.DoubleSide }); hairM.flatShading = true;
  const G = new THREE.Group(), degs = [...COLS.slice(1).reverse().map(d => -d), ...COLS], n = degs.length;
  { const pos = [], uv = [], ix = [];
    for (const [y] of ROWS) for (const d of degs) { const p = skull(y, d), Y = jaw(y, d); pos.push(p[0], Y - pivotY, p[2]); uv.push(0.5 + d / 360, (Y - Y0) / YH); }
    for (let j = 0; j < ROWS.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; ix.push(a, b, d, a, d, c); }
    const t = pos.length / 3, l = (ROWS.length - 1) * n; pos.push(0, 1.8 - pivotY, -0.008, 0, 1.576 - pivotY, 0.005); uv.push(0.5, 0.96, 0.02, 0.05); for (let i = 0; i < n - 1; i++) ix.push(l + i, l + i + 1, t, i + 1, i, t + 1);
    const o = mesh(pos, uv, ix, mat(faceTex(skin, hc.map(q => q * 0.92), look))); o.material.flatShading = true; G.add(o); }
  for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(1, 7, 6), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * 0.0085); p.setY(i, y * 0.03); p.setZ(i, p.getZ(i) * (y > 0 ? 0.0185 : 0.0185 + y * 0.009) - y * 0.003); } e.computeVertexNormals();
    const m = new THREE.Mesh(e, skinM); m.position.set(s * 0.0795, 1.668 - pivotY, -0.012); m.rotation.set(-0.12, s * 0.42, s * -0.1); m.castShadow = true; G.add(m); }
  // hair: short at the sides, thicker on top, swept up a little at the front
  const C = { v: 1, f: 1, j: 1, s: 1, all: 0, low: 0, ...CUT[look.hair] }; if (hat) Object.assign(C, { v: 0.05, f: 0, j: 0.2, all: Math.min(C.all, 0.008), low: 0 });
  if (look.hair !== 'bald') { const r = rng(19), hd = [-180, -150, -124, -110, -98, -86, -72, -56, -38, -20, -2, 16, 36, 56, 72, 86, 98, 110, 124, 150, 180], m = hd.length, R = 6, pos = [], uv = [], ix = [], lock = hd.map(() => r()); lock[m - 1] = lock[0];
    for (let j = 0; j < R; j++) { const jt = hd.map(() => r() - 0.5); jt[m - 1] = jt[0];
      hd.forEach((d, i) => { const k = j / (R - 1), fr = Math.max(0, 1 - Math.abs(d) / 62), ed = hairline(d) - (Math.abs(d) < 62 ? lock[i] * 0.007 : lock[i] * 0.004) * C.j - C.low * Math.min(1, fr * 2.2) * (0.8 + lock[i] * 0.3), y = ed + (1.793 - ed) * k ** 0.85, [x, , z] = skull(y, d), l = Math.hypot(x, z) || 1, front = Math.max(0, Math.cos(d * RAD)), hi = Math.max(0, Math.min(1, (y - 1.715) / 0.06));
        const o = (j === 0 ? 0.0035 + C.low * 0.12 * fr : 0.005 * (hi + (1 - hi) * C.s) + hi * 0.013 * C.v + (C.f > 0 ? front * 0.006 * C.f : front * C.low * 0.25) * Math.sin(Math.PI * Math.min(1, k + 0.15)) + jt[i] * 0.008 * C.j * (0.2 + hi)) + C.all * (0.35 + 0.65 * Math.min(1, k * 2.5)), up = hi * 0.017 * C.v + C.all * k + (j ? front ** 2 * 0.02 * C.f * (1 - k * 0.45) * (1 + 0.45 * Math.sin(d * RAD * 1.4)) : 0) + (j ? (lock[i] - 0.5) * 0.012 * C.j * hi : 0);
        pos.push(x + x / l * o, y + up - pivotY, z + z / l * o + (j ? front ** 2 * 0.004 * C.f : 0)); uv.push(i / 8, k * 0.8); }); }
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i, b = a + 1, c = a + m, d = c + 1; (i + j) % 2 ? ix.push(a, b, c, b, d, c) : ix.push(a, b, d, a, d, c); }
    const t = pos.length / 3; pos.push(0.008, 1.807 + 0.017 * C.v + C.all * 1.1 - pivotY, -0.014); uv.push(1, 0.9); for (let i = 0; i < m - 1; i++) ix.push((R - 1) * m + i, (R - 1) * m + i + 1, t);
    G.add(mesh(pos, uv, ix, hairM));
    const lump = (geo, x, y, z, rx = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, hairM); o.position.set(x, y - pivotY, z); o.rotation.x = rx; o.scale.set(sx, sy, sz); o.castShadow = true; G.add(o); };
    if (look.hair === 'long') { const ds = [64, 78, 95, 115, 140, 165, 180, 195, 220, 245, 265, 282, 296], ys = [1.735, 1.68, 1.61, 1.53, 1.46, 1.425], P2 = [], U2 = [], X2 = [], r2 = rng(5); ys.forEach((y, j) => ds.forEach((d, i) => { const q = skull(Math.max(1.6, y), d > 180 ? d - 360 : d), l = Math.hypot(q[0], q[2]) || 1, w = 0.012 + j * 0.0035 + r2() * 0.005, back = Math.max(0, -Math.cos(d * RAD)); P2.push(q[0] + q[0] / l * w, y + (j === 5 ? r2() * 0.03 : 0) - pivotY, q[2] + q[2] / l * w - back * (j > 2 ? (j - 2) * 0.008 : 0)); U2.push(i / 4, j / 5); })); for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { const a = j * 13 + i; X2.push(a, a + 1, a + 13, a + 1, a + 14, a + 13); } G.add(mesh(P2, U2, X2, hairM)); }
    if (look.hair === 'pony') { lump(new THREE.IcosahedronGeometry(0.024, 1), 0, 1.745, -0.122); lump(new THREE.CylinderGeometry(0.024, 0.008, 0.21, 7), 0, 1.65, -0.148, 0.16, 1, 1, 0.8); }
    if (look.hair === 'bun') lump(new THREE.IcosahedronGeometry(0.04, 1), 0, hat ? 1.7 : 1.785, hat ? -0.125 : -0.095, 0, 1, 0.85, 0.9);
    if (look.hair === 'mohawk' && !hat) for (let i = 0; i < 8; i++) { const a = -0.72 + i * 0.29; lump(new THREE.ConeGeometry(0.02, 0.085, 5), 0, 1.722 + Math.cos(a) * 0.108, -0.012 - Math.sin(a) * 0.1, -a, 0.7, 1, 1.2); } }
  // beard: a shell over the jaw with a gap for the mouth
  if (!['none', 'stubble'].includes(look.beard)) { const ys = [1.557, 1.567, 1.585, 1.5975, 1.6205, 1.632, 1.65, 1.668], ds = [-92, -78, -64, -50, -36, -24, -12, 0, 12, 24, 36, 50, 64, 78, 92], P2 = [], U2 = [], X2 = [], r = rng(27), n2 = ds.length, full = look.beard === 'full';
    ys.forEach((y, j) => ds.forEach((d, i) => { const q = skull(y, d), l = Math.hypot(q[0], q[2]) || 1, w = (j === 0 ? 0.004 : j === 4 || j === 5 ? 0.0065 : full ? 0.012 : 0.008) + r() * 0.003; P2.push(q[0] + q[0] / l * w, jaw(y, d) - (j === 0 ? (full ? 0.02 : 0.008) : 0) - pivotY, q[2] + q[2] / l * w); U2.push(i / 5, j / 4); }));
    for (let j = 0; j < 7; j++) for (let i = 0; i < n2 - 1; i++) { const d = Math.abs((ds[i] + ds[i + 1]) / 2), m = j === 4 && d < 30, chin = j < 3 && d < (full ? 95 : 30), cheek = full && ((j === 3 && d > 24) || (j === 4 && d > 42) || (j > 4 && d > 70)), link = look.beard === 'goatee' && j === 3 && d > 24 && d < 36; if (!(m || (look.beard !== 'mous' && (chin || cheek || link)))) continue; const a = j * n2 + i; X2.push(a, a + 1, a + n2, a + 1, a + n2 + 1, a + n2); }
    G.add(mesh(P2, U2, X2, hairM)); }
  return G;
}
