// Snow over the whole app, on any theme: it piles up at the bottom of the screen, and you can roll snowballs out of the drift.
// Drag through the drift to roll a ball (the longer, the bigger), let go in motion to throw it, let go gently to leave it there.
// Put a ball gently on top of another one to stack them: three in a stack become a snowman.
// The canvas never takes clicks: plain taps go to the app under the snow. The snowflake button in the top bar turns it on and off.
(function () {
  const KEY = 'tgr_snow', STEP = 4, GRAVITY = 1500, MAX_R = 34, MAX_BALLS = 14;
  const topbar = document.getElementById('topbar'), content = document.getElementById('content');
  if (!topbar || !content) return;

  const st = document.createElement('style');
  st.textContent = `
  #snow { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 900; pointer-events: none; display: none; }
  body.snow-on #snow { display: block; }
  body.snow-on.city-app #snow { display: none; }
  /* room to scroll the last rows out from under the drift */
  body.snow-on:not(.city-app) #content:not(.bd-on) > .page-wrap { height: max-content; min-height: 100%; padding-bottom: 110px; }
  body.snow-on:not(.city-app) #sidebar-list { padding-bottom: 110px; }
  body.snow-hold, body.snow-hold * { cursor: grabbing !important; user-select: none !important; -webkit-user-select: none !important; }
  #snow-btn { color: var(--text-dim); }
  #snow-btn:hover { background: var(--accent-soft); color: var(--accent); }
  #snow-btn[aria-pressed="true"] { color: var(--accent); }
  #snow-probe { position: fixed; bottom: 0; width: 0; height: env(safe-area-inset-bottom, 0px); visibility: hidden; pointer-events: none; }`;
  document.head.appendChild(st);

  const cv = document.createElement('canvas'); cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true');
  const probe = document.createElement('div'); probe.id = 'snow-probe';
  document.body.append(cv, probe);
  const g = cv.getContext('2d');

  const btn = document.createElement('button');
  btn.className = 'icon-btn'; btn.id = 'snow-btn'; btn.type = 'button';
  btn.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5V21.5M3.8 7.25L20.2 16.75M20.2 7.25L3.8 16.75M9.5 4L12 6.5L14.5 4M9.5 20L12 17.5L14.5 20M3.7 10.6L7.1 9.7L6.2 6.3M20.3 13.4L16.9 14.3L17.8 17.7M20.3 10.6L16.9 9.7L17.8 6.3M3.7 13.4L7.1 14.3L6.2 17.7"/></svg>';
  topbar.insertBefore(btn, document.getElementById('sync-btn'));

  let on = false, raf = 0, last = 0;
  let W = 0, H = 0, base = 0;          // base: the iPhone home indicator strip, always filled
  let drift = new Float32Array(0);     // snow height per column
  let flakes = [], bits = [], balls = [];
  let held = null, cand = null, eatClick = 0, wind = 0, light = false;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const col = x => Math.max(0, Math.min(drift.length - 1, Math.round(x / STEP)));
  const surface = x => H - base - drift[col(x)];
  // the board has its own tools at the bottom, so only a thin layer there
  const cap = () => (content.classList.contains('bd-on') ? 12 : Math.min(84, H * 0.11));

  function readTheme() {
    const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
    light = !!m && 0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2] > 140;
  }
  function newFlake(y) {
    const z = Math.random();           // depth: far ones are smaller, slower, fainter
    return { x: rnd(-20, W + 20), y, r: 1 + z * 2.2, v: 32 + z * 50, a: 0.4 + z * 0.55, p: rnd(0, 6.28), s: rnd(0.4, 1.2) };
  }
  function resize() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    base = probe.offsetHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.ceil(w / STEP) + 1, old = drift;
    drift = new Float32Array(n);
    for (let i = 0; i < n; i++) drift[i] = old.length ? old[Math.min(old.length - 1, Math.round(i * old.length / n))] : 13 + Math.sin(i * 0.05) * 3 + Math.sin(i * 0.13) * 1.5;
    const count = Math.round(Math.max(40, Math.min(150, w * h / 11000)));
    if (W) flakes.forEach(f => { f.x *= w / W; f.y *= h / H; });
    W = w; H = h;
    while (flakes.length < count) flakes.push(newFlake(rnd(-H * 0.2, H)));
    flakes.length = count;
  }

  // add (area > 0) or scoop (area < 0) snow around x; returns how much was really moved
  function shift(x, area, spread) {
    const c = Math.round(x / STEP), k = Math.max(1, Math.round(spread / STEP));
    let sum = 0, moved = 0;
    for (let i = -k; i <= k; i++) sum += 1 - Math.abs(i) / (k + 1);
    for (let i = -k; i <= k; i++) {
      const j = c + i; if (j < 0 || j >= drift.length) continue;
      const was = drift[j];
      drift[j] = Math.max(0, was + area / STEP * (1 - Math.abs(i) / (k + 1)) / sum);
      moved += (drift[j] - was) * STEP;
    }
    return Math.abs(moved);
  }
  function settle(dt) {
    const top = cap(), slope = STEP * 0.65, soft = Math.min(0.2, dt * 0.25);
    for (let i = 1; i < drift.length; i++) {
      const d = drift[i] - drift[i - 1], ad = Math.abs(d);
      const m = ad > slope ? (ad - slope) * 0.25 : ad * soft * 0.1;
      const s = d > 0 ? m : -m;
      drift[i] -= s; drift[i - 1] += s;
    }
    for (let i = 0; i < drift.length; i++) if (drift[i] > top) drift[i] += (top - drift[i]) * Math.min(1, dt * 1.5);
  }

  const area = r => Math.PI * r * r;
  // ---------- stacks: b.on is the ball under this one ----------
  const above = b => balls.find(o => o.on === b);
  const level = b => { let n = 0; while (b.on) { b = b.on; n++; } return n; };
  const topOf = b => { for (let o = above(b); o; o = above(b)) b = o; return b; };
  function letGo(b) {   // whatever stood on this ball drops down softly
    const o = above(b); b.on = null;
    if (o) { o.on = null; o.rest = false; o.gentle = true; o.vx = o.vy = 0; letGo(o); }
  }
  function puff(x, y, r, n, area) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28), v = rnd(40, 170);
      bits.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, r: rnd(1, 2.6), area: area / n, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 });
    }
  }
  function stack(b, low) {
    // each ball is a bit smaller than the one under it, the extra snow crumbles off
    const r = Math.min(b.r, low.r * 0.8);
    puff(b.x, b.y, r, 8, area(b.r) - area(r));
    Object.assign(b, { r, on: low, rest: true, gentle: false, vx: 0, vy: 0 });
    if (level(b) === 2) puff(b.x, b.y, r * 1.2, 26, 0);
  }

  function burst(b, nx, ny) {
    letGo(b);
    balls = balls.filter(x => x !== b);
    const n = Math.round(10 + b.r * 1.3), each = area(b.r) / n, sp = Math.min(520, Math.hypot(b.vx, b.vy) * 0.45 + 90);
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28), v = rnd(0.2, 1) * sp;
      bits.push({ x: b.x + Math.cos(a) * b.r * 0.6, y: b.y + Math.sin(a) * b.r * 0.6, r: rnd(1.2, 1.5 + b.r * 0.13), area: each,
        vx: Math.cos(a) * v + nx * sp * 0.7 + b.vx * 0.15, vy: Math.sin(a) * v + ny * sp * 0.7 });
    }
  }

  function step(dt, t) {
    wind = Math.sin(t * 0.13) * 14 + Math.sin(t * 0.037) * 10;
    const top = cap();
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.v * dt; f.x += (wind * f.a + Math.sin(t * f.s + f.p) * 12) * dt;
      if (f.x < -24) f.x = W + 20; else if (f.x > W + 24) f.x = -20;
      if (f.y >= surface(f.x)) {
        const room = 1 - drift[col(f.x)] / top;
        if (room > 0) shift(f.x, 30 * f.r * room, 18);
        flakes[i] = newFlake(rnd(-40, -5));
      }
    }
    bits = bits.filter(p => {
      p.vy += GRAVITY * 0.7 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 0 || p.x > W) { p.x = Math.max(0, Math.min(W, p.x)); p.vx *= -0.2; }
      if (p.vy > 0 && p.y >= surface(p.x)) { shift(p.x, p.area, 14); return false; }
      return true;
    });
    if (held) {
      const b = held, k = Math.min(1, dt * 28), ox = b.x, oy = b.y;
      b.x += (b.tx - b.x) * k; b.y += (Math.min(b.ty, H - base - b.r * 0.5) - b.y) * k;
      const dist = Math.hypot(b.x - ox, b.y - oy);
      if (dist > 0.3 && b.r < MAX_R && b.y + b.r > surface(b.x)) {
        const got = shift(b.x, -Math.min(dist * b.r * 0.3, 260), b.r);
        b.r = Math.min(MAX_R, Math.sqrt((area(b.r) + got) / Math.PI));
      }
    }
    for (const b of balls.slice()) {
      if (b === held || !balls.includes(b)) continue;
      if (b.on) {
        const k = Math.min(1, dt * 16);
        b.x += (b.on.x - b.x) * k; b.y += (b.on.y - (b.on.r + b.r) * 0.8 - b.y) * k; continue;
      }
      if (b.rest) { b.x = Math.max(b.r, Math.min(W - b.r, b.x)); b.y += (surface(b.x) - b.r * 0.7 - b.y) * Math.min(1, dt * 10); continue; }
      b.vy += GRAVITY * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const hit = balls.find(o => o !== b && o !== held && Math.hypot(o.x - b.x, o.y - b.y) < (o.r + b.r) * 0.9);
      if (hit && b.gentle) {
        const low = topOf(hit);
        if (low === b) continue;
        if (b.y < low.y && level(low) < 2) stack(b, low);
        else if (b.y < hit.y - hit.r * 0.5) burst(b, 0, -0.4);   // the snowman is finished, a fourth ball falls apart
        else {   // put down next to it: move aside
          const side = b.x < hit.x ? -1 : 1, x = hit.x + side * (hit.r + b.r);
          b.x = x < b.r || x > W - b.r ? hit.x - side * (hit.r + b.r) : x;
        }
        continue;
      }
      if (hit) { burst(hit, 0, -0.4); burst(b, 0, -0.4); continue; }
      if (b.x < b.r) { b.x = b.r; burst(b, 1, 0); }
      else if (b.x > W - b.r) { b.x = W - b.r; burst(b, -1, 0); }
      else if (b.y < b.r && b.vy < 0) { b.y = b.r; burst(b, 0, 0.6); }
      else if (b.vy > 0 && b.y + b.r * 0.7 >= surface(b.x)) {
        if (b.gentle) { b.rest = true; b.vx = b.vy = 0; }
        else { shift(b.x, -area(b.r) * 0.3, b.r * 1.3); burst(b, 0, -1); }
      }
    }
    settle(dt);
  }

  function dress(low, mid, head) {
    const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); };
    const r = head.r, x = head.x, y = head.y, m = mid.r;
    g.lineCap = g.lineJoin = 'round';
    // twig arms
    g.strokeStyle = '#8a5a33'; g.lineWidth = Math.max(1.5, m * 0.1);
    for (const s of [-1, 1]) {
      const ax = mid.x + s * m * 0.85, ay = mid.y - m * 0.15, bx = mid.x + s * m * 2, by = mid.y - m * 0.85;
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by);
      g.moveTo(mid.x + s * m * 1.65, mid.y - m * 0.635); g.lineTo(mid.x + s * m * 1.7, mid.y - m * 1.1); g.stroke();
    }
    // coal buttons
    for (const k of [-0.1, 0.35]) dot(mid.x, mid.y + m * k, m * 0.09, '#2b2d33');
    dot(low.x, low.y - low.r * 0.35, m * 0.09, '#2b2d33');
    // scarf
    const ny = y + r * 0.82;
    g.strokeStyle = '#d23b3b'; g.lineWidth = r * 0.36;
    g.beginPath(); g.moveTo(x - r * 0.62, ny); g.quadraticCurveTo(x, ny + r * 0.32, x + r * 0.62, ny); g.stroke();
    g.beginPath(); g.moveTo(x + r * 0.42, ny + r * 0.12); g.lineTo(x + r * 0.56, ny + r * 0.85); g.stroke();
    // face
    dot(x - r * 0.33, y - r * 0.25, r * 0.11, '#2b2d33'); dot(x + r * 0.33, y - r * 0.25, r * 0.11, '#2b2d33');
    g.strokeStyle = '#2b2d33'; g.lineWidth = Math.max(1, r * 0.08);
    g.beginPath(); g.arc(x, y + r * 0.08, r * 0.42, 0.5, 2.64); g.stroke();
    g.fillStyle = '#f08a2c'; g.beginPath(); g.moveTo(x, y - r * 0.1); g.lineTo(x + r * 0.75, y + r * 0.08); g.lineTo(x, y + r * 0.16); g.closePath(); g.fill();
    // bucket hat
    g.fillStyle = '#5c78a8'; g.beginPath(); g.moveTo(x - r * 0.62, y - r * 0.66); g.lineTo(x - r * 0.44, y - r * 1.5); g.lineTo(x + r * 0.44, y - r * 1.5); g.lineTo(x + r * 0.62, y - r * 0.66); g.closePath(); g.fill();
    g.strokeStyle = '#3f5780'; g.lineWidth = r * 0.14; g.beginPath(); g.moveTo(x - r * 0.68, y - r * 0.64); g.lineTo(x + r * 0.68, y - r * 0.64); g.stroke();
  }

  function draw() {
    g.clearRect(0, 0, W, H);
    // plain white would vanish on a light page, so there the snow gets a cold blue tone
    g.fillStyle = light ? '#9db4d8' : '#ffffff';
    for (const f of flakes) { g.globalAlpha = f.a; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.29); g.fill(); }
    g.globalAlpha = 1;

    const yAt = i => H - base - drift[i];
    g.beginPath(); g.moveTo(0, yAt(0));
    for (let i = 1; i < drift.length; i++) g.lineTo(i * STEP, yAt(i));
    const edge = new Path2D(); edge.moveTo(0, yAt(0));
    for (let i = 1; i < drift.length; i++) edge.lineTo(i * STEP, yAt(i));
    g.lineTo(W + STEP, H); g.lineTo(0, H); g.closePath();
    const gr = g.createLinearGradient(0, H - base - cap(), 0, H);
    gr.addColorStop(0, light ? 'rgba(247,250,255,.95)' : 'rgba(255,255,255,.95)');
    gr.addColorStop(1, light ? 'rgba(200,215,238,.95)' : 'rgba(196,212,236,.92)');
    g.fillStyle = gr; g.fill();
    g.strokeStyle = light ? '#b3c5e2' : '#ffffff'; g.lineWidth = 1.5; g.stroke(edge);

    for (const b of balls.slice().sort((a, z) => level(a) - level(z))) {
      const s = g.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.1, b.x, b.y, b.r);
      s.addColorStop(0, '#ffffff'); s.addColorStop(0.6, light ? '#e9f0fb' : '#eef3fb'); s.addColorStop(1, light ? '#a9bfe0' : '#b9cae6');
      g.fillStyle = s; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.29); g.fill();
    }
    for (const b of balls) if (level(b) === 2) dress(b.on.on, b.on, b);
    g.fillStyle = light ? '#c3d2ea' : '#ffffff';
    for (const p of bits) { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (dt <= 0 || document.getElementById('city')) return;   // the City game has the whole screen
    step(dt, now / 1000); draw();
  }

  // ---------- snowballs ----------
  function canGrab(e) {
    const t = e.target;
    if (!(t instanceof Element) || !(t === document.body || t === document.documentElement || t.closest('#main, #sidebar'))) return false;
    if (document.getElementById('city') || content.classList.contains('bd-on')) return false;
    if (t.closest('input, textarea, select, [contenteditable="true"]')) return false;
    if (e.pointerType === 'mouse') {
      if (t.closest('[draggable="true"], .tree-row')) return false;   // these have their own drag
      const r = t.getBoundingClientRect();
      if (t.scrollHeight > t.clientHeight && e.clientX > r.left + t.clientLeft + t.clientWidth) return false;   // scrollbar
    }
    return true;
  }
  function onDown(e) {
    if (held || !e.isPrimary || e.button !== 0) return;
    cand = null; eatClick = 0;
    if (!canGrab(e)) return;
    const x = e.clientX, y = e.clientY, pad = e.pointerType === 'mouse' ? 8 : 18;
    const far = b => Math.hypot(b.x - x, b.y - y) - b.r;
    const ball = balls.filter(b => far(b) < pad).sort((a, b) => far(a) - far(b))[0];
    if (ball || y > surface(x) - pad) cand = { id: e.pointerId, x, y, ball, at: performance.now(), touch: e.pointerType !== 'mouse' };
  }
  function onMove(e) {
    if (cand && e.pointerId === cand.id && Math.hypot(e.clientX - cand.x, e.clientY - cand.y) > 6) {
      const c = cand; cand = null;
      if (c.touch && performance.now() - c.at > 350) return;   // a long press belongs to the app
      let b = c.ball && balls.includes(c.ball) ? c.ball : null;
      if (!b) {
        const got = shift(c.x, -area(9), 16);
        if (balls.length >= MAX_BALLS) burst(balls.find(o => !o.on && !above(o)) || balls[0], 0, -0.4);
        b = { x: c.x, y: c.y, r: Math.max(6, Math.sqrt(got / Math.PI)) }; balls.push(b);
      }
      letGo(b);
      Object.assign(b, { rest: false, gentle: false, vx: 0, vy: 0, id: c.id, track: [], tx: c.x, ty: c.y });
      held = b; document.body.classList.add('snow-hold');
      const sel = getSelection(); if (sel) sel.removeAllRanges();
    }
    if (!held || e.pointerId !== held.id) return;
    e.preventDefault();
    held.tx = e.clientX; held.ty = e.clientY;
    held.track.push([performance.now(), e.clientX, e.clientY]);
    if (held.track.length > 12) held.track.shift();
  }
  function onUp(e) {
    if (cand && e.pointerId === cand.id) cand = null;
    if (!held || e.pointerId !== held.id) return;
    const b = held, now = performance.now(), tr = b.track.filter(p => now - p[0] < 100);
    held = null; document.body.classList.remove('snow-hold');
    if (tr.length > 1) {
      const a = tr[0], z = tr[tr.length - 1], s = Math.max(0.016, (z[0] - a[0]) / 1000);
      b.vx = (z[1] - a[1]) / s; b.vy = (z[2] - a[2]) / s;
      const v = Math.hypot(b.vx, b.vy); if (v > 2600) { b.vx *= 2600 / v; b.vy *= 2600 / v; }
    }
    // over another ball a slow swing still counts as putting it down
    const over = balls.some(o => o !== b && Math.abs(o.x - b.x) < (o.r + b.r) * 0.8 && b.y < o.y + o.r);
    if (Math.hypot(b.vx, b.vy) < (over ? 450 : 160)) { b.gentle = over || surface(b.x) - b.y < 130; b.vx = b.vy = 0; }
    eatClick = now + 300;
  }
  function dropHeld() { cand = null; if (held) { held.gentle = true; held = null; document.body.classList.remove('snow-hold'); } }
  // the drag was a snowball, not a click on whatever is under it
  const onClick = e => { if (performance.now() < eatClick) { e.preventDefault(); e.stopPropagation(); } eatClick = 0; };
  const onTouchMove = e => { if ((cand || held) && e.cancelable) e.preventDefault(); };
  const onSelect = e => { if (cand || held) e.preventDefault(); };
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; dropHeld(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const LISTEN = [
    [window, 'pointerdown', onDown, true], [window, 'pointermove', onMove, { capture: true, passive: false }], [window, 'pointerup', onUp, true],
    [window, 'pointercancel', dropHeld, true], [window, 'click', onClick, true], [document, 'touchmove', onTouchMove, { passive: false }],
    [document, 'selectstart', onSelect, true], [document, 'visibilitychange', onVis, false], [window, 'resize', resize, false]
  ];

  // ---------- on / off ----------
  function setSnow(v) {
    if (v === on) return;
    on = v;
    document.body.classList.toggle('snow-on', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Snow is on. Drag through the drift to make a snowball, stack three for a snowman' : 'Snow is off';
    btn.setAttribute('aria-label', 'Snow');
    LISTEN.forEach(([o, n, f, opt]) => (on ? o.addEventListener(n, f, opt) : o.removeEventListener(n, f, opt)));
    cancelAnimationFrame(raf); raf = 0; dropHeld();
    if (on) { readTheme(); resize(); onVis(); }
    else { drift = new Float32Array(0); flakes = []; bits = []; balls = []; W = 0; }
  }
  btn.addEventListener('click', () => { setSnow(!on); try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} });
  new MutationObserver(readTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readTheme);

  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  btn.setAttribute('aria-pressed', 'false'); btn.title = 'Snow is off'; btn.setAttribute('aria-label', 'Snow');
  // on by default, unless the device asks for less motion
  setSnow(saved ? saved === '1' : !matchMedia('(prefers-reduced-motion: reduce)').matches);
})();
