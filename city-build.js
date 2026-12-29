// Land, houses and building materials for City.
// PLOTS: land for sale, spread over the whole town. HOUSES: ready houses (Real estate) put on a plot you own. MATS: pieces you buy at Build It and place on your plot.
// Piece coordinates are local to the piece, front faces +z at rotation 0. solid: boxes [x0, z0, x1, z1] you can't walk through.
import { kitPut } from './city-kits.js';

// the Mountain up north: a road winds twice round it to the top, villas with a view on its terraces
export const MOUNT = { x: 0, z: -155, R: 80, H: 32, turns: 2, top: 22.4, W: 4.8 };
function mtLot(k, th, w, d) {   // a terrace just inside the road: k = which turn, th = angle (0 = south)
  const t = (k + th / (2 * Math.PI)) / MOUNT.turns, y = t * MOUNT.top, reach = w / 2 * Math.abs(Math.sin(th)) + d / 2 * Math.abs(Math.cos(th));
  const r = MOUNT.R * (1 - y / MOUNT.H) - MOUNT.W / 2 - 1.2 - reach;
  return { x: Math.round((MOUNT.x + Math.sin(th) * r) * 10) / 10, z: Math.round((MOUNT.z + Math.cos(th) * r) * 10) / 10, y: Math.round(y * 100) / 100, w, d };
}
const H = Math.PI / 2;
// town: [id, x, z, width, depth, land price, area, ready house]
const TOWN = [
  ['p1', -84, -61, 14, 16, 800, 'Plot Avenue west', 'k_b'], ['p2', -44, -61, 17, 18, 1200, 'Plot Avenue'], ['p3', 13, -61, 14, 18, 1700, 'Plot Avenue, centre'],
  ['p4', 53, -61, 16, 18, 1200, 'Plot Avenue east', 'k_e'], ['p5', 88, -60, 13, 16, 700, 'Town edge'],
  ['p6', -78, -15, 16, 16, 1300, 'Main street west'], ['p7', 56, -15.5, 16, 17, 1800, 'Main street east', 'k_m'],
  ['p18', -74, 33.5, 16, 15, 1000, 'Quiet yard behind the casino'], ['p19', -23, 36, 24, 15, 2600, 'Big garden plot by the park'],
  ['p20', 0, 50, 16, 14, 1300, 'Sunset Row', 'k_g'], ['p21', 33, 50, 15, 14, 1200, 'Sunset Row'], ['p22', 80, 50, 16, 14, 900, 'Sunset Row east', 'k_a']
];
const HILLS = [['p11', 0, 3 * H, 20, 14, 6000], ['p16', 0, H, 20, 14, 6500], ['p13', 1, -0.36, 22, 14, 9000, 'v_p'], ['p14', 1, 0.36, 22, 14, 9000, 'v_k'], ['p15', 1, H, 22, 14, 12000, 'v_t']];
export const PLOTS = [
  ...TOWN.map(([id, x, z, w, d, land, area, ready]) => ({ id, x, z, y: 0, w, d, land, area, ready: ready || null })),
  ...HILLS.map(([id, k, th, w, d, land, ready]) => ({ id, ...mtLot(k, th, w, d), land, area: 'Mountain', elite: true, ready: ready || null })),
  { id: 'p17', x: MOUNT.x, z: MOUNT.z - 2, y: MOUNT.top, w: 26, d: 16, land: 20000, area: 'Mountain top', elite: true, ready: 'v_u' }
].map((p, i) => ({ ...p, n: i + 1 }));

// The mountain road is one line: up from Plot Avenue, two turns round, then in to the gate of the villa on top.
// a0, a1: the angles where it joins and leaves the spiral. ROAD_LINE: its centre points { x, z, y }.
const A0 = 0.13, A1 = MOUNT.turns * 2 * Math.PI - 0.78, TURN = 2 * Math.PI;
const spiral = a => { const y = a / (MOUNT.turns * TURN) * MOUNT.top, r = MOUNT.R * (1 - y / MOUNT.H); return { x: MOUNT.x + Math.sin(a) * r, z: MOUNT.z + Math.cos(a) * r, y }; };
const bend = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; const f = q => k[0] * a[q] + k[1] * b[q] + k[2] * c[q] + k[3] * d[q]; return { x: f('x'), z: f('z'), y: a.y + (d.y - a.y) * t }; });
export const TURNAROUND = { x: MOUNT.x, z: MOUNT.z + 10.6, r: 4.4 };   // where you can turn a car round at the top
const ahead = (a, d) => { const p = spiral(a), q = spiral(a + 0.001), l = Math.hypot(q.x - p.x, q.z - p.z); return { x: p.x + (q.x - p.x) / l * d, z: p.z + (q.z - p.z) / l * d }; };   // d metres on along the spiral's tangent
const p0 = spiral(A0), p1 = spiral(A1), TOPY = MOUNT.top;
const line = (z0, z1, y) => Array.from({ length: Math.ceil(Math.abs(z1 - z0)) }, (_, i, n = Math.ceil(Math.abs(z1 - z0))) => ({ x: 0, z: z0 + (z1 - z0) * i / n, y }));
const LOWER = [...line(-49.95, -66, 0), ...bend({ x: 0, z: -66, y: 0 }, { x: 0, z: -71.5 }, ahead(A0, -5), p0, 14)];
const UPPER = [...bend(p1, ahead(A1, 9), { x: 0, z: MOUNT.z + 21.5 }, { x: 0, z: MOUNT.z + 12.5, y: TOPY }, 24), ...line(MOUNT.z + 11.5, MOUNT.z + 6.3, TOPY), { x: 0, z: MOUNT.z + 6.3, y: TOPY }];
export const ROAD_LINE = [...LOWER, ...Array.from({ length: 599 }, (_, i) => spiral(A0 + (A1 - A0) * (i + 1) / 600)), ...UPPER];
const alongLine = (L, x, z, best) => { for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], ex = b.x - a.x, ez = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez))), d = Math.hypot(a.x + ex * t - x, a.z + ez * t - z); if (d < best[0]) { best[0] = d; best[1] = a.y + (b.y - a.y) * t; } } };
// distance to the middle of the road and the road's height there
export function mountRoad(x, z) {
  const { x: cx, z: cz, R, H, turns, top } = MOUNT, dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz), u = ((Math.atan2(dx, dz) / TURN) % 1 + 1) % 1, best = [1e9, 0];
  for (let k = 0; k < turns; k++) { const a = (u + k) * TURN; if (a < A0 || a > A1) continue; const y = (u + k) / turns * top, d = Math.abs(r - R * (1 - y / H)); if (d < best[0]) { best[0] = d; best[1] = y; } }
  if (Math.abs(x) < 20 && z > -84) alongLine(LOWER, x, z, best);
  if (Math.abs(x) < 20 && z < cz + 32 && z > cz - 2) { alongLine(UPPER, x, z, best); }
  return best;
}
// height of the mountain at a point (the road and the terraces are flat across)
// apron: open ground in front of a terrace's gate, so you can walk in from the road; own: the turn of the road the terrace belongs to
const TERR = PLOTS.filter(p => p.y > 0).map(p => { const h = HILLS.find(q => q[0] === p.id); return { ...p, own: h ? h[1] : null, apron: h && Math.abs(Math.sin(h[2])) > 0.9 ? 5 : 0 }; });
// footpaths from the gates of the terraces to the road: { x, z } points
export const PATHS = TERR.filter(p => p.own !== null).map(p => {
  const zf = p.z + p.d / 2, sx = Math.sign(p.x), out = [], stop = (x, z) => mountRoad(x, z)[0] < MOUNT.W / 2 - 0.1;
  if (p.apron) for (let x = p.x - sx * 1.6; Math.abs(x) < 80; x += sx * 0.5) { out.push({ x, z: zf + 1.5 }); if (stop(x, zf + 1.5)) break; }
  else for (let z = zf; z < zf + 14; z += 0.5) { out.push({ x: p.x, z }); if (stop(p.x, z)) break; }
  return out;
});
export const inApron = (x, z, w = 1.2) => PATHS.some(L => Math.abs(x - L[0].x) < 40 && z > L[0].z - 1 && z < L[0].z + 16 && L.some(q => Math.abs(q.x - x) < w && Math.abs(q.z - z) < w));
export function mountH(x, z) {
  const { x: cx, z: cz, R, H, turns, top, W } = MOUNT, dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz);
  if (r > R + 4) return 0;
  const u = ((Math.atan2(dx, dz) / TURN) % 1 + 1) % 1;
  let h = Math.min(top, Math.max(0, H * (1 - r / R)));
  for (const pl of TERR) {
    const e = Math.max(Math.abs(x - pl.x) - pl.w / 2, pl.z - pl.d / 2 - z, z - pl.z - pl.d / 2 - pl.apron);
    if (e <= 1.1) h = pl.y; else if (e < 4) h = pl.y + (h - pl.y) * (e - 1.1) / 2.9;
    if (e > 0 && e < 10 && pl.own !== null) { // between a terrace and its road the ground runs straight from one to the other, no bank in the way
      const by = (u + pl.own) / turns * top, g = R * (1 - by / H) - r - W / 2;
      if (g >= 0 && g < 9) { const k = Math.min(1, (9 - g) / 4) * Math.min(1, (10 - e) / 4); h += (pl.y + (by - pl.y) * e / (e + g + 0.01) - h) * k; }
    }
  }
  const [bd, by] = mountRoad(x, z);
  if (bd < W / 2 + 0.3) return by;
  for (const pl of TERR) if (Math.abs(x - pl.x) < pl.w / 2 + 1.1 && Math.abs(z - pl.z) < pl.d / 2 + 1.1) return pl.y;   // no bank, from the road or a neighbour, spills onto a terrace
  if (bd < W / 2 + 2.8) return by + (h - by) * (bd - W / 2 - 0.3) / 2.5;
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
