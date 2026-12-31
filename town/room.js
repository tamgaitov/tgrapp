// The room: walls seen only from inside, furniture, the rainy city behind the window, lamps. Units are metres.
import { pane } from './pane.js';
import { APP, paintApp, onDraw } from './app.js';
import { onTasks } from './board.js';
import { S as OWN } from './state.js';
import * as THREE from 'three';
import { rng, canvas, toTex, noise, grainy, mat, plain } from './tex.js';

export const X0 = -4, X1 = 4.7, Z0 = -3, Z1 = 3.2, H = 2.75;
export const cityC = (w, h, seed, col, lit, sky, day) => canvas(w, h, g => { const r = rng(seed);
    if (sky) { if (day) col = '#7d8088'; const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, day ? '#7fa6cc' : '#141d3f'); q.addColorStop(0.7, day ? '#b4c8d8' : '#2a3a6e'); q.addColorStop(1, day ? '#c8d0d2' : '#33406c'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    let x = -4; while (x < w) { const bw = 26 + r() * 34 | 0, bh = h * (0.36 + r() * 0.34) | 0, y = h - bh; g.fillStyle = col; g.fillRect(x, y, bw, bh); if (r() > 0.5) g.fillRect(x + bw * 0.3 | 0, y - 5, 7, 5);
      for (let j = y + 6; j < h - 6; j += 9) for (let i = x + 4; i < x + bw - 6; i += 9) { const q = r(); if (!day && q < lit) { g.fillStyle = ['#ffe9a8', '#f7cf7c', '#e8edc8'][q * 97 % 3 | 0]; g.fillRect(i, j, 5, 4); g.fillStyle = col; g.fillRect(i + 2, j, 1, 4); } else if (q < 0.6) { g.fillStyle = 'rgba(6,8,20,.55)'; g.fillRect(i, j, 5, 4); } }
      x += bw + (r() * 16 | 0); } });
export const DOOR = [0.35, 1.25, 2.05];   // the doorway to the hall: z from, z to, height
export function makeRoom(scene, lights = scene, out) {
  const solids = [], uses = [], walls = [], starters = []; let tgt = scene, ps = solids, pu = uses;
  // what follows stands on a piece of its own: it can be moved, turned and put away
  const piece = (id, name, cx, cz, w, d, h) => { const g = new THREE.Group(), i = new THREE.Group(); g.position.set(cx, 0, cz); i.position.set(-cx, 0, -cz); g.add(i); scene.add(g); tgt = i; ps = []; pu = []; starters.push({ id, name, cx, cz, w, d, h, g, solids: ps, uses: pu }); };
                // solids: [x0, z0, x1, z1, top]
  const box = (w, h, d, m, x, y, z, p = tgt) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const rod = (a, b, r, m, p = tgt, seg = 6) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, D.length(), seg), m); o.position.copy(A).addScaledVector(D, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const grp = (x, y, z, ry = 0, p = tgt) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };

  // ---------- shell ----------
  const streak = noise(91, 24), dirt = noise(92, 6);
  const wallC = grainy(192, 128, [158, 142, 124], { grain: 9, stain: 20, cells: 5, seed: 3, f: (u, v, p) => { const k = (streak(u, v * 0.12) - 0.5) * 16 - Math.max(0, v - 0.8) * 90 * dirt(u, v) - Math.max(0, 0.12 - v) * 90; return [p[0] + k, p[1] + k, p[2] + k]; } });
  const carpetC = grainy(256, 256, [112, 78, 62], { grain: 52, stain: 26, cells: 6, seed: 17 });
  const ceilC = grainy(128, 128, [122, 104, 88], { grain: 24, stain: 26, seed: 23 });
  const plane = (w, h, m, x, y, z, rx, ry, p = scene) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h, Math.ceil(w), Math.ceil(h)), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; p.add(o); return o; };
  const W = X1 - X0, D = Z1 - Z0, cz = (Z0 + Z1) / 2, cx = (X0 + X1) / 2;
  const floor = plane(W, D, mat(toTex(carpetC, W / 2.6, D / 2.6)), cx, 0, cz, -Math.PI / 2, 0);
  plane(W, D, mat(toTex(ceilC, 3, 2.4)), cx, H, cz, Math.PI / 2, 0);
  const side = (test) => { const g = grp(0, 0, 0); walls.push([g, test]); return g; };
  const wallMats = [], wm = (w, h) => { const m = mat(toTex(wallC, w / 3.6, h / H)); wallMats.push(m); return m; };
  const back = side(c => c.z > Z0), left = side(c => c.x > X0), right = side(c => c.x < X1), front = side(c => c.z < Z1);
  plane(W, H, wm(W, H), cx, H / 2, Z0, 0, 0, back);  plane(W, H, wm(W, H), cx, H / 2, Z1, 0, Math.PI, front);
  { const wr = (z0, z1, y0, y1) => { const m = wm(z1 - z0, y1 - y0); m.map.offset.set(-(z1 - Z0) / 3.6, y0 / H); plane(z1 - z0, y1 - y0, m, X1, (y0 + y1) / 2, (z0 + z1) / 2, 0, -Math.PI / 2, right); }; wr(Z0, DOOR[0], 0, H); wr(DOOR[1], Z1, 0, H); wr(DOOR[0], DOOR[1], DOOR[2], H); }
  // left wall with a wide window
  const wz0 = -2.45, wz1 = 2.2, wy0 = 0.95, wy1 = 2.4, wl = (z0, z1, y0, y1) => { const w = z1 - z0, h = y1 - y0, m = wm(w, h); m.map.offset.set((z0 - Z0) / 3.6, y0 / H); plane(w, h, m, X0, (y0 + y1) / 2, (z0 + z1) / 2, 0, Math.PI / 2, left); };
  wl(Z0, wz0, 0, H); wl(wz1, Z1, 0, H); wl(wz0, wz1, 0, wy0); wl(wz0, wz1, wy1, H);
  const base = mat(toTex(grainy(64, 16, [138, 120, 102], { grain: 18, stain: 20 }), 8, 1)), wood = mat(toTex(grainy(64, 32, [74, 52, 40], { grain: 14, stain: 26, seed: 31 }), 2, 1)), sill = mat(toTex(grainy(64, 32, [132, 116, 102], { grain: 16, stain: 20 }), 3, 1));
  box(W, 0.09, 0.03, base, cx, 0.045, Z0 + 0.015, back); box(0.03, 0.09, D, base, X0 + 0.015, 0.045, cz, left); box(0.03, 0.09, DOOR[0] - Z0, base, X1 - 0.015, 0.045, (DOOR[0] + Z0) / 2, right); box(0.03, 0.09, Z1 - DOOR[1], base, X1 - 0.015, 0.045, (DOOR[1] + Z1) / 2, right);
  for (const z of [DOOR[0] - 0.04, DOOR[1] + 0.04]) box(0.05, DOOR[2] + 0.08, 0.08, wood, X1 - 0.015, DOOR[2] / 2 + 0.04, z, right); box(0.05, 0.08, DOOR[1] - DOOR[0], wood, X1 - 0.015, DOOR[2] + 0.04, (DOOR[0] + DOOR[1]) / 2, right); box(W, 0.09, 0.03, base, cx, 0.045, Z1 - 0.015, front);
  { const wc = (wz0 + wz1) / 2, wd = wz1 - wz0, x = X0 - 0.12;
    box(0.26, 0.03, wd, sill, X0 - 0.12, wy1 + 0.012, wc, left); box(0.34, 0.05, wd + 0.12, sill, X0 - 0.08, wy0 - 0.02, wc, left);
    for (const z of [wz0, wz1]) box(0.26, wy1 - wy0, 0.03, sill, X0 - 0.12, (wy0 + wy1) / 2, z, left);
    for (const y of [wy0 + 0.03, wy1 - 0.03]) box(0.06, 0.06, wd, wood, x, y, wc, left); for (const z of [wz0 + 0.03, wc + 0.35, wz1 - 0.03]) box(0.07, wy1 - wy0, 0.07, wood, x, (wy0 + wy1) / 2, z, left);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(wd, wy1 - wy0), pane(out, Math.PI / 2)); glass.position.set(x, (wy0 + wy1) / 2, wc); glass.rotation.y = Math.PI / 2; left.add(glass); }
  function glow(rgb) { const t = toTex(canvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},.9)`); q.addColorStop(0.25, `rgba(${rgb},.35)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); })); t.magFilter = THREE.LinearFilter; return t; }

  // soft dark patches where things touch the floor
  const ao = toTex(canvas(64, 64, g => { g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(12, 12, 40, 40); })); ao.magFilter = THREE.LinearFilter;
  const aoM = new THREE.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); let aoY = 0.004;
  const shade = (w, d, x, z, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.55, d * 1.55), aoM); o.rotation.set(-Math.PI / 2, 0, ry); o.position.set(x, aoY += 0.0004, z); tgt.add(o); return o; };
  { const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: toTex(canvas(4, 32, g => { const q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = q; g.fillRect(0, 0, 4, 32); })) }); m.map.wrapS = m.map.wrapT = THREE.ClampToEdgeWrapping; m.map.magFilter = THREE.LinearFilter;
    const strip = (len, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.7), m); o.rotation.set(rx, ry, rz, 'YXZ'); o.position.set(x, y, z); return o; };
    scene.add(strip(W, cx, 0.003, Z0 + 0.35, -Math.PI / 2, Math.PI, 0), strip(D, X0 + 0.35, 0.0034, cz, -Math.PI / 2, -Math.PI / 2, 0)); back.add(strip(W, cx, 0.35, Z0 + 0.004, 0, 0, 0)); left.add(strip(D, X0 + 0.004, 0.35, cz, 0, Math.PI / 2, 0)); }

  // ---------- mattress, blanket, pillow ----------
  piece('st_mat', 'Матрас', -2.55, -2.2, 2.1, 1.36, 0.25);
  { const g = grp(-2.55, 0, -2.3), r = rng(8);
    const mt = mat(toTex(grainy(96, 96, [176, 166, 148], { grain: 12, stain: 24, seed: 41, f: (u, v, p) => { const a = Math.sin(u * 50) * Math.sin(v * 50) + Math.sin((u + v) * 38) * 0.6; const k = a > 0.75 ? -34 : a < -0.9 ? -14 : 0; return [p[0] + k, p[1] + k, p[2] + k * 0.8]; } }), 2, 1));
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.22, 1.12, 6, 2, 4), mt), p = m.geometry.attributes.position; mt.flatShading = true;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (Math.abs(y) > 0.1) { p.setX(i, p.getX(i) * 0.982); p.setZ(i, p.getZ(i) * 0.97); } } m.geometry.computeVertexNormals(); m.position.y = 0.12; m.castShadow = m.receiveShadow = true; g.add(m);
    for (const y of [0.025, 0.215]) for (const z of [-0.555, 0.555]) rod([-1, y, z], [1, y, z], 0.012, plain(0x8f836e), g, 4);
    const pg = new THREE.BoxGeometry(0.46, 0.15, 0.72, 5, 2, 6), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) / 0.23, v = pp.getZ(i) / 0.36, k = (1 - u ** 4 * 0.75) * (1 - v ** 4 * 0.75); pp.setY(i, pp.getY(i) * k + 0.02 * Math.sin(u * 3 + v * 4) * k); pp.setX(i, pp.getX(i) * (1 - 0.09 * v * v)); } pg.computeVertexNormals();
    const pm = mat(toTex(grainy(64, 64, [186, 178, 170], { grain: 10, stain: 22, seed: 43 }))); pm.flatShading = true; const pl = new THREE.Mesh(pg, pm); pl.position.set(-0.72, 0.3, 0); pl.rotation.set(0, 0.12, 0.08); pl.castShadow = pl.receiveShadow = true; g.add(pl);
    // blanket: a crumpled sheet draped over the edge
    const nx = 20, nz = 18, bg = new THREE.PlaneGeometry(1.5, 1.75, nx, nz); bg.rotateX(-Math.PI / 2); const bp = bg.attributes.position, f1 = noise(61, 6), f2 = noise(62, 12);
    for (let i = 0; i < bp.count; i++) { let x = bp.getX(i) + 0.42, z = bp.getZ(i) + 0.28; const u = x / 3 + 0.5, v = z / 3 + 0.5, w = Math.abs(f1(u + z * 0.12, v) - 0.5) * 0.24 + f2(u, v) * 0.06 + (r() - 0.5) * 0.012; let y = 0.245 + w; const over = z - 0.57, ov = x - 1.02;
      if (over > 0) { z = 0.6 + over * 0.28 + w * 0.5; y = Math.max(0.025 + w * 0.3, 0.27 - over * 0.62 + w * 0.35); } if (ov > 0) { x = 1.04 + ov * 0.3 + w * 0.4; y = Math.max(0.025 + w * 0.3, Math.min(y, 0.27 - ov * 1.3 + w * 0.3)); }
      if (z < -0.5) z = -0.5 - (z + 0.5) * 0.1; bp.setXYZ(i, x - (f1(v, u) - 0.5) * 0.16, y, z); } bg.computeVertexNormals();
    const bm = mat(toTex(grainy(64, 64, [98, 98, 110], { grain: 12, stain: 26, seed: 45 }), 3, 3), { side: THREE.DoubleSide }); bm.flatShading = true; const bl = new THREE.Mesh(bg, bm); bl.castShadow = bl.receiveShadow = true; g.add(bl);
    shade(2.1, 1.25, -2.5, -2.25); ps.push([-3.58, -2.87, -1.52, -1.74, 0.25]);
    pu.push({ id: 'bed', x: -2.4, z: -1.9, r: 1.35, label: 'Лечь', at: [-1.7, 0.375, -2.3], pose: 'lie', face: Math.PI / 2, out: [-2.2, -1.42] }); }

  // ---------- floor lamp ----------
  piece('st_lamp', 'Старый торшер', 0.55, -2.45, 0.5, 0.5, 1.65);
  const lampX = 0.55, lampZ = -2.45, metal = plain(0x4a4038), shadeC = grainy(48, 32, [236, 178, 104], { grain: 10, stain: 10, seed: 51, f: (u, v, p) => { const k = Math.sin(u * 150) * 9 + (v > 0.1 && v < 0.92 ? 0 : -50); return [p[0] + k, p[1] + k, p[2] + k]; } });
  const shadeM = new THREE.MeshBasicMaterial({ map: toTex(shadeC, 2, 1), side: THREE.DoubleSide }), lampG = grp(lampX, 0, lampZ);
  box(0.3, 0.035, 0.24, metal, 0, 0.018, 0, lampG); rod([0, 0, 0], [0, 1.4, 0], 0.014, metal, lampG, 6); { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 0.3, 14, 1, true), shadeM); s.position.y = 1.5; lampG.add(s); }
  shade(0.32, 0.28, lampX, lampZ); ps.push([lampX - 0.13, lampZ - 0.12, lampX + 0.13, lampZ + 0.12, 1.65]);
  const lamp = new THREE.PointLight(0xffb06a, 7, 10, 1.5); lamp.position.set(lampX, 1.47, lampZ + 0.02); lamp.castShadow = true; lamp.shadow.mapSize.set(512, 512); lamp.shadow.bias = -0.004; lamp.shadow.normalBias = 0.03; lamp.shadow.radius = 3; lamp.shadow.camera.near = 0.2; lights.add(lamp);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow('255,160,80'), transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(2.2, 2.2, 1); halo.position.set(lampX, 1.5, lampZ + 0.15); tgt.add(halo);
  pu.push({ id: 'lamp', x: lampX, z: lampZ + 0.3, r: 0.95, label: 'Выключить лампу' });

  // ---------- desk with the computer ----------
  piece('st_pc', 'Стол с компом', 2.35, -2.25, 1.64, 1.48, 0.76);
  const dx = 2.35, dz = -2.62, oak = mat(toTex(grainy(96, 48, [158, 116, 70], { grain: 12, stain: 18, seed: 55, f: (u, v, p) => { const k = Math.sin(v * 60 + Math.sin(u * 9) * 2) * 6; return [p[0] + k, p[1] + k, p[2] + k * 0.7]; } }), 1.4, 1));
  box(1.6, 0.045, 0.72, oak, dx, 0.735, dz); box(0.045, 0.715, 0.68, oak, dx + 0.76, 0.357, dz); box(0.045, 0.715, 0.68, oak, dx - 0.76, 0.357, dz); box(1.5, 0.4, 0.03, oak, dx, 0.5, dz - 0.3); shade(1.6, 0.7, dx, dz);
  ps.push([dx - 0.8, dz - 0.38, dx + 0.8, dz + 0.36, 0.76]);
  const beige = mat(toTex(grainy(48, 48, [172, 162, 142], { grain: 9, stain: 14, seed: 57 }))), dark = plain(0x4c4844), keysT = canvas(64, 24, g => { g.fillStyle = '#a99f8b'; g.fillRect(0, 0, 64, 24); for (let y = 3; y < 21; y += 4) for (let x = 2; x < 61; x += 3) { if (x > 44 && x < 47) continue; g.fillStyle = '#ddd5c2'; g.fillRect(x, y, 2, 3); } g.fillStyle = '#ddd5c2'; g.fillRect(14, 19, 18, 3); });
  { const g = grp(dx - 0.1, 0.758, dz - 0.05, -0.02);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.05, 10), beige); cyl.position.y = 0.025; cyl.castShadow = true; g.add(cyl);
    const f = grp(0, 0.26, 0.09, 0, g); f.rotation.x = -0.04; box(0.47, 0.055, 0.1, beige, 0, 0.18, 0, f); box(0.47, 0.075, 0.1, beige, 0, -0.17, 0, f); for (const s of [-1, 1]) box(0.05, 0.3, 0.1, beige, s * 0.21, 0.01, 0, f);
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.325, 0.3, 4, 1), beige); bk.rotation.set(-Math.PI / 2, Math.PI / 4, 0, 'XYZ'); bk.geometry.rotateY(0); bk.rotation.set(0, 0, 0); bk.geometry.rotateY(Math.PI / 4); bk.geometry.rotateX(-Math.PI / 2); bk.position.set(0, 0, -0.19); bk.scale.y = 0.86; bk.castShadow = true; f.add(bk); beige.flatShading = true;
    const scr = APP ? canvas(640, 480, () => {}) : canvas(160, 120, drawScreen), st = toTex(scr), redo = () => { APP ? paintApp(scr, redo) : drawScreen(scr.getContext('2d')); st.needsUpdate = true; }, again = onTasks(redo); if (APP) { st.magFilter = THREE.LinearFilter; onDraw(redo); } const sm = new THREE.MeshBasicMaterial({ map: st, toneMapped: false }), s = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.285, 6, 5), sm), p = s.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.016 - (p.getX(i) ** 2 + p.getY(i) ** 2) * 0.35); s.position.set(0, 0.01, 0.036); f.add(s); box(0.02, 0.01, 0.01, new THREE.MeshBasicMaterial({ color: 0x7dff6a }), 0.17, -0.17, 0.05, f);
    const kb = box(0.45, 0.022, 0.16, [beige, beige, mat(toTex(keysT)), beige, beige, beige], dx - 0.15, 0.775, dz + 0.23); kb.rotation.x = 0.06; box(0.06, 0.028, 0.1, beige, dx + 0.17, 0.772, dz + 0.24); rod([dx + 0.17, 0.765, dz + 0.19], [dx + 0.12, 0.763, dz], 0.004, beige);
    const grille = toTex(canvas(16, 24, g => { g.fillStyle = '#5d5a66'; g.fillRect(0, 0, 16, 24); g.fillStyle = '#3a3842'; for (let y = 1; y < 23; y += 2) for (let x = 1 + y % 4 / 2; x < 15; x += 2) g.fillRect(x, y, 1, 1); }));
    for (const s of [-0.6, 0.23]) { const q = box(0.11, 0.22, 0.12, beige, dx + s + 0.02, 0.868, dz - 0.02); q.material = [beige, beige, beige, beige, mat(grille), beige]; q.rotation.y = s < 0 ? 0.2 : -0.25; } }
  function drawScreen(g) {
    g.fillStyle = '#7fd0dc'; g.fillRect(0, 0, 160, 120); g.fillStyle = '#1d4fc0'; g.fillRect(0, 0, 160, 10); g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.fillText('TGRAPP', 4, 8); g.fillStyle = '#d9452e'; g.fillRect(150, 2, 7, 6);
    g.fillStyle = '#2a7f95'; g.fillRect(0, 10, 160, 9); g.fillStyle = '#d8f3f5'; g.font = '7px sans-serif'; g.fillText('Дела   Город   Уровни', 4, 17);
[...OWN.tasks].sort((a, b) => a.done - b.done).slice(0, 4).forEach((q, i) => { const y = 25 + i * 19, ok = q.done; g.fillStyle = '#f2fbfb'; g.fillRect(5, y, 150, 15); g.fillStyle = ok ? '#35b06a' : '#9ab'; g.fillRect(9, y + 4, 7, 7); if (ok) { g.fillStyle = '#fff'; g.fillRect(11, y + 7, 1, 2); g.fillRect(12, y + 8, 1, 2); g.fillRect(13, y + 6, 1, 2); } g.fillStyle = ok ? '#8aa' : '#123'; g.font = '9px sans-serif'; g.fillText(q.t.length > 26 ? q.t.slice(0, 25) + '…' : q.t, 21, y + 11); });
    g.fillStyle = '#2458c8'; g.fillRect(0, 110, 160, 10); g.fillStyle = '#3fa044'; g.fillRect(0, 110, 26, 10); g.fillStyle = 'rgba(0,30,60,.1)'; for (let y = 0; y < 120; y += 2) g.fillRect(0, y, 160, 1);
  }
  { const g = grp(dx + 0.5, 0, dz + 0.02), ft = toTex(canvas(24, 56, c => { c.fillStyle = '#a89f8b'; c.fillRect(0, 0, 24, 56); c.fillStyle = '#8b8371'; for (const y of [4, 12, 20]) c.fillRect(3, y, 18, 6); c.fillStyle = '#c0b7a2'; for (const y of [5, 13, 21]) c.fillRect(4, y, 16, 4); c.fillStyle = '#7c7463'; for (let y = 44; y < 53; y += 2) c.fillRect(4, y, 16, 1); c.fillStyle = '#9dff5a'; c.fillRect(17, 33, 3, 3); c.fillStyle = '#6a6354'; c.fillRect(4, 32, 6, 5); }));
    const t = box(0.2, 0.48, 0.46, beige, 0, 0.24, 0, g); t.material = [beige, beige, beige, beige, new THREE.MeshLambertMaterial({ map: ft }), beige]; }
  const mon = new THREE.PointLight(0x7cc4d8, 0.3, 3, 1.2); mon.position.set(dx + 0.05, 1.05, dz + 0.3); lights.add(mon);

  // folding chair
  const chX = dx - 0.15, chZ = -1.83; { const g = grp(chX, 0, chZ), m = plain(0x8c8780), sm = mat(toTex(grainy(32, 32, [142, 136, 128], { grain: 14, stain: 20, seed: 71 })));
    for (const s of [-0.2, 0.2]) { rod([s, 0, -0.24], [s, 0.86, 0.24], 0.012, m, g); rod([s * 0.9, 0, 0.26], [s * 0.9, 0.46, -0.14], 0.012, m, g); box(0.028, 0.02, 0.028, dark, s, 0.01, -0.235, g); box(0.028, 0.02, 0.028, dark, s * 0.9, 0.01, 0.255, g); }
    rod([-0.2, 0.86, 0.24], [0.2, 0.86, 0.24], 0.012, m, g); rod([-0.18, 0.14, 0.14], [0.18, 0.14, 0.14], 0.009, m, g); rod([-0.2, 0.18, -0.14], [0.2, 0.18, -0.14], 0.009, m, g);
    box(0.4, 0.025, 0.38, sm, 0, 0.455, 0.02, g); const b = box(0.39, 0.2, 0.016, sm, 0, 0.75, 0.185, g); b.rotation.x = 0.5; shade(0.5, 0.55, chX, chZ); ps.push([chX - 0.22, chZ - 0.22, chX + 0.22, chZ + 0.27, 0.9]); }
  pu.push({ id: 'pc', x: chX, z: chZ + 0.1, r: 1.1, label: APP ? 'Открыть TGRAPP на компе' : 'Сесть за комп', at: [chX, 0, chZ + 0.02], pose: 'type', face: Math.PI, out: [chX - 0.62, chZ + 0.27], side: -0.85 });

  // ---------- dumbbells, pizza, bottle, box ----------
  piece('st_iron', 'Гантели', 0.515, -1.075, 0.76, 0.5, 0.14);
  const iron = mat(toTex(grainy(16, 16, [66, 64, 66], { grain: 14, stain: 16 }))); iron.flatShading = true;
  for (const [x, z, a] of [[0.35, -1.2, 0.35], [0.68, -0.95, 0.15]]) { const g = grp(x, 0.075, z, a); rod([-0.13, 0, 0], [0.13, 0, 0], 0.016, plain(0x8a8886), g, 8); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.115, 6), iron); h.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'ZXY'); h.rotation.set(0, 0, Math.PI / 2); h.geometry.rotateY(Math.PI / 6); h.position.x = s * 0.13; h.castShadow = h.receiveShadow = true; g.add(h); } shade(0.38, 0.17, x, z, a); ps.push([x - 0.17, z - 0.1, x + 0.17, z + 0.1, 0.14]); }
  piece('st_pizza', 'Пицца', 1.35, 0.35, 0.58, 0.58, 0.06);
  { const g = grp(1.35, 0, 0.35, -0.5), card = mat(toTex(grainy(48, 48, [176, 152, 122], { grain: 12, stain: 24, seed: 81 }), 1, 1), { side: THREE.DoubleSide }), w = 0.42;
    box(w, 0.008, w, card, 0, 0.006, 0, g); for (const [a, b, x, z] of [[w, 0.008, 0, w / 2], [w, 0.008, 0, -w / 2], [0.008, w, w / 2, 0], [0.008, w, -w / 2, 0]]) box(a, 0.05, b, card, x, 0.028, z, g);
    const lid = grp(0, 0.052, -w / 2, 0, g); lid.rotation.x = -1.95 + Math.PI / 2 - 0.0; const l2 = grp(0, 0, 0, 0, lid); l2.rotation.x = -Math.PI / 2 + 0.0; box(w, w, 0.008, card, 0, w / 2, 0, lid); lid.remove(l2); for (const s of [-1, 1]) box(0.008, w, 0.045, card, s * w / 2, w / 2, 0.022, lid); box(w, 0.008, 0.045, card, 0, w, 0.022, lid);
    const pt = toTex(canvas(32, 32, c => { const r = rng(6); c.fillStyle = '#d9983c'; c.fillRect(0, 0, 32, 32); for (let i = 0; i < 160; i++) { c.fillStyle = ['#e8b455', '#c9702c', '#b8502a'][r() * 3 | 0]; c.fillRect(r() * 32, r() * 32, 2, 2); } c.fillStyle = '#a02c20'; for (const [x, y] of [[8, 12], [20, 9], [15, 20], [25, 20], [5, 24]]) { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } }), 4, 4);
    const sh = new THREE.Shape(); sh.moveTo(0, 0.17); sh.lineTo(-0.075, 0); sh.lineTo(0.075, 0); const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false }), pm = mat(pt), cr = plain(0xb27a3c);
    for (const [x, z, a] of [[-0.1, 0.02, 0.5], [0.09, 0.08, -0.4]]) { const s = grp(x, 0.012, z, a, g), q = new THREE.Mesh(pg, pm); q.rotation.x = -Math.PI / 2; q.castShadow = q.receiveShadow = true; s.add(q); box(0.16, 0.024, 0.022, cr, 0, 0.012, 0.008, s); }
    shade(0.44, 0.44, 1.35, 0.35, -0.5); ps.push([1.11, 0.11, 1.59, 0.59, 0.06]); }
  piece('st_bottle', 'Бутылка', 1.95, 0.22, 0.12, 0.12, 0.26);
  { const g = grp(1.95, 0, 0.22), pl = new THREE.MeshLambertMaterial({ color: 0x9fc0d8, transparent: true, opacity: 0.5, flatShading: true }), pts = [[0.001, 0], [0.034, 0.002], [0.037, 0.02], [0.034, 0.05], [0.037, 0.08], [0.037, 0.15], [0.034, 0.17], [0.036, 0.19], [0.014, 0.235], [0.013, 0.25]].map(p => new THREE.Vector2(...p));
    const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 10), pl); b.castShadow = true; g.add(b); const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.0385, 0.0385, 0.055, 10, 1, true), plain(0x2f62c8)); lb.position.y = 0.118; g.add(lb); const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.022, 10), plain(0x2458c8)); cp.position.y = 0.258; g.add(cp); shade(0.1, 0.1, 1.95, 0.22); ps.push([1.91, 0.18, 1.99, 0.26, 0.26]); }
  piece('st_box', 'Коробка', 3.62, -2.4, 0.66, 0.6, 0.523);
  { const card = mat(toTex(grainy(64, 64, [166, 122, 76], { grain: 12, stain: 26, seed: 83 }))), g = grp(3.62, 0, -2.4, 0.08); box(0.62, 0.52, 0.55, card, 0, 0.26, 0, g); const tp = mat(toTex(grainy(16, 32, [196, 168, 126], { grain: 10, stain: 10 }))); box(0.1, 0.006, 0.556, tp, 0, 0.521, 0, g); box(0.1, 0.13, 0.006, tp, 0, 0.46, 0.276, g); shade(0.62, 0.56, 3.62, -2.4, 0.08); ps.push([3.3, -2.7, 3.94, -2.1, 0.523]); }

  tgt = scene;

  // ---------- common light ----------
  const hemi = new THREE.HemisphereLight(0xb4aeb0, 0x7c6858, 2); lights.add(hemi);
  const moon = new THREE.SpotLight(0x8ea2d8, 11, 11, 0.95, 0.9, 1.3); moon.position.set(-6, 3.1, -0.1); moon.target.position.set(0.5, 0, 0.6); lights.add(moon, moon.target);

  let on = 1, lit = 1, t = 0;
  return { solids, uses, starters, mon, wallG: { n: back, s: front, w: left, e: right }, wallMats, floorMat: floor.material, lampHere: true, floor, hemi, lamp, moon, day: 0, wet: 1, get lampOn() { return on; },
    toggleLamp() { on = on ? 0 : 1; uses.find(u => u.id === 'lamp').label = on ? 'Выключить лампу' : 'Включить лампу'; },
    step(dt, cam) { t += dt; lit += ((this.lampHere ? on : 0) - lit) * (1 - Math.exp(-18 * dt)); lamp.intensity = 7 * lit; halo.material.opacity = 0.26 * lit; shadeM.color.setRGB(0.22 + 0.95 * lit, 0.2 + 0.85 * lit, 0.2 + 0.7 * lit);
      mon.intensity = !this.pcHere ? 0 : 0.3 + (1 - lit) * 0.35 + Math.sin(t * 23) * 0.03; hemi.intensity = (0.95 + 1.15 * lit) * (this.home ?? 1) + 1.7 * (1 - (this.home ?? 1)); hemi.intensity += this.day * (this.home ? 0.9 + 0.5 * (1 - lit) : 0.5); moon.intensity = 11 + 34 * this.day; moon.color.setRGB(0.27 + 0.73 * this.day, 0.36 + 0.5 * this.day, 0.69); for (const [g, test] of walls) g.visible = test(cam.position); } };
}
