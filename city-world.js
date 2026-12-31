// The town itself: ground, roads, shops, neighbours, parks, trees, street things, the Mountain and the skyline.
// Everything that never moves goes into one group and is merged into a few big meshes when the kits have loaded.
import * as THREE from './vendor/three.module.min.js';
import { kitPut, kitShell, onKits, bake, kitCar, bakeCar } from './city-kits.js';
import { PLOTS, MOUNT, mountH, mountRoad, ROAD_LINE, TURNAROUND, PATHS, inApron, doorOf } from './city-build.js';

export const BUILDINGS = [
  { id: 'furniture', name: 'Furniture',  x: -56, z: -14, w: 12, d: 8,  h: 6,   wall: 0xead8b8, accent: 0x8d5a2b },
  { id: 'house',  name: 'My house',      x: -30, z: -15, w: 13, d: 10, h: 8,   accent: 0xb4573a, dx: -1.2 },
  { id: 'tech',   name: 'Electronics',   x: 14,  z: -14, w: 12, d: 8,  h: 7,   wall: 0xdfe2e4, accent: 0x2f6fd6 },
  { id: 'cars',   name: 'Car dealership', x: 34, z: -15, w: 16, d: 10, h: 4.6, accent: 0x1d1f26 },
  { id: 'realty', name: 'Real estate',   x: 78,  z: -14, w: 12, d: 8,  h: 6,   wall: 0xe9dcc6, accent: 0x5b7046 },
  // facing south to north: across the main street, and along Plot Avenue
  { id: 'tuning', name: 'Tuning',        x: -86, z: 15, w: 14, d: 10, h: 5.4, wall: 0xa9adb2, accent: 0xe5551c, face: -1 },
  { id: 'casino', name: 'Casino',        x: -65, z: 15, w: 17, d: 10, h: 7,   wall: 0x9a4a3c, accent: 0xc9a227, face: -1 },
  { id: 'clothes', name: 'Clothes',      x: 62, z: 14, w: 11, d: 8,  h: 6,   wall: 0xf2dccb, accent: 0xc9587a, face: -1 },
  { id: 'barber', name: 'Barber',        x: 16, z: -33.5, w: 9, d: 7, h: 4.6, wall: 0xece7dc, accent: 0x2f6fd6, face: -1 },
  { id: 'build',  name: 'Build It',      x: 66,  z: -32, w: 15, d: 10, h: 5,   wall: 0xcf9a6c, accent: 0xd9731c, face: -1 }
];
export const XMAX = 96;
// where your cars stand by default: across the street from your house, then the car park
export const GARAGE = [...[-38.85, -34.15, -29.45, -24.75, -20.05].map(x => ({ x, z: 8.9 })), ...[13, 18, 23, 28, 33].map(x => ({ x, z: 12.6 }))];

export function buildWorld({ scene, M, box: box0, cyl: cyl0, sign: sign0, solids, circles, floors, flat, doors }) {
  const stat = new THREE.Group(); scene.add(stat);
  const box = (w, h, d, c, x, y, z, p = stat, cast = true) => box0(w, h, d, c, x, y, z, p, cast);
  const cyl = (a, b, h, c, x, y, z, seg = 8, p = stat) => cyl0(a, b, h, c, x, y, z, seg, p);
  const sign = (t, bg, fg, w, h, x, y, z, p = stat) => sign0(t, bg, fg, w, h, x, y, z, p);
  const kit = (k, n, x, y, z, ry, size, p = stat) => kitPut(p, k, n, x, y, z, ry, size);
  const tall = [], noTree = [], benchSeats = [];
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mul = c => new THREE.Color(c);

  // ---------- ground ----------
  const gt = document.createElement('canvas'); gt.width = gt.height = 256;
  { const c = gt.getContext('2d'); c.fillStyle = '#8fb263'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) { const g = rnd(); c.fillStyle = g < 0.5 ? 'rgba(116,152,76,.35)' : g < 0.85 ? 'rgba(166,196,116,.35)' : 'rgba(178,170,110,.25)'; const s = 1 + rnd() * 5; c.fillRect(rnd() * 256, rnd() * 256, s, s * (0.5 + rnd())); } }
  const gtex = new THREE.CanvasTexture(gt); gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(44, 44); gtex.colorSpace = THREE.SRGBColorSpace; gtex.anisotropy = 4;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshStandardMaterial({ map: gtex, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // grass for a raised plot: the very same texture, lined up with the ground around it, so no seam shows
  const grass = (m, x, z) => { const P = m.geometry.attributes.position, U = m.geometry.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (x + P.getX(i) + 260) / 520, (260 - z - P.getZ(i)) / 520); U.needsUpdate = true; m.material = ground.material; };
  const ROAD = 0x55575c, WALK = 0xd6cfc1, KERB = 0xbdb5a5, LINE = 0xf0ede4;

  // ---------- roads ----------
  const roadX = (z, x0, x1, y = 0.1) => { box(x1 - x0, 0.1, 8, ROAD, (x0 + x1) / 2, y - 0.05, z, stat, false); flat(x1 - x0, 8, (x0 + x1) / 2, z, y); };
  const roadZ = (x, z0, z1) => { box(8, 0.1, z1 - z0, ROAD, x, 0.05, (z0 + z1) / 2, stat, false); flat(8, z1 - z0, x, (z0 + z1) / 2, 0.1); };
  const X1 = XMAX + 64;   // the streets run on past the edge of the map
  roadX(0, -X1, X1); roadX(-46, -X1, X1); roadX(62, -X1, X1); roadZ(0, -42, -4); roadZ(-48, 4, 58); roadZ(48, 4, 58);
  const cross = { 0: [-48, 0, 48], '-46': [0], 62: [-48, 48] };
  for (const z of [0, -46, 62]) for (let i = -X1 + 2; i < X1; i += 5) if (!cross[z].some(c => Math.abs(i - c) < 7.4) && !(z === 0 && Math.abs(i + 14) < 4)) box(2.2, 0.02, 0.22, LINE, i, 0.105, z, stat, false);
  for (const [x, a, b] of [[0, -36, -8], [-48, 10, 54], [48, 10, 54]]) for (let i = a; i < b; i += 5) box(0.22, 0.02, 2.2, LINE, x, 0.105, i + 1, stat, false);
  const zebraX = (x, z) => { for (let i = -3; i <= 3; i += 1.2) box(0.6, 0.02, 3.6, LINE, x + i, 0.106, z, stat, false); };   // across a street along x
  const zebraZ = (x, z) => { for (let i = -3; i <= 3; i += 1.2) box(3.2, 0.02, 0.6, LINE, x, 0.106, z + i, stat, false); };
  void zebraZ; zebraX(-14, 0); for (const x of [-48, 0, 48]) for (let i = -3; i <= 3; i += 1.2) box(0.6, 0.02, 2.6, LINE, x + i, 0.106, x ? 7.4 : -7.4, stat, false);
  // pavements with a kerb; they stop at the crossings
  const walkX = (z, gaps, x0 = -X1, x1 = X1, hw = 4) => { let a = x0; for (const g of [...gaps, null]) { const b = g === null ? x1 : g - hw; if (b > a) { box(b - a, 0.24, 2, WALK, (a + b) / 2, 0.12, z, stat, false); flat(b - a, 2, (a + b) / 2, z, 0.24); box(b - a, 0.25, 0.18, KERB, (a + b) / 2, 0.125, z + (Math.abs(z % 46) === 5 || z === 57 || z === -41 ? 1 : -1) * 0, stat, false); } if (g !== null) a = g + hw; } };
  const walkZ = (x, z0, z1) => { box(2, 0.24, z1 - z0, WALK, x, 0.12, (z0 + z1) / 2, stat, false); flat(2, z1 - z0, x, (z0 + z1) / 2, 0.24); };
  walkX(-5, [0]); walkX(5, [-48, 48]); walkX(-41, [0]); walkX(-51, [0], -X1, X1, 2.65);   // the mountain road is narrower
  walkX(57, [-48, 48]); walkX(67, []);
  for (const x of [-5, 5]) walkZ(x, -40, -6); for (const x of [-53, -43, 43, 53]) walkZ(x, 6, 56);
  noTree.push([-54.5, 0, -41.5, 60], [41.5, 0, 54.5, 60], [-96, 55, 96, 69], [-96, -53, 96, -39], [-96, -7, 96, 7], [-7, -42, 7, -4], [-4.2, -82, 13, -50]);
  const post = (t, bg, x, z, w = 3.6) => { sign(t, bg, '#fff', w, 0.7, x, 2.6, z); const b = sign(t, bg, '#fff', w, 0.7, x, 2.6, z - 0.02); b.rotation.y = Math.PI; cyl(0.06, 0.06, 2.6, 0x5a5d62, x - w / 2 + 0.2, 1.3, z - 0.1, 6); cyl(0.06, 0.06, 2.6, 0x5a5d62, x + w / 2 - 0.2, 1.3, z - 0.1, 6); };
  post('SUNSET ROW', '#b8613a', -39.6, 55.4); post('MOUNTAIN', '#7a5c1e', 6, -52.6, 3.2); post('PLOT AVENUE', '#5b7046', 8.6, -39.4); post('MAIN STREET', '#4a5a78', -8.4, -6.6);
  box(5.3, 0.06, 2.4, KERB, 0, 0.03, -51.2, stat, false); flat(4.8, 16, 0, -58, 0.1);

  // ---------- skyline: far behind Sunset Row and beyond both ends of the streets, out of reach ----------
  { const SK = ['building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c', 'building-skyscraper-d', 'building-skyscraper-e'], LOW = ['building-j', 'building-k', 'building-l', 'building-m', 'building-i', 'building-n'];
    for (let i = 0; i < 12; i++) { kit('commercial', LOW[(i * 5) % LOW.length], -110 + i * 20, 0, 108, Math.PI, { w: 15, look: [2, 4, 0, 5, 7, 6][i % 6] }); kit('commercial', SK[(i * 3) % SK.length], -100 + i * 20, 0, 132 + (i % 3) * 8, Math.PI, { w: 14, look: [1, 3, 6][i % 3] }); }
    for (let i = 0; i < 7; i++) for (const sx of [-1, 1]) { const z = [-70, -46, -22, 2, 26, 45, 78][i]; if (Math.abs(z) < 9 || Math.abs(z + 46) < 9 || Math.abs(z - 62) < 9) continue; kit('commercial', LOW[(i * 2 + (sx > 0 ? 3 : 0)) % LOW.length], sx * 134, 0, z, -sx * Math.PI / 2, { w: 16, look: [5, 2, 7, 0, 4][(i + (sx > 0 ? 2 : 0)) % 5] }); } }

  // ---------- the Mountain ----------
  const hillLamps = [];
  { const { x: cx, z: cz, rx, rz, top, W } = MOUNT, NX = 172, NZ = 154, sx = 2 * (rx + 3) / NX, sz = 2 * (rz + 3) / NZ, pos = [], col = [], idx = [];
    const g1 = mul(0x86ab5a), g2 = mul(0x6f8f4c), rock = mul(0x9a917f), dirt = mul(0xa39573), c = new THREE.Color();
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = cx - rx - 3 + i * sx, z = cz - rz - 3 + j * sz; let y = mountH(x, z); const [bd] = mountRoad(x, z);
      const steep = Math.abs(mountH(x + 1, z) - y) + Math.abs(mountH(x, z + 1) - y);
      if (y > 0) y -= 0.35 * Math.max(0, Math.min(1, W / 2 + 3.4 - bd));   // the road and its shoulders cover this strip
      if (y > 0 && inApron(x, z)) y -= 0.3;
      c.copy(g1).lerp(g2, Math.min(1, y / top) * 0.7 + rnd() * 0.25); if (bd < W / 2 + 1.4) c.lerp(dirt, 0.6); if (steep > 1) c.lerp(rock, Math.min(0.9, (steep - 1) * 1.1)); if (y > top + 2) c.lerp(rock, Math.min(0.85, (y - top - 2) / 5));
      pos.push(x, y - (y <= 0 ? 0.05 : -0.02), z); col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, e = a + NX + 1, d = e + 1; if (Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[e * 3 + 1], pos[d * 3 + 1]) > 0) idx.push(a, e, b, b, e, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mt = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })); mt.receiveShadow = true; scene.add(mt);
    // the road as one smooth ribbon, with kerbs, a dashed line and shoulders that follow the slope
    const RL = ROAD_LINE, nl = RL.length, side = RL.map((p, i) => { const a = RL[Math.max(0, i - 1)], b = RL[Math.min(nl - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); return [-(b.z - a.z) / l, (b.x - a.x) / l]; });   // to the right
    const run = [0]; for (let i = 1; i < nl; i++) run.push(run[i - 1] + Math.hypot(RL[i].x - RL[i - 1].x, RL[i].z - RL[i - 1].z));
    const strip = (offs, hgt, color, { dash = false, i0 = 0, i1 = nl - 1, tint = null } = {}) => { const P = [], C = [], I = [], m = offs.length;
      for (let i = i0; i <= i1; i++) { offs.forEach((o, q) => { const x = RL[i].x + side[i][0] * o, z = RL[i].z + side[i][1] * o; P.push(x, hgt(x, z, RL[i].y, q), z); if (tint) { const t = tint(q, x, z); C.push(t.r, t.g, t.b); } });
        if (i < i1 && !(dash && run[i] % 5 > 2.4)) for (let q = 0; q < m - 1; q++) { const a = (i - i0) * m + q; I.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
      const mm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.92, side: THREE.DoubleSide, vertexColors: !!tint })); mm.receiveShadow = true; stat.add(mm); };
    const up = d => (x, z, y) => y + d, HW = W / 2;
    strip([-HW - 0.25, HW + 0.25], up(0.065), KERB, { i0: 1 }); strip([-HW, HW], up(0.1), ROAD); strip([-0.07, 0.07], up(0.115), LINE, { dash: true, i1: nl - 14 });
    const i0 = RL.findIndex((p, i) => i > 8 && p.y > 0.12), i1 = RL.findIndex(p => p.y > top - 0.12), sc = [dirt, dirt.clone().lerp(g1, 0.4), g2.clone().lerp(g1, 0.6), g2.clone().lerp(g1, 0.6)];
    for (const s of [-1, 1]) { const o = [0.2, 0.9, 1.8, 3.3].map(q => s * (HW + q)); strip(s < 0 ? o.reverse() : o, (x, z, y, q) => { const e = s < 0 ? 3 - q : q; return mountH(x, z) + [0.05, 0.05, 0.05, 0.03][e] - (inApron(x, z, 1) ? 0.3 : 0); }, 0xffffff, { i0, i1, tint: q => sc[s < 0 ? 3 - q : q] }); }
    for (const L of PATHS) { const P = [], I = [];   // footpaths laid over the slope
      L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
        for (const o of [-1.3, -0.45, 0.45, 1.3]) { const x = q.x + nx * o, z = q.z + nz * o; P.push(x, mountH(x, z) + 0.2, z); } if (i < L.length - 1) for (let k = 0; k < 3; k++) { const e = i * 4 + k; I.push(e, e + 4, e + 1, e + 1, e + 4, e + 5); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xc9bda6, roughness: 0.95, side: THREE.DoubleSide })); m.receiveShadow = true; stat.add(m); }
    { const T = TURNAROUND; cyl(T.r + 0.25, T.r + 0.25, 0.1, KERB, T.x, top + 0.01, T.z, 32); cyl(T.r, T.r, 0.1, ROAD, T.x, top + 0.045, T.z, 32); }
    for (let i = 0, last = 0; i < nl - 24; i++) {   // lamps on the lower side of the road, close enough to light every bend
      if (run[i] < 34 || run[i] - last < 17) continue; const p = RL[i], [nx, nz] = side[i], s = mountH(p.x + nx * 6, p.z + nz * 6) < mountH(p.x - nx * 6, p.z - nz * 6) ? 1 : -1, x = p.x + nx * s * (W / 2 + 0.6), z = p.z + nz * s * (W / 2 + 0.6);
      if (inApron(x, z, 2.2)) continue; last = run[i]; const y = mountH(x, z); hillLamps.push([kit('town', 'streetlight', x, y, z, Math.atan2(nx * s, nz * s) - Math.PI / 2, { h: 4.4 }), x, y, z]); circles.push([x, z, 0.35]);
    }
    for (let k = 0; k < 420; k++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()), x = cx + Math.sin(a) * r * rx, z = cz + Math.cos(a) * r * rz, y = mountH(x, z), [bd] = mountRoad(x, z);
      if (bd < W / 2 + 1.9 || inApron(x, z, 2.6) || y < 0.5 || y > 30 || PLOTS.some(p => Math.abs(x - p.x) < p.w / 2 + 2.5 && Math.abs(z - p.z) < p.d / 2 + 2.5 || Math.abs(x - p.x) < p.w / 2 + 2 && z > p.z && z - p.z < p.d / 2 + 9)) continue;
      const steep = Math.abs(mountH(x + 1, z) - y) + Math.abs(mountH(x, z + 1) - y), q = steep > 1.1 ? 5 : k % 7; if (q === 5) { kit('nature', 'stone-large-' + (k % 2 ? 'd' : 'b'), x, y - 0.15, z, a, { w: 1.4 + rnd() * 1.6 }); circles.push([x, z, 0.8]); continue; }
      if (q === 6) { kit('nature', 'plant-bush-large', x, y - 0.05, z, a, { w: 1.2 + rnd() }); continue; }
      kit('nature', ['tree-pine-tall-a', 'tree-pine-round-a', 'tree-pine-round-c', 'tree-pine-round-a', 'tree-default'][q], x, y - 0.15, z, a, { h: 4 + rnd() * 3.2 }); circles.push([x, z, 0.5]);
    }
  }

  // ---------- buildings ----------
  const glowC = new Map(), GL = c => { if (!glowC.has(c)) glowC.set(c, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 })); return glowC.get(c); };
  const glow = (w, h, d, c, x, y, z, g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), GL(c)); m.position.set(x, y, z); g.add(m); return m; };
  const block = (x, z, w, d, h) => { solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); if (h) tall.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]); };
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  BUILDINGS.forEach(b => {
    const F = b.d / 2, fc = b.face || 1, g = new THREE.Group(); g.position.set(b.x, 0, b.z); g.rotation.y = fc < 0 ? Math.PI : 0; stat.add(g);
    const ext = Math.abs(b.z) < 20 ? 1.7 : 0.7, pad = b.w + (b.id === 'cars' ? 7 : 2);
    box(pad, 0.3, b.d + 3 + ext, 0xd6cfc1, 0, 0.15, 0.8 + ext / 2, g, false);   // reaches the pavement
    if (b.id === 'house') {
      kit('suburban', 'building-type-n', 0, 0.3, 0, 0, { fit: [b.w, b.d], look: 0 }, g);
      box(1.7, 0.04, 2.6, 0xc9b18a, b.dx, 0.32, F + 1.1, g, false); box(1.3, 0.05, 0.7, 0x8d6e63, b.dx, 0.34, F + 0.5, g, false);
      for (let i = -b.w / 2 - 0.9; i <= b.w / 2 + 1; i += 0.45) if (Math.abs(i - b.dx) > 1.3) { box(0.16, 0.85, 0.08, 0xf4f1ea, i, 0.7, F + 2.2, g); }
      const L = b.dx - 1.3 + b.w / 2 + 0.9, R = b.w / 2 + 0.9 - b.dx - 1.3; for (const y of [0.55, 0.9]) { box(L, 0.08, 0.05, 0xf4f1ea, b.dx - 1.3 - L / 2, y, F + 2.17, g); box(R, 0.08, 0.05, 0xf4f1ea, b.dx + 1.3 + R / 2, y, F + 2.17, g); }
      sign('MY HOUSE', '#7a4a2e', '#fff', 2.6, 0.62, b.dx + 3.2, 0.95, F + 2.28, g);
      kit('town', 'tt-mailbox', b.dx + 1.75, 0.3, F + 2, 0, { h: 1.3 }, g);
      for (const x of [-5.6, -4.4, 1.6, 3.4, 5]) kit('nature', x % 2 > 0 ? 'flower-red-a' : 'flower-yellow-a', x, 0.3, F + 1.5, x, { h: 0.6 }, g);
      kit('nature', 'plant-bush-large', 5.6, 0.3, F + 0.9, 1, { w: 1.4 }, g); kit('town', 'tt-garden-bench', 3.2, 0.3, F + 0.9, 0, { w: 1.9 }, g);
      const fz = b.z + F + 2.2; solids.push([b.x - b.w / 2 - 1, fz - 0.15, b.x + b.dx - 1.3, fz + 0.15], [b.x + b.dx + 1.3, fz - 0.15, b.x + b.w / 2 + 1, fz + 0.15]);
      benchSeats.push({ x: b.x + 2.7, z: b.z + F + 1, y: 0.88, hd: 0, name: 'Bench', reach: 1.4 }, { x: b.x + 3.7, z: b.z + F + 1, y: 0.88, hd: 0, name: 'Bench', reach: 1.4 });
    } else if (b.id === 'cars') {
      box(b.w, 0.3, b.d, 0xe9e7e2, 0, 0.4, 0, g, false); flat(b.w, b.d, b.x, b.z, 0.55);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.22, roughness: 0.1 })); glass.position.set(0, b.h / 2 + 0.5, 0); g.add(glass);
      box(b.w + 0.8, 0.45, b.d + 0.8, 0x333842, 0, b.h + 0.7, 0, g); box(b.w, 0.1, b.d, 0xf4f2ec, 0, b.h + 0.43, 0, g, false);
      for (const ox of [-b.w / 2, -b.w / 6, b.w / 6, b.w / 2]) for (const oz of [-F, F]) box(0.3, b.h, 0.3, 0x333842, ox, b.h / 2 + 0.5, oz, g);
      box(9, 1.5, 0.25, 0x1d1f26, 0, b.h + 1.6, F, g); sign('CAR DEALERSHIP', '#1d1f26', '#ffcc33', 8.6, 1.3, 0, b.h + 1.6, F + 0.14, g);
      for (const [n, x, z, r] of [['race-future', -5, 0.4, 0.5], ['suv-luxury', -0.6, -1, 0.3], ['sedan-sports', 4.4, 0.6, -0.4]]) { cyl(2.3, 2.3, 0.12, 0xcfcac0, x, 0.6, z, 28, g); kit('cars', n, x, 0.66, z, r, { w: 4.1 }, g); }
      for (const x of [-9.4, 9.4]) { kit('cars', x < 0 ? 'hatchback-sports' : 'van', x * 1.02, 0.3, 1.8, 0, { w: 3.9 }, g); solids.push([b.x + x * 1.02 - 1.1, b.z - 0.3, b.x + x * 1.02 + 1.1, b.z + 3.9]); }
    } else {
      const W = b.w / 2;
      box(b.w - 0.5, b.h - 0.1, b.d - 0.5, 0x3b3530, 0, b.h / 2 + 0.3, 0, g);
      { const sh = new THREE.Group(); sh.position.y = 0.3; g.add(sh); kitShell(sh, { w: b.w, d: b.d, h: b.h, door: b.w * 0.36, wall: b.wall, win: 'wall-window-square-detailed' }); }
      // striped awning over the windows
      { const n = Math.round(b.w * 0.6 / 0.6), aw = b.w * 0.6; for (let i = 0; i < n; i++) { const s = box(aw / n, 0.08, 1.5, i % 2 ? 0xf6f1e6 : b.accent, -W * 0.28 - aw / 2 + (i + 0.5) * aw / n, 3.25, F + 0.75, g); s.rotation.x = 0.32; } }
      const dark = b.id === 'casino', sy = b.h < 5.2 ? b.h + 0.75 : b.h - 0.6;   // on the low shops the sign stands on the roof edge, clear of the door
      box(b.w * 0.8, 1.3, 0.2, dark ? 0x2a1840 : b.accent, 0, sy, F + 0.22, g); sign(b.name.toUpperCase(), dark ? '#2a1840' : hex(b.accent), dark ? '#ffd54a' : '#fff', b.w * 0.76, 1.2, 0, sy, F + 0.34, g);
      if (b.id === 'barber') { for (let k = 0; k < 9; k++) cyl(0.17, 0.17, 0.24, [0x2f6fd6, 0xffffff, 0xd63a3a][k % 3], b.w * 0.36 + 1.3 - 2.6, 0.9 + k * 0.24, F + 0.3, 12, g); }
      if (dark) { for (const x of [-W + 0.6, W - 0.6]) cyl(0.35, 0.35, b.h, 0xc9a227, x, b.h / 2 + 0.3, F + 0.4, 10, g); for (let i = -W + 1; i < W; i += 1.2) glow(0.3, 0.3, 0.1, i % 2.4 < 1.2 ? 0xffd54a : 0xff4fa3, i, b.h + 0.2, F + 0.36, g); for (const x of [-4, 0.6]) kit('nature', 'tree-palm-tall', x, 0.3, F + 1.8, x, { h: 4.4 }, g); }
      if (b.id === 'tuning') { box(4.4, 3.2, 0.12, 0x9aa0a8, -W + 3, 1.9, F + 0.08, g); for (let k = 0; k < 5; k++) box(4.4, 0.05, 0.14, 0x6c7178, -W + 3, 0.6 + k * 0.6, F + 0.1, g); for (let k = 0; k < 4; k++) cyl(0.5, 0.5, 0.32, 0x1c1c1c, W - 0.2, 0.62 + k * 0.33, F + 1.6, 14, g); }
      if (b.id === 'build') { kit('nature', 'log-stack', -W + 1.6, 0.3, F + 1.6, Math.PI / 2, { w: 2.2 }, g); for (let k = 0; k < 6; k++) box(0.9, 0.28, 0.45, k % 2 ? 0xb5573f : 0xa84e38, -W + 4 + (k % 2) * 0.95, 0.46 + Math.floor(k / 2) * 0.29, F + 1.6, g); }
      if (b.id === 'furniture') { kit('home', 'tt-sofa', -W + 2.2, 0.3, F + 1.6, 0, { w: 2.4 }, g); kit('home', 'tt-floor-lamp', -W + 4.1, 0.3, F + 1.5, 0, { h: 2.1 }, g); }
      if (b.id === 'clothes' || b.id === 'realty' || b.id === 'tech') for (const x of [-W * 0.8, -W * 0.1]) { box(1.6, 0.5, 0.6, 0x8a6a4c, x, 0.55, F + 1.5, g); kit('nature', 'plant-bush-large', x - 0.35, 0.75, F + 1.5, x, { w: 0.9 }, g); kit('nature', b.id === 'clothes' ? 'flower-red-a' : 'flower-yellow-a', x + 0.4, 0.75, F + 1.5, x, { h: 0.6 }, g); }
      // back and roof: a service door, pipes and units so the building is not a blank box
      box(b.w + 0.1, 0.35, b.d + 0.1, 0x8d8679, 0, 0.48, 0, g, false); box(1.3, 2.3, 0.14, 0x5b6470, W * 0.5, 1.45, -F - 0.06, g, false); box(1.7, 0.12, 0.9, 0x4a4f57, W * 0.5, 2.75, -F - 0.45, g, false); cyl(0.09, 0.09, b.h, 0x9aa0a8, -W + 0.3, b.h / 2 + 0.3, -F - 0.12, 8, g);
      for (const x of [-W * 0.45, W * 0.25]) { box(1.4, 0.8, 1, 0xc9cdd2, x, b.h + 1.2, -F * 0.4, g); cyl(0.3, 0.3, 0.06, 0x50555c, x, b.h + 1.62, -F * 0.4, 14, g); }
      kit('town', 'dumpster', -W * 0.4, 0.1, -F - 1.5, Math.PI, { w: 1.9 }, g); solids.push([b.x - W * 0.4 * fc - 1, b.z - fc * (F + 1.5) - 0.7, b.x - W * 0.4 * fc + 1, b.z - fc * (F + 1.5) + 0.7]);
    }
    { const ext = Math.abs(b.z) < 20 ? 1.7 : 0.7; flat(pad, b.d + 3 + ext, b.x, b.z + (0.8 + ext / 2) * fc, 0.3); } block(b.x, b.z, b.w, b.d, b.h + 1.5);
    const dx = b.id === 'house' ? b.x + b.dx : b.id === 'cars' ? b.x : b.x + b.w * 0.36 * fc, dz = b.z + (F + 1.4) * fc;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 28), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(dx, 0.36, dz); scene.add(ring); doors.push({ b, x: dx, z: dz, ring });
  });

  // ---------- neighbours: houses with lived-in yards ----------
  // [x, z, facing, model, look, width, depth, car]
  const NB = [[-84, -30, -1, 'd', 5, 10, 7, 'sedan'], [-66, -30, -1, 'a', 2, 9, 7.5], [-48, -30, -1, 'j', 7, 10, 7, 'suv'], [-22, -30, -1, 'f', 0, 8.6, 8.4], [40, -30, -1, 'o', 4, 9, 7.6, 'truck'], [88, -30, -1, 'c', 1, 9, 7.4],
    [-12.8, -14, 1, 'i', 6, 8.4, 7], [-64, -60, 1, 'u', 4, 9, 7.6, 'van'], [-24.5, -60, 1, 't', 3, 8, 8.4], [33, -60, 1, 'k', 5, 7.4, 8.4, 'hatchback-sports'], [72, -60, 1, 'm', 2, 8.6, 8.6],
    [-88, 47.9, 1, 'h', 2, 9, 7], [-60, 47.9, 1, 'e', 3, 9, 7.4, 'suv-luxury'], [-35.5, 48.8, 1, 'n', 7, 10, 8], [17, 47.9, 1, 'c', 6, 9, 7.4, 'sedan'], [64, 47.9, 1, 'o', 1, 9, 7.6]];
  NB.forEach(([x, z, fc, m, look, w, d, carName], ni) => {
    const g = new THREE.Group(); g.position.set(x, -0.13, z); g.rotation.y = fc < 0 ? Math.PI : 0; stat.add(g);   // the yard is the town's own grass: things made for a 0.14 base stand right on it
    const dx = doorOf('building-type-' + m, w, d), Y = d + 5, front = 0.8 + Y / 2, HW = w / 2 + 2;
    kit('suburban', 'building-type-' + m, 0, 0.14, 0, 0, { fit: [w, d], look }, g);
    const P = Math.abs((z > 40 ? 56 : z === -60 ? -52 : z === -14 ? -6 : -40) - z);   // from the middle of the house to its pavement
    box(1.3, 0.03, P - d / 2, 0xc9bda6, dx, 0.15, d / 2 + (P - d / 2) / 2, g, false);
    if (ni % 3) { for (const sx of [-1, 1]) for (let q = -Y / 2 + 1; q < Y / 2; q += 1.76) kit('town', 'tt-hedge', sx * HW, 0, 0.8 + q, Math.PI / 2, { w: 1.8 }, g); }
    else for (const sx of [-1, 1]) { for (let q = -Y / 2 + 0.3; q < Y / 2; q += 0.75) box(0.1, 0.9, 0.14, 0xf0ece2, sx * HW, 0.45, 0.8 + q, g); for (const y of [0.35, 0.7]) box(0.06, 0.08, Y, 0xf0ece2, sx * HW, y, 0.8, g); }
    kit('town', 'tt-mailbox', dx + 2.1, 0.13, front - 1.25, 0, { h: 1.25 }, g);
    for (const [ox, n, s] of [[-w * 0.3, 'plant-bush-large', 1.3], [w * 0.32, 'plant-bush-detailed', 1.2]]) if (Math.abs(ox - dx) > 1.5) kit('nature', n, ox, 0.14, d / 2 + 0.7, ox, { w: s }, g);
    for (let k = 0; k < 4; k++) { const ox = dx + (k < 2 ? -1 : 1) * (1.1 + (k % 2) * 0.5); kit('nature', ['flower-red-a', 'flower-yellow-a', 'flower-purple-a'][(k + ni) % 3], ox, 0.14, front - 1.4 - (k % 2) * 0.5, k, { h: 0.55 }, g); }
    if (carName) { const ox = dx > 0 ? -w / 2 + 0.6 : w / 2 - 0.6; const len = P - d / 2, cz0 = Math.min(front + 0.1, P - 2.3); box(2.5, 0.235, len, 0xaaa396, ox, 0.2475, d / 2 + len / 2, g, false);   // the driveway runs level into the pavement
      kit('cars', carName, ox, 0.37, cz0, 0, { w: 4 }, g); const cx = x + ox * fc, cz = z + fc * cz0; solids.push([cx - 1.05, cz - 2, cx + 1.05, cz + 2]); }
    if (ni % 4 === 1) { kit('town', ['tt-swing', 'tt-slide'][ni % 8 > 4 ? 1 : 0], -w * 0.2, 0.14, -d / 2 - 3.2, 0, { w: 3 }, g); }
    block(x, z, w + 0.3, d + 0.3, d * 0.9);
    const z0 = z + fc * 0.8 - Y / 2, z1 = z + fc * 0.8 + Y / 2; solids.push([x - HW - 0.35, z0, x - HW + 0.35, z1], [x + HW - 0.35, z0, x + HW + 0.35, z1]);
    noTree.push([x - HW - 1, z0 - 1, x + HW + 1, z1 + 1]);
  });
  for (const p of PLOTS) if (!p.y) noTree.push([p.x - p.w / 2 - 1.5, p.z - p.d / 2 - 1.5, p.x + p.w / 2 + 1.5, p.z + p.d / 2 + 1.5]);
  // paths to the two plots set back from the street
  for (const [x, z0, z1] of [[-74, 41, 56.2], [-23, 43.5, 56.2]]) { box(2.4, 0.12, z1 - z0, 0xc9bda6, x, 0.06, (z0 + z1) / 2, stat, false); flat(2.4, z1 - z0, x, (z0 + z1) / 2, 0.12); noTree.push([x - 2, z0, x + 2, z1]);
    for (let z = z0 + 1.5; z < z1 - 1; z += 3) for (const s of [-1, 1]) kit('nature', z % 2 > 1 ? 'plant-bush-large' : 'flower-purple-a', x + s * 1.7, 0, z, z, z % 2 > 1 ? { w: 1 } : { h: 0.7 }); }

  // ---------- parks ----------
  const bench = (x, z, r, y = 0) => { for (const sx of [-0.6, 0.6]) benchSeats.push({ x: x + sx * Math.cos(r), z: z - sx * Math.sin(r), y: 0.68 + y, hd: r, name: 'Bench', reach: 2 });
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; stat.add(g);
    for (let k = 0; k < 3; k++) { box(2.6, 0.09, 0.2, 0x9b6b43, 0, 0.6, -0.22 + k * 0.23, g); if (k < 2) box(2.6, 0.2, 0.08, 0x9b6b43, 0, 0.92 + k * 0.26, -0.36, g); }
    for (const s of [-1.05, 1.05]) { box(0.1, 0.58, 0.6, 0x3c4046, s, 0.29, 0, g); box(0.1, 0.8, 0.08, 0x3c4046, s, 0.9, -0.42, g); box(0.1, 0.06, 0.55, 0x3c4046, s, 0.86, 0, g); } circles.push([x, z, 1.1]); };
  const bin = (x, z, y = 0.24) => { kit('town', 'tt-outdoor-bin', x, y, z, 0, { h: 1 }); circles.push([x, z, 0.4]); };
  // no lawn slabs: parks lie on the town's own grass. Their things were made for a 0.2 base, so the group PK brings them down
  const PK = new THREE.Group(); PK.position.y = -0.2; stat.add(PK);
  const box1 = box, cyl1 = cyl, kit1 = kit, paths = [[-32, 17, 4, 19], [-15, 6, -13, 27], [-19.4, 12.6, -8.6, 23.4], [77, 8, 79, 32], [70, 13, 94, 15], [81, 20, 91, 30]];
  const inPark = { box: (w, h, d, c, x, y, z, p = PK, cast = true) => box1(w, h, d, c, x, y, z, p, cast), cyl: (a, b, h, c, x, y, z, seg = 8, p = PK) => cyl1(a, b, h, c, x, y, z, seg, p), kit: (k, n, x, y, z, ry, size, p = PK) => kit1(k, n, x, y, z, ry, size, p) };
  { const { box, cyl, kit } = inPark;
  box(36, 0.03, 2, 0xd8cdb4, -14, 0.205, 18, PK, false); box(2, 0.03, 21, 0xd8cdb4, -14, 0.206, 16.5, PK, false); cyl(5, 5, 0.03, 0xd8cdb4, -14, 0.207, 18, 24);
  // fountain
  cyl(3.2, 3.4, 0.8, 0xc4baa8, -14, 0.4, 18, 20); cyl(2.8, 2.8, 0.05, 0x55b6dc, -14, 0.8, 18, 20); cyl(3.3, 3.3, 0.12, 0xd9d0bf, -14, 0.78, 18, 20); cyl(2.75, 2.75, 0.14, 0x55b6dc, -14, 0.79, 18, 20); cyl(0.4, 0.6, 1.5, 0xc4baa8, -14, 1.2, 18, 10); cyl(1.3, 0.5, 0.35, 0xd9d0bf, -14, 2, 18, 14); cyl(1.15, 1.15, 0.05, 0x8fd6ea, -14, 2.17, 18, 14); cyl(0.12, 0.2, 0.7, 0xc4baa8, -14, 2.5, 18, 8);
  circles.push([-14, 18, 3.6]);
  bench(-24, 14.6, 0, 0); bench(-5, 14.6, 0, 0); bench(-24, 21.6, Math.PI, 0); bench(-5, 21.6, Math.PI, 0); bin(-21.4, 14.6, 0); bin(-8, 21.6, 0);
  for (const [x, z] of [[-20, 23.5], [-8, 12.6], [-9.2, 23.4], [-19.2, 14.3]]) { cyl(1.3, 1.4, 0.4, 0x8a6a4c, x, 0.36, z, 10); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; kit('nature', ['flower-red-a', 'flower-yellow-a', 'flower-purple-a'][k % 3], x + Math.cos(a) * 0.8, 0.5, z + Math.sin(a) * 0.8, a, { h: 0.65 }); } circles.push([x, z, 1.4]); }
  kit('town', 'tt-picnic-table', 0.6, 0.2, 24.4, 0, { w: 2.2 }); circles.push([0.6, 24.4, 1.2]);
  }
  // your parking across the street and the car park
  box(23.7, 0.12, 6.1, 0x66686d, -29.45, 0.07, 9.05, stat, false); flat(23.7, 6.1, -29.45, 9.05, 0.13); for (let i = 0; i <= 5; i++) box(0.14, 0.02, 5.4, LINE, -41.2 + i * 4.7, 0.14, 8.8, stat, false);
  box(23.7, 0.26, 0.3, KERB, -29.45, 0.13, 12.25, stat, false); for (let i = 0; i < 5; i++) box(1.9, 0.14, 0.24, 0xd9d4c8, -38.85 + i * 4.7, 0.2, 11.6, stat, false);
  for (let i = 0; i < 13; i++) kit('town', 'tt-hedge', -40.3 + i * 1.81, 0.1, 12.8, 0, { w: 1.85 });
  box(28, 0.12, 17, 0x66686d, 23, 0.07, 18, stat, false); flat(28, 17, 23, 18, 0.13); for (let i = 0; i <= 5; i++) { box(0.14, 0.02, 5, LINE, 10.5 + i * 5, 0.14, 12.6, stat, false); box(0.14, 0.02, 5, LINE, 10.5 + i * 5, 0.14, 23.6, stat, false); }
  for (const [n, x] of [['sedan', 13], ['delivery', 23], ['suv', 33]]) { kit('cars', n, x, 0.13, 23.6, Math.PI, { w: 4.4 }); solids.push([x - 1.2, 21.4, x + 1.2, 25.8]); }
  for (const [x, z] of [[-17, 6.7], [9.4, 9.6]]) { cyl(0.06, 0.06, 2.6, 0x5a5d62, x, 1.3, z, 6); for (const s of [1, -1]) sign('P', '#2f6fd6', '#fff', 0.9, 0.9, x, 2.7, z + s * 0.07).rotation.y = s > 0 ? 0 : Math.PI; circles.push([x, z, 0.2]); }
  for (let x = 10; x < 37; x += 1.8) kit('town', 'tt-hedge', x, 0, 27.1, 0, { w: 1.85 }); solids.push([9, 26.7, 37, 27.5]); noTree.push([8, 8, 38, 28], [-42, 5, -12.6, 13.1]);
  // east park: pond, paths, playground
  { const px = 82, pz = 20, { box, cyl, kit } = inPark; box(2, 0.04, 24, 0xd8cdb4, px - 4, 0.21, pz, PK, false); box(24, 0.04, 2, 0xd8cdb4, px, 0.212, pz - 6, PK, false);
    cyl(4.2, 4.4, 0.3, 0xb7ad9a, px + 4, 0.2, pz + 5, 18); cyl(3.8, 3.8, 0.32, 0x4fa7cf, px + 4, 0.22, pz + 5, 18); circles.push([px + 4, pz + 5, 4.4]);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + 0.3; kit('nature', k % 2 ? 'stone-large-b' : 'grass-large', px + 4 + Math.cos(a) * 4.5, 0.15, pz + 5 + Math.sin(a) * 4.5, a, { w: k % 2 ? 1.3 : 0.9 }); }
    bench(px - 6.5, pz - 3, Math.PI / 2, 0); bench(px - 6.5, pz + 4, Math.PI / 2, 0); bench(px + 3, pz - 8.5, 0, 0);
    kit('town', 'tt-swing', px + 7, 0.2, pz - 2.2, 0, { w: 3.4 }); solids.push([px + 5.3, pz - 3.2, px + 8.7, pz - 1.2]); kit('town', 'tt-sandbox', px + 1, 0.2, pz - 2.2, 0, { w: 2.8 }); kit('town', 'tt-slide', px - 9.4, 0.2, pz + 0.5, 0, { w: 4 }); solids.push([px - 10.3, pz - 1.5, px - 8.5, pz + 2.5]); }

  // ---------- street things ----------
  const LAMPS = [], lampHead = M(0xfff3b0); lampHead.userData.keep = true;
  for (let x = -90; x <= 90; x += 18) for (const [z, r] of [[-5.7, 1], [5.7, -1], [-41.4, -1], [-50.6, 1]]) if (Math.abs(x) > 7) LAMPS.push([x + (z > 0 ? 9 : 0), z, r]);
  for (let x = -90; x <= 90; x += 20) if (Math.min(Math.abs(x - 48), Math.abs(x + 48)) > 6) LAMPS.push([x, 57.4 - 0.6, -1 * -1]);
  for (const x of [-53.3, 53.3]) for (const z of [18, 34, 48]) LAMPS.push([x, z, 0]);
  const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const t = c.getContext('2d'), g = t.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,214,140,1)'); g.addColorStop(0.45, 'rgba(255,200,120,.55)'); g.addColorStop(1, 'rgba(255,190,110,0)'); t.fillStyle = g; t.fillRect(0, 0, 128, 128); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; })();
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const poolGeo = new THREE.PlaneGeometry(9, 9), pools = new THREE.Group(); scene.add(pools);
  for (const [x, z] of LAMPS) {
    if (Math.abs(x) > XMAX || Math.abs(Math.abs(x) - 48) < 4.6 && z < 57 && z > 0 && Math.abs(z) < 10) continue;
    cyl(0.16, 0.2, 0.5, 0x2f3338, x, 0.45, z, 8); cyl(0.07, 0.09, 3.7, 0x2f3338, x, 2.2, z, 8); box(0.5, 0.1, 0.5, 0x2f3338, x, 4.6, z); cyl(0.1, 0.24, 0.2, 0x2f3338, x, 4.12, z, 6);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.4), lampHead); hd.position.set(x, 4.38, z); stat.add(hd); circles.push([x, z, 0.28]);
    const p = new THREE.Mesh(poolGeo, poolMat); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.29, z); p.renderOrder = 1; pools.add(p);
  }
  // the mountain lamps: a glowing head at the tip of the arm and a pool of light that lies along the slope
  {
    for (const [g, x, y, z] of hillLamps) {
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.16), lampHead); hd.rotation.y = g.rotation.y; hd.position.set(-0.43, 4.09, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(new THREE.Vector3(x, y, z)); stat.add(hd);   // right under the lamp's hood
      const px = hd.position.x, pz = hd.position.z, e = 0.8, n = new THREE.Vector3((mountRoad(px - e, pz)[1] - mountRoad(px + e, pz)[1]) / (2 * e), 1, (mountRoad(px, pz - e)[1] - mountRoad(px, pz + e)[1]) / (2 * e)).normalize();
      const p = new THREE.Mesh(poolGeo, poolMat); p.scale.setScalar(0.8); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); p.position.set(px, mountRoad(px, pz)[1] + 0.2, pz); p.renderOrder = 1; pools.add(p);
    } }
  for (const [x, z, r] of [[-43, -6.3, Math.PI], [3.5 + 20, 6.3, 0], [44 - 1, -6.3, Math.PI], [70, 6.3, 0], [-70, -40, 0], [36, -40, 0], [-34, -52, Math.PI], [70.4, 56, 0]]) bench(x, z, z < 0 && z > -10 || z === -52 ? 0 : Math.PI, 0.1);
  for (const [x, z] of [[-40.6, -6.4], [26.2, 6.4], [-67.6, -40], [38.6, -40], [72.6, 56.2], [-11.8, 6.6]]) bin(x, z, 0.1);
  for (const [x, z] of [[-71, 5.7], [40.8, -5.7], [-12, -41.4], [-55, 57.3]]) { kit('town', 'firehydrant', x, 0.24, z, 0, { h: 0.95 }); circles.push([x, z, 0.35]); }
  for (const [x, z, r] of [[5.6, -5.6, 0], [-5.6, -40.4, Math.PI], [-42.6, 5.6, 0], [42.4, 5.6, Math.PI], [-53.4, 56.4, 0], [53.4, 56.4, Math.PI]]) { kit('town', 'trafficlight-b', x, 0.24, z, r, { h: 4.6 }); circles.push([x, z, 0.35]); }

  // ---------- trees ----------
  const KIND = ['tree-oak', 'tree-default', 'tree-detailed', 'tree-fat', 'tree-oak', 'tree-pine-round-a', 'tree-pine-tall-a', 'tree-default', 'tree-plateau', 'tree-oak-fall'];
  function tree(x, z, s = 1, k = Math.floor(rnd() * KIND.length)) {
    if (Math.abs(x) > XMAX - 1.5 || solids.some(([a, b, c, d]) => x > a - 2 && x < c + 2 && z > b - 2 && z < d + 2) || floors.some(([a, b, c, d, t]) => t >= 0.22 && x > a - 1 && x < c + 1 && z > b - 1 && z < d + 1)) return;
    if (noTree.some(([a, b, c, d]) => x > a && x < c && z > b && z < d) || circles.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < (r + 2.3) ** 2)) return;
    kit('nature', KIND[k], x, 0, z, x * 1.7, { h: (4 + rnd() * 1.6) * s * (k === 5 || k === 6 ? 1.2 : 1) }); circles.push([x, z, 0.55 * s]);
  }
  for (const [x, z, k] of [[-28, 15.4, 0], [-28, 23.5, 1], [-1, 12, 2], [-1, 21, 0], [-30.5, 18, 8], [73, 29.5, 1], [91.5, 11, 0], [73, 10.5, 5], [92, 30, 2], [80, 30.6, 0], [92, 21, 9]]) tree(x, z, 1.1, k);
  for (let i = 0; i < 520; i++) tree(-94 + rnd() * 188, -74 + rnd() * 128, 0.9 + rnd() * 0.35);
  solids.push([-41.2, 12.3, -17.7, 13.1]);   // the hedge behind your parking; added after the trees, so they may stand close to it
  for (let i = 0; i < 60; i++) { const x = -100 + i * 3.4 + rnd() * 2, z = 73 + rnd() * 10; kit('nature', i % 4 ? 'plant-bush-large' : 'tree-fat', x, 0, z, i, i % 4 ? { w: 1.6 + rnd() } : { h: 3.4 }); }   // green edge behind Sunset Row
  for (let i = 0; i < 150; i++) { const x = -94 + rnd() * 188, z = -72 + rnd() * 124; if (paths.some(([a, b, c, d]) => x > a - 0.4 && x < c + 0.4 && z > b - 0.4 && z < d + 0.4) || noTree.some(([a, b, c, d]) => x > a && x < c && z > b && z < d) || solids.some(([a, b, c, d]) => x > a - 0.6 && x < c + 0.6 && z > b - 0.6 && z < d + 0.6)) continue; const q = i % 5; kit('nature', ['grass-large', 'grass-leafs', 'flower-yellow-c', 'grass-large', 'plant-bush-large'][q], x, 0, z, i, { w: [0.9, 0.6, 0.35, 0.8, 1.2][q] }); }

  // ---------- clouds ----------
  const clouds = [], cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, fog: false });
  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group(); g.position.set(-100 + i * 22, 38 + (i % 3) * 6, -110 + (i * 37) % 130); scene.add(g);
    for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 + ((k * 7 + i) % 3) * 0.7, 1), cloudMat); s.scale.y = 0.6; s.position.set(k * 2.7 - 4, k % 2 ? 0.7 : 0, (k % 3) - 1); g.add(s); } bake(g);
    clouds.push(g);
  }

  // ---------- traffic: cars that follow loops of streets and stop for whatever is ahead ----------
  // each loop is a closed line of points; corners are rounded
  const loop = (pts, r = 5) => { const out = []; const n = pts.length;
    for (let i = 0; i < n; i++) { const [ax, az] = pts[(i + n - 1) % n], [bx, bz] = pts[i], [cx, cz] = pts[(i + 1) % n]; const l1 = Math.hypot(bx - ax, bz - az), l2 = Math.hypot(cx - bx, cz - bz), p = [bx + (ax - bx) / l1 * r, bz + (az - bz) / l1 * r], q = [bx + (cx - bx) / l2 * r, bz + (cz - bz) / l2 * r];
      for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * bx + t * t * q[0], u * u * p[1] + 2 * u * t * bz + t * t * q[1]]); } }
    const len = [0]; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return { pts: out, len, total: len[len.length - 1] }; };
  const LOOPS = [loop([[-46, 2], [46, 2], [46, 60], [-46, 60]]), loop([[50, -2], [-50, -2], [-50, 64], [50, 64]], 6.5)];
  const line = (z, dir) => ({ line: true, pts: dir > 0 ? [[-X1 + 4, z], [X1 - 4, z]] : [[X1 - 4, z], [-X1 + 4, z]], len: [0, 2 * X1 - 8], total: 2 * X1 - 8 });
  const AVE = [line(-44, 1), line(-48, -1)];
  const traffic = [['taxi', LOOPS[0], 10, 8], ['sedan', LOOPS[0], 130, 7], ['suv', LOOPS[0], 220, 7.5], ['police', LOOPS[1], 40, 8.5], ['delivery', LOOPS[1], 190, 6.5], ['hatchback-sports', AVE[0], 40, 8], ['ambulance', AVE[1], 120, 9], ['truck', AVE[0], 150, 6.5]].map(([name, path, s, v]) => {
    const g = new THREE.Group(); g.rotation.order = 'YXZ'; scene.add(g); const c = { g, path, s, speed: v, v: v, th: 0, x: 0, z: 0, wheels: [], L: 2.2 };
    onKits(() => { const L = name === 'delivery' || name === 'ambulance' ? 5 : 4.4; c.L = L / 2; c.wheels = kitCar(g, name, L, 2.1, null) || []; bakeCar(g, c.wheels); }); return c; });
  const at = (p, s, o) => { s = p.line ? s % p.total : ((s % p.total) + p.total) % p.total; let i = 0; while (i < p.len.length - 2 && p.len[i + 1] < s) i++; const a = p.pts[i], b = p.pts[(i + 1) % p.pts.length], t = (s - p.len[i]) / Math.max(1e-6, p.len[i + 1] - p.len[i]); o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; return Math.atan2(-(b[1] - a[1]), b[0] - a[0]); };
  // obstacles: [x, z, radius]
  function trafficStep(dt, obstacles) {
    for (let i = 0; i < traffic.length; i++) { const c = traffic[i], fx = Math.cos(c.th), fz = -Math.sin(c.th); let want = c.speed;
      const see = (x, z, r) => { const dx = x - c.x, dz = z - c.z, a = dx * fx + dz * fz, b = Math.abs(dx * -fz + dz * fx); if (a > 0 && a < 4 + c.L + c.v * 0.9 && b < 1.15 + r) want = Math.min(want, Math.max(0, (a - c.L - r - 1.6) * 1.6)); };
      for (const [x, z, r] of obstacles) see(x, z, r);
      for (let j = 0; j < traffic.length; j++) if (j !== i) { const o = traffic[j], same = Math.cos(o.th) * fx - Math.sin(o.th) * fz > 0.3; if (same || j < i) see(o.x, o.z, same ? o.L : 1.2); }
      c.v += Math.max(-14 * dt, Math.min(5 * dt, want - c.v)); if (c.v < 0.05 && want < 0.05) c.v = 0;
      c.s += c.v * dt; if (c.s > c.path.total) c.s -= c.path.total;
      let th = at(c.path, c.s, c), d = th - c.th; d = Math.atan2(Math.sin(d), Math.cos(d)); c.th = Math.abs(d) > 2.5 ? th : c.th + d * Math.min(1, dt * 7);
      c.g.position.set(c.x, 0.1, c.z); c.g.rotation.y = c.th; for (const w of c.wheels) w.rotation.y -= c.v * dt / 0.42; }
  }
  traffic.forEach(c => { c.th = at(c.path, c.s, c); c.g.position.set(c.x, 0.1, c.z); c.g.rotation.y = c.th; });
  // does a circle touch a passing car (an oriented box)?
  const hitTraffic = (x, z, r) => traffic.find(c => { const dx = x - c.x, dz = z - c.z, co = Math.cos(c.th), si = Math.sin(c.th); return Math.abs(dx * co - dz * si) < c.L + r && Math.abs(dx * si + dz * co) < 1.02 + r; });

  onKits(() => { bake(stat, 48); stat.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); }); bake(pools, 64); });

  // ---------- map picture ----------
  function mapBase(c, X, Z, k) {
    const rect = (x0, z0, x1, z1, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.roundRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k, r * k); c.fill(); };
    c.fillStyle = '#a9c98a'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    for (let i = 0; i < 7; i++) { c.fillStyle = ['#97b877', '#8fb06f', '#89a969', '#83a263', '#7f9b60', '#8f9a70', '#a3a282'][i]; const s = 1 - i * 0.12, e = v => Math.sign(v) * Math.abs(v) ** (2 / 2.6); c.beginPath(); for (let a = 0; a < 6.28; a += 0.1) c.lineTo(X(MOUNT.x + e(Math.cos(a)) * MOUNT.rx * s), Z(MOUNT.z - i * 5 + e(Math.sin(a)) * (MOUNT.rz * s - i * 1.2))); c.fill(); }
    c.strokeStyle = '#6a6c70'; c.lineWidth = 4.6 * k; c.lineCap = 'round'; c.beginPath(); for (const p of ROAD_LINE) c.lineTo(X(p.x), Z(p.z)); c.stroke();
    rect(-32, 12.4, 4, 27, '#8dbb6b', 1.5); rect(-17.6, 6, 4, 14, '#8dbb6b', 1.5); rect(70, 8, 94, 32, '#8dbb6b', 1.5);
    for (const [x0, z0, x1, z1] of [[-XMAX, -4, XMAX, 4], [-XMAX, -50, XMAX, -42], [-XMAX, 58, XMAX, 66], [-4, -46, 4, 0], [-52, 0, -44, 62], [44, 0, 52, 62]]) rect(x0, z0, x1, z1, '#6a6c70');
    rect(9, 9.5, 37, 26.5, '#8a8d93', 1); rect(-41.3, 6, -17.6, 12.1, '#8a8d93', 1); rect(-75.2, 41, -72.8, 57, '#c4b79c'); rect(-24.2, 43, -21.8, 57, '#c4b79c');
    c.fillStyle = '#5ab4e6'; for (const [x, z, r] of [[86, 25, 3.8], [-14, 18, 3.2]]) { c.beginPath(); c.arc(X(x), Z(z), r * k, 0, 7); c.fill(); }
    for (const [x, z, , , , w, d] of NB) { rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2, '#dccdb2', 0.8); }
  }
  return { traffic, trafficStep, hitTraffic, benchSeats, clouds, cloudMat, poolMat, pools, lampHead, tall, mapBase, stat, grass };
}
