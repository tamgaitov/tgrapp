// Draws a board of the app (cards, folder tiles, the Daily week, stickies, pictures, text, shapes, pen, arrows) onto a 2D canvas so that it
// looks like the app's own Board page: same colours, sizes, dot grid, and the same part of the board you last looked at.
// Used as the picture on the whiteboard and the computer screens in the city.
const FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LIGHT = { bg: '#f6f5f2', el: '#ffffff', text: '#1a1b1e', dim: '#6b6d72', border: '#e4e2dd', accent: '#1d40c4', danger: '#d64545', dark: false };
const CHECK = 'M3.5 8.5L6.5 11.5L12.5 4.5';

const alpha = (hex, a) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim()); if (!m) return hex; const n = parseInt(m[1], 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function clip1(c, t, w) { if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
// the browser's own line breaking: words, and very long words cut anywhere
function lines(c, text, maxW) {
  const out = [];
  for (const par of String(text || '').split('\n')) {
    let cur = '';
    for (let w of par.split(/(?<=\s)/)) {
      if (c.measureText((cur + w).trimEnd()).width <= maxW) { cur += w; continue; }
      if (cur) out.push(cur.trimEnd()); cur = '';
      while (c.measureText(w.trimEnd()).width > maxW && w.length > 1) { let n = w.length - 1; while (n > 1 && c.measureText(w.slice(0, n)).width > maxW) n--; out.push(w.slice(0, n)); w = w.slice(n); }
      cur = w;
    }
    out.push(cur.trimEnd());
  }
  return out;
}

// pictures and icons load once and are kept; `done` is called when a new one is ready to be drawn
// the new City runs in a frame: the photos belong to the app around it
const FILES = () => { try { return window.TgrFiles || window.parent.TgrFiles || null; } catch (e) { return null; } }, fails = new Map();
const pics = new Map();
function pic(key, load, done) {
  let p = pics.get(key);
  if (!p) {
    p = { img: null, wait: new Set() }; pics.set(key, p);
    const finish = im => { p.img = im; const w = [...p.wait]; p.wait.clear(); if (im) w.forEach(f => f()); else { const k = (fails.get(key) || 0) + 1; fails.set(key, k); setTimeout(() => { pics.delete(key); if (k < 6) w.forEach(f => f()); }, 4000 * k); } };   // a picture that failed (not synced yet) is tried again later
    Promise.resolve().then(load).then(u => new Promise((ok, no) => { if (!u) return ok(null); const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; }))
      .then(im => {
        if (!im) return finish(null);
        const s = Math.min(1, 1024 / Math.max(im.naturalWidth || 1, im.naturalHeight || 1)); if (s === 1) return finish(im);
        const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); finish(cv);   // a smaller copy, so photos don't eat memory
      }).catch(() => finish(null));
  }
  if (!p.img && done) p.wait.add(done);
  return p.img;
}

export function drawBoardSnap(cv, snap, opt = {}) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, T = { ...LIGHT, ...(snap.theme || {}) }, again = opt.again;
  const ink = col => !col || col === 'ink' || String(col).startsWith('var') ? T.text : col;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.textAlign = 'left';
  c.fillStyle = T.el; c.fillRect(0, 0, W, H);

  // ---- sizes, as the app's CSS makes them
  const cardOf = k => {
    c.font = `14px ${FONT}`; const ls = lines(c, k.text, 220 - 2 - 22 - 27 - (k.prio ? 2 : 0));
    c.font = `11px ${FONT}`; let x = 0, rows = k.meta && k.meta.length ? 1 : 0;
    const chips = (k.meta || []).map(m => { const w = Math.min(170, c.measureText(m.t).width + 14 + (m.dot ? 11 : 0)); if (x && x + w > 169) { x = 0; rows++; } const o = { ...m, x, row: rows - 1, w }; x += w + 5; return o; });
    return { ...k, w: 220, ls, chips, h: Math.max(18, ls.length * 19.3 + (rows ? 5 + rows * 23 - 5 : 24)) + 21 };
  };
  const cards = (snap.cards || []).map(cardOf);
  const frames = (snap.frames || []).map(f => { c.font = `700 14.5px ${FONT}`; const tw = c.measureText(f.name || '').width; return { ...f, tw, w: Math.max(170, Math.min(280, 31 + 29 + tw + (f.n ? 31 : 0))), h: 56 }; });
  let daily = null;
  if (snap.daily) {
    const cols = DAYS.map((_, i) => { let y = 36; const list = (snap.daily.cols[i] || []).map(k => { const q = cardOf(k); q.dy = y; y += q.h + 6; return q; }); return { list, h: Math.max(120, y) }; });
    daily = { ...snap.daily, cols, w: 7 * 228 + 6 * 8 + 23, h: 44 + Math.max(...cols.map(q => q.h)) + 13 };
  }
  const shapes = snap.shapes || [], byId = {};
  cards.forEach(k => { byId[k.id] = k; });
  const boxOf = s => {
    if (s.type === 'pen') { if (!s.pts || !s.pts.length) return null; let a = 1e9, b = 1e9, q = -1e9, d = -1e9; for (let i = 0; i < s.pts.length; i += 2) { a = Math.min(a, s.pts[i]); q = Math.max(q, s.pts[i]); b = Math.min(b, s.pts[i + 1]); d = Math.max(d, s.pts[i + 1]); } return { x: a, y: b, w: q - a, h: d - b }; }
    if (s.type === 'text') { const z = s.size || 20; c.font = `600 ${z}px ${FONT}`; const ls = String(s.text || '').split('\n'); return { x: s.x, y: s.y, w: Math.max(...ls.map(l => c.measureText(l).width)) + 8, h: ls.length * z * 1.25 + 4 }; }
    if (s.type === 'emoji') { const z = s.size || 48; return { x: s.x, y: s.y, w: z * 1.25, h: z }; }
    if (s.type === 'arrow') return null;
    return { x: s.x, y: s.y, w: s.w || 0, h: s.h || 0 };
  };
  shapes.forEach(s => { const b = boxOf(s); if (b && s.id && s.type !== 'pen') byId[s.id] = b; });
  const edge = (r, tx, ty) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2, dx = tx - cx, dy = ty - cy; if (!dx && !dy) return [cx, cy]; const k = Math.min(1, dx ? (r.w / 2 + 6) / Math.abs(dx) : 1e9, dy ? (r.h / 2 + 6) / Math.abs(dy) : 1e9); return [cx + dx * k, cy + dy * k]; };
  const arrow = s => {
    const ra = s.from && byId[s.from], rb = s.to && byId[s.to], m = r => [r.x + r.w / 2, r.y + r.h / 2], a = ra ? m(ra) : [s.x1, s.y1], b = rb ? m(rb) : [s.x2, s.y2];
    if (![...a, ...b].every(v => isFinite(v))) return null;
    let q = null; if (s.curve) { const dx = b[0] - a[0], dy = b[1] - a[1]; q = [(a[0] + b[0]) / 2 - dy * 0.25, (a[1] + b[1]) / 2 + dx * 0.25]; }
    return { a: ra ? edge(ra, ...(q || b)) : a, b: rb ? edge(rb, ...(q || a)) : b, q };
  };

  // ---- which part of the board to show: what the app showed last; everything, if there is nothing to see there
  const all = [...frames, ...cards, ...(daily ? [daily] : []), ...shapes.map(boxOf).filter(Boolean)].filter(b => isFinite(b.x) && isFinite(b.y));
  shapes.forEach(s => { if (s.type === 'arrow') { const q = arrow(s); if (q) all.push({ x: Math.min(q.a[0], q.b[0]), y: Math.min(q.a[1], q.b[1]), w: Math.abs(q.a[0] - q.b[0]), h: Math.abs(q.a[1] - q.b[1]) }); } });
  const v = snap.view; let z, ox, oy;
  if (v && v.w > 50 && v.h > 50 && v.z > 0) {
    const k = Math.min(W / v.w, H / v.h); z = v.z * k; ox = v.x * k + (W - v.w * k) / 2; oy = v.y * k + (H - v.h * k) / 2;
    const seen = all.filter(b => b.x * z + ox < W - 20 && (b.x + b.w) * z + ox > 20 && b.y * z + oy < H - 20 && (b.y + b.h) * z + oy > 20).length;
    if (!seen) z = 0;
  }
  if (!z && all.length) {
    const x0 = Math.min(...all.map(b => b.x)), y0 = Math.min(...all.map(b => b.y)), x1 = Math.max(...all.map(b => b.x + b.w)), y1 = Math.max(...all.map(b => b.y + b.h)), pad = W * 0.03;
    z = Math.min((W - pad * 2) / Math.max(1, x1 - x0), (H - pad * 2) / Math.max(1, y1 - y0), 1.2 * W / 1100); ox = (W - (x1 - x0) * z) / 2 - x0 * z; oy = (H - (y1 - y0) * z) / 2 - y0 * z;
  }
  if (!z) { z = W / 1100; ox = oy = 40 * z; }

  // ---- dot grid
  { const st = 24 * z; if (st > 5) { c.fillStyle = T.border; const r = Math.max(0.8, 1.3 * W / 1100), x0 = ((ox + st / 2) % st + st) % st, y0 = ((oy + st / 2) % st + st) % st; for (let y = y0; y < H; y += st) for (let x = x0; x < W; x += st) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } } }
  if (!all.length) { c.fillStyle = T.dim; c.font = `600 ${Math.round(H * 0.055)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(opt.empty || 'Empty board', W / 2, H / 2); c.textAlign = 'left'; return; }

  c.setTransform(z, 0, 0, z, ox, oy); c.textBaseline = 'middle';
  const shadow = (a, b, y) => { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = b * z; c.shadowOffsetY = y * z; }, plain = () => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; };
  const icon = (svg, col, x, y, size) => { if (!svg) return; const s = svg.replace(/currentColor/g, col), s2 = /xmlns=/.test(s) ? s : s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), im = pic('i' + s2, () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s2), again); if (im) c.drawImage(im, x, y, size, size); };

  // folder tiles
  frames.forEach(f => {
    rr(c, f.x + 0.75, f.y + 0.75, f.w - 1.5, f.h - 1.5, 13.3); c.fillStyle = alpha(f.color, 0.1); c.fill(); c.lineWidth = 1.5; c.strokeStyle = alpha(f.color, 0.4); c.stroke();
    icon(f.icon, f.color, f.x + 15.5, f.y + 18, 20);
    c.fillStyle = f.color; c.font = `700 14.5px ${FONT}`; c.fillText(clip1(c, f.name || '', f.w - 60 - (f.n ? 31 : 0) + 1), f.x + 44.5, f.y + 29);
    if (f.n) { c.font = `700 12px ${FONT}`; const t = String(f.n), tw = Math.max(22, c.measureText(t).width + 12); rr(c, f.x + f.w - 15.5 - tw, f.y + 17, tw, 22, 11); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(t, f.x + f.w - 15.5 - tw / 2, f.y + 28.6); c.textAlign = 'left'; }
  });
  const card = (k, x, y) => {
    c.globalAlpha = k.done ? 0.62 : 1;
    shadow(0.1, 12, 3); rr(c, x, y, k.w, k.h, 12); c.fillStyle = T.bg; c.fill(); plain();
    rr(c, x + 0.5, y + 0.5, k.w - 1, k.h - 1, 11.5); c.lineWidth = 1; c.strokeStyle = T.border; c.stroke();
    if (k.prio) { c.save(); rr(c, x, y, k.w, k.h, 12); c.clip(); c.fillStyle = k.prio; c.fillRect(x, y, 3, k.h); c.restore(); }
    const L = x + (k.prio ? 13 : 11);
    rr(c, L + 0.8, y + 12.8, 16.4, 16.4, 5.5); if (k.done) { c.fillStyle = '#33c27a'; c.fill(); c.save(); c.translate(L + 3, y + 15); c.scale(0.75, 0.75); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(CHECK)); c.restore(); } else { c.lineWidth = 1.6; c.strokeStyle = T.dim; c.stroke(); }
    c.fillStyle = k.done ? T.dim : T.text; c.font = `14px ${FONT}`;
    k.ls.forEach((l, i) => { const ty = y + 21 + i * 19.3; c.fillText(l, L + 27, ty); if (k.done) c.fillRect(L + 27, ty, c.measureText(l).width, 1.1); });
    c.font = `11px ${FONT}`; const my = y + 11 + k.ls.length * 19.3 + 5;
    k.chips.forEach(m => { const mx = L + 27 + m.x, yy = my + m.row * 23, col = m.color || T.dim; rr(c, mx + 0.5, yy + 0.5, m.w - 1, 17, 5.5); c.fillStyle = T.el; c.fill(); c.lineWidth = 1; c.strokeStyle = m.color ? alpha(m.color, 0.45) : T.border; c.stroke(); let tx = mx + 7; if (m.dot) { c.fillStyle = col; c.beginPath(); c.arc(tx + 3.5, yy + 9, 3.5, 0, 7); c.fill(); tx += 11; } c.fillStyle = col; c.fillText(clip1(c, m.t, m.w - 12), tx, yy + 9.4); });
    c.globalAlpha = 1;
  };
  if (daily) {
    const { x, y } = daily; rr(c, x + 0.75, y + 0.75, daily.w - 1.5, daily.h - 1.5, 15.3); c.fillStyle = alpha(T.accent, 0.06); c.fill(); c.lineWidth = 1.5; c.strokeStyle = alpha(T.accent, 0.45); c.stroke();
    icon('<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10H20.5M8 3V7M16 3V7"/></svg>', T.accent, x + 15, y + 14, 17);
    c.fillStyle = T.accent; c.font = `700 15px ${FONT}`; c.fillText('Daily', x + 40, y + 23.5); if (daily.open) { const w = c.measureText('Daily').width; c.globalAlpha = 0.7; c.font = `600 11.5px ${FONT}`; c.fillText(String(daily.open), x + 48 + w, y + 24); c.globalAlpha = 1; }
   
    daily.cols.forEach((q, i) => {
      const cx = x + 11.5 + i * 236, cy = y + 45.5, today = i === daily.today; rr(c, cx, cy, 228, q.h, 12); c.fillStyle = today ? alpha(T.accent, 0.13) : 'rgba(127,127,127,.06)'; c.fill();
      c.fillStyle = today ? T.accent : T.dim; c.font = `700 12.5px ${FONT}`; c.fillText(DAYS[i], cx + 10, cy + 15.5); const w = c.measureText(DAYS[i]).width; c.globalAlpha = 0.75; c.font = `500 12.5px ${FONT}`; c.fillText(String(daily.dates[i]), cx + 16 + w, cy + 15.5);
      if (q.list.length) { const left = q.list.filter(k => !k.done).length, t = left ? String(left) : '✓'; c.globalAlpha = 0.7; c.font = `600 11px ${FONT}`; c.fillText(t, cx + 218 - c.measureText(t).width, cy + 15.5); } c.globalAlpha = 1;
      q.list.forEach(k => card(k, cx + 4, cy + k.dy));
    });
  }
  // stickies and pictures lie under the cards
  shapes.forEach(s => {
    if (s.type === 'sticky') {
      shadow(0.14, 16, 6); rr(c, s.x, s.y, s.w, s.h, 6); c.fillStyle = s.bg || '#fff1a8'; c.fill(); plain();
      c.save(); rr(c, s.x, s.y, s.w, s.h, 6); c.clip(); const sz = s.size || 16; c.fillStyle = '#1a1b1e'; c.font = `500 ${sz}px ${FONT}`; lines(c, s.text, s.w - 28).forEach((l, i) => c.fillText(l, s.x + 14, s.y + 14 + (i + 0.5) * sz * 1.35)); c.restore();
    } else if (s.type === 'image') {
      const im = pic('f' + s.fid, () => FILES() && FILES().url(s.fid), again), k = s.crop || { x: 0, y: 0, w: 1, h: 1 };
      c.save(); c.translate(s.x + s.w / 2, s.y + s.h / 2); if (s.rot) c.rotate(s.rot * Math.PI / 180);
      if (s.shape === 'circle') { c.beginPath(); c.ellipse(0, 0, s.w / 2, s.h / 2, 0, 0, 7); } else rr(c, -s.w / 2, -s.h / 2, s.w, s.h, s.shape === 'round' ? Math.min(s.w, s.h) * 0.12 : 0);
      c.clip(); if (im) c.drawImage(im, k.x * im.width, k.y * im.height, k.w * im.width, k.h * im.height, -s.w / 2, -s.h / 2, s.w, s.h); else { c.fillStyle = 'rgba(127,127,127,.12)'; c.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); }
      c.restore();
    }
  });
  cards.forEach(k => card(k, k.x, k.y));
  // shapes, pen and arrows, then text and emoji
  c.lineCap = c.lineJoin = 'round';
  shapes.forEach(s => {
    const col = ink(s.color);
    if (s.type === 'rect' || s.type === 'ellipse' || s.type === 'diamond') {
      c.beginPath(); if (s.type === 'rect') rr(c, s.x, s.y, s.w, s.h, 6); else if (s.type === 'ellipse') c.ellipse(s.x + s.w / 2, s.y + s.h / 2, Math.abs(s.w / 2), Math.abs(s.h / 2), 0, 0, 7);
      else { c.moveTo(s.x + s.w / 2, s.y); c.lineTo(s.x + s.w, s.y + s.h / 2); c.lineTo(s.x + s.w / 2, s.y + s.h); c.lineTo(s.x, s.y + s.h / 2); c.closePath(); }
      if (s.fill) { c.globalAlpha = 0.22; c.fillStyle = col; c.fill(); c.globalAlpha = 1; } c.lineWidth = s.sw || 2.5; c.strokeStyle = col; c.stroke();
    } else if (s.type === 'pen' && s.pts && s.pts.length >= 2) {
      const p = s.pts, n = p.length / 2, P = i => { i = Math.max(0, Math.min(n - 1, i)); return [p[i * 2], p[i * 2 + 1]]; };
      c.beginPath(); c.moveTo(p[0], p[1]); if (n === 1) c.lineTo(p[0] + 0.01, p[1]);
      for (let i = 0; i < n - 1; i++) { const [x0, y0] = P(i - 1), [x1, y1] = P(i), [x2, y2] = P(i + 1), [x3, y3] = P(i + 2); c.bezierCurveTo(x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6, x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6, x2, y2); }
      c.globalAlpha = s.op || 1; c.lineWidth = s.w || 3; c.strokeStyle = col; c.stroke(); c.globalAlpha = 1;
    } else if (s.type === 'arrow') {
      const q = arrow(s); if (!q) return; const w = s.w || 2.6; c.lineWidth = w; c.strokeStyle = col;
      c.beginPath(); c.moveTo(...q.a); if (q.q) c.quadraticCurveTo(...q.q, ...q.b); else c.lineTo(...q.b); if (s.dash) c.setLineDash([w * 3, w * 2.5]); c.stroke(); c.setLineDash([]);
      const head = ([x, y], [fx, fy]) => { const an = Math.atan2(y - fy, x - fx), L = 10 + w * 1.6; c.beginPath(); c.moveTo(x - L * Math.cos(an - 0.45), y - L * Math.sin(an - 0.45)); c.lineTo(x, y); c.lineTo(x - L * Math.cos(an + 0.45), y - L * Math.sin(an + 0.45)); c.stroke(); }, hd = s.head || 'end';
      if (hd === 'end' || hd === 'both') head(q.b, q.q || q.a); if (hd === 'both') head(q.a, q.q || q.b);
    }
  });
  shapes.forEach(s => {
    if (s.type === 'text') { const sz = s.size || 20; c.fillStyle = ink(s.color); c.font = `600 ${sz}px ${FONT}`; String(s.text || '').split('\n').forEach((l, i) => c.fillText(l, s.x + 4, s.y + 2 + (i + 0.5) * sz * 1.25)); }
    else if (s.type === 'emoji') { const sz = s.size || 48; c.fillStyle = '#000'; c.font = `${sz}px ${FONT}`; c.fillText(s.emoji || '', s.x, s.y + sz * 0.53); }
  });
  c.setTransform(1, 0, 0, 1, 0, 0);
}
