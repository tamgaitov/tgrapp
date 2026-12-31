// City map: a drawing of the same data the city is built from. At a bus stop it doubles as the list of stops.
import { heightAt } from './more.js';
import { S as OWN } from './state.js';
import { CAR } from './car.js';
const $ = s => document.querySelector(s), X0 = -76, Z0 = -500, W = 280, H = 576, S = 3; let base = null, on = false, me = null;
export const mapOn = () => on;
export function closeMap() { on = false; $('#map').classList.remove('on'); }
function draw(y) { const c = document.createElement('canvas'); c.width = W * S; c.height = H * S; const g = c.getContext('2d'), m = y.map, r = (q, col) => { g.fillStyle = col; g.fillRect((q[0] - X0) * S, (q[1] - Z0) * S, (q[2] - q[0]) * S, (q[3] - q[1]) * S); };
  g.fillStyle = '#4d5a38'; g.fillRect(0, 0, c.width, c.height); r([-66, -160, 29, -66], '#5d7340');
  for (let z = -492; z < -300; z += 2) for (let x = -52; x < 122; x += 2) { const h = heightAt(x, z); if (h > 0.4) { const s = Math.max(-1, Math.min(1, (heightAt(x + 2, z + 2) - h))) * 18, q = h * 1.6; r([x, z, x + 2.1, z + 2.1], `rgb(${92 + q - s | 0},${92 + q - s | 0},${70 + q - s | 0})`); } }
  for (const p of m.paths) r(p, '#a89a80'); for (const p of m.roads) r(p, '#3c3f46'); g.strokeStyle = '#3c3f46'; g.lineWidth = 5 * S; g.lineJoin = 'round'; g.beginPath(); m.line.forEach((p, i) => g[i ? 'lineTo' : 'moveTo']((p[0] - X0) * S, (p[1] - Z0) * S)); g.stroke();
  g.fillStyle = '#5a86b0'; for (const [x, z, a, b] of m.water) { g.beginPath(); g.ellipse((x - X0) * S, (z - Z0) * S, a * S, b * S, 0, 0, 7); g.fill(); } for (const b of m.builds) { r([b[0] - 0.6, b[1] - 0.6, b[2] + 0.6, b[3] + 0.6], '#2a2320'); r(b, '#c9b48e'); }
  if (m.wheel) { g.strokeStyle = '#e9a65a'; g.lineWidth = 5; g.beginPath(); g.arc((m.wheel[0] - X0) * S, (m.wheel[1] - Z0) * S, 8 * S, 0, 7); g.stroke(); } return c; }
const pos = (e, x, z) => { e.style.left = (x - X0) / W * 100 + '%'; e.style.top = (z - Z0) / H * 100 + '%'; };
export function drawMe(x, z, h) { pos(me, x, z); me.style.transform = `translate(-50%,-50%) rotate(${Math.PI - h}rad)`; }
export function openMap(y, at, stop, ride) { on = true; const s = $('#sheet'); if (!base) { base = draw(y); s.append(base); for (const [t, x, z] of [['Старый район', -2, -14], ['Парк', -18, -76], ['Средний район', -18, -204], ['Богатый район', 130, -231], ['Гора', 34, -420], ['Дом', 0, 21]]) { const e = document.createElement('b'); e.textContent = t; pos(e, x, z); s.append(e); } me = document.createElement('i'); s.append(me); }
  s.querySelectorAll('.mk').forEach(e => e.remove()); const mk = (t, x, z, c) => { const e = document.createElement('b'); e.className = 'mk ' + c; e.textContent = t; pos(e, x, z); s.append(e); }; for (const i in OWN.homes) mk('Мой дом', y.homes[i].at[0], y.homes[i].at[1], 'mh'); for (const c of OWN.cars) if (c.x !== undefined) mk(CAR[c.id].name, c.x, c.z, 'mc');
  drawMe(...at); const l = $('#stops'), bus = stop !== undefined; l.replaceChildren(); $('#maph').textContent = bus ? 'Автобус: куда едем?' : 'Карта'; if (bus) y.stops.forEach((q, i) => { const b = document.createElement('button'); b.textContent = q[0]; b.disabled = i === stop; b.addEventListener('click', () => ride(i)); l.append(b); }); $('#map').classList.add('on'); }
$('#mapx').addEventListener('click', closeMap);
