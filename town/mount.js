// Shape of the mountain, the same as in City. Coordinates are its own; the city moves it by (OX, OZ).
export const OX = 34, OZ = -250;
// the Mountain up north: a road climbs its south face in long bends, back and forth, to the villa on top; rocky peaks stand behind it.
// rx, rz: half sizes of its rounded foot, top: height of the villa on top, W: road width
export const MOUNT = { x: 0, z: -156, rx: 90, rz: 80, top: 22.4, W: 4.8 };
// The road is one line: up from Plot Avenue, three legs across the slope with a hairpin at each end, then in to the gate on top. ROAD_LINE: its centre points { x, z, y }.
const WAY = [[0, -66], [1.5, -75], [10, -84.5], [26, -90], [44, -91], [58, -95], [64, -104.5], [58, -113.5], [40, -116], [18, -114], [-6, -116], [-30, -118], [-48, -118.5], [-62, -123], [-68.5, -132.5], [-62, -142], [-42, -145.5], [-18, -143.5], [6, -144.5], [28, -145], [44, -149], [49.5, -158.5], [42, -167], [26, -169.5], [11, -169.5], [2, -172.5], [0, -178.3]];
export const TURNAROUND = { x: 0.8, z: -173, r: 4.6 };   // where you can turn a car round at the top
export const ROAD_LINE = (() => {
  const L = []; for (let z = -49.95; z > -66; z -= 1) L.push({ x: 0, z, y: 0 });
  const at = i => WAY[i] || [0, i < 0 ? -58 : -186];
  for (let i = 0; i < WAY.length - 1; i++) { const p = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = [0]; for (let k = 0; k < 3; k++) t.push(t[k] + Math.sqrt(Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1])));   // centripetal spline: no loops or bulges in the hairpins
    const n = Math.ceil((t[2] - t[1]) ** 2 / 0.8), mix = (a, b, ta, tb, s) => [0, 1].map(q => a[q] + (b[q] - a[q]) * (s - ta) / (tb - ta));
    for (let j = 0; j < n; j++) { const s = t[1] + (t[2] - t[1]) * j / n, a = mix(p[0], p[1], t[0], t[1], s), b = mix(p[1], p[2], t[1], t[2], s), c = mix(p[2], p[3], t[2], t[3], s), [x, z] = mix(mix(a, b, t[0], t[2], s), mix(b, c, t[1], t[3], s), t[1], t[2], s); L.push({ x, z, y: 0 }); } }
  L.push({ x: 0, z: -178.3, y: 0 });
  const run = [0]; for (let i = 1; i < L.length; i++) run.push(run[i - 1] + Math.hypot(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z));
  const a = run[L.findIndex(p => p.z < -72)], b = run[run.length - 1] - 15, e = 0.05;   // an even climb that starts and ends gently
  L.forEach((p, i) => { const u = Math.max(0, Math.min(1, (run[i] - a) / (b - a))), f = v => v < e ? v * v / 2 / e : v - e / 2; p.y = MOUNT.top * (u < 0.5 ? f(u) : 1 - e - f(1 - u)) / (1 - e); });
  return L;
})();
// distance to the middle of the road and the road's height there (only near the road: further than 12 m it answers "far")
const CELL = 8, NEAR = new Map(); ROAD_LINE.forEach((a, i) => { const b = ROAD_LINE[i + 1]; if (!b) return; for (let u = Math.floor((a.x - 13) / CELL); u <= (a.x + 13) / CELL; u++) for (let v = Math.floor((a.z - 13) / CELL); v <= (a.z + 13) / CELL; v++) { const k = u * 1000 + v; if (!NEAR.has(k)) NEAR.set(k, []); NEAR.get(k).push([a, b]); } });
export function mountRoad(x, z) {
  const best = [1e9, 0]; for (const [a, b] of NEAR.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) || []) { const ex = b.x - a.x, ez = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez))), d = Math.hypot(a.x + ex * t - x, a.z + ez * t - z); if (d < best[0]) { best[0] = d; best[1] = a.y + (b.y - a.y) * t; } }
  return best;
}
// a terrace above a stretch of the road (z0 to z1), its gate at x level with the road
const r1 = v => Math.round(v * 10) / 10;
function mtLot(x, z0, z1, w, d) { let p = null; for (const q of ROAD_LINE) if (q.z < z0 && q.z > z1 && (!p || Math.abs(q.x - x) < Math.abs(p.x - x))) p = q; return { x, z: r1(p.z - MOUNT.W / 2 - 2.6 - d / 2), y: Math.round(p.y * 100) / 100, w, d }; }
const HILLS = [['p11', 34, -105, -125, 20, 14, 6000], ['p16', 34, -80, -100, 20, 14, 6500], ['p13', 2, -105, -125, 22, 14, 9000, 'v_p'], ['p14', -32, -105, -125, 22, 14, 9000, 'v_k'], ['p15', -36, -136, -150, 22, 14, 12000, 'v_t']];
export const PLOTS = [...HILLS.map(([id, x, z0, z1, w, d]) => ({ id, ...mtLot(x, z0, z1, w, d) })), { id: 'p17', x: 0, z: -186, y: MOUNT.top, w: 26, d: 16 }];

const TERR = PLOTS.filter(p => p.y > 0);
// footpaths from the gates of the terraces to the road: { x, z } points
export const PATHS = TERR.filter(p => p.id !== 'p17').map(p => { const out = []; for (let z = p.z + p.d / 2; z < p.z + p.d / 2 + 14; z += 0.5) { out.push({ x: p.x, z }); if (mountRoad(p.x, z)[0] < MOUNT.W / 2 - 0.1) break; } return out; });
export const inApron = (x, z, w = 1.2) => PATHS.some(L => Math.abs(x - L[0].x) < w && z > L[0].z - w && z < L[L.length - 1].z + w);
// how far inside the foot of the mountain a point is, metres (below 0: outside)
const mountIn = (x, z) => (1 - ((Math.abs(x - MOUNT.x) / MOUNT.rx) ** 2.6 + (Math.abs(z - MOUNT.z) / MOUNT.rz) ** 2.6) ** (1 / 2.6)) * MOUNT.rz;
// the bare slope: it takes its height from the road round about, falls away at the foot and rises in peaks at the back
const PEAKS = [[10, -213, 14, 17], [-34, -206, 11, 15], [46, -203, 8, 14]], SLOPE = new Map();
function slope(i, j) { const k = i * 1000 + j; let h = SLOPE.get(k); if (h !== undefined) return h; const x = i * 3, z = j * 3; let s = 0, w = 0; for (let q = 0; q < ROAD_LINE.length; q += 4) { const p = ROAD_LINE[q], c = 1 / ((p.x - x) ** 2 + (p.z - z) ** 2 + 25) ** 2; s += p.y * c; w += c; }
  h = s / w; for (const [a, b, up, r] of PEAKS) h += up * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / r / r); h += (Math.sin(x * 0.21 + z * 0.13) + Math.sin(z * 0.27 - x * 0.09)) * 0.5; SLOPE.set(k, h); return h; }
// height of the mountain at a point (the road and the terraces are flat across)
export function mountH(x, z) {
  const inn = mountIn(x, z); if (inn <= 0) return 0;
  const W = MOUNT.W, u = x / 3, v = z / 3, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, back = Math.max(0, Math.min(1, (-z - 150) / 40));
  let h = Math.max(0, Math.min((slope(i, j) * (1 - a) + slope(i + 1, j) * a) * (1 - b) + (slope(i, j + 1) * (1 - a) + slope(i + 1, j + 1) * a) * b, inn * (0.75 + back * 0.75)));
  for (const pl of TERR) { const e = Math.max(Math.abs(x - pl.x) - pl.w / 2, Math.abs(z - pl.z) - pl.d / 2); if (e <= 1.1) h = pl.y; else if (e < 5) h = pl.y + (h - pl.y) * (e - 1.1) / 3.9; }
  const [bd, by] = mountRoad(x, z);
  if (bd < W / 2 + 0.3) return by;
  for (const pl of TERR) if (Math.abs(x - pl.x) < pl.w / 2 + 1.1 && Math.abs(z - pl.z) < pl.d / 2 + 1.1) return pl.y;   // no bank, from the road or a neighbour, spills onto a terrace
  if (bd < W / 2 + 3.5) return by + (h - by) * (bd - W / 2 - 0.3) / 3.2;
  return h;
}
