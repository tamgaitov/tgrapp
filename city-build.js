// Land, houses and building materials for the new district on Plot Avenue.
// PLOTS: land for sale. HOUSES: ready houses (Real estate) put on a plot you own. MATS: pieces you buy at Build It and place on your plot.
// Piece coordinates are local to the piece, front faces +z at rotation 0. solid: boxes [x0, z0, x1, z1] you can't walk through.

export const PLOT_W = 16, PLOT_D = 18, PLOT_Z = -61;
// land differs by district: small cheap plots at the town edge, bigger ones near the centre,
// Sunset Row in the south with ready houses, and the Mountain up north: a road winds round it to the top,
// villas with a view on its terraces, two empty elite plots and the top villa.
export const MOUNT = { x: 0, z: -150, R: 75, H: 32, turns: 3, top: 22.4, W: 4.4 };
export const HILL = MOUNT; // old name
const mtT = (band, th) => band / MOUNT.turns + th / (2 * Math.PI * MOUNT.turns);
function mtLot(band, th, w, d) {
  const t = mtT(band, th), y = t * MOUNT.top, rc = MOUNT.R * (1 - y / MOUNT.H), r = rc - MOUNT.W / 2 - 0.8 - d / 2;
  return { x: Math.round((MOUNT.x + Math.sin(th) * r) * 10) / 10, z: Math.round((MOUNT.z + Math.cos(th) * r) * 10) / 10, y: Math.round(y * 100) / 100, w, d };
}
const RAW = [
  [-81, 14, 16, 700, 'Edge'], [-63, 16, 18, 900, 'Avenue West'], [-45, 16, 18, 1100, 'Avenue West'], [-27, 17, 18, 1400, 'Avenue'], [-10, 14, 18, 1700, 'Avenue'],
  [10, 14, 18, 1700, 'Avenue'], [27, 17, 18, 1400, 'Avenue'], [45, 16, 18, 1100, 'Avenue East'], [63, 16, 18, 900, 'Avenue East'], [81, 14, 16, 700, 'Edge']
].map(([x, w, d, price, area], i) => ({ id: 'p' + (i + 1), n: i + 1, x, z: PLOT_Z + (18 - d) / 2, w, d, y: 0, price, area }));
// [band, angle, land price, ready house or null]
const MT = [[1, -0.42, 6000, null], [2, 0.6, 7500, null], [1, 0, 9000, 'v_p'], [1, 0.42, 9000, 'v_k'], [2, -0.6, 12000, 'v_q'], [2, 0, 12000, 'v_t']];
MT.forEach(([b, th, land, ready], i) => RAW.push({ id: 'p' + (11 + i), n: 11 + i, ...mtLot(b, th, 16, 12), price: land + (ready ? 0 : 0), land, ready, area: 'Mountain', elite: true }));
RAW.push({ id: 'p17', n: 17, x: MOUNT.x, z: MOUNT.z, y: MOUNT.top, w: 18, d: 14, land: 20000, ready: 'v_u', area: 'Mountain top', elite: true });
// Sunset Row: [x, land, ready house or null]
const SR = [[-88, 900, 'k_a'], [-69, 900, null], [-31, 1200, 'k_c'], [-12, 1300, 'k_g'], [7, 1300, 'k_e'], [26, 1200, null], [45, 1200, 'k_m'], [64, 1000, 'k_l'], [83, 900, 'k_b']];
SR.forEach(([x, land, ready], i) => RAW.push({ id: 'p' + (18 + i), n: 18 + i, x, z: 50, y: 0, w: 16, d: 14, land, ready, area: 'Sunset Row' }));
export const PLOTS = RAW;

// height of the mountain at a point (the road and the terraces are flat across); road: true when on the road
export const MOUNT_ROAD = { on: false };
export function mountH(x, z) {
  const { x: cx, z: cz, R, H, turns, top, W } = MOUNT, dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz);
  MOUNT_ROAD.on = false;
  if (r > R + 4) return 0;
  let h = Math.min(top, Math.max(0, H * (1 - r / R)));
  for (const pl of PLOTS) if (pl.y > 0) {
    const e = Math.max(Math.abs(x - pl.x) - pl.w / 2, Math.abs(z - pl.z) - pl.d / 2);
    if (e <= 0) h = pl.y; else if (e < 3) h = pl.y + (h - pl.y) * e / 3;
  }
  const u = ((Math.atan2(dx, dz) / (2 * Math.PI)) % 1 + 1) % 1;
  let by = 0, bd = 1e9;
  for (let k = 0; k < turns; k++) { const y = (u + k) / turns * top, d = Math.abs(r - R * (1 - y / H)); if (d < bd) { bd = d; by = y; } }
  if (bd < W / 2) { MOUNT_ROAD.on = true; return by; }
  if (bd < W / 2 + 2.5) return by + (h - by) * (bd - W / 2) / 2.5;
  return h;
}
import { kitPut } from './city-kits.js';
const WOOD = 0xb07a4a, DARK = 0x4e342e;

// ---------- ready houses ----------
export function houseBuild(o) {
  const f = (g, h) => {
    const { w, d, wall, roof, trim = 0xffffff, flat, floors = 1 } = o, H = 3.2 * floors;
    h.box(w + 0.6, 0.3, d + 0.6, 0xcfc8bb, 0, 0.15, 0, g);
    h.box(w, H, d, wall, 0, H / 2 + 0.3, 0, g);
    if (floors > 1) h.box(w + 0.1, 0.18, d + 0.1, trim, 0, 3.5, 0, g);
    if (flat) { h.box(w + 0.6, 0.35, d + 0.6, roof, 0, H + 0.48, 0, g); h.box(w * 0.4, 0.9, d * 0.4, wall, -w * 0.2, H + 1.1, -d * 0.15, g); }
    else {
      const r = h.cone(w * 0.78, 3.2, roof, 0, H + 0.3 + 1.6, 0, g, 4); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, d / w * 1.05);
    }
    // door and windows on the front (+z)
    h.box(1.4, 2.4, 0.15, o.door || DARK, o.dx || 0, 1.5, d / 2 + 0.05, g);
    h.box(1.8, 0.2, 1.4, trim, o.dx || 0, 2.95, d / 2 + 0.7, g);
    for (let f = 0; f < floors; f++) for (const x of o.win || [-w / 4 - 0.6, w / 4 + 0.6]) {
      if (f === 0 && Math.abs(x - (o.dx || 0)) < 1.3) continue;
      h.box(o.big ? 2.6 : 1.5, o.big ? 1.9 : 1.3, 0.12, 0x9fd3ff, x, 2.1 + f * 3.2, d / 2 + 0.04, g);
      if (!o.big) h.box(1.7, 0.12, 0.25, trim, x, 1.4 + f * 3.2, d / 2 + 0.1, g);
    }
    for (const z of [-d / 4, d / 4]) for (let f = 0; f < floors; f++) h.box(0.12, 1.3, 1.5, 0x9fd3ff, w / 2 + 0.04, 2.1 + f * 3.2, z, g);
    if (o.chimney) h.box(0.9, 2.2, 0.9, 0x8c8c8c, w / 4, H + 2.2, -d / 6, g);
    if (o.porch) { h.box(w * 0.6, 0.2, 2, WOOD, 0, 0.4, d / 2 + 1, g); for (const x of [-w * 0.28, w * 0.28]) h.box(0.2, 2.6, 0.2, trim, x, 1.6, d / 2 + 1.9, g); h.box(w * 0.62, 0.2, 2.2, o.roof, 0, 2.95, d / 2 + 1, g); }
    if (o.pool) { h.box(4.4, 0.3, 2.6, 0xe8e8e8, w / 2 + 3, 0.15, d / 2 - 1.4, g); h.glow(4, 0.08, 2.2, 0x47b5e6, w / 2 + 3, 0.32, d / 2 - 1.4, 0, g); }
    if (o.garage) { h.box(4, 2.8, d * 0.8, wall, -w / 2 - 2, 1.7, d * 0.1, g); h.box(3.2, 2.2, 0.12, 0xe3e3e3, -w / 2 - 2, 1.4, d / 2 + 0.06, g); h.box(4.4, 0.3, d * 0.8 + 0.4, roof, -w / 2 - 2, 3.25, d * 0.1, g); }
  };
  f.o = o; return f;
}
export const HOUSES = [
  { id: 'cabin', name: 'Log cabin', price: 1500, w: 7, d: 6, build: houseBuild({ w: 7, d: 6, wall: 0x9a6a3e, roof: 0x5a3b22, trim: 0xd9c19a, chimney: true }) },
  { id: 'cottage', name: 'Cottage', price: 2500, w: 9, d: 7, build: houseBuild({ w: 9, d: 7, wall: 0xf3e3c3, roof: 0x3f6f9e, porch: true, chimney: true }) },
  { id: 'modern', name: 'Modern house', price: 4000, w: 10, d: 8, dx: 3.2, build: houseBuild({ w: 10, d: 8, wall: 0xf2f2f0, roof: 0x30343b, flat: true, big: true, door: 0x30343b, dx: 3.2, win: [-2.4] }) },
  { id: 'family', name: 'Family house', price: 5500, w: 10, d: 8, dx: 0.5, build: houseBuild({ w: 10, d: 8, wall: 0xe8c9a8, roof: 0xa1442f, floors: 2, garage: true, dx: 0.5 }) },
  { id: 'villa', name: 'Villa with a pool', price: 8000, w: 10, d: 8, dx: -3, build: houseBuild({ w: 10, d: 8, wall: 0xfaf6ee, roof: 0xc96a3f, floors: 2, big: true, pool: true, dx: -3, win: [1, 3.6] }) }
];
// houses from the Kenney suburban kit; villas add a pool and palms
const kitHouse = (id, name, price, kit, w, d, villa) => HOUSES.push({ id, name, price, w, d, kit, build(g, h) {
  h.box(w + 0.6, 0.3, d + 0.6, 0xcfc8bb, 0, 0.15, 0, g);
  kitPut(g, 'suburban', kit, 0, 0.3, 0, 0, { fit: [w, d] });
  if (villa) {
    h.box(5, 0.3, 3, 0xe8e8e8, w / 2 + 2.8, 0.15, d / 2 - 1.2, g); h.glow(4.5, 0.08, 2.5, 0x47b5e6, w / 2 + 2.8, 0.32, d / 2 - 1.2, 0, g);
    for (const x of [-w / 2 - 1.5, w / 2 + 4.8]) kitPut(g, 'nature', 'tree_palmTall', x, 0, -d / 2 + 1, x, { h: 6 });
  }
} });
[['k_a', 'Suburban house A', 3000, 'building-type-a'], ['k_b', 'Suburban house B', 3200, 'building-type-b'], ['k_c', 'Suburban house C', 3600, 'building-type-c'],
 ['k_e', 'Suburban house E', 4200, 'building-type-e'], ['k_g', 'Suburban house G', 4800, 'building-type-g'], ['k_l', 'Suburban house L', 5400, 'building-type-l'],
 ['k_m', 'Suburban house M', 6000, 'building-type-m']].forEach(([id, n, p, k]) => kitHouse(id, n, p, k, 9, 8));
[['v_k', 'Hill villa', 16000, 'building-type-k'], ['v_p', 'Panorama villa', 18000, 'building-type-p'], ['v_q', 'Sky villa', 22000, 'building-type-q'],
 ['v_t', 'Summit villa', 26000, 'building-type-t'], ['v_u', 'Top of the mountain', 40000, 'building-type-u']].forEach(([id, n, p, k]) => kitHouse(id, n, p, k, 10, 8, true));
export const HOUSE = Object.fromEntries(HOUSES.map(x => [x.id, x]));
// the house stands at the back of the plot, its door faces the avenue
export const HOUSE_Z = -2.5;
// land with a ready house costs the land plus the house
PLOTS.forEach(p => { if (p.land != null) p.price = p.land + (p.ready ? HOUSE[p.ready].price : 0); });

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
  h.cyl(0.22, 0.3, 1.5, 0x7a5232, 0, 0.75, 0, 6, g); h.ico(1.3, 0x4fa04a, 0, 2.5, 0, g);
} });
M.push({ id: 'g_pine', name: 'Pine', price: 15, tab: 'garden', w: 1, d: 1, solid: [[-0.35, -0.35, 0.35, 0.35]], build(g, h) {
  h.cyl(0.2, 0.28, 1.2, 0x7a5232, 0, 0.6, 0, 6, g); h.cone(1.2, 3, 0x3d8b4a, 0, 2.6, 0, g);
} });
M.push({ id: 'g_bush', name: 'Bush', price: 8, tab: 'garden', w: 1, d: 1, solid: [[-0.45, -0.45, 0.45, 0.45]], build(g, h) { h.ico(0.6, 0x4a9a45, 0, 0.45, 0, g); h.ico(0.4, 0x5cb050, 0.3, 0.4, 0.2, g); } });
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
  h.box(4, 0.3, 2.6, 0xe8e8e8, 0, 0.15, 0, g); h.glow(3.6, 0.08, 2.2, 0x47b5e6, 0, 0.32, 0, 0, g);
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
export const MATS = M;
export const MAT = Object.fromEntries(M.map(x => [x.id, x]));
export const MAT_TABS = [['walls', 'Walls'], ['floors', 'Floors & roofs'], ['garden', 'Garden']];
