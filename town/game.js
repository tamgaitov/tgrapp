// Controls, movement, camera, sound, loop.
import * as THREE from 'three';
import { makeFlat } from './flat.js';
import { makeStairs, STREET, FLAT25 } from './stairs.js';
import { makeYard, DOORSTEP } from './yard.js';
import { makeHero } from './hero.js';
import { makePanes } from './pane.js';
import { env, weather, choose, outside, W as SKY, SEASONS, TIMES, WEATHER, seasonNow, weatherNow } from './env.js';
import { APP, onDraw, boardChanged } from './app.js';
import { makeStore, STORES } from './store.js';
import { makeHouse } from './house.js';
import { makeDrive } from './drive.js';
import { makeBoard, boardTex, repaint } from './board.js';
import { makeUI } from './ui.js';
import { S, save, flush } from './state.js';
import { openMap, closeMap, mapOn, drawMe } from './map.js';

const $ = s => document.querySelector(s), cv = $('#view'), touch = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('touch', touch);
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, stencil: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.5;
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 80), hero = makeHero(), places = { flat: makeFlat() };
let at = places.flat, fp = false, drive = null, carYaw = 0, handT = false; const yardOf = () => { if (!places.yard) { places.yard = makeYard(); places.yard.folk.say = t => H.say(t); drive = makeDrive({ yard: places.yard, H }); } return places.yard; }, inCar = () => drive && drive.v; at.scene.add(hero.root);
// a soft dark spot under the feet where the lamps give no shadow
const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 2, 16, 16, 16); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })() })); blob.rotation.x = -Math.PI / 2;
let retro = false;
function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(retro ? Math.min(1, 300 / Math.min(w, h)) : Math.min(devicePixelRatio || 1, touch ? 1.75 : 2)); renderer.setSize(w, h, false); cv.style.imageRendering = retro ? 'pixelated' : 'auto'; camera.aspect = w / h; camera.fov = fp ? (w < h ? 82 : 68) : at.steps ? (w < h ? 78 : 62) : w < h ? 62 : 45; camera.updateProjectionMatrix(); }
addEventListener('resize', () => { size(); ui.resize(); }); size();

// ---------- sound: everything is made from noise and short tones ----------
let ac = null, master, noiseBuf, muted = false;
function wake() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const [f, q, g] of [[520, 0.4, 0.05], [2600, 0.5, 0.018]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; v.gain.value = g; s.connect(b).connect(v).connect(wet ||= ac.createGain()); wet.connect(master); s.start(); } wet.gain.value = at.rain * sky.wet; }
let wet = null;

// ---------- time of day: one hour of the city takes 45 seconds, asleep it flies ----------
const sky = { day: 1, light: 1, night: 0, dusk: 0, wet: 0, dir: [0, 1, 0], isSun: true }, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function clock(dt) {
  if (env.time === 'auto') env.h += dt / 45 * (busy && busy.pose === 'lie' && !from ? 26 : 1); const h = env.h % 24, a = (h - 6) / 24 * Math.PI * 2, e = Math.sin(a);
  if (weather(dt)) { const far = 0.4 + Math.random() * 1.6, g = Math.min(1, at.rain * 0.5) * (1.25 - far * 0.35); setTimeout(() => { puff(120, 2.2, g); puff(420, 0.7, g * 0.5); setTimeout(() => puff(75, 1.8, g * 0.9), 350); }, far * 1000); }
  sky.day = sm(-0.08, 0.28, e); sky.night = 1 - sm(-0.12, 0.1, e); sky.dusk = Math.max(0, 1 - Math.abs(e - 0.05) / 0.28); sky.isSun = e > -0.02; const q = sky.isSun ? a : a - Math.PI, y = Math.max(0.12, Math.sin(q)), c = Math.cos(q), n = Math.hypot(c, y, 0.45); sky.dir[0] = c / n; sky.dir[1] = y / n; sky.dir[2] = (sky.isSun ? 0.45 : -0.45) / n;
  sky.light = sky.day * (1 - 0.35 * SKY.cloud) + SKY.flash * 0.5; if (Math.abs(sky.wet - Math.min(1.3, SKY.rain)) > 0.02 || !SKY.rain !== !sky.wet) { sky.wet = Math.min(1.3, SKY.rain); if (wet) wet.gain.setTargetAtTime(at.rain * sky.wet, ac.currentTime, 0.4); } const m = Math.floor(h * 12) * 5, s = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), o = $('#clock'); if (o.textContent !== s) o.textContent = s;
  if (at.name === 'yard' && sky.day > 0.6 && !sky.wet && SKY.winter < 0.5 && ac && Math.random() < dt * 0.35) { const f = 2600 + Math.random() * 1500, n2 = 2 + Math.random() * 3 | 0; for (let i = 0; i < n2; i++) tone(f * (1 + (i % 2) * 0.12), 0.07, 0.018, 'sine', i * 0.1); }
}
let area = ''; const lens = () => { camera.near = at.name === 'yard' ? (fp ? 0.07 : 0.15) : 0.05; camera.far = at.far || 80; camera.updateProjectionMatrix(); };
$('#clock').addEventListener('click', e => { e.currentTarget.blur(); env.time = 'auto'; env.h = Math.floor(env.h) + 3; clock(0); save(); setup(); });
// the map and the bus use one screen
const toYard = f => { if (at.name === 'yard') f(); else { yardOf(); f(); } }, city = stop => { if (mapOn()) { closeMap(); return; } if (document.pointerLockElement === cv) document.exitPointerLock(); toYard(() => openMap(places.yard, at.name === 'yard' ? [P.x, P.z, head] : [DOORSTEP[0], DOORSTEP[1] + 3, Math.PI], stop, ride)); };
function ride(i) { closeMap(); const s = places.yard.stops[i]; go('yard', s[1], 0.03, s[2], i === 3 ? 0 : -Math.PI / 2, i === 3 ? Math.PI : Math.PI / 2, false, true); }
$('#mapb').addEventListener('click', e => { e.currentTarget.blur(); wake(); city(); });
function tone(f, dur, g, type = 'square', late = 0) { if (!ac || muted) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + late; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v).connect(master); o.start(t); o.stop(t + dur + 0.02); }
function puff(f, dur, g, type = 'lowpass') { if (!ac || muted) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf; b.type = type; b.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(v).connect(master); s.start(t, Math.random() * 2, dur + 0.05); }

// an old keyboard: the click of the press, the knock of the case, the quieter click of the key coming back
function key(space) { const f = 0.85 + Math.random() * 0.3, g = 0.75 + Math.random() * 0.5; puff((space ? 1500 : 2700) * f, 0.022, 0.55 * g, 'bandpass'); puff((space ? 260 : 420) * f, 0.05, (space ? 0.6 : 0.38) * g); setTimeout(() => puff(3600 * f, 0.014, 0.22 * g, 'bandpass'), 55 + Math.random() * 30); }

// ---------- input ----------
let lookT = 0; const keys = {}; let yaw = 0.5, pitch = 0.27, dist = 4.7, jx = 0, jy = 0, wantJump = 0, moved = false;
const act = () => { wake(); use(); }, jump = () => { wake(); wantJump = 0.14; };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; if (e.target.tagName === 'INPUT') { if (e.code === 'Escape') ui.close(); return; } wake(); if (!e.repeat) { if ((ui.open || ui.edit) && ui.key(e.code)) { if (e.code === 'KeyE') ui.close(); e.preventDefault(); return; } if (e.code === 'KeyO') options(); if (e.code === 'KeyB') arrange(); if (e.code === 'Space' && !inCar()) jump(); if (e.code === 'KeyH' && inCar()) H.horn(); if (e.code === 'KeyG') garage(); if (e.code === 'KeyE' || e.code === 'KeyF') use(); if (e.code === 'KeyP') setRetro(); if (e.code === 'KeyM') mute(); if (e.code === 'KeyV') setFp(!fp); if (e.code === 'KeyT' || e.code === 'Tab') city(); if (e.code === 'Escape') closeMap(); } keys[e.code] = true; if (/Space|Arrow|Tab/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.addEventListener('mousemove', e => { if (document.pointerLockElement === cv && Math.abs(e.movementX) < 250) turn(e.movementX * 0.45, e.movementY * 0.45); });
const turn = (dx, dy) => { if (ui.edit) return; if (ui.fit) { ui.turn -= dx * 0.008; return; } lookT = 1.6; yaw -= dx * 0.0055; pitch = Math.max(fp ? -1.35 : -0.02, Math.min(fp ? 1.3 : 1.25, pitch + dy * 0.0045)); };
const ptr = new Map(); let stick = null, pinch = 0;
cv.addEventListener('pointerdown', e => { wake(); if (ui.edit) return; if (fp && !ui.open && e.pointerType === 'mouse' && cv.requestPointerLock && document.pointerLockElement !== cv) { try { const q = cv.requestPointerLock(); if (q && q.catch) q.catch(() => {}); } catch (err) {} } cv.setPointerCapture(e.pointerId); const left = e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45 && !stick && !ui.open; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (left) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; const j = $('#stick'); j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.classList.add('on'); } });
cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p || document.pointerLockElement === cv) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (stick && stick.id === e.pointerId) { let x = (e.clientX - stick.x) / 52, y = (e.clientY - stick.y) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } jx = x; jy = y; $('#stick i').style.transform = `translate(${x * 40}px,${y * 40}px)`; return; }
  const free = [...ptr].filter(([id]) => !stick || id !== stick.id); if (free.length === 2) { const d = Math.hypot(free[0][1].x - free[1][1].x, free[0][1].y - free[1][1].y); if (pinch) zoom(pinch / d); pinch = d; return; }
  turn(dx, dy); });
const drop = e => { ptr.delete(e.pointerId); pinch = 0; if (stick && stick.id === e.pointerId) { stick = null; jx = jy = 0; $('#stick').classList.remove('on'); $('#stick i').style.transform = ''; } }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('contextmenu', e => e.preventDefault());
const zoom = k => { if (ui.open || ui.edit) return; dist = Math.max(1.6, Math.min(at.name === 'yard' ? 14 : 7.5, dist * k)); }; cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });
const press = (s, f) => $(s).addEventListener('pointerdown', e => { e.preventDefault(); f(); }); press('#jump', () => { if (inCar()) handT = true; else jump(); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('#jump').addEventListener(t, () => { handT = false; }); press('#use', act);
function setRetro() { retro = !retro; $('#retro').setAttribute('aria-pressed', retro); size(); } function mute() { muted = !muted; $('#snd').setAttribute('aria-pressed', !muted); if (master) master.gain.value = muted ? 0 : 0.8; }
$('#retro').addEventListener('click', e => { e.currentTarget.blur(); setRetro(); }); $('#fp').addEventListener('click', e => { e.currentTarget.blur(); setFp(!fp); });
function setFp(v) { fp = v; $('#fp').setAttribute('aria-pressed', fp); $('#fp').textContent = fp ? 'От 3-го лица' : 'От 1-го лица'; hero.B.head.visible = !fp; pitch = fp ? 0.12 : Math.max(0.1, 0.27); if (fp || inCar()) yaw = (busy ? busy.face : head) + Math.PI; if (!fp && document.pointerLockElement === cv) document.exitPointerLock(); first = true; size(); lens(); }
$('#snd').addEventListener('click', e => { e.currentTarget.blur(); wake(); mute(); });

// ---------- movement ----------
const P = hero.root.position, R = 0.21; let vx = 0, vz = 0, vy = 0, air = false, head = Math.PI, near = null, busy = null, coyote = 0;   // busy: sitting at the computer or lying down
const RADII = (s, x, z) => { const cx = Math.max(s[0], Math.min(s[2], x)), cz = Math.max(s[1], Math.min(s[3], z)); return (x - cx) ** 2 + (z - cz) ** 2; };
// solids near the hero: the city has thousands
let nearS = [], nearAt = null, nX = 0, nZ = 0; const close = () => { if (at.name !== 'yard') return at.solids; if (nearAt !== at || Math.abs(P.x - nX) > 3 || Math.abs(P.z - nZ) > 3) { nearAt = at; nX = P.x; nZ = P.z; nearS = at.solids.filter(s => s.dyn || (s[0] < nX + 19 && s[2] > nX - 19 && s[1] < nZ + 19 && s[3] > nZ - 19)); } return nearS; };
const inWalls = (x, z) => !at.free(x, z, P.y);
const steep = (x, z) => { if (at.name !== 'yard' || z > -298) return false; const l = Math.hypot(x - P.x, z - P.z); return l > 1e-6 && at.height(P.x + (x - P.x) / l * 0.5, P.z + (z - P.z) / l * 0.5) - at.height(P.x, P.z) > 0.65; };
const hit = (x, z, y) => inWalls(x, z) || close().some(s => s[4] > y + 0.17 && (s[5] ?? -99) < y + 1.6 && RADII(s, x, z) < R * R);
const ground = (x, z, y) => { let g = at.height ? Math.max(at.base, at.height(x, z)) : at.base; for (const s of close()) if (s[4] <= y + 0.175 && s[4] > g && s[4] < (at.maxTop || 99) && RADII(s, x, z) < 0.012) g = s[4]; return g; };
// what things in the world may ask the game for
let sayT = 0; const H = { cash() { tone(990, 0.09, 0.1, 'square'); tone(1320, 0.22, 0.1, 'square', 0.08); }, purr() { for (let i = 0; i < 9; i++) setTimeout(() => puff(140, 0.07, 0.5), i * 95); }, woof() { for (const t of [0, 0.22]) { tone(210, 0.12, 0.3, 'sawtooth', t); setTimeout(() => puff(500, 0.1, 0.5), t * 1000); } }, music, shop: (k, id, sl) => ui.shop(k, id, sl), closet: () => ui.closet(), closeShop: q => ui.close(q), repaint(k, i) { const p = places[i === undefined || i === null ? 'flat' : 'house_' + i]; if (p) p.paintZone(k); }, board: () => APP ? openApp('board') : board.open(), app: () => openApp('pc'), villa(i, h) { if (S.homes[i]) go('house_' + i, ...houseIn(i), -Math.PI / 2, 0.75); else ui.villa(h); }, leaveHouse(i) { const h = yardOf().homes[i]; go('yard', h.at[0], h.at[2] + 0.1, h.at[1], h.face + Math.PI, h.face + Math.PI + 0.5); }, horn() { for (const f of [392, 494]) tone(f, 0.38, 0.13, 'sawtooth'); }, crash(k) { puff(220, 0.35, 0.5 + k * 0.6); puff(1900, 0.18, 0.2 + k * 0.4, 'bandpass'); }, screech() { const t = performance.now(); if (t - scr < 130) return; scr = t; puff(1500 + Math.random() * 500, 0.2, 0.2, 'bandpass'); }, engine, visit(h) { go('yard', h.at[0], h.at[2] + 0.1, h.at[1], h.face, h.face + Math.PI, false, true); }, puff, say(t) { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 2600); }, bell() { tone(1180, 0.5, 0.16, 'triangle'); tone(930, 0.7, 0.16, 'triangle', 0.32); }, beep() { for (let i = 0; i < 3; i++) tone(760, 0.18, 0.05, 'square', i * 0.34); } };
let moving = false, scr = 0, eng = null; const houseIn = i => [i >= 10 ? 6.65 : 5.65, 0, 0.85];
// the motor: two rough tones through a soft filter, pitch goes up within each gear
function engine(on, r = 0.12, load = 0, car = true) { if (!ac) return; const t = ac.currentTime; if (!on) { if (eng) { eng.v.gain.setTargetAtTime(0, t, 0.08); const e = eng; eng = null; setTimeout(() => { e.a.stop(); e.b.stop(); }, 500); } return; } if (!eng) { const a = ac.createOscillator(), b = ac.createOscillator(), f = ac.createBiquadFilter(), v = ac.createGain(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; v.gain.value = 0; a.connect(f); b.connect(f); f.connect(v).connect(master); a.start(); b.start(); eng = { a, b, f, v }; } const n = car ? 4 : 5, q = Math.min(0.999, r - 0.12) * n, rev = r < 0.14 ? 0.18 : 0.35 + 0.65 * (q % 1) * (0.75 + 0.25 * Math.floor(q) / n), hz = (car ? 38 : 60) + rev * (car ? 95 : 150); eng.a.frequency.setTargetAtTime(hz, t, 0.06); eng.b.frequency.setTargetAtTime(hz * 0.503, t, 0.06); eng.f.frequency.setTargetAtTime(170 + rev * 500 + load * 500, t, 0.08); eng.v.gain.setTargetAtTime(0.05 + load * 0.05 + rev * 0.02, t, 0.08); }
// if someone stands inside something, find the nearest free spot
function unstick() { nearAt = null; if (!hit(P.x, P.z, P.y)) return; const x0 = P.x, z0 = P.z; for (let r = 0.3; r < 8; r += 0.2) for (let a = 0; a < 6.28; a += 0.35) { const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, y = at.height ? Math.max(at.base, at.height(x, z)) + 0.03 : P.y; if (!hit(x, z, y)) { P.set(x, y, z); return; } } }
// a short tune for the loudspeaker at home: bass, drums, a few notes
let tune = 0, beat = 0; function music(off) { if (tune || off === true) { clearInterval(tune); tune = 0; return false; } beat = 0; const B = [55, 55, 65.4, 49], M = [0, 3, 7, 10, 12, 10, 7, 3]; tune = setInterval(() => { if (!at.home) return; const i = beat++, b = B[(i >> 4) % 4]; if (i % 4 === 0) { tone(b * 1.5, 0.16, 0.34, 'sine'); puff(120, 0.12, 0.5); } if (i % 8 === 4) puff(1800, 0.09, 0.28, 'bandpass'); if (i % 2) puff(7000, 0.03, 0.12, 'highpass'); if ([0, 3, 6, 10].includes(i % 16)) tone(b * 2, 0.2, 0.12, 'triangle'); if (i % 16 > 7 || (i >> 4) % 2) tone(b * 4 * 2 ** (M[(i * 5 >> 1) % 8] / 12), 0.12, 0.035, 'square'); }, 140); return true; }
const doorSound = () => { puff(320, 0.22, 0.8); setTimeout(() => puff(1700, 0.05, 0.4, 'bandpass'), 60); setTimeout(() => puff(180, 0.25, 0.9), 330); };
// through a door: fade out, change the place, fade in
function go(name, x, y, z, h, turnTo, fast, bus) {
  const swap = () => { ui.close(); ui.stopEdit(); if (inCar()) drive.out(); if (at.leave) at.leave(); if (at.panes) panes.free(at.panes); if (!places[name]) places[name] = name === 'yard' ? yardOf() : name.startsWith('house_') ? makeHouse(+name.slice(6), yardOf().homes[+name.slice(6)]) : name.startsWith('store_') ? makeStore(name.slice(6), yardOf().uses.find(u => u.kind === name.slice(6))) : makeStairs(); at = places[name]; at.scene.add(hero.root); if (name !== 'flat') at.scene.add(blob); else blob.removeFromParent(); P.set(x, y, z); unstick(); vx = vz = vy = 0; air = false; head = h; yaw = fp ? h + Math.PI : turnTo ?? h + Math.PI; near = null; busy = from = null; first = true; dist = Math.min(dist, name === 'yard' ? 14 : 5); if (wet) wet.gain.setTargetAtTime(at.rain * sky.wet, ac.currentTime, 0.15); size(); lens(); area = ''; pitch = fp ? pitch : at.steps ? 0.2 : Math.max(pitch, 0.2); foot.on = 0; bodyY = null; };
  if (fast) { swap(); return; } if (moving) return; moving = true; if (bus) { puff(140, 1.1, 0.9); puff(900, 0.5, 0.25); } else doorSound(); $('#fade').classList.add('on'); setTimeout(() => { swap(); requestAnimationFrame(() => requestAnimationFrame(() => { last = performance.now(); $('#fade').classList.remove('on'); moving = false; })); }, bus ? 900 : 260);
}
let back = null; const DOORS = { leave: () => { const [x, z] = back || [39.6, 10]; go('yard', x, 0.03, z, -Math.PI / 2, -Math.PI / 2 + 0.7); },  out: () => go('stairs', FLAT25[0], FLAT25[1], FLAT25[2], Math.PI / 2, -0.95), home: () => go('flat', 8.0, 0, 0.8, -Math.PI / 2, 0.75), street: () => go('yard', DOORSTEP[0], 0.16, DOORSTEP[1], Math.PI, 1.3), entry: () => go('stairs', STREET[0], STREET[1], STREET[2], 0, Math.PI) };
function use() {
  if (moving || ui.edit) return; if (ui.open) { ui.close(); return; } if (inCar() && !(near && near.kind)) { getOut(); return; } if (busy) { if (APP && busy.id === 'pc') openApp('pc'); else leave(); return; } if (!near || air) return;
  if (DOORS[near.id]) { DOORS[near.id](); return; }
  if (near.id === 'lamp') { at.room.toggleLamp(); puff(3200, 0.03, 0.35, 'highpass'); return; }
  if (near.kind) { const k = near.kind, d = STORES[k].d; ui.car = inCar() ? drive.v.c : null; back = [near.x - 0.5, near.z]; go('store_' + k, 0, 0, d / 2 - (k === 'cars' ? 3.6 : k === 'tune' ? 2.4 : 1.5), Math.PI, 0.25); return; }
  if (near.id === 'bus') { city(near.stop); return; }
  if (near.do) { near.do(near, H); return; }
  if (near.cands) near.out = near.cands.find(c => !hit(c[0], c[1], at.base)) || near.cands[0]; busy = near; ui.sit = busy.id === 'cut'; if (busy.start) busy.start(H); vx = vz = 0; if (fp) { yaw = busy.face + Math.PI; pitch = busy.pose === 'type' ? 0.3 : busy.pose === 'lie' ? -0.6 : 0.1; } puff(500, 0.18, 0.25); if (APP && busy.id === 'pc') setTimeout(() => { if (busy && busy.id === 'pc' && !away) openApp('pc'); }, 650);
}
function getOut() { const v = drive.v; if (Math.abs(v.v) > 2.5) { H.say('Сначала притормози'); return; } nearAt = null; const p = drive.door((x, z, y) => !hit(x, z, y + 0.05)); if (!p) { H.say('Тут не выйти, отъедь немного'); return; } drive.out(); P.set(p[0], at.height(p[0], p[1]) + 0.05, p[1]); nearAt = null; P.y = ground(p[0], p[1], P.y + 0.3); head = v.th + Math.PI / 2; vx = vz = vy = 0; air = false; near = null; first = true; lens(); }
const garage = () => { if (at.name !== 'yard' || moving || ui.edit || inCar()) return; ui.open ? ui.close() : ui.garage(P); };
function leave() { const b = busy; if (b.may && !b.may(H)) return; busy = null; from = { x: P.x, y: P.y, z: P.z, tx: b.out[0], tz: b.out[1], k: 0 }; ui.sit = false; if (b.id === 'cut') b.after(H); else if (b.after) b.after(H); else puff(500, 0.15, 0.2); }
let from = null, typeT = 0, letters = 5;
const lerpA = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// on a staircase: which step is under the hero, how steep it is, where the next foot goes
const foot = { on: 0, rise: 0, slope: 0, moved: 0, dy: 0, go: 0, T: 0.8, tread: null }; let bodyY = null, lastP = [0, 0, 0];
const treadAt = (x, z, y) => { let g = at.base, b = null; for (const s of at.solids) if (s[4] <= y && s[4] > g && s[4] < 90 && x >= s[0] - 0.01 && x <= s[2] + 0.01 && z >= s[1] - 0.001 && z <= s[3] + 0.001) { g = s[4]; b = s; } return [g, b]; };
function stairs(dt, k) { const s = Math.sin(head), c = Math.cos(head), hz = (d, dx = 0) => treadAt(P.x, P.z + d, P.y + 0.36)[0]; let ramp = 0; for (let i = -4; i <= 4; i++) ramp += hz(i * 0.0322); ramp /= 9;
  const up = (hz(0.29) - hz(-0.29)) / 0.58, flight = Math.abs(up) > 0.2 || (Math.abs(ramp - P.y) > 0.02 && !air) ? 1 : 0; foot.on += (flight - foot.on) * k(9); if (foot.on < 0.004) foot.on = 0; foot.slope = up * c;
  const want = P.y + (ramp - P.y) * foot.on; if (bodyY === null || air || Math.abs(bodyY - want) > 0.6) bodyY = want; bodyY += (want - bodyY) * k(16); foot.rise = bodyY - P.y; foot.moved = (P.x - lastP[0]) * s + (P.z - lastP[2]) * c; foot.dy = P.y - lastP[1]; if (Math.abs(foot.moved) > 0.5) foot.moved = foot.dy = 0; lastP = [P.x, P.y, P.z]; foot.go = Math.hypot(vx, vz);
  // one step at a time when walking, two when running; the pace follows the speed
  const n = foot.go > 1.35 ? 2 : 1, len = 0.29 * n / Math.max(0.35, Math.abs(c)); foot.T = Math.max(0.42, Math.min(1.1, 2 * len / Math.max(0.3, foot.go)));
  foot.tread = d => { const x = P.x + s * d, z = P.z + c * d, [g, b] = treadAt(x, z, P.y + 0.36 * n + 0.1); if (b && b[3] - b[1] < 0.4 && Math.abs(c) > 0.5) return [d + ((b[1] + b[3]) / 2 - z) / c, g - P.y]; return [d, g - P.y]; }; }
function step(dt) {
  let mx = jx, mz = jy; if (keys.KeyW || keys.ArrowUp) mz -= 1; if (keys.KeyS || keys.ArrowDown) mz += 1; if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
  let l = Math.hypot(mx, mz); const mv = l > 0.12 && !moving && !ui.open && !ui.edit; if (l > 1) { mx /= l; mz /= l; l = 1; }
  if (ui.open || ui.edit) { mx = mz = l = 0; wantJump = 0; }
  if (mv && !moved) { moved = true; $('#hint').classList.add('off'); }
  if (busy && !from && (mv || wantJump > 0)) { wantJump = 0; leave(); }
  let run = 0, seat = null; const k = r => 1 - Math.exp(-r * dt);
  if (inCar()) { const v = drive.v, t0 = v.th, held = ui.open || moving; drive.step(dt, held ? { thr: 0, st: 0, hand: true } : { thr: Math.abs(mz) > 0.12 ? -mz : 0, st: Math.abs(mx) > 0.08 ? -mx : 0, hand: keys.Space || handT }, sky.night); seat = drive.seat(v); P.copy(seat.p); head = v.th + Math.PI / 2; lookT -= dt; yaw += v.th - t0; if (lookT < 0 && Math.abs(v.v) > 1) { yaw = lerpA(yaw, head + Math.PI + (v.v < -1 && !fp ? 0 : 0), k(2.2)); pitch += ((fp ? 0.02 : 0.2) - pitch) * k(1.5); } wantJump = 0; const s = $('#spd'), n = Math.round(Math.abs(v.v) * 3.6 * 1.6); if (s.dataset.n !== '' + n) { s.dataset.n = n; s.firstChild.textContent = n; } }
  else if (busy) {
    const [x, y, z] = busy.at; if (busy.quick) P.set(x, y, z); P.x += (x - P.x) * k(9); P.y += (y - P.y) * k(9); P.z += (z - P.z) * k(9); head = lerpA(head, busy.face, k(10));
    if (busy.pose === 'type' && Math.hypot(P.x - x, P.z - z) < 0.05 && (typeT -= dt) < 0) { const word = --letters > 0; if (!word) letters = 3 + Math.random() * 8 | 0; typeT = word ? 0.085 + Math.random() * 0.1 : 0.22 + (Math.random() < 0.3 ? 0.7 + Math.random() * 1.5 : 0); hero.animate.tap(); key(!word); }
  } else if (from) {
    from.k = Math.min(1, from.k + dt * 3.2); const e = from.k * from.k * (3 - 2 * from.k); P.set(from.x + (from.tx - from.x) * e, from.y + (Math.max(at.base, ground(from.tx, from.tz, from.y + 0.1)) - from.y) * e, from.z + (from.tz - from.z) * e); if (from.k >= 1) from = null;
  } else {
    const shift = keys.ShiftLeft || keys.ShiftRight || (stick && l > 0.93), out = at.name === 'yard' ? 1.15 : 1, slow = at.steps ? foot.on : 0, sp = mv ? (shift ? (at.name === 'yard' ? 5.6 : 3.5) * (1 - slow * 0.42) : 1.45 * out * Math.max(0.55, l) * (1 - slow * 0.3)) : 0, s = Math.sin(yaw), c = Math.cos(yaw), wx = (mx * c + mz * s) / (l || 1) * sp, wz = (-mx * s + mz * c) / (l || 1) * sp;
    const q = k(air ? 3 : mv ? 10 : 14); vx += (wx - vx) * q; vz += (wz - vz) * q; if (!mv && Math.hypot(vx, vz) < 0.04) vx = vz = 0;
    const nx = P.x + vx * dt, nz = P.z + vz * dt, stuck = hit(P.x, P.z, P.y); if (stuck ? !inWalls(nx, P.z) : !hit(nx, P.z, P.y) && !steep(nx, P.z)) P.x = nx; else vx *= 0.2; if (stuck ? !inWalls(P.x, nz) : !hit(P.x, nz, P.y) && !steep(P.x, nz)) P.z = nz; else vz *= 0.2;
    const g = ground(P.x, P.z, P.y); wantJump -= dt; coyote = air ? coyote - dt : 0.1;
    if (wantJump > 0 && coyote > 0) { vy = 3.95; air = true; wantJump = 0; coyote = 0; puff(700, 0.1, 0.22); }
    if (air) { vy -= 11.5 * dt; P.y += vy * dt; if (vy <= 0 && P.y <= g) { P.y = g; air = false; puff(240, 0.16, 0.7); } } else if (P.y > g + 0.34) { air = true; vy = 0; } else P.y += (g - P.y) * k(18);
    if (fp) head = lerpA(head, yaw + Math.PI, k(20)); else if (mv) head = lerpA(head, Math.atan2(wx, wz), k(air ? 4 : 11));
    run = Math.max(0, Math.min(1, (Math.hypot(vx, vz) - 1.6) / 1.4));
  }
  if (at.steps) stairs(dt, k);
  hero.root.rotation.set(0, head, 0, 'YXZ'); if (seat) hero.root.quaternion.copy(drive.v.g.quaternion).multiply(QY); lie += ((busy && busy.pose === 'lie' ? 1 : 0) - lie) * k(7);
  if (lie > 0.002) hero.root.rotation.x = -Math.PI / 2 * lie; hero.root.updateMatrix(); if (lie > 0.002) { off = 0.95 * lie; } else off = 0;
  const spd = seat ? 0 : busy || from ? (from ? 0.7 : 0) : Math.hypot(vx, vz), landed = hero.animate({ speed: spd, run, air, vy, sit: !!busy && busy.pose === 'type', rest: !!busy && busy.pose === 'rest', lie: !!busy && busy.pose === 'lie', drive: seat && seat.drive, stairs: at.steps && !air ? foot : null }, dt);
  if (landed) puff(300 + Math.random() * 120, 0.09, 0.22 + run * 0.3); if (!air) vy = 0;
  near = null; if (seat) { for (const u of at.uses) if (u.kind === 'tune' && Math.hypot(drive.v.x - u.x, drive.v.z - u.z) < 5 && Math.abs(drive.v.v) < 3) near = u; } else if (!busy && !from) { let b = 9; for (const u of at.uses) { const d = Math.hypot(P.x - u.x, P.z - u.z); if (d < u.r && d < b && Math.abs(P.y - (u.y || 0)) < 0.42) { b = d; near = u; } } }
  const lab = seat ? (near ? 'Заехать в тюнинг' : 'Выйти') : busy ? (APP && busy.id === 'pc' ? 'Открыть TGRAPP' : 'Встать') : near ? near.label : '', el = $('#use'); if (ui.open || ui.edit) { if (el.dataset.t) { el.dataset.t = ''; el.classList.remove('on'); } } else if (el.dataset.t !== lab) { el.dataset.t = lab; el.querySelector('span').textContent = lab; el.classList.toggle('on', !!lab); }
}
let lie = 0, off = 0; const QY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);

// ---------- camera ----------
const look = new THREE.Vector3(), cam = new THREE.Vector3(); let first = true;
function view(dt) {
  if (ui.view(camera, dt, P, head)) { first = true; return; }
  if (fp) { if (heroOff) { hero.root.visible = true; heroOff = false; } hero.root.updateMatrixWorld(true); hero.B.head.getWorldPosition(eye); const l = busy && busy.pose === 'lie', f = l ? 0 : inCar() ? 0.14 : 0.09; cam.set(eye.x - Math.sin(yaw) * f, eye.y + (l ? 0.16 : inCar() ? 0.14 : 0.1), eye.z - Math.cos(yaw) * f); if (first || inCar() || Math.abs(cam.y - eyeY) > 0.5) eyeY = cam.y; eyeY += (cam.y - eyeY) * (1 - Math.exp(-14 * dt)); first = false; camera.position.set(cam.x, eyeY, cam.z); const c = Math.cos(pitch); camera.lookAt(look.set(cam.x - Math.sin(yaw) * c, eyeY - Math.sin(pitch), cam.z - Math.cos(yaw) * c)); return; }
  if (at.steps) { // stays inside the stairwell, comes behind by itself, looks over the shoulder up and down the flights
    const going = Math.hypot(vx, vz), e = (r, q = 1) => 1 - Math.exp(-r * q * dt); lookT -= dt; if (lookT < 0 && going > 0.3) { yaw += Math.sin(head + Math.PI - yaw) * e(2.6); pitch += ((foot.slope < -0.1 ? 0.74 : foot.slope > 0.1 ? 0.12 : 0.24) - pitch) * e(2.4); }
    const Y = (bodyY ?? P.y) + 1.32; if (first || Math.abs(look.y - Y) > 1.2) look.set(P.x, Y, P.z); look.x += (P.x - look.x) * e(14); look.z += (P.z - look.z) * e(14); look.y += (Y - look.y) * e(9);
    const b = at.inside, dx = Math.sin(yaw) * Math.cos(pitch), dy = Math.sin(pitch), dz = Math.cos(yaw) * Math.cos(pitch); let d = Math.min(2.7, dist * 0.6); if (dx) d = Math.min(d, ((dx > 0 ? b[2] : b[0]) - look.x) / dx); if (dz) d = Math.min(d, ((dz > 0 ? b[3] : b[1]) - look.z) / dz);
    for (let i = 1; i <= 24; i++) { const m = d * i / 24, X = look.x + dx * m, V = look.y + dy * m, Z = look.z + dz * m; if (at.solids.some(s => s[2] - s[0] > 0.45 && X > s[0] && X < s[2] && Z > s[1] - 0.1 && Z < s[3] + 0.1 && V < s[4] + 0.12 && V > (s[5] ?? -99) - 0.14)) { d = m - d / 24; break; } }
    d = Math.max(0.35, d); near2 = first || d < near2 ? (first ? d : near2 + (d - near2) * e(14)) : near2 + (d - near2) * e(3); first = false; camera.position.set(look.x + dx * near2, look.y + dy * near2, look.z + dz * near2); look2.set(look.x, look.y + 0.1, look.z); camera.lookAt(look2); heroOff = near2 < 0.62; hero.root.visible = !heroOff; return; }
  if (heroOff) { hero.root.visible = true; heroOff = false; } const car = inCar(), lying = busy && busy.pose === 'lie', hgt = lying ? 0.35 : busy ? 0.95 : 1.05, d = (car ? Math.max(4.6, dist + 1.9) + Math.abs(car.v) * 0.045 : dist) * (innerWidth < innerHeight ? 1.12 : 1), k = first ? 1 : 1 - Math.exp(-(car ? 24 : 9) * dt);
  if (car) look.lerp(cam.set(car.x, car.y + 1.15, car.z), k); else look.lerp(cam.set(P.x + (busy && busy.side || 0), P.y + hgt - (lying ? 0.3 : 0), P.z), k);
  // walls in the way: come closer, or look a little more from above
  let q = d, up = 0; if (at.camClip) { let best = -1; for (let e = 0; e < 0.75; e += 0.15) { const m = reach(yaw, Math.min(1.25, pitch + e), d); if (best < 0 || (m > best + 0.8 && m > 1.6)) { best = m; up = e; } if (m > d * 0.75) break; } q = best; }
  lift = first ? up : lift + (up - lift) * (1 - Math.exp(-5 * dt)); if (at.camClip) q = reach(yaw, Math.min(1.25, pitch + lift), d); near2 = first || q < near2 ? q : near2 + (q - near2) * (1 - Math.exp(-4 * dt)); first = false;
  const t = Math.min(1.25, pitch + (at.camClip ? lift : 0)); camera.position.set(look.x + Math.sin(yaw) * Math.cos(t) * near2, look.y + Math.sin(t) * near2, look.z + Math.cos(yaw) * Math.cos(t) * near2);
  if (!at.camClip) camera.position.y = Math.max(0.12, Math.min(at.camTop, camera.position.y)); else if (at.name === 'yard') camera.position.y = Math.max(0.18 + at.height(camera.position.x, camera.position.z), camera.position.y); camera.lookAt(look);
}
const eye = new THREE.Vector3(), look2 = new THREE.Vector3(); let eyeY = 0, lift = 0, near2 = 4, heroOff = false;
const thick = s => (s[4] > 2 || s[5] > -1) && s[2] - s[0] > 0.45 && s[3] - s[1] > 0.13;
function reach(a, p, d) { const x = Math.sin(a) * Math.cos(p), y = Math.sin(p), z = Math.cos(a) * Math.cos(p), S = close().filter(s => thick(s) && s[0] - d < look.x && s[2] + d > look.x && s[1] - d < look.z && s[3] + d > look.z), n = 26;
  for (let i = 1; i <= n; i++) { const m = d * i / n, X = look.x + x * m, Y = look.y + y * m, Z = look.z + z * m; if (at.height && Z < -298 && at.height(X, Z) > Y - 0.25) return Math.max(0.8, m - d / n); for (const s of S) if (X > s[0] - 0.12 && X < s[2] + 0.12 && Z > s[1] - 0.12 && Z < s[3] + 0.12 && Y < s[4] + 0.1 && Y > (s[5] ?? -9) - 0.1) return Math.max(0.8, m - d / n - 0.05); } return d; }
// ---------- shops, clothes, arranging ----------
const board = {}, ui = makeUI({ renderer, cv, hero, H, touch, camera, yard: yardOf, drive: () => drive, place: () => at });
Object.assign(board, makeBoard({ ui, H })); $('#cars').addEventListener('click', e => { e.currentTarget.blur(); wake(); garage(); });
ui.onclose = quiet => { hero.B.head.visible = !fp; lens(); if (!quiet && busy && busy.id === 'cut') leave(); };
ui.onedit = () => { first = true; if (hit(P.x, P.z, P.y)) for (let r = 0.3; r < 4; r += 0.15) { let ok = false; for (let a = 0; a < 6.28; a += 0.4) { const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (!hit(x, z, 0)) { P.set(x, 0, z); ok = true; break; } } if (ok) break; } };
const arrange = () => { if (!at.home || moving) return; if (ui.edit) { ui.stopEdit(); return; } if (busy) { if (busy.may && !busy.may(H)) return; const o = busy.out; busy = null; P.set(o[0], 0, o[1]); } from = null; ui.close(); ui.startEdit(at.home, P); };
$('#arr').addEventListener('click', e => { e.currentTarget.blur(); wake(); arrange(); });
// ---------- the real app on the computer, the notebook and the board ----------
let away = false, paneAt = null; const panes = makePanes(renderer, touch);
function openApp(frame) { if (!APP || away) return; away = true; for (const k in keys) keys[k] = false; stick = null; jx = jy = 0; flush(); if (document.pointerLockElement === cv) document.exitPointerLock(); if (ac) ac.suspend();
  const f = frame === 'board' ? APP.mainFolder() : null; APP.openApp(f ? { board: f, frame } : { page: 'todo', frame, menu: true }, () => { away = false; last = performance.now(); if (ac) ac.resume(); ui.hud(); if (boardChanged()) repaint(); window.focus(); }); }
if (APP) { onDraw(() => { boardChanged(); repaint(); }); setInterval(() => { if (away || document.hidden) return; ui.hud(); if (boardChanged()) repaint(); }, 6000); }
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
// ---------- settings ----------
const setRoot = $('#set'); function setup() { for (const [k, L] of [['season', SEASONS], ['time', TIMES], ['weather', WEATHER]]) { const r = $('#s_' + k); r.replaceChildren(); for (const [id, n] of [['auto', 'Само'], ...L]) { const b = document.createElement('button'), on = env[k] === id; b.textContent = n; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on); b.addEventListener('click', () => { choose(k, id); clock(0); setup(); }); r.append(b); } } const name = (L, v) => (L.find(q => q[0] === v) || [])[1]; $('#s_now').textContent = 'Сейчас: ' + name(SEASONS, seasonNow()).toLowerCase() + ', ' + name(WEATHER, weatherNow()).toLowerCase(); }
const options = () => { if (ui.open === 'Настройки') { ui.close(); return; } if (ui.edit || moving) return; setup(); ui.overlay('Настройки', setRoot); };
$('#opt').addEventListener('click', e => { e.currentTarget.blur(); wake(); options(); }); $('#setx').addEventListener('click', () => ui.close());
if (APP) { document.body.classList.add('app'); $('#s_kind').addEventListener('click', () => { flush(); APP.classic(); }); $('#exit').addEventListener('click', () => { flush(); APP.exit(); }); window.__leave = flush; }
// start as in the picture: at the computer
clock(0); busy = at.uses.find(u => u.id === 'pc') || null; if (busy) P.set(...busy.at); else P.set(0.6, 0, 1); for (let i = 0; i < 90; i++) step(1 / 60);
let last = performance.now(), areaT = 0, carWas = false;
function tick(dt) { clock(dt); const B = document.body.classList; B.toggle('home', !!at.home); B.toggle('city', at.name === 'yard' && S.cars.length > 0); if (B.toggle('car', !!inCar()) !== carWas) { carWas = !carWas; $('#jump').textContent = carWas ? 'Тормоз' : 'Прыжок'; first = true; yaw = head + Math.PI; if (carWas) { H.say(touch ? 'Джойстик: газ, назад и руль' : 'W и S газ и тормоз, A и D руль, пробел ручник, H сигнал'); pitch = fp ? 0.02 : 0.2; } } if (at.areas) { const a = at.areas.find(q => q[1](P.x, P.z)); if (a && a[0] !== area) { area = a[0]; const e = $('#area'); e.textContent = area; e.classList.add('on'); clearTimeout(areaT); areaT = setTimeout(() => e.classList.remove('on'), 2600); } } if (mapOn() && at.name === 'yard') drawMe(P.x, P.z, head); if (at.home) at.showAll = ui.edit; ui.pics(); const n = Math.max(1, Math.ceil(dt / 0.02)); for (let i = 0; i < n; i++) step(dt / n); view(dt); if (at.panes) { outside(true); panes.step(at.panes, yardOf(), dt, sky, paneAt !== at); paneAt = at; } outside(at.name === 'yard'); if (at.name === 'yard') { at.live = !inCar(); const v = drive.v; at.folk.danger = v ? { x: v.x, z: v.z, vx: Math.cos(v.th) * v.v, vz: -Math.sin(v.th) * v.v } : null; } else if (places.yard) { places.yard.live = false; places.yard.folk.danger = null; } at.step(dt, camera, P, fp, sky); blob.position.set(P.x, ground(P.x, P.z, P.y + 0.1) + 0.012, P.z); blob.visible = !inCar(); renderer.render(at.scene, camera); }
function frame(now) { requestAnimationFrame(frame); if (window.__hold || away) return; const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; tick(dt); }
window.__room = { warp: weather, steer(y) { yaw = y; }, get drive() { return drive; }, yardOf, hit, renderer, sim: step, ui, S, H, arrange, hero0: () => head, sky, hour: h => { env.h = h; clock(0); }, get hours() { return env.h; }, env, SKY, choose, foot, options, city, ride, draw: () => renderer.render(at.scene, camera), go, setFp, places, get at() { return at; }, P, keys, tick, hero, get room() { return at; }, camera, use, jump, set: o => { if ('yaw' in o) yaw = o.yaw; if ('pitch' in o) pitch = o.pitch; if ('dist' in o) dist = o.dist; first = true; }, put: (x, z, h, y = 0) => { busy = from = null; vx = vz = vy = 0; air = false; P.set(x, y, z); head = h || 0; first = true; }, get air() { return air; }, get near() { return near && near.id; }, get lab() { return near && near.label; }, get busy() { return busy && busy.id; }, info: renderer.info, get dbg() { return { c: camera.position.toArray().map(v => +v.toFixed(2)), l: look.toArray().map(v => +v.toFixed(2)), near2, lift, yaw, pitch }; } };
yardOf(); if (APP && APP.start && STORES[APP.start]) { const k = APP.start; busy = null; go('store_' + k, 0, 0, STORES[k].d / 2 - 1.5, Math.PI, 0, true); back = [places.yard.uses.find(u => u.kind === k)].map(u => [u.x - 0.5, u.z])[0]; } $('#load').remove(); requestAnimationFrame(frame);
