// Hairstyles for City characters. A style is one smooth mesh: a scalp cap that follows the head, plus curved, tapered locks laid over it.
// hairGeo(style, colour, skin, hat) returns a BufferGeometry in body coordinates (feet at y=0, facing +z) with vertex colours, or null for bald.
//
// Locks are drawn on a map of the head: [u, v] is the point you reach by walking from the crown u to the side and v to the front.
// About 0.35 from the crown is the hairline, 0.5 the temples, 0.68 the nape; further than that the hair hangs straight down.
import * as THREE from './vendor/three.module.min.js';

export const HAIR_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
const TOP = 2.42, RAD = 0.284, BEND = 0.113, FLAT = RAD - BEND, ARC = BEND * Math.PI / 2, WALL = FLAT + ARC;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const down = y => WALL + TOP - BEND - y;   // map distance at which the hair reaches height y

// a point of the map, lifted off the head by `off`
function surf(u, v, off) {
  const s = Math.hypot(u, v), sx = s ? u / s : 0, sz = s ? v / s : 1; let r, y, nr, ny;
  if (s < FLAT) { r = s; y = TOP; nr = s / FLAT * 0.12; ny = 1; }
  else if (s < WALL) { const a = (s - FLAT) / BEND; nr = Math.sin(a); ny = Math.cos(a); r = FLAT + BEND * nr; y = TOP - BEND + BEND * ny; }
  else { r = RAD; y = TOP - BEND - (s - WALL); nr = 1; ny = 0; }
  r += nr * off; y += ny * off;
  let x = sx * r, z = sz * r;
  // below the chin the shoulders are in the way: hang in front of them or behind them
  const k = 0.3 * smooth(2.02, 1.88, y); if (Math.abs(z) < k + off * 0.3) z = (z > 0.06 ? 1 : -1) * Math.max(Math.abs(z), k + off * 0.3);
  return [x, y, z];
}

function spline(pts, n) {   // Catmull-Rom through pts, n + 1 samples; every number of a point is interpolated
  const out = [], m = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const f = i / n * m, k = Math.min(m - 1, Math.floor(f)), t = f - k, a = pts[Math.max(0, k - 1)], b = pts[k], c = pts[k + 1], d = pts[Math.min(m, k + 2)];
    out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  return out;
}

// ---------- eyes: flat rounded shapes laid on the face, no mouth ----------
export function eyesGeo(kind, iris, brow) {
  const pos = [], col = [], nor = [], idx = [], C = new THREE.Color(), INK = 0x17171b, WHITE = 0xffffff;
  const put = (x, y, layer, c) => { C.set(c); const a = x / RAD, r = RAD + 0.006 + layer * 0.004; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); nor.push(Math.sin(a), 0, Math.cos(a)); col.push(C.r, C.g, C.b); return pos.length / 3 - 1; };
  // an oval; lid(x) cuts it off at the top
  const oval = (cx, cy, rx, ry, c, layer, lid) => { const N = 28, m = put(cx, lid ? Math.min(cy, lid(cx) - 0.004) : cy, layer, c), f = m + 1; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; put(x, lid ? Math.min(y, lid(x)) : y, layer, c); } for (let i = 0; i < N; i++) idx.push(m, f + i, f + (i + 1) % N); };
  // a line that is thicker in the middle
  const line = (pts, w, c, layer, ends = 0.35) => { const P = spline(pts, 12); let last = null; P.forEach((p, i) => { const t = i / 12, q = P[Math.min(12, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, h = w * lerp(ends, 1, Math.sin(Math.PI * t)), a = put(p[0] - dy / l * h, p[1] + dx / l * h, layer, c), b = put(p[0] + dy / l * h, p[1] - dx / l * h, layer, c); if (last) { idx.push(last[0], last[1], a, last[1], b, a); } last = [a, b]; }); };
  const dim = new THREE.Color(iris).multiplyScalar(0.35).getHex();
  for (const s of [-1, 1]) {
    const x = s * 0.115, y = 2.135;
    const eye = (rx, ry, ir, lid, look = 0) => { oval(x, y, rx, ry, WHITE, 0, lid); oval(x - s * 0.006, y - 0.004 + look, ir, ir * 1.12, iris, 1, lid); oval(x - s * 0.006, y - 0.004 + look, ir * 0.56, ir * 0.62, dim, 2, lid); oval(x - s * 0.006 + ir * 0.34, y + ir * 0.4 + look, ir * 0.27, ir * 0.27, WHITE, 3, lid); };
    const arch = (h, w, up = 0.012, tilt = 0) => line([[x - 0.06, y + h - s * tilt], [x, y + h + up], [x + 0.06, y + h + s * tilt]], w, brow, 0);
    if (kind === 'round') { eye(0.062, 0.07, 0.042); arch(0.112, 0.011); }
    else if (kind === 'big') { eye(0.078, 0.09, 0.06); arch(0.125, 0.01); }
    else if (kind === 'calm') { const lid = () => y + 0.012; eye(0.066, 0.062, 0.042, lid, -0.008); line([[x - 0.068, y + 0.008], [x, y + 0.016], [x + 0.068, y + 0.008]], 0.011, INK, 4, 0.6); arch(0.085, 0.011, 0.008); }
    else if (kind === 'lash') { eye(0.064, 0.074, 0.048); line([[x - s * 0.06, y + 0.035], [x - s * 0.01, y + 0.077], [x + s * 0.05, y + 0.055], [x + s * 0.088, y + 0.062]], 0.012, INK, 4, 0.3); line([[x + s * 0.052, y + 0.04], [x + s * 0.07, y + 0.036], [x + s * 0.09, y + 0.038]], 0.007, INK, 4, 0.3); arch(0.118, 0.008, 0.014); }
    else if (kind === 'sharp') { const lid = q => y + 0.022 + (q - x) * s * 0.42; eye(0.068, 0.052, 0.038, lid, -0.002); line([[x - s * 0.066, lid(x - s * 0.066) - 0.004], [x, lid(x) + 0.002], [x + s * 0.074, lid(x + s * 0.074)]], 0.01, INK, 4, 0.6); arch(0.082, 0.014, 0.004, 0.026); }
    else { oval(x, y, 0.043, 0.078, INK, 0); oval(x + 0.012, y + 0.034, 0.013, 0.019, WHITE, 1); }   // classic: tall black ovals with a glint
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}

export function hairGeo(style, colour, skin, hat = null) {
  const make = STYLES[style]; if (!make) return null;
  const pos = [], col = [], idx = [];
  let seed = 7; for (const ch of style) seed = seed * 31 + ch.charCodeAt(0) >>> 0;
  const rnd = () => { seed = seed * 1664525 + 1013904223 >>> 0; return seed / 4294967296; }, jit = a => (rnd() - 0.5) * 2 * a;
  const base = new THREE.Color(colour), sk = new THREE.Color(skin), hi = base.clone().lerp(new THREE.Color(0xffffff), 0.16), C = new THREE.Color();
  // k: 0 = deep shadow, 1 = the hair colour, up to 1.5 = shine; skinny: how much skin shows through
  const put = (p, k, c = null, skinny = 0) => {
    C.copy(c || base); if (k > 1) C.lerp(c ? c : hi, clamp((k - 1) * 2)); else C.multiplyScalar(0.3 + 0.7 * k); if (skinny) C.lerp(sk, skinny);
    pos.push(p[0], p[1], p[2]); col.push(C.r, C.g, C.b); return pos.length / 3 - 1;
  };

  // the scalp cap. f, s, b: how far it reaches at the front, the sides and the back; t: thickness; ridges: number of strand grooves; fade: skin shows near the edge
  const cap = ({ f = 0.34, s = 0.47, b = 0.67, t = 0.035, dome = 0.03, ridges = 26, deep = 0.012, fade = 0, blunt = 0.35, fuzz = 0, shade = 0.8 } = {}) => {
    const N = 60, R = 13, first = pos.length / 3;
    for (let i = 0; i <= R; i++) for (let j = 0; j < N; j++) {
      const a = j / N * Math.PI * 2, aa = Math.abs(a > Math.PI ? a - Math.PI * 2 : a), len = lerp(lerp(f, s, smooth(0.75, 1.15, aa)), b, smooth(1.75, 2.3, aa));
      const e = Math.min(1, i / (R - 1)), q = e * len, edge = i === R ? 0 : Math.sqrt(1 - Math.pow(e, 6) * (1 - blunt * blunt)), g = ridges ? Math.cos(a * ridges) * smooth(0.06, 0.25, q) : 0;
      const o = (t + dome * (1 - Math.pow(clamp(q / WALL), 2))) * edge + g * deep * edge + (i === R ? -0.012 : 0.003);
      put(surf(Math.sin(a) * q, Math.cos(a) * q, o), shade + g * 0.16 - 0.12 * (1 - edge) + (fuzz ? jit(fuzz) : 0), null, fade ? fade * smooth(0.45, 1, e * (q > 0.3 ? 1 : 0.6)) : 0);
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const A = first + i * N + j, B = first + i * N + (j + 1) % N; if (i) idx.push(A, A + N, B); idx.push(B, A + N, B + N); }
  };

  // a tapered tube through 3D points. w: half width, h: half thickness; prof(t): how wide it is along its length
  const PROF = { lock: t => Math.min(1, 0.45 + t * 2.2) * Math.pow(1 - Math.pow(t, 2.6), 0.75), blunt: t => Math.min(1, 0.5 + t * 2.5) * (t > 0.93 ? 0.72 : 1), rope: t => (t < 0.04 || t > 0.96 ? 0.55 : 1), spike: t => 1 - t * 0.98, ball: t => Math.sin(Math.PI * clamp(t, 0.03, 0.97)), orb: t => Math.sqrt(Math.max(0.02, 1 - (2 * t - 1) * (2 * t - 1))), pull: t => Math.min(1, 0.2 + t * 2.4), tail: t => Math.min(1, 0.4 + t * 3) * Math.pow(1 - Math.pow(t, 3.2), 0.7) };
  const tube = (pts, w, h, { prof = 'lock', seg = 9, sides = 8, tone = 1 + jit(0.13), c = null, out = null, bump = null, root = 0.62, groove = 0 } = {}) => {
    const P = spline(pts, seg), pf = PROF[prof], first = pos.length / 3; let right = null;
    for (let i = 0; i <= seg; i++) {
      const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(seg, i + 1)], t = i / seg;
      let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const tl = Math.hypot(...T) || 1; T = T.map(x => x / tl);
      let n = out || [p[0], Math.max(0, p[1] - 2.2) * 1.6, p[2]]; const d = n[0] * T[0] + n[1] * T[1] + n[2] * T[2]; n = n.map((x, k) => x - T[k] * d);
      let r = [n[1] * T[2] - n[2] * T[1], n[2] * T[0] - n[0] * T[2], n[0] * T[1] - n[1] * T[0]]; const rl = Math.hypot(...r);
      if (rl > 1e-4) { r = r.map(x => x / rl); if (right && r[0] * right[0] + r[1] * right[1] + r[2] * right[2] < 0) r = r.map(x => -x); } else r = right || [1, 0, 0];
      right = r; n = [T[1] * r[2] - T[2] * r[1], T[2] * r[0] - T[0] * r[2], T[0] * r[1] - T[1] * r[0]];
      const q = Math.max(0.03, pf(t)) * (bump ? bump(t) : 1);
      for (let j = 0; j < sides; j++) {
        const g = j / sides * Math.PI * 2, gr = groove ? 1 - groove * (j % 2) : 1, cx = Math.cos(g) * w * q * gr, cy = Math.sin(g) * h * q * gr;
        const lit = Math.abs(Math.sin(g));
        put([p[0] + r[0] * cx + n[0] * cy, p[1] + r[1] * cx + n[1] * cy, p[2] + r[2] * cx + n[2] * cy], tone * lerp(0.72, 1.1, lit) * lerp(root, 1.08, smooth(0, 0.35, t)) * (groove ? 1.06 - 0.3 * (j % 2) : 1) * (bump ? lerp(0.6, 1.05, clamp((bump(t) - 0.75) * 4)) : 1), c);
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) { const A = first + i * sides + j, B = first + i * sides + (j + 1) % sides; idx.push(A, B, A + sides, B, B + sides, A + sides); }
    for (let j = 1; j < sides - 1; j++) { idx.push(first, first + j + 1, first + j); const l = first + seg * sides; idx.push(l, l + j, l + j + 1); }
  };
  // a lock on the head: pts are [u, v, lift]
  const lock = (pts, w = 0.07, h = 0.03, o) => tube(spline(pts, 8).map(p => surf(p[0], p[1], p[2])), w, h, o);
  // the usual lock: from a to b over the head, a little raised in the middle
  const lay = (a, b, w, h = 0.03, o = {}) => { const l = o.lift ?? 0.045, e = o.end ?? 0.03, bend = o.bend || 0, dx = b[0] - a[0], dy = b[1] - a[1];
    lock([[a[0], a[1], o.start ?? l * 0.8], [a[0] + dx * 0.33 - dy * bend, a[1] + dy * 0.33 + dx * bend, l + 0.012], [a[0] + dx * 0.68 - dy * bend, a[1] + dy * 0.68 + dx * bend, l + 0.008], [b[0], b[1], e]], w, h, o); };
  // locks all round, from angle a0 to a1 (0 = front, PI = back), running from distance s0 to s1
  const fan = (n, a0, a1, s0, s1, w, o = {}) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0.5) + jit(o.ja ?? 0.05), z = a + (o.turn || 0) + jit(o.jt ?? 0.06), e = (typeof s1 === 'function' ? s1(a) : s1) + jit(o.js ?? 0.03);
    lay([Math.sin(a) * s0, Math.cos(a) * s0], [Math.sin(z) * e, Math.cos(z) * e], w * (1 + jit(0.12)), o.h ?? 0.03, { ...o, tone: undefined }); } };
  const ball = (x, y, z, r, o = {}) => tube([[x, y - r * (o.flat || 1), z], [x, y, z], [x, y + r * (o.flat || 1), z]], r, r, { prof: 'orb', seg: 6, sides: 8, out: [0, 0, 1], root: 0.75, ...o });
  // curls spread evenly over the head
  const curls = (n, lim, off, r, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, s = Math.sqrt((i + 0.5) / n) * (o.reach || 0.7), side = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (s > lim(side)) continue;
    const p = surf(Math.sin(a) * s, Math.cos(a) * s, off + jit(0.015) + (o.dome || 0) * (1 - s / 0.7)); ball(p[0], p[1], p[2], r * (1 + jit(0.18)), { tone: 0.98 + jit(0.14) }); } };
  // hair pulled from the whole hairline to a tie at [u, v]
  const pull = (u, v, { n = 24, f = 0.35, s = 0.48, b = 0.67, side = 0, w = 0.05 } = {}) => { const starts = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, aa = Math.abs(a > Math.PI ? a - Math.PI * 2 : a), x = Math.sin(a), len = lerp(lerp(f, s, smooth(0.75, 1.15, aa)), b, smooth(1.75, 2.3, aa));
    if (side && x * side < -0.02) continue; const p = [x * len, Math.cos(a) * len]; starts.push(p); }
    if (side) for (let i = 0; i < 9; i++) starts.push([side * 0.012, lerp(f - 0.03, -b + 0.04, i / 8)]);
    for (const p of starts) { if (Math.hypot(p[0] - u, p[1] - v) < 0.12) continue;
    lock([[p[0], p[1], side && Math.abs(p[0]) < 0.02 ? 0.035 : 0.006], [lerp(p[0], u, 0.3), lerp(p[1], v, 0.3), 0.045], [lerp(p[0], u, 0.7), lerp(p[1], v, 0.7), 0.05], [u, v, 0.045]], w, 0.02, { prof: 'pull', root: 0.85, sides: 6 }); } };
  // hair combed away from a parting at u = x; reach(v, side) gives where each lock ends
  const comb = (x, from, to, n, reach, w = 0.075, o = {}) => { for (const sd of o.only ? [o.only] : [-1, 1]) for (let i = 0; i < n; i++) { const v = lerp(from, to, i / (n - 1)), e = reach(v, sd); lay([x + sd * 0.012, v], [e[0] + jit(0.015), e[1] + jit(0.015)], w, 0.028, { lift: 0.055, start: 0.035, ...o }); } };
  const tie = (p, r, c, o = {}) => tube([[p[0] - (o.x || 0), p[1] - (o.y ?? 0.03), p[2] - (o.z || 0)], p, [p[0] + (o.x || 0), p[1] + (o.y ?? 0.03), p[2] + (o.z || 0)]], r, r, { prof: 'rope', seg: 4, sides: 10, c, tone: 1, root: 1 });
  // a plait along 3D points: two rows of lobes crossing each other
  const plait = (pts, r, n) => { const P = spline(pts, n); for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], sd = i % 2 ? 1 : -1, k = r * (1 - i / n * 0.35), ex = Math.abs(a[0]) < 0.2 || Math.abs(a[2]) > 0.2 ? [1, 0] : [0, 1], dx = (b[0] - a[0]), dy = b[1] - a[1], dz = b[2] - a[2];
    tube([[a[0] + ex[0] * sd * k * 0.75, a[1] - dy * 0.35, a[2] + ex[1] * sd * k * 0.75], [a[0] + dx * 0.5 + ex[0] * sd * k * 0.5, a[1] + dy * 0.5, a[2] + dz * 0.5 + ex[1] * sd * k * 0.5], [b[0] - ex[0] * sd * k * 0.35, b[1] + dy * 0.45, b[2] - ex[1] * sd * k * 0.35]], k * 0.62, k * 0.72, { prof: 'ball', seg: 5, sides: 7, root: 0.8, tone: 0.98 + jit(0.08) }); } };
  // a loose tail of a few locks around one path
  const tail = (pts, r, n = 6, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3, x = Math.cos(a), z = Math.sin(a), m = pts.length - 1; tube(pts.map((p, k) => { const q = r * (k === 0 ? 0.35 : k === m ? 0.3 : 0.62); return [p[0] + x * q, p[1] + (k === m ? jit(0.05) : 0), p[2] + z * q]; }), r * 0.62, r * 0.5, { prof: 'tail', out: [x, 0, z], root: 0.8, ...o }); } };
  const bun = (x, y, z, r, tilt = 0) => { ball(x, y, z, r * 0.86, { tone: 0.8 }); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, pts = []; for (let i = 0; i <= 4; i++) { const t = -1.1 + i * 0.6, b = a + i * 0.42, c = Math.cos(t) * r * 0.86, q = [Math.sin(b) * c, Math.sin(t) * r * 0.86, Math.cos(b) * c]; pts.push([x + q[0], y + q[1] * Math.cos(tilt) - q[2] * Math.sin(tilt), z + q[1] * Math.sin(tilt) + q[2] * Math.cos(tilt)]); } tube(pts, r * 0.42, r * 0.24, { prof: 'tail', seg: 7, sides: 6, root: 0.85 }); } };
  const faded = (o = {}) => cap({ f: 0.33, s: 0.46, b: 0.62, t: 0.01, dome: 0.004, ridges: 0, blunt: 0.1, fade: 0.75, fuzz: 0.05, shade: 0.8, ...o });

  // a beard shell on the lower face: top(a) is its upper edge at angle a (0 = front), out to angle A, down to y1
  const shell = (top, A, y1, t, skinny = 0) => { const N = 36, R = 8, first = pos.length / 3; for (let i = 0; i <= R; i++) for (let j = 0; j <= N; j++) { const a = lerp(-A, A, j / N), e = i / R, y = lerp(top(Math.abs(a)), y1, e), rim = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(e * 2 - 1), 5))) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(a) / A, 12))), g = skinny ? 0 : Math.cos(a * 34), b = BEND * 0.9, low = clamp((TOP - 0.566 + b - y) / b), r = RAD - (1 - Math.sqrt(1 - low * low)) * b * 0.6;
      const o = lerp(-0.008, t + g * 0.006, rim); put([Math.sin(a) * (r + o), y, Math.cos(a) * (r + o)], 0.88 + g * 0.14, null, skinny); }
    for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const p = first + i * (N + 1) + j; idx.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); } };

  const up = !hat;   // false: a hat covers the top, so buns and crests up there are left out
  make({ cap, tube, lock, lay, fan, ball, curls, pull, comb, tie, plait, tail, bun, faded, shell, rnd, jit, up, down, surf });

  // squeeze the hair to fit the hat: { y: where it starts, r: how wide it is there, top: how high, band: only a ring }
  if (hat) for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1], r = Math.hypot(pos[i], pos[i + 2]), k = hat.band ? 1 - smooth(0.03, 0.12, Math.abs(y - hat.y)) : smooth(hat.y - 0.07, hat.y + 0.01, y);
    if (r > hat.r) { const q = lerp(r, hat.r, k) / r; pos[i] *= q; pos[i + 2] *= q; } if (hat.top && y > hat.top) pos[i + 1] = hat.top;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const PI = Math.PI;
// a soft fringe: n locks side by side from u0 to u1, ending at v (a number or a function of u), all leaning by `lean`
const fringe = (k, n, u0, u1, v, w, lean = 0, o = {}) => { for (let i = 0; i < n; i++) { const u = lerp(u0, u1, i / (n - 1)); k.lay([u * 0.55 - lean * 0.5, 0.1 + k.jit(0.02)], [u + lean * 0.5, (typeof v === 'function' ? v(u) : v) + k.jit(o.jv ?? 0.012)], w, 0.026, { lift: 0.06, end: 0.04, ...o }); } };
const layers = (k, side = 0.52, back = 0.68, o = {}) => {   // short layered hair on the back and the sides
  const e = a => lerp(side, back, smooth(1.7, 2.3, Math.abs(a)));
  for (const s of [-1, 1]) { k.fan(7, s * 1.0, s * PI * 0.97, 0.24, e, 0.08, { lift: 0.045, end: 0.018, ...o }); k.fan(6, s * 1.05, s * PI * 0.92, 0.08, a => e(a) - 0.13, 0.085, { lift: 0.06, end: 0.045, ...o }); }
};
// the front of parted hair: locks from the parting to the temples, clear of the eyes
const frame = (k, x = 0, low = 0) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lay([x + s * 0.012, 0.25 - i * 0.03], [s * (0.24 + i * 0.05) + x * 0.15, 0.32 - i * 0.045 - low], 0.055, 0.03, { lift: 0.085, end: 0.05, bend: s * 0.16 }); };
// long hair: locks from the parting down the sides and the back to height y
const curtain = (k, x, y, { w = 0.075, wave = 0, front = 1.0, sideY = y, n = 9, lift = 0.05, tip = 0.03 } = {}) => {
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = s * lerp(front, PI * 0.98, i / (n - 1)), end = k.down(lerp(sideY, y, smooth(1.2, 2.2, Math.abs(a))) + k.jit(0.03)), L = i % 2 ? lift + 0.02 : lift, pts = [[x + s * 0.01, Math.cos(a) * 0.17, 0.045]];
    for (const q of [0.24, 0.42]) pts.push([Math.sin(a) * q + x * (0.4 - q), Math.cos(a) * q, L]);
    const m = Math.max(2, Math.round((end - 0.42) / 0.15)); for (let j = 1; j <= m; j++) { const q = lerp(0.42, end, j / m), aa = a + Math.sin(j * 1.9 + i * 0.9) * wave; pts.push([Math.sin(aa) * q, Math.cos(aa) * q, j === m ? tip : L + Math.cos(j * 1.9 + i) * wave * 0.12]); }
    k.lock(pts, w, 0.034, { prof: 'tail', seg: 8 + m * (wave ? 3 : 1) });
  }
};

// beard pieces
const jaw = y => a => lerp(y, 2.2, smooth(0.6, 1.3, a));
const mous = (k, w, tip) => { for (const s of [-1, 1]) for (const [d, q] of [[0, 1], [0.02, 0.8]]) k.tube([[s * 0.004, 2.045 - d, 0.292], [s * w * 0.45 * q, 2.045 - d, 0.292], [s * w * q, 2.03 + tip - d, 0.272]], 0.024, 0.024, { out: [0, 0, 1], root: 0.9, seg: 7 }); };
const chinLocks = (k, y) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 7 - r; i++) { const u = (i / (6 - r) - 0.5) * 2, x = u * 0.19; k.tube([[x * 1.05, 1.98, 0.3 - u * u * 0.07], [x * 1.1, 1.9, 0.33 - u * u * 0.06 + r * 0.02], [x * 0.75, lerp(1.9, y, 0.6), 0.325 + r * 0.015], [x * 0.35, y + u * u * 0.08 + k.jit(0.015), 0.305 + r * 0.01]], 0.05, 0.034, { out: [0, 0, 1], prof: 'tail', seg: 9 }); } };

const STYLES = {
  short(k) { k.cap(); layers(k); fringe(k, 6, -0.24, 0.2, 0.37, 0.062, 0.1); k.fan(5, -0.9, 0.9, 0.02, 0.26, 0.08, { lift: 0.075, end: 0.06, turn: 0.35 }); },
  side(k) { k.cap(); layers(k); k.comb(0.13, -0.2, 0.2, 6, (v, s) => s < 0 ? [-0.42, v * 1.1 + 0.03] : [0.44, v * 1.1 - 0.02], 0.07); for (let i = 0; i < 4; i++) k.lay([0.13, 0.16 + i * 0.035], [-0.16 - 0.07 * i + 0.05, 0.36 - i * 0.03], 0.062, 0.03, { lift: 0.085, end: 0.05, bend: -0.12 }); },
  spiky(k) { k.cap({ t: 0.03 }); layers(k, 0.5, 0.64); if (k.up) for (let i = 0; i < 26; i++) { const a = i * 2.4, s = Math.sqrt((i + 0.4) / 26) * 0.33, p = k.surf(Math.sin(a) * s, Math.cos(a) * s, 0.02), r = s / 0.33, l = 0.21 - r * 0.05; const X = Math.sin(a) * r, Z = Math.cos(a) * r;
    k.tube([p, [p[0] + X * l * 0.35, p[1] + l * 0.55, p[2] + Z * l * 0.35], [p[0] + X * l * 0.6 + k.jit(0.02), p[1] + l * (1.12 - r * 0.2), p[2] + Z * l * 0.6 + 0.02]], 0.062, 0.05, { prof: 'spike', seg: 4, sides: 6, out: [X, 0, Z || 1] }); }
    fringe(k, 5, -0.22, 0.22, 0.36, 0.055); },
  buzz(k) { k.cap({ t: 0.016, dome: 0.004, ridges: 0, fade: 0.3, fuzz: 0.09, blunt: 0.2, s: 0.46, b: 0.64, shade: 0.88 }); },
  curly(k) { k.cap({ t: 0.03, ridges: 0 }); k.curls(120, a => lerp(lerp(0.37, 0.5, smooth(0.8, 1.2, a)), 0.68, smooth(1.7, 2.3, a)), 0.05, 0.068, { dome: 0.05 }); },
  afro(k) { k.cap({ t: 0.05, ridges: 0 }); const n = 150, c = 2.36, R = 0.4; for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 1.62, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; const Y = c + y * R; if (z > 0.35 && Y < 2.4) continue; k.ball(x * R, Y, z * R - 0.03, 0.088 * (1 + k.jit(0.12)), { tone: 0.95 + k.jit(0.12) }); } },
  long(k) { k.cap({ s: 0.56, b: 0.75 }); curtain(k, 0, 1.5, { sideY: 1.62 }); frame(k); },
  pony(k) { k.cap({ t: 0.02 }); k.pull(0, -0.42); k.tie([0, 2.23, -0.37], 0.062, new THREE.Color(0xd63a3a), { y: 0.012, z: 0.03 }); k.tail([[0, 2.24, -0.39], [0, 2.22, -0.49], [0, 1.98, -0.52], [0.01, 1.74, -0.46], [0.02, 1.56, -0.43]], 0.095); },
  bun(k) { k.cap({ t: 0.02 }); k.pull(0, -0.38); k.bun(0, 2.3, -0.41, 0.135, 1.2); fringe(k, 2, -0.3, 0.3, 0.3, 0.035, 0, { lift: 0.04 }); },
  mohawk(k) { k.faded(); if (k.up) for (let i = 0; i < 15; i++) { const t = i / 14, a = lerp(1.05, -1.5, t), l = 0.3 - Math.abs(t - 0.4) * 0.2, y0 = 2.18 + Math.cos(a) * 0.2, z0 = Math.sin(a) * 0.25; const Y = Math.cos(a * 0.85), Z = Math.sin(a * 0.85);
    k.tube([[k.jit(0.01), y0, z0], [k.jit(0.012), y0 + Y * l * 0.6, z0 + Z * l * 0.6 - 0.01], [k.jit(0.02), y0 + Y * (l + 0.12), z0 + Z * (l + 0.12) - 0.05]], 0.07, 0.068, { prof: 'lock', out: [1, 0, 0], seg: 6 }); } else k.fan(3, PI - 0.1, PI + 0.1, 0.3, 0.7, 0.05); },
  fringe(k) { k.cap(); layers(k, 0.55, 0.7); fringe(k, 8, -0.27, 0.27, u => 0.415 - u * u * 0.5, 0.056, 0.03); k.fan(7, -1, 1, 0.01, 0.27, 0.08, { lift: 0.08, end: 0.07 }); },
  undercut(k) { k.faded(); for (let i = 0; i < 7; i++) { const v = lerp(-0.26, 0.26, i / 6); k.lay([0.2, v * 0.9], [-0.3 - k.rnd() * 0.05, v * 1.05 + 0.03], 0.066, 0.036, { lift: 0.075, end: 0.055, start: 0.02 }); } for (let i = 0; i < 4; i++) k.lay([0.16 - i * 0.05, 0.22], [-0.05 - i * 0.075, 0.375 - i * 0.02], 0.056, 0.032, { lift: 0.09, end: 0.05, bend: -0.15 }); },
  quiff(k) { k.faded({ s: 0.48 }); layers(k, 0.4, 0.55, { lift: 0.03 }); for (let i = 0; i < 7; i++) { const x = lerp(-0.2, 0.2, i / 6), b = 1 - Math.abs(x) * 1.6; k.lay([x, 0.12], [x * 1.1, -0.34], 0.055, 0.03, { lift: 0.06, start: 0.07 });
    if (k.up) k.tube([[x * 1.12, 2.39, 0.2], [x * 1.15, 2.47, 0.33], [x * 1.1 + 0.02, 2.47 + 0.15 * b, 0.36], [x + 0.03, 2.47 + 0.16 * b, 0.22], [x + 0.02, 2.46 + 0.06 * b, 0.02], [x, 2.43, -0.14]], 0.055, 0.06, { prof: 'tail', out: [0, 0.5, 1], seg: 11, root: 0.75 }); } },
  pomp(k) { k.cap({ t: 0.03, f: 0.32 }); layers(k, 0.52, 0.68); for (let i = 0; i < 8; i++) { const x = lerp(-0.23, 0.23, i / 7), b = 1 - Math.pow(Math.abs(x) / 0.23, 2) * 0.35;
    if (k.up) k.tube([[x, 2.36, 0.25], [x * 1.12, 2.43, 0.35], [x * 1.12, 2.44 + 0.16 * b, 0.38], [x * 1.05, 2.48 + 0.2 * b, 0.22], [x, 2.47 + 0.13 * b, 0], [x, 2.45, -0.2], [x * 1.02, 2.3, -0.31]], 0.058, 0.062, { prof: 'tail', out: [0, 0.6, 0.8], seg: 14, root: 0.8 }); else k.lay([x, 0.3], [x, -0.4], 0.05); } },
  slick(k) { k.cap({ t: 0.03, s: 0.5, b: 0.72 }); for (let i = 0; i < 11; i++) { const a = lerp(-1.25, 1.25, i / 10), x = Math.sin(a), s = lerp(0.33, 0.44, smooth(0.7, 1.2, Math.abs(a))); k.lock([[x * s, Math.cos(a) * s, 0.012], [x * 0.33, Math.cos(a) * 0.2, 0.062], [x * 0.36, -0.12, 0.066], [x * 0.38, -0.42, 0.05], [x * 0.36, -0.74 + Math.abs(x) * 0.06, 0.045]], 0.058, 0.028, { prof: 'tail', seg: 12, root: 0.85 }); } },
  messy(k) { k.cap(); layers(k, 0.56, 0.72, { jt: 0.3, js: 0.06, end: 0.06 }); fringe(k, 7, -0.25, 0.25, 0.385, 0.06, 0.05, { jv: 0.035, end: 0.055 }); if (k.up) for (let i = 0; i < 16; i++) { const a = i * 2.4, s = 0.05 + (i % 4) * 0.065, t = a + 0.9 + k.jit(0.5), l = 0.2; k.lock([[Math.sin(a) * s, Math.cos(a) * s, 0.03], [Math.sin(a) * s + Math.sin(t) * l * 0.4, Math.cos(a) * s + Math.cos(t) * l * 0.4, 0.105], [Math.sin(a) * s + Math.sin(t) * l, Math.cos(a) * s + Math.cos(t) * l, 0.125 + k.jit(0.03)]], 0.058, 0.032, { seg: 7 }); } },
  fade(k) { k.faded(); k.curls(58, () => 1, 0.045, 0.07, { dome: 0.05, reach: 0.37 }); },
  bowl(k) { k.cap({ f: 0.41, s: 0.47, b: 0.54, t: 0.055, dome: 0.035, ridges: 20, deep: 0.009, blunt: 0.85, shade: 0.92 }); k.fan(20, 0, PI * 1.9, 0.03, a => lerp(0.42, 0.55, smooth(1.2, 2.4, Math.abs(a > PI ? a - PI * 2 : a))), 0.066, { lift: 0.066, end: 0.06, prof: 'blunt', js: 0.004, ja: 0.01, jt: 0.02, h: 0.024 }); },
  emo(k) { k.cap(); layers(k, 0.6, 0.76); for (let i = 0; i < 7; i++) k.lay([0.17, 0.2 - i * 0.045], [-0.1 - i * 0.055, 0.44 - i * 0.045 + (i > 2 ? 0.05 : 0)], 0.068, 0.03, { lift: 0.075 + (i % 2) * 0.014, end: 0.045, bend: -0.13 }); k.comb(0.17, -0.2, 0.2, 5, (v, s) => [0.46, v * 1.2], 0.07, { only: 1 }); },
  mullet(k) { k.cap(); layers(k, 0.48, 0.66); fringe(k, 6, -0.24, 0.24, 0.37, 0.06, 0.03, { jv: 0.025 }); k.fan(5, -0.9, 0.9, 0.02, 0.25, 0.08, { lift: 0.08, end: 0.08 }); for (let i = 0; i < 9; i++) { const a = PI + lerp(-0.95, 0.95, i / 8); k.lay([Math.sin(a) * 0.4, Math.cos(a) * 0.4], [Math.sin(a) * 0.95, Math.cos(a) * (k.down(1.62 + k.jit(0.03)))], 0.07, 0.034, { lift: 0.055, end: 0.085, seg: 11 }); } },
  mid(k) { k.cap(); layers(k, 0.6, 0.72); k.comb(0, -0.22, 0.15, 5, (v, s) => [s * 0.5, v * 1.15], 0.07); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lay([s * 0.012, 0.23 - i * 0.03], [s * (0.27 + i * 0.045), 0.35 - i * 0.055], 0.058, 0.03, { lift: 0.09, end: 0.05, bend: s * 0.2 }); },
  wavy(k) { k.cap({ s: 0.56, b: 0.75 }); curtain(k, 0.06, 1.42, { sideY: 1.56, wave: 0.13, lift: 0.065, w: 0.08, n: 9 }); frame(k, 0.06); },
  bob(k) { k.cap({ s: 0.6, b: 0.75 }); curtain(k, 0.08, 1.93, { sideY: 1.95, w: 0.085, lift: 0.07, tip: 0.02 }); frame(k, 0.08); },
  bobfringe(k) { k.cap({ s: 0.6, b: 0.75 }); curtain(k, 0, 1.93, { sideY: 1.95, w: 0.085, lift: 0.07, tip: 0.02, front: 0.95 }); fringe(k, 9, -0.27, 0.27, u => 0.42 - u * u * 0.45, 0.05, 0, { prof: 'blunt', jv: 0.004, lift: 0.066 }); },
  twin(k) { k.cap({ t: 0.02 }); for (const s of [-1, 1]) { k.pull(s * 0.36, -0.12, { side: s, n: 26 }); k.tie([s * 0.345, 2.33, -0.115], 0.06, new THREE.Color(0xe85d9c), { y: -0.012, x: s * 0.03 }); k.tail([[s * 0.36, 2.34, -0.12], [s * 0.47, 2.36, -0.14], [s * 0.54, 2.18, -0.17], [s * 0.5, 1.96, -0.2], [s * 0.47, 1.93 - 0.2, -0.33]], 0.088); } fringe(k, 6, -0.22, 0.22, 0.38, 0.05, 0); },
  braids(k) { k.cap({ t: 0.03, s: 0.52, b: 0.7 }); for (const s of [-1, 1]) { k.pull(s * 0.6, 0.1, { side: s, n: 26, b: 0.68 }); k.plait([[s * 0.31, 2.09, 0.06], [s * 0.35, 1.98, 0.14], [s * 0.32, 1.9, 0.3], [s * 0.3, 1.7, 0.33], [s * 0.29, 1.46, 0.32]], 0.066, 10); k.tie([s * 0.29, 1.45, 0.32], 0.036, new THREE.Color(0x2f6fd6), { y: 0.018 }); k.tail([[s * 0.29, 1.45, 0.32], [s * 0.29, 1.4, 0.325], [s * 0.29, 1.34, 0.32]], 0.04, 4); } },
  braid(k) { k.cap({ t: 0.03, s: 0.52, b: 0.7 }); k.pull(0, -0.55); k.lay([0.1, 0.2], [-0.27, 0.32], 0.05, 0.026, { bend: -0.15 }); k.lay([0.1, 0.2], [0.27, 0.32], 0.045, 0.026, { bend: 0.15 }); k.plait([[0, 2.13, -0.34], [0, 2.02, -0.42], [0, 1.8, -0.42], [0, 1.5, -0.38], [0, 1.18, -0.36]], 0.095, 13); k.tie([0, 1.17, -0.36], 0.048, new THREE.Color(0xf2c94c), { y: 0.022 }); k.tail([[0, 1.17, -0.36], [0, 1.1, -0.37], [0, 1.0, -0.36]], 0.055, 5); },
  highpony(k) { k.cap({ t: 0.02 }); k.pull(0, k.up ? -0.16 : -0.42); if (k.up) { k.tie([0, 2.5, -0.17], 0.07, new THREE.Color(0xf4f4f2), { y: 0.035, z: -0.015 }); k.tail([[0, 2.52, -0.18], [0, 2.68, -0.26], [0, 2.62, -0.45], [0, 2.3, -0.54], [0.01, 1.95, -0.5], [0.02, 1.68, -0.42]], 0.105, 7, { seg: 13 }); } else k.tail([[0, 2.2, -0.36], [0, 2.18, -0.46], [0, 1.95, -0.5], [0.02, 1.68, -0.42]], 0.1); },
  space(k) { k.cap({ t: 0.02 }); for (const s of [-1, 1]) { k.pull(s * 0.22, -0.02, { side: s, n: 26 }); if (k.up) k.bun(s * 0.235, 2.54, -0.03, 0.135, 0); } fringe(k, 2, -0.31, 0.31, 0.33, 0.035, 0, { lift: 0.04 }); },
  topknot(k) { k.faded(); k.pull(0, -0.1, { f: 0.34, s: 0.34, b: 0.36, n: 18, w: 0.055 }); if (k.up) { k.tie([0, 2.49, -0.1], 0.06, new THREE.Color(0x2a2b30), { y: 0.03 }); k.bun(0, 2.6, -0.1, 0.12, 0); } },
  dreads(k) { k.cap({ t: 0.03, ridges: 0, s: 0.52, b: 0.72 }); for (const [n, q0, top, w] of [[21, 0.2, 1.64, 0.036], [15, 0.06, 1.74, 0.037]]) for (let i = 0; i < n; i++) { const a = lerp(0.98, PI * 2 - 0.98, i / (n - 1)) + k.jit(0.05), aa = Math.abs(a > PI ? a - PI * 2 : a), end = k.down(lerp(1.86, top, smooth(1.3, 2.2, aa)) + k.jit(0.05)), pts = []; for (let j = 0; j <= 6; j++) { const q = lerp(q0, end, j / 6), b = a + (j > 2 ? k.jit(0.035) : 0); pts.push([Math.sin(b) * q, Math.cos(b) * q, (q0 < 0.1 ? 0.085 : 0.045) - (j === 0 ? 0.03 : 0)]); } k.lock(pts, w, w, { prof: 'rope', seg: 16, sides: 6, bump: t => 0.92 + 0.12 * Math.sin(t * 50 + i) }); }
    for (let i = 0; i < 5; i++) { const u = lerp(-0.2, 0.2, i / 4); k.lock([[u * 0.6, 0.02, 0.05], [u, 0.2, 0.08], [u * 1.25 + 0.03, 0.375 + k.jit(0.03), 0.05]], 0.036, 0.036, { prof: 'rope', seg: 10, sides: 6, bump: t => 0.92 + 0.12 * Math.sin(t * 30 + i) }); } },
  corn(k) { k.faded({ fade: 0.45, b: 0.68, s: 0.48, shade: 0.7 }); for (let i = 0; i < 9; i++) { const a = lerp(-1.35, 1.35, i / 8), x = Math.sin(a), s = lerp(0.34, 0.45, smooth(0.6, 1.2, Math.abs(a))); k.lock([[x * s, Math.cos(a) * s, 0.01], [x * 0.32, Math.cos(a) * 0.17, 0.024], [x * 0.36, -0.16, 0.026], [x * 0.36, -0.45, 0.026], [x * 0.42, -0.72, 0.035], [x * 0.5, -k.down(1.66 + k.jit(0.02)), 0.03]], 0.031, 0.031, { prof: 'rope', seg: 44, sides: 6, root: 0.9, bump: t => 0.86 + 0.2 * Math.abs(Math.sin(t * 66)) }); } },

  // beards (drawn the same way, asked for as 'beard_' + id); the mouth area stays covered by a moustache
  beard_stubble(k) { k.shell(jaw(2.04), 1.75, 1.875, 0.004, 0.55); },
  beard_mous(k) { mous(k, 0.115, -0.018); },
  beard_handle(k) { mous(k, 0.15, 0.035); },
  beard_goatee(k) { mous(k, 0.1, -0.05); for (let i = -2; i <= 2; i++) k.tube([[i * 0.026, 1.965, 0.27], [i * 0.03, 1.91, 0.31], [i * 0.012, 1.83 + Math.abs(i) * 0.012, 0.3]], 0.03, 0.026, { out: [0, 0, 1] }); },
  beard_chin(k) { k.shell(a => lerp(1.925, 2.2, smooth(0.75, 1.35, a)), 1.62, 1.862, 0.016); },
  beard_short(k) { k.shell(jaw(2.03), 1.7, 1.868, 0.02); mous(k, 0.11, -0.03); },
  beard_full(k) { k.shell(jaw(2.03), 1.75, 1.862, 0.035); mous(k, 0.12, -0.035); chinLocks(k, 1.8); },
  beard_long(k) { k.shell(jaw(2.03), 1.75, 1.862, 0.035); mous(k, 0.13, -0.05); chinLocks(k, 1.56); }
};
