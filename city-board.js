// Draws a ToDo board (the app's infinite canvas: cards, folder frames, stickies, text, shapes, pen, arrows) onto a 2D canvas,
// fitted to the canvas. Used as the texture of the whiteboard and computer screens in the city.
const FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';

function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function wrap(c, text, maxW, maxLines) {
  const words = String(text).split(/\s+/), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (c.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && cur) lines.push(cur);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    let l = lines[maxLines - 1]; while (l.length > 1 && c.measureText(l + '…').width > maxW) l = l.slice(0, -1); lines[maxLines - 1] = l + '…';
  }
  return lines.map(l => { while (l.length > 1 && c.measureText(l).width > maxW) l = l.slice(0, -1); return l; });
}
const ink = col => !col || col === 'ink' || String(col).startsWith('var') ? '#1f2328' : col;

export function drawBoardSnap(cv, snap, opt = {}) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  const dark = !!opt.dark;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = dark ? '#16181d' : '#fafaf7'; c.fillRect(0, 0, W, H);
  const head = Math.round(H * 0.085);
  // header
  c.fillStyle = dark ? '#1f2229' : '#ffffff'; c.fillRect(0, 0, W, head);
  c.fillStyle = dark ? '#2a2e37' : '#e6e6e1'; c.fillRect(0, head - 2, W, 2);
  c.fillStyle = dark ? '#e8eaf0' : '#1f2328'; c.font = `700 ${Math.round(head * 0.5)}px ${FONT}`; c.textBaseline = 'middle';
  c.fillText(snap.name || 'Board', head * 0.45, head / 2 + 1);
  if (opt.badge) { c.font = `600 ${Math.round(head * 0.36)}px ${FONT}`; c.fillStyle = '#8a8f98'; const t = opt.badge; c.fillText(t, W - c.measureText(t).width - head * 0.45, head / 2 + 1); }
  // dot grid
  c.fillStyle = dark ? '#2a2e37' : '#dcdcd6';
  const step = Math.max(14, Math.round(W / 46));
  for (let y = head + step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) c.fillRect(x - 1, y - 1, 2, 2);

  // layout in board coordinates
  c.font = `14px ${FONT}`;
  const cards = (snap.cards || []).map(k => { const lines = wrap(c, k.text, 172, 3); return { ...k, w: 220, h: 22 + lines.length * 19, lines }; });
  const items = [];
  const add = (x, y, w, h) => { if (isFinite(x) && isFinite(y)) items.push([x, y, x + (w || 0), y + (h || 0)]); };
  (snap.frames || []).forEach(f => add(f.x, f.y, f.w, f.h));
  cards.forEach(k => add(k.x, k.y, k.w, k.h));
  const shapes = snap.shapes || [];
  const boxOf = s => {
    if (s.type === 'pen' && s.pts && s.pts.length) { let a = 1e9, b = 1e9, cc = -1e9, d = -1e9; for (let i = 0; i < s.pts.length; i += 2) { a = Math.min(a, s.pts[i]); cc = Math.max(cc, s.pts[i]); b = Math.min(b, s.pts[i + 1]); d = Math.max(d, s.pts[i + 1]); } return [a, b, cc - a, d - b]; }
    if (s.type === 'text') return [s.x, s.y, Math.max(40, String(s.text || '').length * (s.size || 20) * 0.55), (s.size || 20) * 1.3];
    if (s.type === 'emoji') return [s.x, s.y, (s.size || 48) * 1.2, (s.size || 48) * 1.2];
    if (s.type === 'arrow') return null;
    return [s.x, s.y, s.w || 0, s.h || 0];
  };
  shapes.forEach(s => { const b = boxOf(s); if (b) add(...b); });
  if (!items.length) {
    c.fillStyle = '#8a8f98'; c.font = `600 ${Math.round(H * 0.06)}px ${FONT}`; c.textAlign = 'center';
    c.fillText(opt.empty || 'Empty board', W / 2, (H + head) / 2); c.textAlign = 'left';
    return;
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [a, b, cc, d] of items) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, cc); y1 = Math.max(y1, d); }
  const pad = W * 0.035, aw = W - pad * 2, ah = H - head - pad * 2;
  const k = Math.min(aw / Math.max(1, x1 - x0), ah / Math.max(1, y1 - y0), W / 700);
  const ox = pad + (aw - (x1 - x0) * k) / 2 - x0 * k, oy = head + pad + (ah - (y1 - y0) * k) / 2 - y0 * k;
  c.setTransform(k, 0, 0, k, ox, oy);
  const lw = 1 / k;

  // frames (subfolders)
  (snap.frames || []).forEach(f => {
    rr(c, f.x, f.y, f.w, f.h, 12); c.fillStyle = f.color + '1f'; c.fill(); c.lineWidth = 2; c.strokeStyle = f.color + '88'; c.stroke();
    c.fillStyle = f.color; c.font = `700 17px ${FONT}`; c.textBaseline = 'middle';
    c.fillText(wrap(c, f.name, f.w - 60, 1)[0] || '', f.x + 16, f.y + Math.min(28, f.h / 2));
    if (f.n) { c.font = `700 14px ${FONT}`; const t = String(f.n), tw = c.measureText(t).width; c.fillText(t, f.x + f.w - 16 - tw, f.y + Math.min(28, f.h / 2)); }
  });
  // low objects: stickies, shapes, pen
  const byId = {};
  cards.forEach(k2 => { byId[k2.id] = [k2.x, k2.y, k2.w, k2.h]; });
  shapes.forEach(s => { if (s.id) { const b = boxOf(s); if (b) byId[s.id] = b; } });
  const drawShape = s => {
    const col = ink(s.color);
    if (s.type === 'sticky') {
      c.save(); c.shadowColor = 'rgba(0,0,0,.12)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = s.bg || '#fff1a8'; c.fillRect(s.x, s.y, s.w, s.h); c.restore();
      c.fillStyle = '#2b2b2b'; c.font = `${s.size || 16}px ${FONT}`; c.textBaseline = 'top';
      wrap(c, s.text || '', s.w - 24, Math.max(1, Math.floor((s.h - 20) / ((s.size || 16) * 1.3)))).forEach((l, i) => c.fillText(l, s.x + 12, s.y + 12 + i * (s.size || 16) * 1.3));
    } else if (s.type === 'rect' || s.type === 'ellipse' || s.type === 'diamond') {
      c.beginPath();
      if (s.type === 'rect') rr(c, s.x, s.y, s.w, s.h, 6);
      else if (s.type === 'ellipse') c.ellipse(s.x + s.w / 2, s.y + s.h / 2, Math.abs(s.w / 2), Math.abs(s.h / 2), 0, 0, Math.PI * 2);
      else { c.moveTo(s.x + s.w / 2, s.y); c.lineTo(s.x + s.w, s.y + s.h / 2); c.lineTo(s.x + s.w / 2, s.y + s.h); c.lineTo(s.x, s.y + s.h / 2); c.closePath(); }
      if (s.fill) { c.globalAlpha = 0.22; c.fillStyle = col; c.fill(); c.globalAlpha = 1; }
      c.lineWidth = Math.max(s.sw || 2.5, lw * 1.5); c.strokeStyle = col; c.lineJoin = 'round'; c.stroke();
    } else if (s.type === 'pen' && s.pts && s.pts.length >= 2) {
      c.beginPath(); c.moveTo(s.pts[0], s.pts[1]); for (let i = 2; i < s.pts.length; i += 2) c.lineTo(s.pts[i], s.pts[i + 1]);
      c.globalAlpha = s.op || 1; c.lineWidth = Math.max(s.w || 3, lw * 1.5); c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1;
    } else if (s.type === 'arrow') {
      const cen = id => { const b = id && byId[id]; return b ? [b[0] + b[2] / 2, b[1] + b[3] / 2] : null; };
      const a = cen(s.from) || [s.x1, s.y1], b = cen(s.to) || [s.x2, s.y2];
      if (![...a, ...b].every(isFinite)) return;
      c.beginPath(); c.moveTo(a[0], a[1]);
      if (s.cx != null && isFinite(s.cx)) c.quadraticCurveTo(s.cx, s.cy, b[0], b[1]); else c.lineTo(b[0], b[1]);
      c.lineWidth = Math.max(s.sw || 2.5, lw * 1.5); c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
      const from = s.cx != null && isFinite(s.cx) ? [s.cx, s.cy] : a, ang = Math.atan2(b[1] - from[1], b[0] - from[0]), L = 14;
      if ((s.head || 'end') !== 'none') { c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - L * Math.cos(ang - 0.45), b[1] - L * Math.sin(ang - 0.45)); c.moveTo(b[0], b[1]); c.lineTo(b[0] - L * Math.cos(ang + 0.45), b[1] - L * Math.sin(ang + 0.45)); c.stroke(); }
    } else if (s.type === 'text') {
      c.fillStyle = col; c.font = `${s.size || 20}px ${FONT}`; c.textBaseline = 'top';
      String(s.text || '').split('\n').forEach((l, i) => c.fillText(l, s.x, s.y + i * (s.size || 20) * 1.3));
    } else if (s.type === 'emoji') {
      c.font = `${s.size || 48}px ${FONT}`; c.textBaseline = 'top'; c.fillText(s.emoji || '', s.x, s.y);
    }
  };
  shapes.filter(s => s.type === 'sticky').forEach(drawShape);
  shapes.filter(s => ['rect', 'ellipse', 'diamond', 'pen'].includes(s.type)).forEach(drawShape);
  // cards (tasks)
  cards.forEach(k2 => {
    c.save(); c.shadowColor = 'rgba(0,0,0,.08)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
    rr(c, k2.x, k2.y, k2.w, k2.h, 12); c.fillStyle = dark ? '#23262e' : '#ffffff'; c.fill(); c.restore();
    rr(c, k2.x, k2.y, k2.w, k2.h, 12); c.lineWidth = Math.max(1, lw); c.strokeStyle = dark ? '#343843' : '#e2e2dc'; c.stroke();
    if (k2.prio) { c.fillStyle = k2.prio; c.fillRect(k2.x, k2.y + 6, 3, k2.h - 12); }
    c.beginPath(); c.arc(k2.x + 20, k2.y + 20, 8, 0, Math.PI * 2); c.lineWidth = 1.6; c.strokeStyle = '#a3a7ae'; c.stroke();
    c.fillStyle = dark ? '#e8eaf0' : '#1f2328'; c.font = `14px ${FONT}`; c.textBaseline = 'middle';
    k2.lines.forEach((l, i) => c.fillText(l, k2.x + 38, k2.y + 20 + i * 19));
  });
  shapes.filter(s => s.type === 'arrow' || s.type === 'text' || s.type === 'emoji').forEach(drawShape);
  c.setTransform(1, 0, 0, 1, 0, 0);
}
