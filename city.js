// City mini-game: a small low-poly town you walk around in. Loaded on demand from the Profile > City tab.
// Coins come from the app (window.TgrCity bridge in extras.js). Step 1: town, walking, doors. Interiors, shops and cars come next.
import * as THREE from './vendor/three.module.min.js';

const BUILDINGS = [
  { id: 'house',  name: 'My house',      x: -30, z: -15, w: 12, d: 10, h: 5,   body: 0xf3e3c3, accent: 0xc4553f },
  { id: 'clothes', name: 'Clothes',      x: -11, z: -14, w: 11, d: 8,  h: 6,   body: 0xf6d0dc, accent: 0xd94f7c },
  { id: 'tech',   name: 'Electronics',   x: 12,  z: -14, w: 12, d: 8,  h: 7,   body: 0xd7e4f2, accent: 0x2f6fd6 },
  { id: 'cars',   name: 'Car dealership', x: 33, z: -15, w: 16, d: 10, h: 4.6, body: 0xe8e8e8, accent: 0x1d1f26 }
];
const SOON = {
  house: 'Your home. Next step: furniture you can place and move, and a board with your ToDo.',
  clothes: 'Clothes shop. Coming soon: outfits for your character, paid with coins.',
  tech: 'Electronics shop. Coming soon: TVs, computers, consoles for your house.',
  cars: 'Car dealership. Coming soon: buy cars and motorbikes and drive around town.'
};

const CSS = `
#city{position:fixed;inset:0;z-index:10000;background:#a9d8f5;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#1c1c24}
#city canvas{display:block;width:100%;height:100%}
#city .c-top{position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;right:12px;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
#city .c-pill{pointer-events:auto;background:rgba(255,255,255,.93);border-radius:16px;padding:7px 14px;font-weight:700;font-size:16px;
  box-shadow:0 4px 14px rgba(0,0,0,.14);display:flex;align-items:center;gap:7px;border:none;color:inherit;font-family:inherit;cursor:pointer}
#city .c-pill svg{display:block}
#city .c-sp{flex:1}
#city .c-close{width:40px;height:40px;padding:0;justify-content:center;font-size:22px;line-height:1}
#city .c-tasks{position:absolute;top:calc(62px + env(safe-area-inset-top));right:12px;width:240px;background:rgba(255,255,255,.93);border-radius:14px;
  padding:10px 14px;box-shadow:0 4px 14px rgba(0,0,0,.14);font-size:13.5px;display:none}
#city .c-tasks.on{display:block}
#city .c-tasks b{display:block;margin-bottom:6px;font-size:14px}
#city .c-tasks div{padding:3px 0;border-top:1px solid #eee;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#city .c-tasks .c-empty{color:#888;border:none}
#city .c-joy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.28);
  border:3px solid rgba(255,255,255,.75);pointer-events:none;display:none}
#city .c-joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(255,255,255,.95);
  box-shadow:0 2px 8px rgba(0,0,0,.2)}
#city .c-joy.idle{display:block;left:96px;top:calc(100% - 110px - env(safe-area-inset-bottom));opacity:.7}
#city .c-act{position:absolute;right:24px;bottom:calc(32px + env(safe-area-inset-bottom));min-width:96px;height:96px;padding:0 18px;border-radius:48px;border:none;
  background:#4c8bf5;color:#fff;font-family:inherit;font-weight:700;font-size:15px;line-height:1.2;box-shadow:0 6px 18px rgba(0,0,0,.25);display:none;cursor:pointer}
#city .c-act.on{display:block}
#city .c-hint{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,30,.7);color:#fff;
  padding:8px 14px;border-radius:12px;font-size:13px;white-space:nowrap;pointer-events:none;transition:opacity .4s}
#city .c-cross{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.45);display:none;pointer-events:none}
#city.fp .c-cross{display:block}
#city .c-modal{position:absolute;inset:0;background:rgba(10,12,20,.45);display:none;align-items:center;justify-content:center;padding:20px}
#city .c-modal.on{display:flex}
#city .c-card{background:#fff;border-radius:18px;padding:20px 22px;max-width:340px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.3)}
#city .c-card h3{margin:0 0 8px;font-size:19px}
#city .c-card p{margin:0 0 16px;color:#555;font-size:14.5px;line-height:1.45}
#city .c-card button{width:100%;height:44px;border:none;border-radius:12px;background:#4c8bf5;color:#fff;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer}
#city .c-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;color:#2b5a7a}
`;

const COIN = s => `<svg width="${s}" height="${s}" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#f2c94c" stroke="#a87a12" stroke-width="1.4"/><circle cx="10" cy="10" r="5.6" fill="none" stroke="#c99a26" stroke-width="1.2"/><path d="M10 6.6V13.4" stroke="#a87a12" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function open(api) {
  if (!document.getElementById('city-css')) { const st = document.createElement('style'); st.id = 'city-css'; st.textContent = CSS; document.head.appendChild(st); }
  const root = document.createElement('div'); root.id = 'city';
  root.innerHTML = `<div class="c-load">Loading city…</div>
    <div class="c-top"><div class="c-pill c-coins">${COIN(20)}<span>0</span></div><div class="c-sp"></div>
      <button class="c-pill c-view" title="Switch view (V)">1st person</button><button class="c-pill c-tbtn">ToDo</button><button class="c-pill c-close" aria-label="Close">×</button></div>
    <div class="c-tasks"></div>
    <div class="c-joy idle"><i></i></div>
    <button class="c-act"></button>
    <div class="c-hint"></div><div class="c-cross"></div>
    <div class="c-modal"><div class="c-card"><h3></h3><p></p><button>OK</button></div></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  let hintT = 0;
  const hint = fpMode => {
    const h = $('.c-hint');
    h.textContent = fpMode
      ? (touch ? 'Left side: walk · right side: drag to look around' : 'Click to look with the mouse · WASD to walk · V to switch view')
      : (touch ? 'Drag on the left to walk · pinch to zoom' : 'WASD / arrows to walk · Shift to run · E to enter · wheel to zoom · V for first person');
    h.style.opacity = '1'; clearTimeout(hintT); hintT = setTimeout(() => { h.style.opacity = '0'; }, 6000);
  };
  hint(false);
  if (!touch) $('.c-joy').style.display = 'none';

  // ---------- renderer & scene ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.6 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  root.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa9d8f5);
  scene.fog = new THREE.Fog(0xa9d8f5, 60, 130);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa77, 1.15));
  const sun = new THREE.DirectionalLight(0xfff2dd, 2.1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, near: 1, far: 120 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  const mats = new Map();
  const M = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85 })); return mats.get(c); };
  const solids = [];  // axis-aligned boxes the player can't walk through: [minX, minZ, maxX, maxZ]
  const circles = []; // round obstacles: [x, z, r]
  function box(w, h, d, c, x, y, z, p = scene, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = true; p.add(m); return m;
  }
  function cyl(rt, rb, h, c, x, y, z, seg = 8, p = scene) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c)); m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
  }
  function sign(text, bg, fg, w, h, x, y, z, p = scene) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
    const t = cv.getContext('2d'); t.fillStyle = bg; t.fillRect(0, 0, cv.width, cv.height);
    t.fillStyle = fg; t.font = `bold ${Math.round(cv.height * 0.55)}px -apple-system,Segoe UI,Roboto,sans-serif`;
    t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText(text, cv.width / 2, cv.height * 0.54);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); p.add(m); return m;
  }

  // ---------- ground & roads ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M(0x8cc66b)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  box(130, 0.1, 8, 0x55585e, 0, 0.05, 0, scene, false);          // main street along x
  box(8, 0.1, 60, 0x55585e, 0, 0.05, -34, scene, false);         // side street going north
  for (let i = -62; i < 64; i += 5) if (Math.abs(i) > 5 && Math.abs(i + 14) > 4) box(2.2, 0.12, 0.3, 0xf4f4f4, i, 0.06, 0, scene, false);
  for (let i = -60; i < -6; i += 5) box(0.3, 0.12, 2.2, 0xf4f4f4, 0, 0.06, i, scene, false);
  for (let i = -3; i <= 3; i += 1.2) box(0.6, 0.12, 3.6, 0xf4f4f4, -14 + i, 0.06, 0, scene, false); // crosswalk to the park
  box(130, 0.25, 2, 0xd8d3c8, 0, 0.12, -5, scene, false);
  box(130, 0.25, 2, 0xd8d3c8, 0, 0.12, 5, scene, false);
  box(2, 0.25, 56, 0xd8d3c8, -5, 0.12, -34, scene, false);
  box(2, 0.25, 56, 0xd8d3c8, 5, 0.12, -34, scene, false);

  // ---------- buildings ----------
  const doors = [];
  BUILDINGS.forEach(b => {
    const front = b.z + b.d / 2;
    box(b.w + 2, 0.3, b.d + 3, 0xd9d2c4, b.x, 0.15, b.z + 0.8, scene, false); // lot
    if (b.id === 'house') {
      box(b.w, b.h, b.d, b.body, b.x, b.h / 2 + 0.3, b.z);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(b.w * 0.78, 3.8, 4), M(b.accent));
      roof.position.set(b.x, b.h + 0.3 + 1.9, b.z); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, b.d / b.w * 1.05); roof.castShadow = true; scene.add(roof);
      box(1, 2.2, 1, 0x8c8c8c, b.x + 3, b.h + 2.4, b.z - 1.5);
      box(1.8, 3, 0.2, 0x7a4a2a, b.x + 2.5, 1.8, front + 0.05);
      box(2.2, 1.6, 0.2, 0x9fd3ff, b.x - 2.6, 3.1, front + 0.05);
      box(0.2, 1.6, 2.2, 0x9fd3ff, b.x + b.w / 2 + 0.05, 3.1, b.z);
      box(3.4, 0.25, 1.4, 0xc9b18a, b.x + 2.5, 0.45, front + 0.8);
      for (let i = -b.w / 2 - 1; i <= b.w / 2 + 1; i += 1) if (Math.abs(b.x + i - (b.x + 2.5)) > 1.3) box(0.18, 1, 0.18, 0xffffff, b.x + i, 0.6, front + 2.6, scene);
      box(8.2, 0.12, 0.08, 0xffffff, b.x - 2.9, 0.95, front + 2.6); box(3.2, 0.12, 0.08, 0xffffff, b.x + 5.4, 0.95, front + 2.6); // rails, gate left open
      sign('MY HOUSE', '#3a6b3a', '#fff', 3.2, 0.8, b.x - 3, 1.5, front + 2.7);
    } else if (b.id === 'cars') {
      box(b.w, 0.3, b.d, 0xeeeeee, b.x, 0.4, b.z, scene, false);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.3, roughness: 0.1 }));
      glass.position.set(b.x, b.h / 2 + 0.5, b.z); scene.add(glass);
      for (const [w, d, ox, oz] of [[b.w + 0.4, 0.4, 0, -b.d / 2], [b.w + 0.4, 0.4, 0, b.d / 2], [0.4, b.d + 0.4, -b.w / 2, 0], [0.4, b.d + 0.4, b.w / 2, 0]]) box(w, 0.5, d, 0x333842, b.x + ox, b.h + 0.6, b.z + oz);
      for (const ox of [-b.w / 2, b.w / 2]) for (const oz of [-b.d / 2, b.d / 2]) box(0.4, b.h, 0.4, 0x333842, b.x + ox, b.h / 2 + 0.5, b.z + oz);
      box(9, 1.5, 0.25, 0x1d1f26, b.x, b.h + 1.6, front);
      sign('CAR DEALERSHIP', '#1d1f26', '#ffcc33', 8.6, 1.3, b.x, b.h + 1.6, front + 0.14);
      car(b.x - 4, b.z - 1, 0xe53935, 0.5, true); car(b.x + 3.5, b.z + 1, 0xffffff, -0.4); car(b.x - 1, b.z + 2.6, 0x222831, 0.1);
      moto(b.x + 6, b.z - 3, 0xff8f00, -0.8); moto(b.x + 3.5, b.z - 3.2, 0x2e7d32, -0.8);
    } else {
      box(b.w, b.h, b.d, b.body, b.x, b.h / 2 + 0.3, b.z);
      box(b.w + 0.6, 0.5, b.d + 0.6, 0xeeeeee, b.x, b.h + 0.55, b.z);
      box(b.w * 0.62, 2.8, 0.15, 0x9fd3ff, b.x - 0.6, 1.8, front + 0.05);
      box(1.6, 2.8, 0.18, 0x6b5a4a, b.x + b.w * 0.36, 1.8, front + 0.06);
      box(b.w * 0.72, 0.25, 1.6, b.accent, b.x - 0.6, 3.45, front + 0.8);
      for (let f = 1; f * 2.5 + 2 < b.h; f++) for (let i = -b.w / 2 + 1.6; i < b.w / 2 - 1; i += 2.4) box(1.4, 1.1, 0.12, 0xbfe0f7, b.x + i, 2 + f * 2.5, front + 0.04);
      const hex = '#' + b.accent.toString(16).padStart(6, '0');
      box(b.w * 0.8, 1.3, 0.2, b.accent, b.x, b.h - 0.6, front + 0.05);
      sign(b.name.toUpperCase(), hex, '#fff', b.w * 0.76, 1.2, b.x, b.h - 0.6, front + 0.17);
    }
    solids.push([b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2]);
    const dx = b.id === 'house' ? b.x + 2.5 : b.id === 'cars' ? b.x : b.x + b.w * 0.36;
    doors.push({ b, x: dx, z: front + 1.4 });
    // glowing door marker
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 28), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(dx, 0.33, front + 1.4); scene.add(ring); doors[doors.length - 1].ring = ring;
  });
  // house fence is solid except the gate
  const hb = BUILDINGS[0], hf = hb.z + hb.d / 2 + 2.6;
  solids.push([hb.x - hb.w / 2 - 1, hf - 0.2, hb.x + 1.2, hf + 0.2], [hb.x + 3.8, hf - 0.2, hb.x + hb.w / 2 + 1, hf + 0.2]);

  // ---------- cars & bikes (props for now) ----------
  function car(x, z, col, ry = 0, sport = false) {
    const g = new THREE.Group(); g.position.set(x, 0.3, z); g.rotation.y = ry; scene.add(g);
    box(4.2, 0.9, 2, col, 0, 0.85, 0, g);
    box(sport ? 2 : 2.4, 0.8, 1.8, col, -0.2, 1.7, 0, g);
    box(sport ? 1.7 : 2.1, 0.62, 1.84, 0x2a3440, -0.2, 1.72, 0, g);
    for (const [a, b] of [[1.3, 1], [1.3, -1], [-1.3, 1], [-1.3, -1]]) { const w = cyl(0.45, 0.45, 0.35, 0x222222, a, 0.45, b, 14, g); w.rotation.x = Math.PI / 2; }
    box(0.1, 0.25, 0.45, 0xfff6c0, 2.1, 0.95, 0.6, g); box(0.1, 0.25, 0.45, 0xfff6c0, 2.1, 0.95, -0.6, g);
    box(0.1, 0.22, 0.45, 0xd32f2f, -2.1, 0.95, 0.6, g); box(0.1, 0.22, 0.45, 0xd32f2f, -2.1, 0.95, -0.6, g);
    return g;
  }
  function moto(x, z, col, ry) {
    const g = new THREE.Group(); g.position.set(x, 0.3, z); g.rotation.y = ry; scene.add(g);
    for (const a of [0.8, -0.8]) { const w = cyl(0.42, 0.42, 0.2, 0x222222, a, 0.42, 0, 14, g); w.rotation.x = Math.PI / 2; }
    box(1.4, 0.5, 0.4, col, 0, 0.95, 0, g); box(0.7, 0.2, 0.45, 0x222222, -0.35, 1.25, 0, g);
    box(0.1, 0.7, 0.1, 0x888888, 0.75, 1.3, 0, g); box(0.1, 0.1, 0.9, 0x222222, 0.75, 1.65, 0, g);
    return g;
  }
  // traffic: two cars looping on the main street
  const traffic = [car(-60, 2, 0xf2994a, 0), car(60, -2, 0x27ae60, Math.PI)];
  traffic[0].userData = { dir: 1, speed: 9 }; traffic[1].userData = { dir: -1, speed: 7 };

  // ---------- park (south side) ----------
  box(36, 0.2, 18, 0x7fbf5f, -14, 0.1, 18, scene, false);
  cyl(3.2, 3.4, 0.8, 0xbfb6a8, -14, 0.4, 18, 16); cyl(2.6, 2.6, 0.82, 0x5ab4e6, -14, 0.42, 18, 16); cyl(0.4, 0.6, 2.4, 0xbfb6a8, -14, 1.2, 18, 10);
  circles.push([-14, 18, 3.6]);
  for (const [x, z, r] of [[-24, 14, 0], [-4, 14, 0], [-24, 23, Math.PI], [-4, 23, Math.PI]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g);
    box(2.6, 0.15, 0.7, 0x9b6b43, 0, 0.6, 0, g); box(2.6, 0.6, 0.12, 0x9b6b43, 0, 1, -0.32, g);
    box(0.15, 0.6, 0.6, 0x444444, -1.1, 0.3, 0, g); box(0.15, 0.6, 0.6, 0x444444, 1.1, 0.3, 0, g);
    circles.push([x, z, 1.3]);
  }
  for (const [x, z, c] of [[-20, 18, 0xe57373], [-8, 18, 0xffd54f], [-14, 12.5, 0xba68c8], [-14, 23.5, 0x64b5f6]]) {
    cyl(1.3, 1.4, 0.4, 0x6d4c41, x, 0.3, z, 10);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; box(0.35, 0.35, 0.35, c, x + Math.cos(a) * 0.8, 0.65, z + Math.sin(a) * 0.8); }
    circles.push([x, z, 1.5]);
  }
  // parking lot (future: test drives)
  box(26, 0.12, 16, 0x6a6d73, 22, 0.08, 18, scene, false);
  for (let i = 0; i < 6; i++) box(0.2, 0.14, 5, 0xffffff, 12 + i * 4, 0.1, 14, scene, false);
  car(14, 14, 0x2f80ed, Math.PI / 2); car(22, 14, 0x8e44ad, -Math.PI / 2);
  solids.push([12.8, 11.7, 15.2, 16.3], [20.8, 11.7, 23.2, 16.3]);
  sign('P', '#2f6fd6', '#fff', 1.4, 1.4, 34.5, 3, 10.2); cyl(0.08, 0.08, 2.4, 0x666666, 34.5, 1.2, 10.1, 6);

  // ---------- trees, lamps, clouds ----------
  function tree(x, z, s = 1, kind = 0) {
    cyl(0.25 * s, 0.35 * s, 1.6 * s, 0x7a5232, x, 0.8 * s, z, 6);
    const geo = kind ? new THREE.ConeGeometry(1.4 * s, 3.4 * s, 7) : new THREE.IcosahedronGeometry(1.45 * s, 0);
    const t = new THREE.Mesh(geo, M(kind ? 0x3d8b4a : 0x4fa04a)); t.position.set(x, (kind ? 3.1 : 2.6) * s, z); t.castShadow = true; scene.add(t);
    circles.push([x, z, 0.6 * s]);
  }
  [[-44, -18], [-40, -8], [-46, -28], [-20, -26], [-4, -24, 0.9, 1], [-8, -34, 1, 1], [8, -28], [24, -24, 1, 1], [44, -24], [46, -10, 1.1],
   [-30, 28], [-38, 16, 1.2, 1], [2, 28, 1, 1], [8, 30], [-44, 30, 1.1], [42, 30, 1, 1], [50, 14], [-52, 6, 1, 1], [56, -4], [-6, -44, 1, 1], [8, -50],
   [-26, 12], [-2, 26, 0.9], [-26, 25, 1, 1]].forEach(([x, z, s, k]) => tree(x, z, s || 1, k || 0));
  for (const x of [-48, -24, -6, 18, 42]) for (const z of [-5.6, 5.6]) {
    cyl(0.1, 0.12, 4, 0x3a3d44, x, 2.2, z, 6); box(0.7, 0.3, 0.7, 0xfff3b0, x, 4.3, z); circles.push([x, z, 0.3]);
  }
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(); g.position.set(-80 + i * 20, 26 + (i % 3) * 4, -60 + (i * 37) % 70); scene.add(g);
    for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + k * 0.6, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true })); s.position.set(k * 2.4 - 2.4, k === 1 ? 0.8 : 0, 0); g.add(s); }
    clouds.push(g);
  }

  // ---------- player ----------
  const player = new THREE.Group(); scene.add(player);
  const SKIN = 0xf1c27d;
  const limb = (w, h, d, c, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); player.add(p); box(w, h, d, c, 0, -h / 2, 0, p); return p; };
  const legL = limb(0.32, 0.85, 0.34, 0x2b3a55, -0.17, 0.85), legR = limb(0.32, 0.85, 0.34, 0x2b3a55, 0.17, 0.85);
  box(0.36, 0.14, 0.5, 0x222222, 0, -0.8, 0.06, legL); box(0.36, 0.14, 0.5, 0x222222, 0, -0.8, 0.06, legR);
  box(0.78, 0.95, 0.46, 0xffb300, 0, 1.33, 0, player);
  const armL = limb(0.22, 0.85, 0.24, 0xffb300, -0.51, 1.75), armR = limb(0.22, 0.85, 0.24, 0xffb300, 0.51, 1.75);
  box(0.2, 0.22, 0.22, SKIN, 0, -0.9, 0, armL); box(0.2, 0.22, 0.22, SKIN, 0, -0.9, 0, armR);
  box(0.58, 0.58, 0.56, SKIN, 0, 2.12, 0, player);
  box(0.62, 0.2, 0.6, 0x3b2a1a, 0, 2.46, -0.02, player); box(0.62, 0.4, 0.14, 0x3b2a1a, 0, 2.28, -0.26, player);
  box(0.08, 0.08, 0.04, 0x222222, -0.13, 2.16, 0.29, player); box(0.08, 0.08, 0.04, 0x222222, 0.13, 2.16, 0.29, player);
  player.position.set(-30, 0, 5); // start in front of the house
  let heading = Math.PI, walk = 0;

  // ---------- input ----------
  const keys = {};
  const onKey = e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const down = e.type === 'keydown';
    keys[e.code] = down;
    if (down && (e.code === 'KeyE' || e.code === 'Enter') && near && !modalOn) enter(near);
    if (down && e.code === 'KeyV' && !modalOn) setView(!fp);
    if (down && e.code === 'Escape') { if (modalOn) hideModal(); else if (performance.now() - unlockedAt > 300 && !document.pointerLockElement) close(); }
    if (/Arrow|Space/.test(e.code)) e.preventDefault();
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  const joy = $('.c-joy'), knob = joy.querySelector('i');
  let joyId = null, jx = 0, jy = 0, jox = 0, joy0 = 0;
  const pinch = new Map(); let pinchD = 0;
  const cv = renderer.domElement;
  // first-person view: yaw/pitch of the camera; look with mouse (pointer lock or drag) or by dragging the right side on touch
  let fp = false, yaw = 0, pitch = -0.08, lookId = null, lookX = 0, lookY = 0, unlockedAt = 0;
  const turn = (dx, dy, k) => { yaw -= dx * k; pitch = Math.max(-1.1, Math.min(0.9, pitch - dy * k)); };
  const onLockMove = e => { if (document.pointerLockElement === cv && Math.abs(e.movementX) < 200 && Math.abs(e.movementY) < 200) turn(e.movementX, e.movementY, 0.0025); };
  const onLockChange = () => { if (document.pointerLockElement !== cv) unlockedAt = performance.now(); };
  document.addEventListener('mousemove', onLockMove);
  document.addEventListener('pointerlockchange', onLockChange);
  function setView(on) {
    fp = on; root.classList.toggle('fp', fp); player.visible = !fp; first = true;
    $('.c-view').textContent = fp ? '3rd person' : '1st person';
    if (fp) { yaw = heading + Math.PI; pitch = -0.08; }
    else if (document.pointerLockElement === cv) document.exitPointerLock();
    hint(fp);
  }
  $('.c-view').addEventListener('click', e => { e.stopPropagation(); setView(!fp); });
  cv.addEventListener('pointerdown', e => {
    pinch.set(e.pointerId, [e.clientX, e.clientY]);
    if (fp && e.pointerType === 'mouse') {
      if (cv.requestPointerLock && document.pointerLockElement !== cv) { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) {} }
      lookId = e.pointerId; lookX = e.clientX; lookY = e.clientY; return;
    }
    if (fp && e.pointerType !== 'mouse' && lookId === null && e.clientX >= innerWidth * 0.45) { lookId = e.pointerId; lookX = e.clientX; lookY = e.clientY; return; }
    if (!fp && pinch.size === 2) { const [a, b] = [...pinch.values()]; pinchD = Math.hypot(a[0] - b[0], a[1] - b[1]); resetJoy(); return; }
    if (e.pointerType !== 'mouse' && joyId === null && e.clientX < innerWidth * (fp ? 0.45 : 0.6)) {
      joyId = e.pointerId; jox = e.clientX; joy0 = e.clientY;
      joy.classList.remove('idle'); joy.style.display = 'block'; joy.style.left = jox + 'px'; joy.style.top = joy0 + 'px';
    }
  });
  cv.addEventListener('pointermove', e => {
    if (pinch.has(e.pointerId)) pinch.set(e.pointerId, [e.clientX, e.clientY]);
    if (e.pointerId === lookId) {
      if (document.pointerLockElement !== cv) turn(e.clientX - lookX, e.clientY - lookY, e.pointerType === 'mouse' ? 0.004 : 0.006);
      lookX = e.clientX; lookY = e.clientY; return;
    }
    if (!fp && pinch.size === 2 && pinchD) { const [a, b] = [...pinch.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom = clampZoom(zoom * pinchD / d); pinchD = d; return; }
    if (e.pointerId !== joyId) return;
    let dx = e.clientX - jox, dy = e.clientY - joy0; const l = Math.hypot(dx, dy), max = 50;
    if (l > max) { dx *= max / l; dy *= max / l; }
    jx = dx / max; jy = dy / max; knob.style.transform = `translate(${dx}px,${dy}px)`;
  });
  const resetJoy = () => { joyId = null; jx = jy = 0; knob.style.transform = ''; joy.classList.add('idle'); joy.style.left = joy.style.top = ''; };
  const up = e => { pinch.delete(e.pointerId); if (pinch.size < 2) pinchD = 0; if (e.pointerId === joyId) resetJoy(); if (e.pointerId === lookId) lookId = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  let zoom = innerWidth < innerHeight ? 1.45 : 1.2; const clampZoom = z => Math.min(2.4, Math.max(0.55, z));
  cv.addEventListener('wheel', e => { e.preventDefault(); if (fp) return; zoom = clampZoom(zoom * (1 + Math.sign(e.deltaY) * 0.1)); }, { passive: false });

  // ---------- HUD ----------
  const coinsEl = $('.c-coins span');
  const refreshHud = () => {
    coinsEl.textContent = api.balance();
    const ts = api.tasks();
    $('.c-tasks').innerHTML = '<b>ToDo</b>' + (ts.length ? ts.map(t => `<div>${esc(t)}</div>`).join('') : '<div class="c-empty">Nothing open. Nice.</div>');
  };
  refreshHud();
  const hudTimer = setInterval(refreshHud, 2000);
  $('.c-tbtn').addEventListener('click', () => $('.c-tasks').classList.toggle('on'));
  if (!touch && innerWidth > 700) $('.c-tasks').classList.add('on');
  $('.c-close').addEventListener('click', () => close());
  let near = null, modalOn = false;
  const act = $('.c-act');
  act.addEventListener('click', () => near && enter(near));
  const hideModal = () => { modalOn = false; $('.c-modal').classList.remove('on'); };
  $('.c-modal button').addEventListener('click', hideModal);
  function enter(door) {
    modalOn = true; resetJoy(); lookId = null; for (const k in keys) keys[k] = false;
    if (document.pointerLockElement === cv) document.exitPointerLock();
    $('.c-modal h3').textContent = door.b.name;
    $('.c-modal p').textContent = SOON[door.b.id];
    $('.c-modal').classList.add('on');
  }

  // ---------- loop ----------
  function resize() { const w = root.clientWidth, h = root.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  const camPos = new THREE.Vector3(), look = new THREE.Vector3();
  const R = 0.45;
  function blocked(x, z) {
    if (Math.abs(x) > 64 || z > 34 || z < -62) return true;
    for (const [a, b, c, d] of solids) if (x > a - R && x < c + R && z > b - R && z < d + R) return true;
    for (const [cx, cz, r] of circles) if ((x - cx) ** 2 + (z - cz) ** 2 < (r + R) ** 2) return true;
    return false;
  }
  let last = performance.now(), raf = 0, first = true;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // move
    let mx = 0, mz = 0;
    if (!modalOn) {
      if (keys.KeyW || keys.ArrowUp) mz -= 1; if (keys.KeyS || keys.ArrowDown) mz += 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
      mx += jx; mz += jy;
    }
    const len = Math.hypot(mx, mz);
    if (len > 0.08) {
      const k = Math.min(1, len), speed = (keys.ShiftLeft || keys.ShiftRight || k > 0.95 && joyId !== null ? 9 : 5.5) * k;
      let dx = mx / len, dz = mz / len;
      if (fp) { const s = Math.sin(yaw), c = Math.cos(yaw); [dx, dz] = [dx * c + dz * s, -dx * s + dz * c]; } // relative to where you look
      const vx = dx * speed * dt, vz = dz * speed * dt;
      const p = player.position;
      if (!blocked(p.x + vx, p.z)) p.x += vx;
      if (!blocked(p.x, p.z + vz)) p.z += vz;
      const target = fp ? yaw + Math.PI : Math.atan2(dx, dz);
      let diff = target - heading; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); heading += diff * Math.min(1, dt * 12);
      walk += dt * speed * 1.6;
    } else walk *= 0.85;
    player.rotation.y = heading;
    const sw = Math.sin(walk) * Math.min(0.7, len);
    legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.9; armR.rotation.x = sw * 0.9;
    player.position.y = Math.abs(Math.sin(walk)) * 0.06 * Math.min(1, len);
    // doors
    near = null;
    for (const d of doors) {
      const dist = Math.hypot(player.position.x - d.x, player.position.z - d.z);
      d.ring.material.opacity = 0.55 + Math.sin(now / 300) * 0.3;
      if (dist < 2.2) near = d;
    }
    act.classList.toggle('on', !!near && !modalOn);
    if (near) act.textContent = 'Enter · ' + near.b.name;
    // traffic & clouds
    for (const c of traffic) {
      const ahead = (player.position.x - c.position.x) * c.userData.dir, side = Math.abs(player.position.z - c.position.z);
      const want = ahead > 0 && ahead < 7 && side < 1.8 ? 0 : 1;  // brake for the player
      c.userData.k = (c.userData.k ?? 1) + (want - (c.userData.k ?? 1)) * Math.min(1, dt * 4);
      c.position.x += c.userData.dir * c.userData.speed * c.userData.k * dt; if (c.position.x > 66) c.position.x = -66; if (c.position.x < -66) c.position.x = 66; }
    for (const c of clouds) { c.position.x += dt * 1.2; if (c.position.x > 110) c.position.x = -110; }
    if (fp) {
      heading = yaw + Math.PI;
      camera.position.set(player.position.x, 2.1 + Math.sin(walk * 2) * 0.05 * Math.min(1, len), player.position.z);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    } else {
    // camera follows from behind-above
    look.set(player.position.x, 1.2, player.position.z);
    camPos.set(player.position.x, 17 * zoom + 1, player.position.z + 15 * zoom);
    if (first) { camera.position.copy(camPos); first = false; } else camera.position.lerp(camPos, Math.min(1, dt * 5));
    camera.lookAt(look);
    }
    sun.position.set(player.position.x + 20, 40, player.position.z + 14); sun.target.position.set(player.position.x, 0, player.position.z);
    renderer.render(scene, camera);
  }
  $('.c-load').remove();
  raf = requestAnimationFrame(frame);
  const onVis = () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', onVis);

  let closed = false;
  function close() {
    if (closed) return; closed = true;
    cancelAnimationFrame(raf); clearInterval(hudTimer);
    if (document.pointerLockElement === cv) document.exitPointerLock();
    document.removeEventListener('mousemove', onLockMove); document.removeEventListener('pointerlockchange', onLockChange); clearTimeout(hintT);
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVis);
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); });
    mats.forEach(m => m.dispose()); renderer.dispose();
    root.remove();
    if (api.onClose) api.onClose();
  }
  return { close };
}
