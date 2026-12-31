// Land, houses and building materials for City.
// PLOTS: land for sale, spread over the whole town. HOUSES: ready houses (Real estate) put on a plot you own. MATS: pieces you buy at Build It and place on your plot.
// Piece coordinates are local to the piece, front faces +z at rotation 0. solid: boxes [x0, z0, x1, z1] you can't walk through.
import { kitPut } from './city-kits.js';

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
// town: [id, x, z, width, depth, land price, area, ready house]
const TOWN = [
  ['p1', -84, -61, 14, 16, 800, 'Plot Avenue west', 'k_b'], ['p2', -44, -61, 17, 18, 1200, 'Plot Avenue'], ['p3', 13, -61, 14, 18, 1700, 'Plot Avenue, centre'],
  ['p4', 53, -61, 16, 18, 1200, 'Plot Avenue east', 'k_e'], ['p5', 88, -60, 13, 16, 700, 'Town edge'],
  ['p6', -78, -15, 16, 16, 1300, 'Main street west'], ['p7', 56, -15.5, 16, 17, 1800, 'Main street east', 'k_m'],
  ['p18', -74, 33.5, 16, 15, 1000, 'Quiet yard behind the casino'], ['p19', -23, 36, 24, 15, 2600, 'Big garden plot by the park'],
  ['p20', 0, 50, 16, 14, 1300, 'Sunset Row', 'k_g'], ['p21', 33, 50, 15, 14, 1200, 'Sunset Row'], ['p22', 80, 50, 16, 14, 900, 'Sunset Row east', 'k_a']
];
const HILLS = [['p11', 34, -105, -125, 20, 14, 6000], ['p16', 34, -80, -100, 20, 14, 6500], ['p13', 2, -105, -125, 22, 14, 9000, 'v_p'], ['p14', -32, -105, -125, 22, 14, 9000, 'v_k'], ['p15', -36, -136, -150, 22, 14, 12000, 'v_t']];
export const PLOTS = [
  ...TOWN.map(([id, x, z, w, d, land, area, ready]) => ({ id, x, z, y: 0, w, d, land, area, ready: ready || null })),
  ...HILLS.map(([id, x, z0, z1, w, d, land, ready]) => ({ id, ...mtLot(x, z0, z1, w, d), land, area: 'Mountain', elite: true, ready: ready || null })),
  { id: 'p17', x: 0, z: -186, y: MOUNT.top, w: 26, d: 16, land: 20000, area: 'Mountain top', elite: true, ready: 'v_u' }
].map((p, i) => ({ ...p, n: i + 1 }));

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

// ---------- ready houses ----------
// need: the narrowest plot it fits on. solids and seats are in the house's own coordinates; without solids the footprint is solid.
export const HOUSES = [];
// the kit houses: [depth for 10 m of width, door x on that width]
export const KIT_DOOR = { a: [7.9, 0], b: [6.2, -3], c: [8, 0], d: [5.9, 0.9], e: [7.9, 0], f: [9.8, 0.3], g: [8.1, -3.3], h: [7, 0], i: [8, 0], j: [6.7, -0.2], k: [11, 2.2], l: [9.9, 1.4], m: [10, 0.4], n: [7.7, -0.9], o: [8.1, 3], q: [7.1, 3], t: [10.7, 0], u: [7.6, 0.4] };
export const doorOf = (kit, w, d) => { const [dd, x] = KIT_DOOR[kit.slice(-1)] || [8, 0]; return Math.round(x * Math.min(w / 10, d / dd) * 100) / 100; };
const kitHouse = (id, name, price, kit, w, d, look) => HOUSES.push({ id, name, price, w, d, kit, dx: doorOf(kit, w, d), need: w + 3, build(g, h) {
  const dx = doorOf(kit, w, d);
  h.box(w + 0.5, 0.3, d + 0.5, 0xcfc8bb, 0, 0.15, 0, g);
  kitPut(g, 'suburban', kit, 0, 0.3, 0, 0, { fit: [w, d], look });
  for (const [x, m] of [[-w * 0.36, 'plant-bush-large'], [w * 0.36, 'plant-bush-detailed']]) if (Math.abs(x - dx) > 1.6) kitPut(g, 'nature', m, x, 0.1, d / 2 + 0.75, x, { w: 1.3 });
  h.box(1.5, 0.05, 1.6, 0xc9bda6, dx, 0.16, d / 2 + 0.9, g, false);
} });
kitHouse('cabin', 'Small cabin', 1500, 'building-type-i', 7, 6, 2);
kitHouse('cottage', 'Cottage', 2500, 'building-type-h', 8, 7, 5);
kitHouse('modern', 'Modern house', 4000, 'building-type-g', 9, 8, 7);
kitHouse('family', 'Family house', 5500, 'building-type-n', 10, 8, 1);
[['k_a', 'Suburban house A', 3000, 'building-type-a', 0], ['k_b', 'Suburban house B', 3200, 'building-type-b', 3], ['k_c', 'Suburban house C', 3600, 'building-type-c', 5],
 ['k_e', 'Suburban house E', 4200, 'building-type-e', 4], ['k_g', 'Suburban house G', 4800, 'building-type-g', 6], ['k_l', 'Suburban house L', 5400, 'building-type-l', 2],
 ['k_m', 'Suburban house M', 6000, 'building-type-m', 1]].forEach(([id, n, p, k, look]) => kitHouse(id, n, p, k, 9, 8, look));

// villas: the house on the left, on the right a sun deck with a pool, loungers, a parasol, hedges and palms
const VX = -5.2, PX = 5.4, PZ = 0;   // centre of the house and of the pool
const villa = (id, name, price, kit, look) => HOUSES.push({ id, name, price, w: 10, d: 8, dx: VX + doorOf(kit, 10, 8), kit, need: 20,
  solids: [[VX - 5, -4, VX + 5, 4], [PX - 3.1, PZ - 1.8, PX + 3.1, PZ + 1.8], [0.4, -4.6, 10, -3.9]],
  loungers: [[PX - 1.9, 4.1, 0.78], [PX + 0.5, 4.1, 0.78]], build(g, h) {
  h.box(10.5, 0.3, 8.5, 0xd6d0c4, VX, 0.15, 0, g);
  kitPut(g, 'suburban', kit, VX, 0.3, 0, 0, { fit: [10, 8], look });
  h.box(1.5, 0.05, 1.6, 0xc9bda6, VX + doorOf(kit, 10, 8), 0.16, 4.9, g, false);
  // deck
  h.box(9.6, 0.24, 10, 0xb98c5e, PX - 0.1, 0.12, 1.1, g, false);
  for (let z = -3.4; z < 6; z += 0.8) h.box(9.6, 0.012, 0.05, 0x8f6843, PX - 0.1, 0.246, z, g, false);
  // pool: stone rim, water, steps and a ladder
  for (const [w, d, x, z] of [[6.8, 0.5, 0, -1.95], [6.8, 0.5, 0, 1.95], [0.5, 3.5, -3.15, 0], [0.5, 3.5, 3.15, 0]]) h.box(w, 0.42, d, 0xefeae0, PX + x, 0.23, PZ + z, g, false);
  h.glow(5.9, 0.1, 3.5, 0x3fb4dc, PX, 0.3, PZ, 0, g); h.box(1, 0.06, 3.4, 0x8fdcf0, PX - 2.4, 0.33, PZ, g, false);
  for (const z of [-0.35, 0.35]) { h.cyl(0.04, 0.04, 0.75, 0xd6dce0, PX + 2.95, 0.7, PZ + z, 6, g); h.box(0.5, 0.06, 0.06, 0xd6dce0, PX + 3.1, 1.06, PZ + z, g); }
  // loungers with towels, a table and a parasol
  for (const [x, z] of [[PX - 1.9, 4.1], [PX + 0.5, 4.1]]) {
    h.box(0.85, 0.12, 1.9, 0xf4efe6, x, 0.6, z + 0.1, g); const b = h.box(0.85, 0.12, 0.85, 0xf4efe6, x, 0.82, z - 1.05, g); b.rotation.x = 0.55;
    h.box(0.86, 0.02, 0.6, 0x4f86a8, x, 0.67, z + 0.55, g, false); for (const sx of [-0.35, 0.35]) for (const sz of [-0.7, 0.9]) h.box(0.08, 0.36, 0.08, 0x9b7a55, x + sx, 0.42, z + sz, g);
  }
  h.cyl(0.3, 0.3, 0.06, 0x9b7a55, PX - 0.7, 0.68, 3.9, 12, g); h.cyl(0.04, 0.05, 0.45, 0x9b7a55, PX - 0.7, 0.45, 3.9, 6, g);
  h.cyl(0.05, 0.05, 2.9, 0xe9e4d8, PX + 2.4, 1.6, 4, 6, g); h.cone(1.7, 0.65, 0xd98a5b, PX + 2.4, 3.1, 4, g, 8); h.cyl(0.3, 0.35, 0.14, 0x8f8a80, PX + 2.4, 0.3, 4, 10, g);
  // green: hedge at the back, palms, bushes, garden lights
  for (let x = 1.2; x < 10; x += 1.75) kitPut(g, 'town', 'tt-hedge', x, 0.1, -4.25, 0, { w: 1.8 });
  kitPut(g, 'nature', 'tree-palm-detailed-tall', 1, 0.2, -2.9, 0.4, { h: 6.2 }); kitPut(g, 'nature', 'tree-palm-tall', 9.6, 0.2, -2.9, 1.7, { h: 5.4 }); kitPut(g, 'nature', 'tree-palm-bend', 9.6, 0.2, 5.3, 3.2, { h: 4.8 });
  for (const x of [VX - 3.8, VX + 3.8]) kitPut(g, 'nature', 'plant-bush-large', x, 0.1, 4.9, x, { w: 1.5 });
  for (const [x, z] of [[0.9, 5.8], [9.7, 1.9], [0.9, -1.4]]) { h.cyl(0.05, 0.06, 0.8, 0x2e3138, x, 0.6, z, 6, g); h.glow(0.2, 0.2, 0.2, 0xfff0b0, x, 1.05, z, 0, g); }
} });
villa('villa', 'Villa with a pool', 9000, 'building-type-d', 5);
villa('v_k', 'Hill villa', 16000, 'building-type-k', 1); villa('v_p', 'Panorama villa', 18000, 'building-type-f', 0); villa('v_q', 'Sky villa', 22000, 'building-type-q', 3);
villa('v_t', 'Summit villa', 26000, 'building-type-t', 6); villa('v_u', 'Top of the mountain', 40000, 'building-type-u', 7);
export const HOUSE = Object.fromEntries(HOUSES.map(x => [x.id, x]));
// the house stands at the back of the plot, its door faces +z
export const HOUSE_Z = -2.4;
// land with a ready house costs the land plus the house
PLOTS.forEach(p => { p.price = p.land + (p.ready ? HOUSE[p.ready].price : 0); });

// ---------- building materials ----------
const M = [];
const wall = (id, name, price, c, extra) => M.push({ id, name, price, tab: 'walls', w: 2, d: 0.24, solid: [[-1, -0.12, 1, 0.12]], build(g, h) {
  h.box(2, 3, 0.24, c, 0, 1.5, 0, g);
  if (extra) extra(g, h);
} });
wall('wall_wood', 'Wooden wall', 20, 0xb07a4a, (g, h) => { for (let y = 0.5; y < 3; y += 0.5) h.box(2.01, 0.03, 0.25, 0x8a5a33, 0, y, 0, g); });
wall('wall_brick', 'Brick wall', 30, 0xb5523b, (g, h) => { for (let y = 0.3; y < 3; y += 0.3) h.box(2.01, 0.025, 0.25, 0xd9c7b5, 0, y, 0, g); });
wall('wall_white', 'White wall', 25, 0xf2efe8);
wall('wall_concrete', 'Concrete wall', 30, 0xb9bcc0, (g, h) => { h.box(2.01, 0.04, 0.25, 0x9a9da1, 0, 1.5, 0, g); });
wall('wall_stone', 'Stone wall', 40, 0x9c968c, (g, h) => { for (const [x, y] of [[-0.5, 0.4], [0.4, 1.1], [-0.3, 1.9], [0.5, 2.6]]) h.box(0.6, 0.35, 0.26, 0x857f76, x, y, 0, g); });
M.push({ id: 'wall_glass', name: 'Glass wall', price: 45, tab: 'walls', w: 2, d: 0.24, solid: [[-1, -0.12, 1, 0.12]], build(g, h) {
  h.box(2, 0.2, 0.24, 0x30343b, 0, 0.1, 0, g); h.box(2, 0.2, 0.24, 0x30343b, 0, 2.9, 0, g); h.box(0.1, 3, 0.24, 0x30343b, -0.95, 1.5, 0, g); h.box(0.1, 3, 0.24, 0x30343b, 0.95, 1.5, 0, g);
  h.glass(1.8, 2.6, 0.06, 0, 1.5, 0, g);
} });
M.push({ id: 'wall_door', name: 'Wall with a door', price: 40, tab: 'walls', w: 2, d: 0.24, solid: [[-1, -0.12, -0.55, 0.12], [0.55, -0.12, 1, 0.12]], build(g, h) {
  h.box(0.45, 3, 0.24, 0xf2efe8, -0.775, 1.5, 0, g); h.box(0.45, 3, 0.24, 0xf2efe8, 0.775, 1.5, 0, g); h.box(1.1, 0.6, 0.24, 0xf2efe8, 0, 2.7, 0, g);
  const leaf = h.box(0.08, 2.35, 1.0, 0x7a4a2a, -0.5, 1.2, 0.55, g); void leaf;
} });
M.push({ id: 'wall_window', name: 'Wall with a window', price: 40, tab: 'walls', w: 2, d: 0.24, solid: [[-1, -0.12, 1, 0.12]], build(g, h) {
  h.box(2, 1, 0.24, 0xf2efe8, 0, 0.5, 0, g); h.box(2, 0.8, 0.24, 0xf2efe8, 0, 2.6, 0, g);
  h.box(0.4, 1.2, 0.24, 0xf2efe8, -0.8, 1.6, 0, g); h.box(0.4, 1.2, 0.24, 0xf2efe8, 0.8, 1.6, 0, g);
  h.glass(1.2, 1.2, 0.05, 0, 1.6, 0, g); h.box(1.3, 0.08, 0.36, 0xffffff, 0, 1.02, 0.02, g);
} });
M.push({ id: 'column', name: 'Column', price: 10, tab: 'walls', w: 0.4, d: 0.4, solid: [[-0.2, -0.2, 0.2, 0.2]], build(g, h) { h.box(0.4, 3, 0.4, 0xe8e4da, 0, 1.5, 0, g); } });
M.push({ id: 'fence', name: 'Fence', price: 8, tab: 'walls', w: 2, d: 0.12, solid: [[-1, -0.06, 1, 0.06]], build(g, h) {
  for (let x = -0.9; x < 1; x += 0.3) h.box(0.1, 1, 0.08, 0xffffff, x, 0.5, 0, g); h.box(2, 0.08, 0.06, 0xffffff, 0, 0.75, 0.05, g); h.box(2, 0.08, 0.06, 0xffffff, 0, 0.35, 0.05, g);
} });
// floors and roofs
const floor = (id, name, price, c, c2) => M.push({ id, name, price, tab: 'floors', w: 2, d: 2, build(g, h) {
  h.box(2, 0.1, 2, c, 0, 0.05, 0, g, false);
  if (c2) { h.box(0.98, 0.012, 0.98, c2, -0.5, 0.104, -0.5, g, false); h.box(0.98, 0.012, 0.98, c2, 0.5, 0.104, 0.5, g, false); }
} });
floor('floor_wood', 'Wooden floor', 15, 0xb08254);
floor('floor_tile', 'Tiled floor', 18, 0xe8e8e4, 0xcfcfcb);
floor('floor_dark', 'Dark floor', 18, 0x5a4636);
floor('path', 'Stone path', 10, 0xa8a196, 0x938c81);
M.push({ id: 'roof_flat', name: 'Flat roof', price: 25, tab: 'floors', roof: true, w: 2, d: 2, build(g, h) { h.box(2.1, 0.2, 2.1, 0x5f6670, 0, 3.1, 0, g); } });
M.push({ id: 'roof_red', name: 'Red roof tile', price: 30, tab: 'floors', roof: true, w: 2, d: 2, build(g, h) {
  const r = h.box(2.15, 0.16, 2.3, 0xa1442f, 0, 3.55, 0, g); r.rotation.x = 0.42; for (let z = -0.8; z <= 0.8; z += 0.4) { const l = h.box(2.16, 0.04, 0.06, 0x7f3322, 0, 3.55 - z * Math.sin(0.42) + 0.09, z * Math.cos(0.42), g); l.rotation.x = 0.42; }
} });
M.push({ id: 'roof_blue', name: 'Blue roof tile', price: 30, tab: 'floors', roof: true, w: 2, d: 2, build(g, h) {
  const r = h.box(2.15, 0.16, 2.3, 0x3f6f9e, 0, 3.55, 0, g); r.rotation.x = 0.42;
} });
M.push({ id: 'stairs', name: 'Porch steps', price: 20, tab: 'floors', w: 2, d: 1, build(g, h) { h.box(2, 0.15, 1, 0xcfc8bb, 0, 0.075, 0, g); h.box(2, 0.15, 0.5, 0xcfc8bb, 0, 0.22, -0.25, g); } });
// garden
M.push({ id: 'g_tree', name: 'Tree', price: 15, tab: 'garden', w: 1, d: 1, solid: [[-0.35, -0.35, 0.35, 0.35]], build(g, h) {
  kitPut(g, 'nature', 'tree-oak', 0, 0, 0, 0.6, { h: 4.2 });
} });
M.push({ id: 'g_pine', name: 'Pine', price: 15, tab: 'garden', w: 1, d: 1, solid: [[-0.35, -0.35, 0.35, 0.35]], build(g, h) {
  kitPut(g, 'nature', 'tree-pine-round-a', 0, 0, 0, 0, { h: 4.4 });
} });
M.push({ id: 'g_bush', name: 'Bush', price: 8, tab: 'garden', w: 1, d: 1, solid: [[-0.45, -0.45, 0.45, 0.45]], build(g, h) { kitPut(g, 'nature', 'plant-bush-large', 0, 0, 0, 0, { w: 1.2 }); } });
M.push({ id: 'g_flowers', name: 'Flower bed', price: 10, tab: 'garden', w: 2, d: 1, build(g, h) {
  h.box(2, 0.25, 1, 0x6d4c41, 0, 0.125, 0, g);
  [0xe57373, 0xffd54f, 0xba68c8, 0x64b5f6, 0xffffff].forEach((c, i) => h.box(0.22, 0.22, 0.22, c, -0.8 + i * 0.4, 0.36, (i % 2) * 0.3 - 0.15, g));
} });
M.push({ id: 'g_lamp', name: 'Garden lamp', price: 20, tab: 'garden', w: 0.4, d: 0.4, solid: [[-0.15, -0.15, 0.15, 0.15]], build(g, h) {
  h.cyl(0.06, 0.08, 2.2, 0x2e3138, 0, 1.1, 0, 6, g); h.glow(0.35, 0.35, 0.35, 0xfff0b0, 0, 2.35, 0, 0, g);
} });
M.push({ id: 'g_bench', name: 'Bench', price: 25, tab: 'garden', w: 2, d: 0.8, seat: [[-0.5, 0.05, 0.62], [0.5, 0.05, 0.62]], solid: [[-1, -0.35, 1, 0.3]], build(g, h) {
  h.box(1.9, 0.12, 0.6, 0x9b6b43, 0, 0.56, 0, g); h.box(1.9, 0.5, 0.1, 0x9b6b43, 0, 0.95, -0.27, g);
  h.box(0.12, 0.5, 0.5, 0x444444, -0.8, 0.25, 0, g); h.box(0.12, 0.5, 0.5, 0x444444, 0.8, 0.25, 0, g);
} });
M.push({ id: 'g_pool', name: 'Swimming pool', price: 300, tab: 'garden', w: 4, d: 2.6, build(g, h) {
  h.box(4, 0.3, 2.6, 0xefeae0, 0, 0.15, 0, g); h.glow(3.6, 0.08, 2.2, 0x3fb4dc, 0, 0.32, 0, 0, g);
} });
M.push({ id: 'g_mailbox', name: 'Mailbox', price: 12, tab: 'garden', w: 0.4, d: 0.4, solid: [[-0.15, -0.15, 0.15, 0.15]], build(g, h) {
  h.box(0.1, 1, 0.1, 0x5a3b22, 0, 0.5, 0, g); h.box(0.35, 0.3, 0.5, 0x2f6fd6, 0, 1.1, 0, g); h.box(0.04, 0.2, 0.1, 0xd63a3a, 0.2, 1.25, 0.1, g);
} });
M.push({ id: 'g_grill', name: 'BBQ grill', price: 60, tab: 'garden', w: 0.8, d: 0.6, solid: [[-0.4, -0.3, 0.4, 0.3]], build(g, h) {
  h.box(0.8, 0.5, 0.55, 0x2e3138, 0, 0.85, 0, g); h.box(0.05, 0.6, 0.05, 0x2e3138, -0.35, 0.3, 0, g); h.box(0.05, 0.6, 0.05, 0x2e3138, 0.35, 0.3, 0, g);
  h.glow(0.6, 0.02, 0.4, 0xff6b2c, 0, 1.11, 0, 0, g);
} });
// a garage for one car: your cars park here (open door at the front, +z)
M.push({ id: 'garage', name: 'Garage', price: 1800, tab: 'garden', w: 5, d: 7, garage: true,
  solid: [[-2.5, -3.5, 2.5, -3.2], [-2.5, -3.5, -2.2, 3.5], [2.2, -3.5, 2.5, 3.5]], build(g, h) {
  h.box(5, 0.12, 7, 0x8a8d93, 0, 0.06, 0, g);
  h.box(5, 3, 0.3, 0xd9d4cc, 0, 1.5, -3.35, g); h.box(0.3, 3, 7, 0xd9d4cc, -2.35, 1.5, 0, g); h.box(0.3, 3, 7, 0xd9d4cc, 2.35, 1.5, 0, g);
  h.box(5.4, 0.25, 7.4, 0x5b6068, 0, 3.12, 0, g); h.box(4.4, 0.5, 0.12, 0xe3e3e3, 0, 2.75, 3.5, g);
  for (let k = 0; k < 3; k++) h.box(4.4, 0.04, 0.13, 0xbfbfbf, 0, 2.55 + k * 0.12, 3.52, g);
} });
const kitMat = (id, name, price, w, d, kit, model, size, solid, more) => M.push({ id, name, price, tab: 'garden', w, d, solid: solid ? [[-w / 2, -d / 2, w / 2, d / 2]] : undefined, build(g) { kitPut(g, kit, model, 0, 0, 0, 0, size); }, ...more });
kitMat('g_palm', 'Palm tree', 40, 1, 1, 'nature', 'tree-palm-detailed-tall', { h: 5.6 }, true);
kitMat('g_autumn', 'Autumn tree', 20, 1, 1, 'nature', 'tree-oak-fall', { h: 4.2 }, true);
kitMat('g_hedge', 'Hedge', 14, 2, 0.8, 'town', 'tt-hedge', { w: 2 }, true);
kitMat('g_picnic', 'Picnic table', 70, 2, 2, 'town', 'tt-picnic-table', { w: 2 }, true);
kitMat('g_swing', 'Swing', 160, 3.2, 2.4, 'town', 'tt-swing', { w: 3.2 }, true);
kitMat('g_slide', 'Slide', 180, 2, 4, 'town', 'tt-slide', { w: 4 }, true);
kitMat('g_sandbox', 'Sandbox', 60, 2.6, 2.6, 'town', 'tt-sandbox', { w: 2.6 });
kitMat('g_rock', 'Rock', 10, 1.6, 1.4, 'nature', 'stone-large-d', { w: 1.6 }, true);
kitMat('g_statue', 'Column', 45, 0.8, 0.8, 'nature', 'statue-column', { h: 2.4 }, true);
M.push({ id: 'g_lounger', name: 'Sun lounger', price: 45, tab: 'garden', w: 1, d: 2.2, solid: [[-0.45, -1.1, 0.45, 1]], build(g, h) {
  h.box(0.85, 0.12, 1.5, 0xf4efe6, 0, 0.42, 0.25, g); const b = h.box(0.85, 0.12, 0.85, 0xf4efe6, 0, 0.62, -0.8, g); b.rotation.x = 0.5;
  h.box(0.86, 0.02, 0.5, 0x4f86a8, 0, 0.49, 0.6, g, false); for (const x of [-0.35, 0.35]) for (const z of [-0.45, 0.9]) h.box(0.08, 0.38, 0.08, 0x9b7a55, x, 0.19, z, g);
} });
export const MATS = M;
export const MAT = Object.fromEntries(M.map(x => [x.id, x]));
export const MAT_TABS = [['walls', 'Walls'], ['floors', 'Floors & roofs'], ['garden', 'Garden']];
