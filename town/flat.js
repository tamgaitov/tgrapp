// The starter flat: the room, a hall, a tiny kitchen and a bathroom. Zones on the camera's side of the hero are hidden, so walls never block the view.
import * as THREE from 'three';
import { pane, source } from './pane.js';
import { makeRoom, DOOR, X0, X1, Z0, Z1, H } from './room.js';
import { canvas, toTex, grainy, noise, mat, rng } from './tex.js';
import { makeHome } from './home.js';
import { S } from './state.js';
import { paintC } from './goods.js';
import { box, cyl, rod, grp, lit, plane, dyn, mesh, glow, ghost, bake, sign, SOLID } from './kit.js';

const T = 0.12, HX0 = X1 + T, HX1 = 8.4, HZ1 = 1.6, KX1 = 8, KZ1 = -T, BZ0 = HZ1 + T, BZ1 = 3.5, BX1 = 7;
const KD = [5.6, 6.45], BD = [5.5, 6.25], FD = [0.35, 1.25];   // doorways: kitchen (x), bathroom (x), front door (z)
export function makeFlat() { const out = source(() => [-4.5, 4.75, 12.2], 0);   // the windows look over the yard from the second floor
 
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0a10);
  const zone = {}, area = { main: [X0, Z0, X1, Z1], hall: [HX0, 0, HX1, HZ1], kitchen: [HX0, Z0, KX1, KZ1], bath: [HX0, BZ0, BX1, BZ1] };
  for (const k in area) { zone[k] = new THREE.Group(); scene.add(zone[k]); }
  const room = makeRoom(zone.main, scene, out), solids = room.solids, uses = room.uses, walls = [];
  const wallDirt = noise(192, 6);
  const paper = grainy(128, 128, [146, 128, 100], { grain: 9, stain: 20, seed: 103, f: (u, v, p) => { const k = Math.sin(u * 50.3) > 0.55 ? -12 : 0, s = -Math.max(0, v - 0.82) * 80 * wallDirt(u, v); return [p[0] + k + s, p[1] + k + s, p[2] + k * 0.6 + s]; } });
  const kwall = grainy(128, 128, [150, 156, 128], { grain: 9, stain: 22, seed: 105, f: (u, v, p) => { const k = -Math.max(0, wallDirt(u, v) - 0.55) * 60 * (1 - v); return [p[0] + k * 0.7, p[1] + k, p[2] + k * 1.3]; } });
  const tileT = (rgb, n, seed, line = 40) => grainy(96, 96, rgb, { grain: 8, stain: 16, seed, f: (u, v, p) => { const a = u * n % 1, b = v * n % 1, q = ((u * n | 0) * 7 + (v * n | 0) * 13) % 5 - 2, k = a < 0.07 || b < 0.07 ? -line : a < 0.13 || b > 0.93 ? 12 : q * 3; return [p[0] + k, p[1] + k, p[2] + k]; } });
  const bwall = canvas(96, 160, g => { g.drawImage(grainy(96, 160, [150, 158, 150], { grain: 9, stain: 22, seed: 107 }), 0, 0); g.drawImage(tileT([146, 172, 178], 6, 109), 0, 64); g.fillStyle = '#5b7f8d'; g.fillRect(0, 62, 96, 3); });
  const lino = grainy(128, 128, [134, 104, 74], { grain: 14, stain: 16, seed: 111, f: (u, v, p) => { const a = u * 4 % 1, b = v * 4 % 1, k = ((u * 4 | 0) + (v * 4 | 0)) % 2 ? 14 : -12, d = Math.abs(a - 0.5) + Math.abs(b - 0.5) < 0.2 ? 16 : 0; return [p[0] + k + d, p[1] + k + d, p[2] + k + d]; } });
  const planks = grainy(128, 128, [116, 82, 54], { grain: 12, stain: 18, seed: 113, f: (u, v, p) => { const r = v * 6 | 0, k = v * 6 % 1 < 0.06 || (u + r * 0.37) % 1 < 0.012 ? -36 : (r * 7 % 5 - 2) * 4 + Math.sin(u * 40 + r) * 3; return [p[0] + k, p[1] + k, p[2] + k]; } });
  const ceil = mat(toTex(grainy(64, 64, [138, 130, 116], { grain: 14, stain: 26, seed: 115 }), 1, 1));
  const texM = (c, w, h, sx, sy) => mat(toTex(c, w / sx, h / sy));
  const DOORC = 0x6f553c, FRAME = 0x8d7a62;

  // a zone's shell: wall pieces with holes; openings: { side: [[from, to, height]] }
  const skinOf = { main: { wall: room.wallMats, floor: room.floorMat, k: 3.6 / 1.7 } };
  function shell(k, wallC, floorM, holes) {
    skinOf[k] = { wall: [], floor: floorM, k: 1 };
    const g = zone[k], [x0, z0, x1, z1] = area[k], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
    plane(W, D, floorM, cx, 0, cz, -Math.PI / 2, 0, g); const c = plane(W, D, ceil, cx, H, cz, Math.PI / 2, 0, g);
    for (const s of 'nsew') { const L = s === 'n' || s === 's' ? W : D, a0 = s === 'n' || s === 's' ? x0 : z0, sg = grp(0, 0, 0, 0, g); walls.push([sg, k, s]);
      const put = (a, b, y0, y1) => { if (b - a < 0.01) return; const w = b - a, m = texM(wallC, w, y1 - y0, 1.7, H); skinOf[k].wall.push(m); m.map.offset.set((s === 'n' || s === 'w' ? 1 : -1) * a / 1.7, y0 / H); const mid = (a + b) / 2, y = (y0 + y1) / 2;
        if (s === 'n') plane(w, y1 - y0, m, mid, y, z0, 0, 0, sg); if (s === 's') plane(w, y1 - y0, m, mid, y, z1, 0, Math.PI, sg); if (s === 'w') plane(w, y1 - y0, m, x0, y, mid, 0, Math.PI / 2, sg); if (s === 'e') plane(w, y1 - y0, m, x1, y, mid, 0, -Math.PI / 2, sg);
        if (y0 === 0) { const t = 0.02; if (s === 'n' || s === 's') box(w, 0.07, t, FRAME, mid, 0.035, s === 'n' ? z0 + t / 2 : z1 - t / 2, sg); else box(t, 0.07, w, FRAME, s === 'w' ? x0 + t / 2 : x1 - t / 2, 0.035, mid, sg); } };
      let a = a0; for (const [h0, h1, hh, bare] of holes[s] || []) { put(a, h0, 0, H); put(h0, h1, hh, H); a = h1; if (bare) continue; const q = s === 'n' || s === 'w' ? 1 : -1, e = s === 'n' ? z0 : s === 's' ? z1 : s === 'w' ? x0 : x1;
        for (const z of [h0 - 0.035, h1 + 0.035]) s === 'n' || s === 's' ? box(0.07, hh + 0.07, 0.04, DOORC, z, (hh + 0.07) / 2, e + q * 0.02, sg) : box(0.04, hh + 0.07, 0.07, DOORC, e + q * 0.02, (hh + 0.07) / 2, z, sg);
        s === 'n' || s === 's' ? box(h1 - h0, 0.07, 0.04, DOORC, (h0 + h1) / 2, hh + 0.035, e + q * 0.02, sg) : box(0.04, 0.07, h1 - h0, DOORC, e + q * 0.02, hh + 0.035, (h0 + h1) / 2, sg); }
      put(a, a0 + L, 0, H); }
  }
  shell('hall', paper, texM(planks, HX1 - HX0, HZ1, 1.6, 1.6), { n: [[...KD, 2.05]], s: [[...BD, 2.02]], w: [DOOR], e: [[...FD, 2.05]] });
  shell('kitchen', kwall, texM(lino, KX1 - HX0, 2.9, 1.7, 1.7), { s: [[...KD, 2.05]] });
  shell('bath', bwall, texM(tileT([118, 96, 86], 5, 117, 30), 2.2, 1.8, 1, 1), { n: [[...BD, 2.02]] });
  const side = (k, s) => walls.find(w => w[1] === k && w[2] === s)[0];
  // thresholds in the thickness of the walls, and what stops the light
  for (const [x0, z0, x1, z1] of [[X1, DOOR[0], HX0, DOOR[1]], [KD[0], KZ1, KD[1], 0], [BD[0], HZ1, BD[1], BZ0]]) box(x1 - x0 + 0.01, 0.012, z1 - z0 + 0.01, 0x6b5136, (x0 + x1) / 2, 0, (z0 + z1) / 2, zone.hall);
  for (const b of [[X1, 0, Z0, HX0, H, DOOR[0]], [X1, 0, DOOR[1], HX0, H, 3.6], [X1, 2.05, DOOR[0], HX0, H, DOOR[1]], [HX0, 0, KZ1, KD[0], H, 0], [KD[1], 0, KZ1, HX1, H, 0], [KD[0], 2.05, KZ1, KD[1], H, 0], [HX0, 0, HZ1, BD[0], H, BZ0], [BD[1], 0, HZ1, HX1, H, BZ0], [BD[0], 2.02, HZ1, BD[1], H, BZ0]]) ghost(...b, scene);

  // ---------- hall ----------
  { const g = zone.hall, e = side('hall', 'e');
    const leather = toTex(canvas(64, 128, c => { c.drawImage(grainy(64, 128, [84, 42, 34], { grain: 10, stain: 18, seed: 121 }), 0, 0); for (let y = 10; y < 128; y += 18) for (let x = (y / 18 | 0) % 2 ? 8 : 17; x < 64; x += 18) { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x - 1, y - 1, 4, 4); c.fillStyle = '#caa45c'; c.fillRect(x, y, 2, 2); } c.strokeStyle = 'rgba(0,0,0,.28)'; for (let i = -128; i < 128; i += 18) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.moveTo(i + 128, 0); c.lineTo(i, 128); c.stroke(); } }));
    box(0.05, 2.05, FD[1] - FD[0], mat(leather), HX1 + 0.01, 1.025, (FD[0] + FD[1]) / 2, e); box(0.03, 0.1, 0.05, 0xb99a5a, HX1 - 0.03, 1.02, 0.45, e); box(0.07, 0.025, 0.11, 0xb99a5a, HX1 - 0.05, 1.04, 0.48, e); cyl(0.018, 0.018, 0.01, 0xd8c080, HX1 - 0.02, 1.52, 0.8, e).rotation.z = Math.PI / 2;
    box(0.75, 0.012, 0.5, 0x4a4238, 7.95, 0.006, 0.8, g);
    // coats on hooks and shoes on a low shelf by the bathroom wall
    const s = side('hall', 's'); box(1.1, 0.1, 0.025, 0x7a5a3a, 7.5, 1.72, HZ1 - 0.013, s); for (const [x, c, w, h] of [[7.15, 0x2c3140, 0.36, 0.9], [7.5, 0x5a4a34, 0.34, 0.78], [7.86, 0x6b2f2c, 0.3, 0.62]]) { rod([x, 1.7, HZ1 - 0.02], [x, 1.7, HZ1 - 0.12], 0.012, 0x9c8a60, s); const o = mesh(new THREE.CylinderGeometry(w * 0.3, w * 0.52, h, 7), c, s); o.scale.z = 0.36; o.position.set(x, 1.68 - h / 2, HZ1 - 0.1); for (const q of [-1, 1]) { const a = rod([x + q * w * 0.3, 1.6, HZ1 - 0.1], [x + q * w * 0.56, 1.6 - h * 0.62, HZ1 - 0.1], 0.045, c, s); a.scale.z = 0.8; } }
    box(1.0, 0.03, 0.26, 0x7a5a3a, 7.5, 0.24, HZ1 - 0.15, s); for (const x of [7.02, 7.98]) box(0.03, 0.24, 0.26, 0x7a5a3a, x, 0.12, HZ1 - 0.15, s);
    const shoe = (x, y, c) => { for (const q of [0, 0.11]) { box(0.085, 0.045, 0.24, 0xd8d4cc, x + q, y + 0.022, HZ1 - 0.16, s); box(0.08, 0.06, 0.15, c, x + q, y + 0.07, HZ1 - 0.12, s); box(0.075, 0.035, 0.1, c, x + q, y + 0.055, HZ1 - 0.23, s); } }; shoe(7.12, 0.255, 0x24262b); shoe(7.45, 0.255, 0x8c2f2a); shoe(7.2, 0, 0x4d3a28);
    solids.push([6.98, HZ1 - 0.3, 8.02, HZ1, 0.3]); uses.push({ id: 'closet', x: 7.35, z: 1.05, r: 0.5, label: 'Переодеться', do(u, H) { H.closet(); } });
    // mirror and the electric meter
    const n = side('hall', 'n'); box(0.46, 1.05, 0.03, 0x6b4c30, 7.25, 1.35, 0.016, n); plane(0.38, 0.97, new THREE.MeshLambertMaterial({ color: 0x9fb0b4, emissive: 0x1c2628 }), 7.25, 1.35, 0.034, 0, 0, n); box(0.02, 0.8, 0.003, 0xc9d6d8, 7.18, 1.4, 0.036, n).rotation.z = 0.25; box(0.2, 0.3, 0.1, 0x2b2b2e, 8.1, 1.75, 0.05, n); plane(0.13, 0.08, sign(0.13, 0.08, '04217', { px: 400, bg: '#0d0d0f', fg: '#e8e2d0', lit: false }), 8.1, 1.79, 0.102, 0, 0, n);
    uses.push({ id: 'out', x: HX1 - 0.15, z: 0.8, r: 0.75, label: 'Выйти в подъезд' }); }

  // ---------- kitchen ----------
  { const g = zone.kitchen, n = side('kitchen', 'n'), e = side('kitchen', 'e'), w = side('kitchen', 'w'), z = Z0 + 0.29, fr = 0xb7ad98, top = 0x57504a;
    // window: a frame, dark glass with the block across the way
    plane(1.36, 1.16, pane(out, 0), 6.55, 1.6, Z0 + 0.012, 0, 0, n);
    for (const [ww, h, x, y] of [[1.46, 0.07, 6.55, 2.2], [1.46, 0.07, 6.55, 1.02], [0.07, 1.2, 5.85, 1.6], [0.07, 1.2, 7.25, 1.6], [0.06, 1.2, 6.75, 1.6]]) box(ww, h, 0.06, fr, x, y, Z0 + 0.03, n); box(1.56, 0.035, 0.2, fr, 6.55, 0.985, Z0 + 0.1, n);
    rod([5.7, 2.36, Z0 + 0.09], [7.4, 2.36, Z0 + 0.09], 0.012, 0x8a6b42, n); { const cg = new THREE.PlaneGeometry(0.42, 1.36, 8, 1), p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(i * 1.9) * 0.025); for (const [x, q] of [[5.88, 1], [7.24, 1]]) { const c = mesh(cg.clone(), 0xb06a3c, n); c.position.set(x, 1.68, Z0 + 0.1); } }
    // counter with a sink, drawers, tiles behind
    plane(1.8, 0.45, texM(tileT([172, 166, 146], 6, 123), 1.8, 0.45, 0.9, 0.9), 7.1, 1.0, Z0 + 0.006, 0, 0, n).position.y = 0.95;
    box(1.12, 0.8, 0.52, 0x8c9a8a, 6.86, 0.44, z, g); box(1.14, 0.035, 0.56, top, 6.86, 0.855, z, g); for (const [x, ww] of [[6.59, 0.52], [7.13, 0.52]]) { box(ww, 0.68, 0.015, 0x9fae9c, x, 0.46, z + 0.265, g); box(0.1, 0.015, 0.02, 0xcfc6b2, x + (x < 6.8 ? 0.16 : -0.16), 0.74, z + 0.28, g); }
    box(0.44, 0.012, 0.36, 0xa8aeb0, 6.6, 0.876, z, g); box(0.36, 0.01, 0.28, 0x4c5254, 6.6, 0.88, z, g); rod([6.6, 0.87, z - 0.2], [6.6, 1.1, z - 0.2], 0.013, 0xb9c0c4, g); rod([6.6, 1.1, z - 0.2], [6.6, 1.07, z - 0.02], 0.011, 0xb9c0c4, g); for (const [q, c] of [[-0.07, 0xb03c30], [0.07, 0x3866a8]]) cyl(0.025, 0.025, 0.03, c, 6.6 + q, 0.93, z - 0.2, g, 6);
    box(0.24, 0.02, 0.16, 0xc9a06a, 7.13, 0.885, z, g); for (const [x, c] of [[6.95, 0xd8d2c2], [7.3, 0x7a9a8c]]) cyl(0.038, 0.03, 0.09, c, x, 0.92, z + 0.12, g, 9);
    solids.push([6.3, Z0, 7.42, Z0 + 0.57, 0.87]);
    // gas stove
    const sx = 7.7; box(0.54, 0.83, 0.53, 0xbdb8a8, sx, 0.415, z, g); box(0.4, 0.3, 0.012, 0x23211f, sx, 0.4, z + 0.268, g); box(0.42, 0.02, 0.03, 0xd6d0c0, sx, 0.62, z + 0.285, g); box(0.54, 0.03, 0.55, 0x2c2a28, sx, 0.845, z, g); for (let i = 0; i < 4; i++) cyl(0.02, 0.02, 0.03, 0x2a2826, sx - 0.18 + i * 0.12, 0.74, z + 0.275, g, 6).rotation.x = Math.PI / 2;
    for (const [q, r] of [[-0.13, -0.12], [0.13, -0.12], [-0.13, 0.13], [0.13, 0.13]]) { cyl(0.05, 0.05, 0.02, 0x4a4744, sx + q, 0.868, z + r, g, 8); for (const a of [0, Math.PI / 2]) box(0.2, 0.012, 0.012, 0x15140f, sx + q, 0.888, z + r, g).rotation.y = a; }
    { const k = grp(sx - 0.13, 0.895, z + 0.13, 0.6, g); const b = cyl(0.075, 0.095, 0.12, 0xa8433a, 0, 0.06, 0, k, 9); cyl(0.05, 0.075, 0.03, 0xa8433a, 0, 0.135, 0, k, 9); cyl(0.014, 0.014, 0.025, 0x201c1a, 0, 0.16, 0, k, 6); rod([0.07, 0.05, 0], [0.15, 0.12, 0], 0.014, 0xa8433a, k); rod([-0.06, 0.13, 0], [-0.03, 0.22, 0], 0.008, 0x201c1a, k); rod([0.06, 0.13, 0], [0.03, 0.22, 0], 0.008, 0x201c1a, k); rod([-0.035, 0.22, 0], [0.035, 0.22, 0], 0.012, 0x201c1a, k); }
    solids.push([7.42, Z0, KX1, Z0 + 0.58, 0.87]);
    const fire = dyn(grp(sx - 0.13, 0.885, z + 0.13, 0, g)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, f = lit(0.012, 0.03, 0.012, 0x5aa0ff, Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05, fire); f.rotation.y = a; } glow('90,150,255', 0.4, 0, 0.02, 0, fire, 0.5); fire.visible = false;
    uses.push({ id: 'stove', x: sx, z: Z0 + 0.8, r: 0.6, label: 'Зажечь плиту', do(u, H) { fire.visible = !fire.visible; u.label = fire.visible ? 'Выключить плиту' : 'Зажечь плиту'; H.puff(fire.visible ? 1800 : 900, fire.visible ? 0.3 : 0.06, 0.4, 'bandpass'); } });
    // cupboard on the wall, a shelf with jars
    box(0.66, 0.62, 0.3, 0x8c9a8a, 7.66, 1.86, Z0 + 0.15, n); for (const q of [-0.165, 0.165]) box(0.31, 0.56, 0.014, 0x9fae9c, 7.66 + q, 1.86, Z0 + 0.305, n);
    // fridge
    const fz = Z0 + 0.32, fx = 5.16; box(0.56, 1.36, 0.5, 0xc4c0b2, fx, 0.72, fz - 0.03, g); box(0.5, 0.06, 0.48, 0x3a3834, fx, 0.03, fz - 0.03, g);
    const inside = lit(0.48, 1.0, 0.01, 0xf2e6b8, fx, 0.75, fz + 0.226, g); dyn(inside); const food = dyn(grp(fx, 0, fz + 0.24, 0, g)); for (const y of [0.55, 0.85, 1.1]) box(0.46, 0.012, 0.03, 0x8f948c, 0, y, 0, food); cyl(0.03, 0.035, 0.2, 0x4c7a44, 0.12, 0.66, 0.0, food); box(0.12, 0.07, 0.05, 0xc85a3a, -0.1, 0.9, 0, food); food.visible = inside.visible = false;
    const door = dyn(grp(fx - 0.28, 0.06, fz + 0.225, 0, g)); box(0.56, 1.34, 0.07, 0xcfcbbd, 0.28, 0.68, 0.035, door); box(0.03, 0.3, 0.035, 0x9aa0a0, 0.51, 0.85, 0.085, door); box(0.16, 0.045, 0.008, 0x9c3a32, 0.2, 1.22, 0.074, door); for (const [x, y, c] of [[0.3, 0.98, 0xd8a83a], [0.38, 0.9, 0x4a86b8], [0.24, 0.88, 0x6fa05a]]) box(0.05, 0.05, 0.008, c, x, y, 0.074, door);
    let open = false; const fridge = { id: 'fridge', x: fx, z: Z0 + 0.95, r: 0.62, label: 'Открыть холодильник', do(u, H) { open = !open; u.label = open ? 'Закрыть холодильник' : 'Открыть холодильник'; H.puff(open ? 420 : 260, 0.14, 0.5); if (open) { const n = {}; for (const q of S.food) n[q] = (n[q] || 0) + 1; H.say(S.food.length ? 'Внутри: ' + Object.entries(n).map(([q, c]) => q.toLowerCase() + (c > 1 ? ' ×' + c : '')).join(', ') : 'Бутылка, пачка чего-то и пустота'); }; } }; uses.push(fridge); solids.push([4.84, Z0, 5.46, Z0 + 0.6, 1.4]);
    // table with an oilcloth, two stools
    const cloth = mat(toTex(canvas(32, 32, c => { c.fillStyle = '#c9bfa6'; c.fillRect(0, 0, 32, 32); c.fillStyle = 'rgba(168,60,48,.55)'; for (let i = 0; i < 32; i += 8) { c.fillRect(i, 0, 4, 32); c.fillRect(0, i, 32, 4); } }), 2, 2.4)); box(0.6, 0.03, 0.92, cloth, 7.68, 0.745, -1.3, g); box(0.56, 0.05, 0.86, 0x7a5a3a, 7.68, 0.705, -1.3, g); for (const [x, q] of [[7.44, -1.68], [7.44, -0.92], [7.92, -1.68], [7.92, -0.92]]) box(0.045, 0.7, 0.045, 0x7a5a3a, x, 0.35, q, g); solids.push([7.38, -1.76, KX1, -0.84, 0.76]);
    cyl(0.04, 0.032, 0.09, 0xe0dccf, 7.55, 0.805, -1.2, g, 9); cyl(0.09, 0.06, 0.03, 0xd8d2c2, 7.75, 0.775, -1.45, g, 10); box(0.2, 0.004, 0.28, 0xb8b2a0, 7.8, 0.762, -1.05, g).rotation.y = 0.3;
    const stool = (x, q) => { box(0.34, 0.035, 0.34, 0x8a6a44, x, 0.44, q, g); for (const a of [-1, 1]) for (const b of [-1, 1]) rod([x + a * 0.13, 0.43, q + b * 0.13], [x + a * 0.16, 0, q + b * 0.16], 0.016, 0x6b4f32, g); solids.push([x - 0.17, q - 0.17, x + 0.17, q + 0.17, 0.46]); }; stool(7.08, -1.3); stool(7.7, -0.45);
    uses.push({ id: 'stool', x: 7.05, z: -1.3, r: 0.62, label: 'Сесть за стол', at: [7.08, 0, -1.3], pose: 'rest', face: Math.PI / 2, out: [6.6, -1.3] });
    const cal = box(0.24, 0.34, 0.012, 0xcfc4a8, HX0 + 0.008, 1.6, -1.4, w); cal.rotation.y = Math.PI / 2; cyl(0.13, 0.13, 0.03, 0xd8d2c2, KX1 - 0.02, 1.85, -1.3, e, 14).rotation.z = Math.PI / 2; box(0.006, 0.08, 0.012, 0x22201e, KX1 - 0.04, 1.88, -1.3, e); box(0.006, 0.012, 0.07, 0x22201e, KX1 - 0.04, 1.85, -1.27, e);
    // radiator under the window side
    for (let i = 0; i < 6; i++) box(0.05, 0.5, 0.09, 0xa8a292, 5.62 + i * 0.075, 0.42, Z0 + 0.1, n);
    zone.kitchen.userData.step = dt => { const a = open ? -1.9 : 0; door.rotation.y += (a - door.rotation.y) * (1 - Math.exp(-9 * dt)); const on = door.rotation.y < -0.05; food.visible = inside.visible = on; if (fire.visible) fire.scale.y = 0.85 + Math.random() * 0.3; };
  }

  // ---------- bathroom ----------
  { const g = zone.bath, n = side('bath', 'n'), e = side('bath', 'e'), s = side('bath', 's'), white = 0xc9cbc4;
    // the door stands open against the wall
    const d = grp(BD[0] - 0.02, 0, BZ0 + 0.03, 0, n); box(0.6, 1.98, 0.035, 0x8f7a5c, -0.33, 0.99, 0.01, d); box(0.42, 0.7, 0.04, 0x7f6b4f, -0.33, 1.4, 0.012, d); box(0.42, 0.6, 0.04, 0x7f6b4f, -0.33, 0.55, 0.012, d); box(0.09, 0.02, 0.05, 0xb99a5a, -0.56, 1.0, 0.05, d);
    // bath tub along the far wall
    const tx = 6.05, tz = BZ1 - 0.36; box(1.7, 0.5, 0.05, white, tx, 0.3, tz - 0.325, g); box(1.7, 0.5, 0.05, white, tx, 0.3, BZ1 - 0.03, g); for (const q of [-0.83, 0.83]) box(0.05, 0.5, 0.66, white, tx + q, 0.3, tz, g); box(1.64, 0.03, 0.62, 0xb4b6ae, tx, 0.14, tz, g); for (const q of [-0.33, 0.33]) box(1.76, 0.035, 0.08, 0xd6d8d0, tx, 0.56, tz + q, g); for (const q of [-0.84, 0.84]) box(0.09, 0.035, 0.72, 0xd6d8d0, tx + q, 0.56, tz, g);
    rod([6.86, 0.85, tz], [6.7, 0.82, tz], 0.015, 0xb9c0c4, g); rod([6.93, 0.9, tz + 0.1], [6.93, 1.95, tz + 0.1], 0.01, 0xb9c0c4, g); rod([6.93, 1.95, tz + 0.1], [6.72, 1.98, tz + 0.05], 0.01, 0xb9c0c4, g); cyl(0.02, 0.055, 0.04, 0xb9c0c4, 6.7, 1.96, tz + 0.05, g); solids.push([tx - 0.87, tz - 0.37, tx + 0.87, BZ1, 0.58]);
    rod([5.15, 2.02, tz - 0.36], [6.97, 2.02, tz - 0.36], 0.01, 0xa0a4a4, g); { const cg = new THREE.PlaneGeometry(0.5, 1.5, 12, 1), p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 50) * 0.035); const c = mesh(cg, 0x6f94a0, g); c.position.set(5.42, 1.26, tz - 0.38); const c2 = c.clone(); c2.rotation.y = Math.PI; g.add(c2); }
    // toilet: a cistern, a bowl, a lid
    const wx = HX0 + 0.35, wz = 2.38; box(0.2, 0.36, 0.4, white, HX0 + 0.12, 0.62, wz, g); box(0.22, 0.03, 0.42, 0xd6d8d0, HX0 + 0.12, 0.81, wz, g); cyl(0.02, 0.02, 0.02, 0x8f9494, HX0 + 0.12, 0.835, wz, g); { const b = cyl(0.2, 0.12, 0.3, white, wx + 0.08, 0.26, wz, g, 10); b.scale.x = 1.2; const f = cyl(0.12, 0.15, 0.14, white, wx + 0.05, 0.07, wz, g, 10); f.scale.x = 1.3; const r = cyl(0.205, 0.205, 0.025, 0xddded8, wx + 0.08, 0.42, wz, g, 12); r.scale.x = 1.2; const h = cyl(0.13, 0.13, 0.006, 0x4a5658, wx + 0.1, 0.435, wz, g, 12); h.scale.x = 1.2; box(0.03, 0.4, 0.36, 0xd6d8d0, HX0 + 0.25, 0.63, wz, g).rotation.z = 0.1; } solids.push([HX0, wz - 0.23, wx + 0.33, wz + 0.23, 0.44]);
    const w = side('bath', 'w'); cyl(0.055, 0.055, 0.1, 0xe2ddd0, HX0 + 0.09, 0.85, 1.95, w, 10).rotation.x = Math.PI / 2; for (const q of [1.86, 1.93]) rod([HX0 + 0.05, 0, q], [HX0 + 0.05, H, q], 0.02, 0x9aa49a, w);
    uses.push({ id: 'wc', x: wx + 0.4, z: wz, r: 0.6, label: 'Сесть', at: [wx + 0.12, 0, wz], pose: 'rest', face: Math.PI / 2, out: [wx + 0.68, wz], after(H) { H.puff(700, 1.9, 0.5, 'bandpass'); setTimeout(() => H.puff(1500, 1.4, 0.2, 'bandpass'), 700); } });
    // sink with a mirror cabinet
    const sz = 2.2, kx = BX1 - 0.24; box(0.44, 0.13, 0.52, white, kx, 0.8, sz, g); box(0.34, 0.012, 0.4, 0x8f9896, kx - 0.02, 0.868, sz, g); cyl(0.05, 0.07, 0.74, white, kx + 0.08, 0.37, sz, g); rod([BX1 - 0.05, 0.86, sz], [BX1 - 0.05, 1.0, sz], 0.012, 0xb9c0c4, g); rod([BX1 - 0.05, 1.0, sz], [BX1 - 0.2, 0.97, sz], 0.011, 0xb9c0c4, g); solids.push([BX1 - 0.46, sz - 0.27, BX1, sz + 0.27, 0.87]);
    box(0.12, 0.62, 0.5, 0xb8bab2, BX1 - 0.06, 1.55, sz, e); plane(0.44, 0.54, new THREE.MeshLambertMaterial({ color: 0xa8bcc0, emissive: 0x222e30 }), BX1 - 0.123, 1.55, sz, 0, -Math.PI / 2, e); cyl(0.03, 0.025, 0.08, 0x5a8a9a, BX1 - 0.08, 0.93, sz + 0.2, g); rod([BX1 - 0.08, 0.93, sz + 0.2], [BX1 - 0.1, 1.05, sz + 0.23], 0.006, 0xc84a3a, g);
    const water = dyn(lit(0.012, 0.1, 0.012, 0xa8d4e8, BX1 - 0.2, 0.92, sz, g)); water.visible = false; let hush = null;
    uses.push({ id: 'tap', x: BX1 - 0.6, z: sz, r: 0.5, label: 'Открыть кран', do(u, H) { water.visible = !water.visible; u.label = water.visible ? 'Закрыть кран' : 'Открыть кран'; if (water.visible) { H.puff(2400, 0.5, 0.16, 'bandpass'); hush = setInterval(() => H.puff(2400, 0.5, 0.13, 'bandpass'), 220); } else clearInterval(hush); }, quit(u) { clearInterval(hush); water.visible = false; u.label = 'Открыть кран'; } });
  }

  // ---------- lamps on wires ----------
  const bulb = (x, z, p, y = 2.3) => { rod([x, H, z], [x, y + 0.05, z], 0.006, 0x26221e, p); cyl(0.02, 0.02, 0.05, 0x2c2824, x, y + 0.04, z, p, 6); const b = mesh(new THREE.IcosahedronGeometry(0.045, 1), new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), p); b.castShadow = false; b.position.set(x, y, z); glow('255,190,110', 1.1, x, y, z, p, 0.4); };
  bulb(6.5, -1.4, zone.kitchen); bulb(6.7, 0.8, zone.hall, 2.4); bulb(5.95, 2.5, zone.bath, 2.45);
  const hallL = new THREE.PointLight(0xffc98a, 3.2, 4.2, 1.4); hallL.position.set(6.7, 2.2, 0.8); scene.add(hallL);
  const roam = new THREE.PointLight(0xffd08c, 6.5, 6, 1.35); roam.castShadow = true; roam.shadow.mapSize.set(512, 512); roam.shadow.bias = -0.004; roam.shadow.normalBias = 0.03; roam.shadow.radius = 3; roam.shadow.camera.near = 0.08; roam.position.set(6.5, 2.2, -1.4); scene.add(roam);
  for (const [g] of walls) { bake(g); dyn(g); }   // walls stay separate, so each can hide on its own
  for (const k of ['hall', 'kitchen', 'bath']) bake(zone[k]);
  let cur = 'main';
  // paint and flooring from the building shop: the picture changes, the scale of each wall stays
  const paintZone = k => { const o = skinOf[k], w = S.reno[k] || {}, put = (m, c, q) => { const t = toTex(c); t.repeat.copy(m.map.repeat); t.offset.copy(m.map.offset); if (q !== 1 && !m.userData.k) { t.repeat.x *= q; t.offset.x *= q; m.userData.k = 1; } m.map = t; }; if (w.wall) { const c = paintC(w.wall); for (const m of o.wall) put(m, c, o.k); } if (w.floor) { const c = paintC(w.floor), a = area[k], t = toTex(c, (a[2] - a[0]) / 1.6, (a[3] - a[1]) / 1.6); o.floor.map = t; } };
  for (const k in area) if (S.reno[k]) paintZone(k);
  const home = makeHome({ tops: [[7.4, -1.76, 7.98, -0.84, 0.762]], scene, zone, area, solids, uses, room, wallG: (k, s) => k === 'main' ? room.wallG[s] : side(k, s), clear: [[X1 - 0.75, DOOR[0], X1, DOOR[1]], [KD[0], -0.8, KD[1], 0], [BD[0], BZ0, BD[1], BZ0 + 0.7]], holes: { mainw: [-2.5, 2.25], maine: [DOOR[0] - 0.1, DOOR[1] + 0.1], halln: [KD[0] - 0.1, 8.4], halls: [BD[0] - 0.1, 8.4], hallw: [0, 1.6], halle: [0, 1.6] } });
  const inside = (x, z, m, a) => x > a[0] + m && x < a[2] - m && z > a[1] + m && z < a[3] - m;
  const pass = [[X1 - 0.3, DOOR[0] + 0.2, HX0 + 0.3, DOOR[1] - 0.2], [KD[0] + 0.2, KZ1 - 0.3, KD[1] - 0.2, 0.3], [BD[0] + 0.2, HZ1 - 0.3, BD[1] - 0.2, BZ0 + 0.3]];
  return { name: 'flat', panes: [out], scene, solids, uses, room, home, paintZone, area, base: 0, maxTop: 1.2, camTop: 2.68, camClip: false, rain: 0.8,
    free: (x, z) => Object.values(area).some(a => inside(x, z, 0.25, a)) || pass.some(a => inside(x, z, 0, a)),
    leave() { for (const u of uses) if (u.quit) u.quit(u); },
    step(dt, cam, P, fp, sky) {
      room.day = sky.light; room.wet = 0;
      for (const k in area) if (k !== cur && inside(P.x, P.z, 0.02, area[k])) { cur = k; break; }
      const bathy = cur === 'bath' || (cur === 'hall' && P.z > 0.95 && Math.abs(P.x - 5.9) < 0.8); roam.position.set(bathy ? 5.95 : 6.5, bathy ? 2.35 : 2.2, bathy ? 2.5 : -1.4); roam.color.set(bathy ? 0xe8e4c4 : 0xffd08c);
      const c = cam.position, h = area[cur]; for (const k in area) { const o = area[k]; zone[k].visible = fp || this.showAll || k === cur || !((c.x > h[2] && o[0] >= h[2]) || (c.x < h[0] && o[2] <= h[0]) || (c.z > h[3] && o[1] >= h[3]) || (c.z < h[1] && o[3] <= h[1])); }
      for (const [g, k, s] of walls) { const a = area[k]; g.visible = s === 'n' ? c.z > a[1] : s === 's' ? c.z < a[3] : s === 'w' ? c.x > a[0] : c.x < a[2]; }
      room.home = cur === 'main' ? 1 : 0; room.step(dt, cam); home.step(dt, P, fp); zone.kitchen.userData.step(dt);
    } };
}
