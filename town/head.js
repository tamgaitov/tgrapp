// The head: sculpted from profiles (width, face line, back line) with a drawn face, ears and a hair shell that follows the skull.
import * as THREE from 'three';
import { rng, toTex, grainy, canvas, noise, mat } from './tex.js';
import { HAIRC, EYES } from './wear.js';
const Y0 = 1.53, YH = 0.285, RAD = Math.PI / 180;
// height, half width, front, back, squareness (1 = oval, less = boxier): a long face with a wide square jaw
const ROWS = [[1.545, 0.037, 0.07, -0.03, 0.9], [1.551, 0.0515, 0.0845, -0.045, 0.78], [1.562, 0.061, 0.0895, -0.055, 0.74], [1.578, 0.0675, 0.0885, -0.066, 0.74], [1.597, 0.0708, 0.0905, -0.078, 0.77], [1.616, 0.0722, 0.0905, -0.087, 0.8],
  [1.636, 0.0725, 0.0895, -0.093, 0.84], [1.658, 0.0755, 0.089, -0.098, 0.84], [1.682, 0.076, 0.0885, -0.102, 0.82], [1.702, 0.076, 0.0925, -0.104, 0.8], [1.735, 0.0755, 0.0925, -0.104, 0.86], [1.768, 0.068, 0.076, -0.094, 0.95], [1.795, 0.038, 0.037, -0.052, 1]];
const row = y => { let i = 0; while (i < ROWS.length - 2 && ROWS[i + 1][0] < y) i++; const A = ROWS[i], B = ROWS[i + 1], k = Math.max(0, Math.min(1, (y - A[0]) / (B[0] - A[0]))); return A.map((v, j) => v + (B[j] - v) * k); };
const jaw = (y, d) => y + Math.max(0, Math.min(1, (Math.abs(d) - 34) / 56)) * Math.max(0, 1.614 - y) * 0.62;   // the jawline climbs from the chin to the ear
function skull(y, deg) { // point on the plain skull at a height and an angle (0 = face, 180 = back)
  const [, w, f, b, p] = row(y), a = deg * RAD, s = Math.sin(a), c = Math.cos(a), e = v => Math.sign(v) * Math.abs(v) ** p; return [e(s) * w, y, c > 0 ? e(c) * f : -((-c) ** 0.9) * -b]; }
// the features on top of it
const bell = (v, w) => Math.exp(-((v / w) ** 2)), line = (T, y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1], k = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a.map((v, j) => v + (b[j] - v) * k); };
const NOSE = [[1.617, 0, 0.012], [1.6215, 0.006, 0.014], [1.626, 0.0185, 0.0165], [1.632, 0.0255, 0.018], [1.639, 0.0255, 0.017], [1.65, 0.0195, 0.0135], [1.665, 0.0145, 0.0115], [1.682, 0.0095, 0.0105], [1.694, 0.0065, 0.011], [1.706, 0.001, 0.012]];   // height, how far out, half width at the foot
function face(y, deg) { const p = skull(y, deg), d = Math.abs(deg); if (d > 100) return p; const x = Math.abs(p[0]), g = Math.sign(p[0]); let z = 0, o = 0;
  const [, n, nw] = line(NOSE, y), t = Math.max(0, Math.min(1, (x - 0.0028) / (nw - 0.0028))); if (y > 1.617 && y < 1.706) z += n * (1 - t * t * (3 - 2 * t));
  z -= 0.0085 * bell(y - 1.684, 0.0115) * bell(x - 0.031, 0.0165); z += 0.0035 * bell(y - 1.682, 0.006) * bell(x - 0.031, 0.01);   // sockets and eyeballs
  z += 0.0075 * bell(y - 1.701, 0.0065) * bell(x - 0.026, 0.021) + 0.003 * bell(y - 1.702, 0.007) * bell(x, 0.012);      // brow
  z += 0.0042 * bell(y - 1.6065, 0.0042) * bell(x, 0.016) + 0.0045 * bell(y - 1.5975, 0.0045) * bell(x, 0.0155) - 0.0035 * bell(y - 1.5875, 0.005) * bell(x, 0.02);   // lips
  z += 0.0065 * bell(y - 1.566, 0.0125) * bell(x, 0.024);                                                                  // chin
  z += 0.0035 * bell(y - 1.655, 0.014) * bell(x - 0.045, 0.014); o += 0.0025 * bell(y - 1.66, 0.016) * bell(d - 62, 22);   // cheekbones, then hollow cheeks and the corner of the jaw
  z -= 0.003 * bell(y - 1.622, 0.016) * bell(x - 0.042, 0.014); o -= 0.0035 * bell(y - 1.625, 0.016) * bell(d - 58, 20); o += 0.003 * bell(y - 1.583, 0.014) * bell(d - 78, 24);
  return [p[0] + g * o, y, p[2] + z]; }
const ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
function beard(st, x, d, y) { if (st === 'none' || st === 'stubble' || d > 104) return 0; const e = 0.0028, box = (a, b, v, q = e) => ss(a - q, a + q, v) * (1 - ss(b - q, b + q, v)), dr = x * x * 9;
  let k = box(1.6105 - dr, 1.6195 - dr * 0.75, y, 0.002) * (1 - ss(0.0265, 0.031, x)) * (0.55 + 0.45 * ss(0, 0.003, x)); if (st === 'mous') return k;
  k = Math.max(k, (1 - ss(0.0235, 0.0295, x + (y < 1.57 ? (1.57 - y) * 0.3 : 0))) * (1 - ss(1.5865, 1.5915, y)), box(0.0265, 0.0335, x, 0.002) * (1 - ss(1.606, 1.613, y)) * (x > 0.02 ? 1 : 0)); if (st === 'goatee') return k;
  const top = 1.618 + 0.034 * ss(44, 84, d) + 0.02 * ss(78, 88, d); return Math.max(k, ss(0.0265, 0.0315, x) * (1 - ss(top - 0.004, top + 0.004, y)) * (1 - ss(94, 103, d))); }
const FR = [1.545, 1.551, 1.559, 1.567, 1.577, 1.5865, 1.593, 1.5985, 1.6025, 1.6075, 1.613, 1.6185, 1.624, 1.63, 1.637, 1.6465, 1.658, 1.669, 1.677, 1.6835, 1.69, 1.697, 1.7035, 1.712, 1.73, 1.75, 1.768, 1.783, 1.795], FD = [0, 3, 6.2, 10, 15, 21, 27, 33, 40, 49, 60, 74, 90, 110, 142, 180];
// the drawing is stretched so that the face gets most of it
const UE = 1.9, uOf = d => 0.5 + Math.sign(d) * 0.5 * (1 - (1 - Math.min(1, Math.abs(d) / 180)) ** UE), dOf = u => { const k = u * 2 - 1; return Math.sign(k) * 180 * (1 - (1 - Math.min(1, Math.abs(k))) ** (1 / UE)); };
const HAIRLINE = [[0, 1.75], [28, 1.757], [50, 1.742], [64, 1.71], [76, 1.668], [90, 1.668], [98, 1.694], [114, 1.696], [128, 1.65], [150, 1.612], [180, 1.604]];
const hairline = d => { d = Math.abs(d); let i = 0; while (i < HAIRLINE.length - 2 && HAIRLINE[i + 1][0] < d) i++; const a = HAIRLINE[i], b = HAIRLINE[i + 1]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); };

// v: volume on top, f: front swept up, j: mess, s: thickness at the sides, all: thickness everywhere, low: fringe
const CUT = { short: {}, buzz: { v: 0.08, f: 0, j: 0.12, s: 0.3 }, fade: { v: 1.25, f: 1, j: 1, s: 0.15 }, quiff: { v: 1.35, f: 1.75, j: 0.8, s: 0.4 }, slick: { v: 0.55, f: 0.1, j: 0.12, s: 0.8 }, messy: { v: 1.5, f: 1.3, j: 2.8, s: 1.3 }, fringe: { v: 1.1, f: -0.1, j: 1.3, s: 1.2, low: 0.046 }, curly: { v: 1.7, f: 1.2, j: 3, s: 1.5, all: 0.012 }, afro: { v: 1.4, f: 0.6, j: 1.6, s: 1, all: 0.044 }, long: { v: 0.8, f: 0.3, j: 0.6, s: 1.8, all: 0.004 }, pony: { v: 0.5, f: 0.1, j: 0.2, s: 0.8 }, bun: { v: 0.5, f: 0.1, j: 0.2, s: 0.8 }, mohawk: { v: 0.05, f: 0, j: 0.1, s: 0.2 } };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// painted by hand, so to say: soft shadows and warm tones are in the picture itself. What goes where is the same for every face, so it is worked out once:
// per point the shares of the plain skin, shadow, light and red, then blotches, shaved beard, hair and its streaks
const W = 448, H = 448, sm = ss; let MAPS = null;
function maps() { if (MAPS) return MAPS; const nz = noise(5, 40), blot = noise(9, 11), fine = noise(31, 90), M = new Float32Array(W * H * 8), SH = 1, HI = 2, RED = 3, D = Array.from({ length: W }, (_, i) => dOf((i + 0.5) / W)), sn = D.map(d => Math.abs(Math.sin(d * RAD))), hl = D.map(hairline);
  for (let j = 0; j < H; j++) { const y = Y0 + (1 - j / H) * YH, [, w, , , p] = row(y), [, nn, nw] = line(NOSE, y), v = j / H; for (let i = 0; i < W; i++) { const d = D[i], u = i / W, ad = Math.abs(d), x = sn[i] ** p * w, c = [1, 0, 0, 0]; let st = 0;
      const m = (k, t) => { if (k < 0.004) return; if (k > 1) k = 1; for (let q = 0; q < 4; q++) c[q] *= 1 - k; c[t] += k; };
      if (ad < 105) {
        m(0.34 * bell(y - 1.643, 0.017) * bell(x - 0.044, 0.02), RED); m(0.3 * bell(y - 1.633, 0.009) * bell(x, 0.014), RED);                               // warm cheeks and the tip of the nose
        m(0.65 * bell(y - 1.657, 0.007) * bell(x - 0.046, 0.016), HI); m(0.4 * bell(y - 1.732, 0.016) * bell(x, 0.034), HI); m(0.55 * bell(x, 0.0042) * sm(1.628, 1.64, y) * (1 - sm(1.685, 1.7, y)), HI); m(0.4 * bell(y - 1.566, 0.009) * bell(x, 0.014), HI); m(0.3 * bell(y - 1.7055, 0.004) * bell(x - 0.032, 0.014), HI);
        m(0.8 * bell(y - 1.692, 0.0062) * bell(x - 0.028, 0.0185), SH); m(0.66 * bell(y - 1.684, 0.012) * bell(x - 0.0135, 0.0055), SH); m(0.34 * bell(y - 1.669, 0.0045) * bell(x - 0.028, 0.0145), SH); m(0.22 * bell(y - 1.683, 0.013) * bell(x - 0.05, 0.008), SH);   // the eyes sit in shadow
        m(0.42 * bell(x - nw * 0.72, 0.0036) * sm(1.622, 1.63, y) * (1 - sm(1.668, 1.69, y)), SH); m(0.7 * bell(y - 1.6205, 0.0034) * bell(x, 0.013), SH); m(0.26 * bell(x, 0.0035) * bell(y - 1.6145, 0.004), SH);                                  // the nose
        { const f = Math.max(0, Math.min(1, (1.636 - y) / 0.036)), lx = 0.0185 + f * 0.0125; if (y < 1.64 && y > 1.592) m(0.48 * bell(x - lx, 0.0034) * sm(1.592, 1.602, y) * (1 - sm(1.632, 1.64, y)), SH); }                                          // from the nose to the mouth
        m(0.5 * bell(y - 1.5885, 0.0038) * bell(x, 0.017), SH); m(0.3 * bell(x - 0.028, 0.005) * bell(y - 1.601, 0.007), SH); m(0.2 * bell(x, 0.002) * bell(y - 1.565, 0.008), SH);
        m(0.5 * bell(y - (1.632 - (x - 0.045) * 0.5), 0.014) * bell(ad - 62, 18), SH); m(0.42 * bell(ad - 80, 20) * sm(1.69, 1.72, y), SH);                       // hollow cheeks, temples
        m(0.6 * (1 - sm(1.548, 1.562, y - Math.max(0, ad - 34) * 0.00062)), SH);
        st = (sm(0, 1, (1.632 - y + Math.max(0, ad - 40) * 0.0009) / 0.016) * (1 - 0.75 * bell(y - 1.603, 0.0075) * bell(x, 0.021)) * (0.72 + 0.56 * fine(u, v)));
      } else m(0.35 * (1 - sm(1.56, 1.62, y)), SH);
      const t = (blot(u, v) - 0.5) * 17 + (fine(u * 0.7, v) - 0.5) * 9, o = (j * W + i) * 8; M[o] = c[0]; M[o + 1] = c[1]; M[o + 2] = c[2]; M[o + 3] = c[3]; M[o + 4] = t; M[o + 5] = st; M[o + 6] = sm(-0.0035, 0.004, y - hl[i] + (nz(u, v * 0.4) - 0.5) * 0.011); M[o + 7] = nz(u, v * 0.12) - 0.5; } }
  return MAPS = { M, D, sn, nz }; }
function faceTex(skin, hair, look) { const bald = look.hair === 'bald', stub = look.beard === 'none' ? 0.1 : look.beard === 'stubble' ? 0.42 : 0.22, lum = (skin[0] + skin[1] + skin[2]) / 480, { M, D, sn, nz } = maps(), hasB = !['none', 'stubble'].includes(look.beard);
  const SH = [skin[0] * 0.5, skin[1] * 0.37, skin[2] * 0.32], HI = [Math.min(250, skin[0] * 1.14 + 8), Math.min(240, skin[1] * 1.16 + 8), Math.min(230, skin[2] * 1.16 + 6)], RED = [skin[0] * 0.95, skin[1] * 0.68, skin[2] * 0.6], DARK = [skin[0] * 0.3, skin[1] * 0.2, skin[2] * 0.17], STB = hair.map((q, i) => q * 0.35 + skin[i] * 0.32);
  const c = canvas(W, H, g => { const im = g.createImageData(W, H), A = im.data; for (let j = 0; j < H; j++) { const y = Y0 + (1 - j / H) * YH, [, w, , , p] = row(y), low = hasB && y < 1.7; for (let i = 0; i < W; i++) { const o = (j * W + i) * 8, q = (j * W + i) * 4, a0 = M[o], a1 = M[o + 1], a2 = M[o + 2], a3 = M[o + 3], t = M[o + 4] * lum, k = Math.min(1, M[o + 5] * stub), hk = bald ? 0 : M[o + 6], s2 = M[o + 7] * 44; let bk = 0, b2 = 0;
      if (low) { const ad = Math.abs(D[i]); if (ad < 105) { bk = beard(look.beard, sn[i] ** p * w, ad, y + (nz(i / W, j / H * 0.5) - 0.5) * 0.005) * 0.96; if (bk) b2 = (nz(i / W * 1.5, j / H * 0.16) - 0.5) * 50 - 14; } }
      for (let n = 0; n < 3; n++) { const f = n ? n === 1 ? 0.75 : 0.6 : 1; let z = skin[n] * a0 + SH[n] * a1 + HI[n] * a2 + RED[n] * a3; z += (STB[n] - z) * k + t * (1 - n * 0.1); z += (hair[n] + b2 * f - z) * bk; z += (hair[n] + s2 * f - z) * hk; A[q + n] = z; } A[q + 3] = 255; } } g.putImageData(im, 0, 0); });
  const g = c.getContext('2d'), P = (x, y) => { const [, w, , , p] = row(y); return [W * uOf(Math.sign(x) * Math.asin(Math.min(1, (Math.abs(x) / w) ** (1 / p))) / RAD), H * (1 - (y - Y0) / YH)]; }, rgba = (q, a) => `rgba(${q.map(v => v | 0)},${a})`;
  // a smooth closed shape through the points
  const blob = (col, pts, s = 1) => { const q = pts.map(([x, y]) => P(s * x, y)), n = q.length, md = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.fillStyle = col; g.beginPath(); g.moveTo(...md(q[n - 1], q[0])); for (let i = 0; i < n; i++) g.quadraticCurveTo(...q[i], ...md(q[i], q[(i + 1) % n])); g.fill(); };
  const stroke = (col, wd, pts, s = 1) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = g.lineJoin = 'round'; const q = pts.map(([x, y]) => P(s * x, y)); g.beginPath(); g.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) g.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); g.lineTo(...q[q.length - 1]); g.stroke(); };
  const brow = hair.map((q, i) => Math.min(150, q * 0.55 + 8) * 0.9 + DARK[i] * 0.1), iris = hex(EYES[look.eyes][0]);
  for (const s of [-1, 1]) {
    blob(rgba(DARK, 0.5), [[0.0145, 1.681], [0.022, 1.6885], [0.034, 1.69], [0.045, 1.6845], [0.0475, 1.6795], [0.036, 1.6745], [0.022, 1.6752]], s);
    // the eye: white in the shadow of the lid, iris, lids
    g.save(); { const L = [[0.0155, 1.6795], [0.019, 1.6822], [0.026, 1.6851], [0.034, 1.6853], [0.041, 1.6828], [0.0462, 1.6795], [0.039, 1.6765], [0.031, 1.6755], [0.0225, 1.6768]].map(([x, y]) => P(s * x, y)); g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.clip();
      g.fillStyle = rgba([206, 198, 190], 1); g.fillRect(0, 0, W, H); const [cx, cy] = P(s * 0.0305, 1.6818), ry = H * 0.005 / YH, rx = Math.abs(P(s * 0.0355, 1.6818)[0] - cx); const E = (k, col, dx = 0, dy = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx + dx, cy + dy, rx * k, ry * k, 0, 0, 7); g.fill(); };
      E(1.06, rgba(iris.map(q => q * 0.35), 1)); E(0.86, rgba(iris.map(q => q * 0.72 + 14), 1)); E(0.6, rgba(iris, 0.7), 0, ry * 0.25); E(0.42, '#0b0a0c');
      const gr = g.createLinearGradient(0, P(0.03, 1.688)[1], 0, P(0.03, 1.6785)[1]); gr.addColorStop(0, 'rgba(28,14,12,.85)'); gr.addColorStop(0.55, 'rgba(40,20,18,.3)'); gr.addColorStop(1, 'rgba(40,20,18,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); E(0.17, 'rgba(255,255,255,.92)', -rx * 0.3, -ry * 0.25); } g.restore();
    stroke(rgba(DARK.map(q => q * 0.45), 0.95), 3.8, [[0.0152, 1.6793], [0.019, 1.6826], [0.026, 1.6856], [0.034, 1.6858], [0.0415, 1.6832], [0.0478, 1.679]], s); stroke(rgba(DARK, 0.55), 1.8, [[0.0475, 1.679], [0.039, 1.676], [0.031, 1.6748], [0.0215, 1.6762]], s);
    stroke(rgba(DARK, 0.5), 2, [[0.0165, 1.6855], [0.026, 1.6893], [0.036, 1.6893], [0.0465, 1.685]], s); stroke(rgba(SH, 0.6), 2.4, [[0.016, 1.6745], [0.024, 1.6705], [0.034, 1.6695], [0.041, 1.6715]], s);
    // brows, heavy and low
    blob(rgba(brow, 0.93), [[0.008, 1.691], [0.0085, 1.699], [0.02, 1.7015], [0.033, 1.7055], [0.044, 1.704], [0.055, 1.6945], [0.044, 1.6975], [0.032, 1.6962], [0.02, 1.692]], s);
    for (let i = 0; i < 13; i++) { const k = i / 12, x = 0.0115 + k * 0.035, y = 1.694 + Math.sin(k * 2.3) * 0.006; stroke(rgba(brow.map(q => q * (i % 2 ? 0.6 : 1.25)), 0.6), 1.3, [[x, y - 0.0015], [x + 0.003, y + 0.002], [x + 0.0055, y + 0.0045]], s); }
    blob(rgba(DARK.map(q => q * 0.7), 0.85), [[0.0035, 1.6212], [0.0065, 1.6242], [0.0115, 1.6238], [0.0115, 1.6212], [0.007, 1.6198]], s); stroke(rgba(SH, 0.75), 2, [[0.0125, 1.6215], [0.0165, 1.625], [0.0165, 1.632], [0.0135, 1.637]], s); }
  // mouth
  const LIP = [skin[0] * 0.78, skin[1] * 0.53, skin[2] * 0.5], LIP2 = [skin[0] * 0.9, skin[1] * 0.66, skin[2] * 0.6];
  blob(rgba(LIP, 0.62), [[-0.0255, 1.6022], [-0.013, 1.6075], [-0.0045, 1.6092], [0, 1.6076], [0.0045, 1.6092], [0.013, 1.6075], [0.0255, 1.6022], [0.012, 1.6005], [0, 1.601], [-0.012, 1.6005]]); blob(rgba(LIP2, 0.6), [[-0.0235, 1.602], [0, 1.6025], [0.0235, 1.602], [0.015, 1.595], [0, 1.5932], [-0.015, 1.5955]]); blob(rgba(HI, 0.28), [[-0.01, 1.5985], [0, 1.5995], [0.01, 1.5985], [0.005, 1.596], [-0.005, 1.596]]);
  stroke(rgba(DARK.map(q => q * 0.7), 0.9), 2.3, [[-0.028, 1.6026], [-0.015, 1.6024], [-0.005, 1.6022], [0, 1.6014], [0.005, 1.6022], [0.015, 1.6024], [0.028, 1.6026]]); for (const s of [-1, 1]) stroke(rgba(SH, 0.7), 3, [[0.0275, 1.6045], [0.0292, 1.6025], [0.029, 1.5995]], s);
  const t = toTex(c); t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
const mesh = (pos, uv, ix, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

const strand = noise(77, 26), FLAT = false;
export function makeHead(pivotY, skin, skinM, look, hat) {
  const hc = HAIRC[look.hairc], hairM = mat(toTex(grainy(128, 64, hc, { grain: 7, stain: 14, seed: 13, f: (u, v, p) => { const k = ((strand(u, v * 0.12) - 0.5) * 62 + (strand(u * 2, v * 0.2 + 0.5) - 0.5) * 26) * Math.min(1, 0.22 + (hc[0] + hc[1] + hc[2]) / 420); return [p[0] + k, p[1] + k * 0.7, p[2] + k * 0.5]; } }), 1, 1), { side: THREE.DoubleSide }); hairM.map.magFilter = THREE.LinearFilter; hairM.flatShading = FLAT;
  const G = new THREE.Group(), degs = [...FD.slice(1).reverse().map(d => -d), ...FD], n = degs.length;
  { const pos = [], uv = [], ix = [];
    for (const y of FR) for (const d of degs) { const p = face(y, d), Y = jaw(y, d), bk = beard(look.beard, Math.abs(skull(y, d)[0]), Math.abs(d), y) * (look.beard === 'full' ? 0.0085 : 0.005), l = Math.hypot(p[0], p[2]) || 1; pos.push(p[0] + p[0] / l * bk, Y - (look.beard === 'full' && y < 1.57 ? bk * 1.3 : 0) - pivotY, p[2] + p[2] / l * bk); uv.push(uOf(d), (y - Y0) / YH); }
    for (let j = 0; j < FR.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; i < n / 2 - 1 ? ix.push(a, b, d, a, d, c) : ix.push(a, b, c, b, d, c); }
    const t = pos.length / 3, l = (FR.length - 1) * n; pos.push(0, 1.8 - pivotY, -0.008, 0, 1.57 - pivotY, 0.005); uv.push(0.5, 0.97, 0.02, 0.05); for (let i = 0; i < n - 1; i++) ix.push(l + i, l + i + 1, t, i + 1, i, t + 1);
    const o = mesh(pos, uv, ix, mat(faceTex(skin, hc.map(q => q * 0.92), look))), N = o.geometry.attributes.normal; for (let j = 0; j < FR.length; j++) { const a = j * n, b = a + n - 1, v = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, ...v); N.setXYZ(b, ...v); } G.add(o); }
  for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(1, 12, 9), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); { const q = Math.hypot(y, p.getZ(i)); p.setX(i, p.getX(i) * 0.011 - (q < 0.72 && p.getX(i) * s > 0 ? s * 0.0085 * (1 - q) : 0)); } p.setY(i, y * 0.033); p.setZ(i, p.getZ(i) * (y > 0 ? 0.0185 : 0.0185 + y * 0.009) - y * 0.003); } e.computeVertexNormals();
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
  return G;
}
