// Profile → Stats: game-style statistics of everything, activity heatmap, XP chart, level radar,
// personal records (with "New record" toasts), week-vs-week comparison, weekly recap toast and a yearly Wrapped.
(function () {
  const X = window.TgrCtx;
  if (!X) return;
  const R = window.RPG;
  const { esc, el } = X;

  // ================= styles =================
  const css = `
  .st-sec { font-size: 13px; color: var(--text-dim); font-weight: 700; text-transform: uppercase; letter-spacing: .06em; margin: 22px 0 9px; display: flex; align-items: center; gap: 10px; }
  .st-sec small { text-transform: none; letter-spacing: 0; font-weight: 500; margin-left: auto; }
  .st-card { background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
  .st-top { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .st-top .x-btn { margin-left: auto; }
  .st-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }
  .st-tile { background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 11px 13px; min-width: 0; }
  .st-tile b { display: block; font-size: 21px; font-variant-numeric: tabular-nums; line-height: 1.2; }
  .st-tile span { font-size: 12px; color: var(--text-dim); display: block; }
  .st-tile em { font-style: normal; font-size: 11.5px; color: var(--text-dim); display: block; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .st-up { color: #33c27a !important; font-weight: 700; } .st-down { color: var(--danger) !important; font-weight: 700; }

  /* heatmap */
  .st-hm-scroll { overflow-x: auto; padding-bottom: 4px; }
  .st-hm { display: grid; grid-template-columns: 24px auto; gap: 4px 6px; width: max-content; }
  .st-hm-months { grid-column: 2; position: relative; height: 14px; font-size: 10.5px; color: var(--text-dim); }
  .st-hm-months span { position: absolute; top: 0; white-space: nowrap; }
  .st-hm-days { display: grid; grid-template-rows: repeat(7, 11px); gap: 3px; font-size: 9.5px; color: var(--text-dim); line-height: 11px; }
  .st-hm-grid { display: grid; grid-template-rows: repeat(7, 11px); grid-auto-flow: column; grid-auto-columns: 11px; gap: 3px; }
  .st-hm-grid i { border-radius: 2px; background: var(--border); display: block; }
  .st-hm i.l1, .st-hm-legend i.l1 { background: color-mix(in srgb, var(--accent) 32%, var(--bg-elevated)); }
  .st-hm i.l2, .st-hm-legend i.l2 { background: color-mix(in srgb, var(--accent) 55%, var(--bg-elevated)); }
  .st-hm i.l3, .st-hm-legend i.l3 { background: color-mix(in srgb, var(--accent) 78%, var(--bg-elevated)); }
  .st-hm i.l4, .st-hm-legend i.l4 { background: var(--accent); }
  .st-hm-grid i.fut { background: transparent; }
  .st-hm-grid i.today { outline: 1.5px solid var(--text); outline-offset: 0; }
  .st-hm-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 11.5px; color: var(--text-dim); gap: 10px; flex-wrap: wrap; }
  .st-hm-legend { display: flex; align-items: center; gap: 3px; }
  .st-hm-legend i { width: 11px; height: 11px; border-radius: 2px; display: inline-block; }

  /* bars */
  .st-bars { display: flex; align-items: flex-end; gap: 2px; height: 140px; border-bottom: 1px solid var(--border); position: relative; }
  .st-bars .st-gl { position: absolute; left: 0; right: 0; border-top: 1px dashed var(--border); pointer-events: none; }
  .st-bars .st-gl span { position: absolute; right: 0; top: -15px; font-size: 10.5px; color: var(--text-dim); }
  .st-bar { flex: 1; height: 100%; display: flex; align-items: flex-end; cursor: default; min-width: 0; }
  .st-bar i { display: block; width: 100%; background: var(--accent); border-radius: 4px 4px 0 0; min-height: 0; opacity: .85; }
  .st-bar:hover i, .st-bar.on i { opacity: 1; }
  .st-bar.cur i { opacity: .5; }
  .st-bars-x { display: flex; gap: 2px; font-size: 10.5px; color: var(--text-dim); margin-top: 5px; }
  .st-bars-x span { flex: 1; min-width: 0; white-space: nowrap; overflow: visible; }

  /* radar */
  .st-radar { display: flex; justify-content: center; }
  .st-radar svg { max-width: 100%; height: auto; overflow: visible; }

  /* records */
  .st-recs { display: grid; grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap: 8px; }
  .st-rec { background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 11px 13px; display: flex; gap: 10px; align-items: center; }
  .st-rec svg { flex-shrink: 0; color: #e7b93e; }
  .st-rec b { display: block; font-size: 18px; font-variant-numeric: tabular-nums; }
  .st-rec span { font-size: 12px; color: var(--text-dim); display: block; }
  .st-rec em { font-style: normal; font-size: 11px; color: var(--text-dim); }
  .st-rec.fresh { border-color: #e7b93e; }

  /* week vs week */
  .st-cmp { display: grid; grid-template-columns: 1fr auto auto auto; gap: 0; font-size: 14px; }
  .st-cmp > div { padding: 8px 4px; border-bottom: 1px solid var(--border); font-variant-numeric: tabular-nums; }
  .st-cmp > div:nth-last-child(-n+4) { border-bottom: none; }
  .st-cmp .h { font-size: 11.5px; color: var(--text-dim); font-weight: 600; }
  .st-cmp .n { text-align: right; padding-left: 16px; }

  /* skyrim-style lists */
  .st-cats { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px; align-items: start; }
  .st-cat { background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 6px 14px 8px; }
  .st-cat h4 { margin: 8px 0 4px; font-size: 14.5px; display: flex; align-items: center; gap: 7px; }
  .st-row { display: flex; justify-content: space-between; gap: 12px; padding: 5.5px 0; border-bottom: 1px dotted var(--border); font-size: 13.5px; }
  .st-row:last-child { border-bottom: none; }
  .st-row span { color: var(--text-dim); min-width: 0; }
  .st-row b { font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 60%; }
  :root[data-theme="skyrim"] .st-cat h4, :root[data-theme="skyrim"] .st-sec { font-family: 'Cinzel', Georgia, serif; }

  /* tooltip */
  #st-tip { position: fixed; z-index: 1100; pointer-events: none; background: var(--popover-bg, #1c1e22); color: #fff; border: 1px solid rgba(255,255,255,.1);
    border-radius: 8px; padding: 6px 9px; font-size: 12px; line-height: 1.45; box-shadow: 0 6px 18px rgba(0,0,0,.3); display: none; max-width: 240px; }
  #st-tip b { font-weight: 700; }
  #st-tip.on { display: block; }

  /* wrapped */
  #st-wrap { position: fixed; inset: 0; z-index: 1050; background: rgba(0,0,0,.55); display: none; align-items: flex-start; justify-content: center; overflow-y: auto; padding: 24px 12px; }
  #st-wrap.on { display: flex; }
  .st-wr { background: var(--bg); border: 1px solid var(--border); border-radius: 18px; width: 100%; max-width: 640px; padding: 22px 20px 20px; position: relative; }
  .st-wr-close { position: absolute; top: 12px; right: 12px; background: none; border: none; color: var(--text-dim); font-size: 24px; cursor: pointer; width: 36px; height: 36px; border-radius: 9px; }
  .st-wr-close:hover { background: var(--accent-soft); color: var(--text); }
  .st-wr h2 { margin: 0 0 2px; font-size: 28px; }
  .st-wr-sub { color: var(--text-dim); font-size: 13.5px; margin-bottom: 12px; }
  .st-wr-hero { background: linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 45%, #000)); color: #fff; border-radius: 14px; padding: 18px; margin: 14px 0 10px; }
  .st-wr-hero b { font-size: 44px; display: block; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .st-wr-hero span { font-size: 14px; opacity: .9; }
  .st-wr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .st-wr-grid .st-tile b { font-size: 19px; }
  @media (max-width: 520px) { .st-cats { grid-template-columns: 1fr; } .st-wr-hero b { font-size: 36px; } }
  `;
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  // ================= dates =================
  const pad = n => String(n).padStart(2, '0');
  const dayStr = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
  const numToStr = n => { const d = new Date(n * 86400000); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };
  const tsDay = ts => dayStr(new Date(ts));
  const weekStart = n => n - ((n + 3) % 7 + 7) % 7;           // day number → Monday of its week
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const wdOf = n => ((n + 3) % 7 + 7) % 7;                    // 0 = Monday
  const fmtDay = s => { if (!s) return '—'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + MON[m - 1] + (y !== new Date().getFullYear() ? ' ' + y : ''); };
  const fmtWeek = n => fmtDay(numToStr(n)) + ' – ' + fmtDay(numToStr(n + 6));
  const fmtN = v => (Math.round(v * 10) / 10).toLocaleString('en-US');
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  // ================= extra data this module needs =================
  let cardCount = 0, shapeCount = 0, freeBoards = 0, quotes = 0, stored = null, storedLoaded = false;
  const sub = (name, field, fn) => { try { SyncDB.collection(name).orderBy(field, 'asc').onSnapshot(fn); } catch (e) {} };
  sub('boardCards', 'x', s => { cardCount = s.docs.length; });
  sub('boardShapes', 'createdAt', s => { shapeCount = s.docs.length; });
  sub('freeBoards', 'createdAt', s => { freeBoards = s.docs.length; });
  sub('motivation', 'createdAt', s => { quotes = s.docs.length; });
  sub('appSettings', 'k', s => { const d = s.docs.find(x => x.id === 'records'); stored = d ? (d.data().v || {}) : null; storedLoaded = true; });

  // ================= compute =================
  function compute() {
    const tasks = allTasks, folders = allFolders, subtasks = allSubtasks;   // index.html top-level state
    const gymLogs = allGymLogs, pEx = allGymPEx, pLogs = allGymPLogs, weights = allWeights.slice().sort((a, b) => a.date - b.date);
    const today = dayStr(), tN = dayNum(today);
    const c = X.coinData();

    // activity per day
    const act = {};
    const bump = (day, k) => { if (!day) return; const a = act[day] || (act[day] = { tasks: 0, habits: 0, gym: 0, prs: 0, weight: 0, notes: 0, total: 0 }); a[k]++; a.total++; };
    const done = tasks.filter(t => t.done && t.completedAt);
    done.forEach(t => bump(tsDay(t.completedAt), 'tasks'));
    const bstats = X.boards.map(b => ({ b, st: X.boardStats(b) }));
    bstats.forEach(({ st }) => st.cs.forEach(cell => bump(cell.date, 'habits')));
    gymLogs.forEach(l => bump(tsDay(l.date), 'gym'));
    pLogs.forEach(l => bump(tsDay(l.date), 'prs'));
    weights.forEach(w => bump(tsDay(w.date), 'weight'));
    X.notes.forEach(n => n.createdAt && bump(tsDay(n.createdAt), 'notes'));

    // XP per day (same sources as Total XP: all levels)
    const xpDay = {};
    const lvData = X.levels.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map(lv => ({ lv, d: X.levelData(lv) }));
    lvData.forEach(({ d }) => d.events.forEach(e => { if (e.day) xpDay[e.day] = (xpDay[e.day] || 0) + e.xp; }));

    // gym records
    let prCount = 0, bestGain = null;
    pEx.forEach(ex => {
      const ls = pLogs.filter(l => l.exerciseId === ex.id).sort((a, b) => a.date - b.date);
      let max = null;
      ls.forEach(l => { const v = +l.value; if (max !== null && v > max) prCount++; if (max === null || v > max) max = v; });
      if (ls.length > 1) { const g = max - +ls[0].value; if (!bestGain || g > bestGain.g) bestGain = { g, name: ex.name }; }
    });

    // streaks over activity days
    const actDays = Object.keys(act).filter(d => act[d].total > 0).map(dayNum).sort((a, b) => a - b);
    let bestRun = 0, run = 0, prev = null, bestRunEnd = null;
    actDays.forEach(n => { run = prev !== null && n - prev === 1 ? run + 1 : 1; if (run > bestRun) { bestRun = run; bestRunEnd = n; } prev = n; });
    let curRun = 0;
    if (actDays.length && tN - actDays[actDays.length - 1] <= 1) { curRun = 1; for (let i = actDays.length - 1; i > 0 && actDays[i] - actDays[i - 1] === 1; i--) curRun++; }

    // weekly sums
    const sumWeeks = map => { const w = {}; Object.entries(map).forEach(([d, v]) => { const k = weekStart(dayNum(d)); w[k] = (w[k] || 0) + (typeof v === 'number' ? v : v.total); }); return w; };
    const taskWeeks = sumWeeks(c.st.byDay), xpWeeks = sumWeeks(xpDay);
    const maxEntry = (m, num) => Object.entries(m).reduce((best, [k, v]) => (v > best.v ? { v, k: num ? +k : k } : best), { v: 0, k: null });

    const recs = {
      tasksDay: maxEntry(c.st.byDay), tasksWeek: maxEntry(taskWeeks, true),
      xpDay: maxEntry(xpDay), xpWeek: maxEntry(xpWeeks, true),
      actDay: maxEntry(Object.fromEntries(Object.entries(act).map(([d, a]) => [d, a.total]))),
      actStreak: { v: bestRun, k: bestRunEnd }
    };

    // first use
    const stamps = [...tasks.map(t => t.createdAt), ...folders.map(f => f.createdAt), ...X.boards.map(b => b.createdAt), ...X.levels.map(l => l.createdAt)].filter(v => v > 1e12);
    const firstTs = stamps.length ? Math.min(...stamps) : Date.now();

    return { tasks, folders, subtasks, gymLogs, pEx, pLogs, weights, done, act, xpDay, lvData, bstats, prCount, bestGain, curRun, bestRun, recs, taskWeeks, xpWeeks, c, today, tN, firstTs };
  }

  // ================= tooltip =================
  const tip = el('div'); tip.id = 'st-tip'; document.body.appendChild(tip);
  function bindTips(root) {
    const show = (t, x, y) => {
      tip.innerHTML = t; tip.classList.add('on');
      const r = tip.getBoundingClientRect();
      tip.style.left = Math.max(6, Math.min(innerWidth - r.width - 6, x - r.width / 2)) + 'px';
      tip.style.top = (y - r.height - 12 < 6 ? y + 16 : y - r.height - 12) + 'px';
    };
    root.addEventListener('pointermove', e => { const t = e.target.closest('[data-tip]'); if (t && root.contains(t)) show(t.dataset.tip, e.clientX, e.clientY); else tip.classList.remove('on'); });
    root.addEventListener('pointerdown', e => { const t = e.target.closest('[data-tip]'); if (t) show(t.dataset.tip, e.clientX, e.clientY); });
    root.addEventListener('pointerleave', () => tip.classList.remove('on'));
  }
  addEventListener('scroll', () => tip.classList.remove('on'), true);

  // ================= pieces =================
  const tile = (v, label, sub2, cls) => `<div class="st-tile"><b class="${cls || ''}">${v}</b><span>${label}</span>${sub2 ? `<em>${sub2}</em>` : ''}</div>`;
  const rows = list => list.filter(Boolean).map(([k, v]) => `<div class="st-row"><span>${esc(k)}</span><b title="${esc(String(v).replace(/<[^>]+>/g, ''))}">${v}</b></div>`).join('');
  const secHead = (t, small) => el('div', 'st-sec', esc(t) + (small ? `<small>${small}</small>` : ''));
  const trophyIco = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 4H17V9A5 5 0 0 1 7 9Z"/><path d="M7 6H4V8A3 3 0 0 0 7 11M17 6H20V8A3 3 0 0 1 17 11M12 14V18M8 21H16M9 18H15"/></svg>';

  function heatmap(d) {
    const wrap = el('div', 'st-card');
    const end = d.tN, startW = weekStart(end) - 52 * 7;
    const vals = Object.values(d.act).map(a => a.total).filter(v => v > 0).sort((a, b) => a - b);
    const q = p => vals.length ? vals[Math.min(vals.length - 1, Math.floor(p * vals.length))] : 1;
    const t1 = q(.25), t2 = q(.5), t3 = q(.8);
    const lvl = v => !v ? 0 : v <= t1 ? 1 : v <= t2 ? 2 : v <= t3 ? 3 : 4;
    let cellsH = '', months = '', lastM = -1, activeYear = 0, totalYear = 0;
    for (let w = 0; w < 53; w++) {
      const ws = startW + w * 7, m = +numToStr(ws).slice(5, 7);
      if (m !== lastM) { if (w < 52) months += `<span style="left:${w * 14}px">${MON[m - 1]}</span>`; lastM = m; }
      for (let k = 0; k < 7; k++) {
        const n = ws + k, ds = numToStr(n), a = d.act[ds];
        if (n > end) { cellsH += '<i class="fut"></i>'; continue; }
        if (a) { activeYear++; totalYear += a.total; }
        const parts = a ? [['tasks', 'tasks'], ['habits', 'habit marks'], ['gym', 'workouts'], ['prs', 'gym entries'], ['weight', 'weigh-ins'], ['notes', 'notes']].filter(([k2]) => a[k2]).map(([k2, l]) => a[k2] + ' ' + l).join(', ') : 'No activity';
        cellsH += `<i class="l${lvl(a ? a.total : 0)}${n === end ? ' today' : ''}" data-tip="<b>${fmtDay(ds)}</b> · ${WD[wdOf(n)].slice(0, 3)}<br>${a ? a.total + ' actions: ' : ''}${parts}"></i>`;
      }
    }
    wrap.innerHTML = `<div class="st-hm-scroll"><div class="st-hm"><div></div><div class="st-hm-months">${months}</div>
      <div class="st-hm-days"><span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span></div>
      <div class="st-hm-grid">${cellsH}</div></div></div>
      <div class="st-hm-foot"><span>${activeYear} active days · ${totalYear} actions in the last year</span>
      <span class="st-hm-legend">Less <i style="background:var(--border)"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More</span></div>`;
    bindTips(wrap);
    requestAnimationFrame(() => { const s = wrap.querySelector('.st-hm-scroll'); s.scrollLeft = s.scrollWidth; });
    return wrap;
  }

  function niceMax(v) { if (v <= 0) return 10; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function barChart(points, unit) {
    // points: [{label, value, tip, cur, xLabel}]
    const wrap = el('div', 'st-card');
    const max = niceMax(Math.max(...points.map(p => p.value), 1));
    const bars = points.map(p => `<div class="st-bar${p.cur ? ' cur' : ''}" data-tip="${p.tip}"><i style="height:${p.value / max * 100}%"></i></div>`).join('');
    const gl = [0.5, 1].map(f => `<div class="st-gl" style="bottom:${f * 100}%"><span>${fmtN(max * f)}${unit ? ' ' + unit : ''}</span></div>`).join('');
    wrap.innerHTML = `<div style="height:14px"></div><div class="st-bars">${gl}${bars}</div><div class="st-bars-x">${points.map(p => `<span>${p.xLabel || ''}</span>`).join('')}</div>`;
    bindTips(wrap);
    return wrap;
  }

  function xpWeeksChart(d) {
    const cur = weekStart(d.tN), pts = [];
    for (let i = 25; i >= 0; i--) {
      const ws = cur - i * 7, v = d.xpWeeks[ws] || 0, t = d.taskWeeks[ws] || 0;
      const m = +numToStr(ws).slice(5, 7), pm = +numToStr(ws - 7).slice(5, 7);
      pts.push({ value: v, cur: i === 0, xLabel: i === 25 || m !== pm ? MON[m - 1] : '',
        tip: `<b>${fmtWeek(ws)}</b>${i === 0 ? ' (so far)' : ''}<br>${v} XP · ${plural(t, 'task')}` });
    }
    return barChart(pts, 'XP');
  }

  function radar(d) {
    const L = d.lvData;
    const wrap = el('div', 'st-card');
    if (L.length < 3) {
      wrap.innerHTML = L.length ? rows(L.map(({ lv, d: ld }) => [lv.name, 'Level ' + ld.level + ' · ' + ld.total + ' XP'])) : '<div class="x-empty" style="padding:14px">Create levels to see your hero build.</div>';
      return wrap;
    }
    const S = 320, cx = S / 2, cy = S / 2, r = 105, n = L.length;
    const maxL = Math.max(5, Math.ceil(Math.max(...L.map(x => x.d.level + x.d.into / x.d.need)) / 5) * 5);
    const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
    const pt = (i, f) => [cx + Math.cos(ang(i)) * r * f, cy + Math.sin(ang(i)) * r * f];
    let g = '';
    [0.25, 0.5, 0.75, 1].forEach(f => { g += `<polygon points="${L.map((_, i) => pt(i, f).join(',')).join(' ')}" fill="none" stroke="var(--border)" stroke-width="1"/>`; });
    L.forEach((_, i) => { const [x, y] = pt(i, 1); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--border)" stroke-width="1"/>`; });
    const vals = L.map(x => (x.d.level + x.d.into / x.d.need) / maxL);
    g += `<polygon points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>`;
    vals.forEach((v, i) => { const [x, y] = pt(i, v); const { lv, d: ld } = L[i];
      g += `<circle cx="${x}" cy="${y}" r="5" fill="var(--accent)" stroke="var(--bg-elevated)" stroke-width="2"/>
        <circle cx="${x}" cy="${y}" r="13" fill="transparent" data-tip="<b>${esc(lv.name)}</b><br>Level ${ld.level} · ${X.rankOf(ld.level)}<br>${ld.total} XP total"/>`; });
    L.forEach(({ lv, d: ld }, i) => {
      const [x, y] = pt(i, 1.17), a = Math.cos(ang(i));
      const anchor = Math.abs(a) < .3 ? 'middle' : a > 0 ? 'start' : 'end';
      g += `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12.5" font-weight="700" fill="var(--text)">${esc(lv.name.length > 16 ? lv.name.slice(0, 15) + '…' : lv.name)}</text>
        <text x="${x}" y="${y + 14}" text-anchor="${anchor}" font-size="11" fill="var(--text-dim)">Lv ${ld.level}</text>`;
    });
    wrap.innerHTML = `<div class="st-radar"><svg width="${S + 80}" viewBox="-40 -6 ${S + 80} ${S + 12}" role="img" aria-label="Level radar">${g}</svg></div>`;
    bindTips(wrap);
    return wrap;
  }

  function recordCards(d) {
    const box = el('div', 'st-recs');
    const R2 = d.recs, wk = weekStart(d.tN);
    const items = [
      [R2.tasksDay.v, 'Tasks in a day', R2.tasksDay.k && fmtDay(R2.tasksDay.k), R2.tasksDay.k === d.today],
      [R2.tasksWeek.v, 'Tasks in a week', R2.tasksWeek.k !== null && 'week of ' + fmtDay(numToStr(R2.tasksWeek.k)), R2.tasksWeek.k === wk],
      [R2.xpDay.v, 'XP in a day', R2.xpDay.k && fmtDay(R2.xpDay.k), R2.xpDay.k === d.today],
      [R2.xpWeek.v, 'XP in a week', R2.xpWeek.k !== null && 'week of ' + fmtDay(numToStr(R2.xpWeek.k)), R2.xpWeek.k === wk],
      [R2.actStreak.v + 'd', 'Longest active streak', R2.actStreak.k !== null && 'ended ' + fmtDay(numToStr(R2.actStreak.k)), R2.actStreak.k === d.tN],
      [R2.actDay.v, 'Actions in a day', R2.actDay.k && fmtDay(R2.actDay.k), R2.actDay.k === d.today]
    ];
    items.forEach(([v, l, when, fresh]) => box.appendChild(el('div', 'st-rec' + (fresh && v ? ' fresh' : ''), `${trophyIco}<div><b>${v || 0}</b><span>${l}</span><em>${fresh && v ? 'Set today/this week!' : when || '—'}</em></div>`)));
    return box;
  }

  function weekCompare(d) {
    const ws = weekStart(d.tN), k = d.tN - ws;                   // days into this week (0 = Monday)
    const sum = (from, to, fn) => { let s = 0; for (let n = from; n <= to; n++) s += fn(numToStr(n)); return s; };
    const a = d.act, metric = (from, to) => ({
      tasks: sum(from, to, s => (a[s] || {}).tasks || 0),
      xp: sum(from, to, s => d.xpDay[s] || 0),
      habits: sum(from, to, s => (a[s] || {}).habits || 0),
      gym: sum(from, to, s => ((a[s] || {}).gym || 0) + ((a[s] || {}).prs || 0)),
      actions: sum(from, to, s => (a[s] || {}).total || 0),
      days: sum(from, to, s => (a[s] || {}).total ? 1 : 0)
    });
    const cur = metric(ws, d.tN), prev = metric(ws - 7, ws - 7 + k);
    const box = el('div', 'st-card');
    const line = (label, key) => { const diff = cur[key] - prev[key];
      return `<div>${label}</div><div class="n"><b>${cur[key]}</b></div><div class="n">${prev[key]}</div><div class="n ${diff > 0 ? 'st-up' : diff < 0 ? 'st-down' : ''}">${diff > 0 ? '↑ +' + diff : diff < 0 ? '↓ ' + diff : '='}</div>`; };
    box.innerHTML = `<div class="st-cmp"><div class="h"></div><div class="h n">This week</div><div class="h n">Last week</div><div class="h n">Change</div>
      ${line('Tasks done', 'tasks')}${line('XP earned', 'xp')}${line('Habit marks', 'habits')}${line('Gym entries', 'gym')}${line('All actions', 'actions')}${line('Active days', 'days')}</div>
      <div style="font-size:11.5px;color:var(--text-dim);margin-top:8px">Compared with the same days last week (Mon – ${WD[k].slice(0, 3)}).</div>`;
    return box;
  }

  function categories(d) {
    const { tasks, done, c, today, tN } = d;
    const open = tasks.filter(t => !t.done);
    const wk = weekStart(tN), month = today.slice(0, 7);
    const doneSince = from => done.filter(t => dayNum(tsDay(t.completedAt)) >= from).length;
    const leads = done.filter(t => t.createdAt && t.completedAt >= t.createdAt).map(t => (t.completedAt - t.createdAt) / 864e5).sort((a, b) => a - b);
    const median = leads.length ? leads[Math.floor(leads.length / 2)] : null;
    const oldest = open.filter(t => t.createdAt).sort((a, b) => a.createdAt - b.createdAt)[0];
    const fName = id => { const f = d.folders.find(x => x.id === id); return f ? f.name : 'No folder'; };
    const byFolder = {}; done.forEach(t => { const k = t.folderId || ''; byFolder[k] = (byFolder[k] || 0) + 1; });
    const topF = Object.entries(byFolder).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const wdCount = Array(7).fill(0), hrCount = Array(24).fill(0);
    done.forEach(t => { wdCount[wdOf(dayNum(tsDay(t.completedAt)))]++; hrCount[new Date(t.completedAt).getHours()]++; });
    const bestWd = wdCount.indexOf(Math.max(...wdCount)), bestHr = hrCount.indexOf(Math.max(...hrCount));
    const subDone = d.subtasks.filter(s => s.done).length;

    const habits = d.bstats;
    const marks = habits.reduce((a, x) => a + x.st.filled, 0);
    const w = d.weights;
    const wChange = w.length > 1 ? +w[w.length - 1].value - +w[0].value : null;

    const words = X.notes.reduce((a, n) => a + ((n.body || '').trim() ? (n.body || '').trim().split(/\s+/).length : 0), 0);
    const bytes = X.files.reduce((a, f) => a + (+f.size || 0), 0);
    const fmtBytes = b => b > 1048576 ? fmtN(b / 1048576) + ' MB' : b > 1024 ? Math.round(b / 1024) + ' KB' : b + ' B';

    const rpg = X.rpg, owned = new Set(rpg.owned || []);
    const setsDone = R ? R.SETS.filter(s => s.items.every(id => owned.has(id))).length : 0;
    const colCount = {}; (rpg.owned || []).forEach(id => { const it = R && R.item(id); if (it) colCount[it.col] = (colCount[it.col] || 0) + 1; });
    const favCol = Object.entries(colCount).sort((a, b) => b[1] - a[1])[0];
    const ach = X.achievements(), achEarned = ach.filter(r => r.events.length).length, trophies = ach.reduce((a, r) => a + r.events.length, 0);
    const acc = X.accountLevel();
    const activeDays = Object.keys(d.act).length;
    const sinceDays = tN - dayNum(tsDay(d.firstTs)) + 1;

    const cats = [
      ['Tasks', 'list', [
        ['Tasks created', tasks.length], ['Tasks completed', done.length], ['Open right now', open.length],
        ['Completion rate', tasks.length ? Math.round(done.length / tasks.length * 100) + '%' : '—'],
        ['Done today', c.st.today], ['Done this week', doneSince(wk)], ['Done this month', done.filter(t => tsDay(t.completedAt).startsWith(month)).length],
        ['Finished before the deadline', c.st.onTime], ['Finished late', done.filter(t => t.deadline && tsDay(t.completedAt) > t.deadline).length],
        ['Overdue right now', open.filter(t => t.deadline && t.deadline < today).length],
        ['Hard tasks done', c.st.hard], ['Easy tasks done', done.filter(t => t.difficulty === 'easy' || t.difficulty === 'supereasy').length],
        ['High-priority done', done.filter(t => +t.priority > 0).length],
        ['Typical time to finish', median === null ? '—' : median < 1 ? Math.max(1, Math.round(median * 24)) + ' h' : fmtN(median) + ' days'],
        ['Oldest open task', oldest ? plural(tN - dayNum(tsDay(oldest.createdAt)), 'day') : '—'],
        ['Subtasks done', subDone + ' / ' + d.subtasks.length],
        ['Daily goal hit', plural(c.st.goalDays, 'time')],
        ['Task streak', c.st.current + ' (best ' + c.st.best + ')'],
        ...topF.map(([id, n], i) => ['Top folder #' + (i + 1), esc(fName(id)) + ' · ' + n])
      ]],
      ['Habits', 'target', [
        ['Habit boards', X.boards.length], ['Squares filled', marks],
        ['Best streak', Math.max(0, ...habits.map(x => x.st.best))], ['Current best streak', Math.max(0, ...habits.map(x => x.st.current))],
        ['Marks this month', habits.reduce((a, x) => a + x.st.month, 0)], ['Boards conquered', habits.filter(x => x.st.filled >= 100).length],
        ...habits.map(({ b, st }) => [b.name, st.filled + ' / 100'])
      ]],
      ['Gym & body', 'bolt', [
        ['Workouts logged', d.gymLogs.length], ['Tracked exercises', d.pEx.length], ['Progress entries', d.pLogs.length],
        ['Personal records', d.prCount], d.bestGain && ['Biggest gain', esc(d.bestGain.name) + ' +' + fmtN(d.bestGain.g) + ' kg'],
        ['Weigh-ins', w.length], w.length && ['Current weight', fmtN(+w[w.length - 1].value) + ' kg'],
        wChange !== null && ['Change since first', (wChange > 0 ? '+' : '') + fmtN(wChange) + ' kg'],
        w.length && ['Lightest / heaviest', fmtN(Math.min(...w.map(x => +x.value))) + ' / ' + fmtN(Math.max(...w.map(x => +x.value))) + ' kg']
      ]],
      ['Hero', 'star', [
        ['Account level', acc.level + ' · ' + X.rankOf(acc.level)], ['Total XP', c.xp.toLocaleString('en-US')],
        ...d.lvData.map(({ lv, d: ld }) => [lv.name + ' XP', ld.total.toLocaleString('en-US') + ' (Lv ' + ld.level + ')']),
        ['Coins earned', c.earned.toLocaleString('en-US')], ['Coins spent', c.spent.toLocaleString('en-US')], ['Coins now', c.balance.toLocaleString('en-US')],
        ['Daily goal bonus', c.goal + ' coins'], ['Chests opened', +rpg.chests || 0], ['Rewards claimed', (rpg.claimed || []).length],
        R && ['Items owned', owned.size + ' / ' + R.ITEMS.length], R && ['Full sets', setsDone + ' / ' + R.SETS.length],
        favCol && ['Favourite collection', esc(R.col(favCol[0]).name) + ' · ' + favCol[1]],
        ['Achievements', achEarned + ' / ' + X.achTotal()], ['Trophies on the shelf', trophies + X.customs.length]
      ]],
      ['Notes, files & boards', 'book', [
        ['Notes', X.notes.length], ['Words written', words.toLocaleString('en-US')], ['Note folders', X.nFolders.length],
        ['Files', X.files.length], ['Storage used', fmtBytes(bytes)],
        ['Free boards', freeBoards], ['Cards on boards', cardCount], ['Drawings & objects', shapeCount],
        ['Mandalas', X.mandalas.length], ['Motivation quotes', quotes], ['ToDo folders', d.folders.length]
      ]],
      ['General', 'clock', [
        ['Using TGR since', fmtDay(tsDay(d.firstTs)) + (new Date(d.firstTs).getFullYear() === new Date().getFullYear() ? ' ' + new Date(d.firstTs).getFullYear() : '')], ['Days since start', sinceDays],
        ['Active days', activeDays + ' (' + Math.round(activeDays / Math.max(1, sinceDays) * 100) + '%)'],
        ['Active streak', d.curRun + ' (best ' + d.bestRun + ')'],
        ['Total actions', Object.values(d.act).reduce((a, x) => a + x.total, 0)],
        done.length && ['Most productive day', WD[bestWd]], done.length && ['Peak hour', pad(bestHr) + ':00 – ' + pad((bestHr + 1) % 24) + ':00']
      ]]
    ];
    const box = el('div', 'st-cats');
    cats.forEach(([name, ico, list]) => {
      const cEl = el('div', 'st-cat');
      cEl.innerHTML = `<h4>${typeof iconSVG === 'function' ? iconSVG(ico, 15) : ''}${esc(name)}</h4>` + rows(list);
      box.appendChild(cEl);
    });
    return box;
  }

  // ================= page =================
  let cache = null;
  window.TgrStats = {
    render(page) {
      let d;
      try { d = compute(); } catch (e) { page.appendChild(el('div', 'x-empty', 'Could not compute stats: ' + esc(e.message))); return; }
      cache = d;
      const top = el('div', 'st-tiles');
      const wk = weekStart(d.tN);
      top.innerHTML = tile(Object.keys(d.act).length, 'Active days') + tile(d.curRun + '<small style="font-size:13px;color:var(--text-dim)"> d</small>', 'Active streak', 'best ' + d.bestRun)
        + tile(d.done.length, 'Tasks done') + tile(d.c.xp.toLocaleString('en-US'), 'Total XP', (d.xpWeeks[wk] || 0) + ' this week');
      page.appendChild(top);
      const btns = el('div', 'st-top'); btns.style.marginTop = '10px';
      const yr = new Date().getFullYear();
      const wb = el('button', 'x-btn primary'); wb.textContent = yr + ' Wrapped'; wb.addEventListener('click', () => openWrapped(yr));
      btns.appendChild(wb); page.appendChild(btns);

      page.appendChild(secHead('Activity', 'every task, habit mark, workout, weigh-in and note')); page.appendChild(heatmap(d));
      page.appendChild(secHead('This week vs last week')); page.appendChild(weekCompare(d));
      page.appendChild(secHead('Personal records')); page.appendChild(recordCards(d));
      page.appendChild(secHead('XP per week', 'last 26 weeks')); page.appendChild(xpWeeksChart(d));
      page.appendChild(secHead('Hero build', 'level in each area')); page.appendChild(radar(d));
      page.appendChild(secHead('Everything')); page.appendChild(categories(d));
    },

    // Called after data changes (with the achievement check): new records + weekly recap toasts.
    check() {
      if (!storedLoaded || (SyncDB.isReady && !SyncDB.isReady())) return;
      const d = compute(), wk = weekStart(d.tN);
      const cur = { tasksDay: d.recs.tasksDay.v, tasksWeek: d.recs.tasksWeek.v, xpDay: d.recs.xpDay.v, xpWeek: d.recs.xpWeek.v, actStreak: d.recs.actStreak.v, actDay: d.recs.actDay.v };
      const isNow = { tasksDay: d.recs.tasksDay.k === d.today, tasksWeek: d.recs.tasksWeek.k === wk, xpDay: d.recs.xpDay.k === d.today,
        xpWeek: d.recs.xpWeek.k === wk, actStreak: d.recs.actStreak.k === d.tN, actDay: d.recs.actDay.k === d.today };
      const LBL = { tasksDay: v => v + ' tasks in one day', tasksWeek: v => v + ' tasks in one week', xpDay: v => v + ' XP in one day',
        xpWeek: v => v + ' XP in one week', actStreak: v => v + '-day active streak', actDay: v => v + ' actions in one day' };
      const MIN = { tasksDay: 3, tasksWeek: 10, xpDay: 50, xpWeek: 200, actStreak: 3, actDay: 5 };
      if (!stored) { SyncDB.collection('appSettings').doc('records').set({ k: 'records', v: cur }); stored = cur; }
      else {
        const next = { ...stored }; let changed = false;
        Object.keys(cur).forEach(k => {
          if (cur[k] > (stored[k] || 0)) {
            if (isNow[k] && cur[k] >= MIN[k]) X.pushToast(`<span style="color:#e7b93e">${trophyIco}</span><div><small>New personal record</small><b>${LBL[k](cur[k])}</b></div>`, () => X.goProfile('stats'));
            next[k] = cur[k]; changed = true;
          }
        });
        if (changed) { stored = next; SyncDB.collection('appSettings').doc('records').set({ k: 'records', v: next }); }
      }
      // weekly recap: once per new week, about the week that just ended
      let seen = null; try { seen = +localStorage.getItem('tgr_recap_week') || null; } catch (e) {}
      if (seen !== wk) {
        try { localStorage.setItem('tgr_recap_week', wk); } catch (e) {}
        const pw = wk - 7, sumW = (fn) => { let s = 0; for (let n = pw; n < wk; n++) s += fn(numToStr(n)); return s; };
        const t = sumW(s => (d.act[s] || {}).tasks || 0), xp = sumW(s => d.xpDay[s] || 0), days = sumW(s => d.act[s] ? 1 : 0);
        const before = d.xpWeeks[pw - 7] || 0;
        if (seen && (t || xp)) X.pushToast(`<span style="color:var(--accent)">${trophyIco}</span><div><small>Last week recap</small><b>${plural(t, 'task')} · ${xp} XP · ${days}/7 days${before ? (xp >= before ? ' ↑' : ' ↓') : ''}</b></div>`, () => X.goProfile('stats'));
      }
    }
  };

  // ================= Wrapped =================
  const wrapEl = el('div'); wrapEl.id = 'st-wrap'; document.body.appendChild(wrapEl);
  wrapEl.addEventListener('click', e => { if (e.target === wrapEl) closeWrapped(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && wrapEl.classList.contains('on')) closeWrapped(); });
  function closeWrapped() { wrapEl.classList.remove('on'); tip.classList.remove('on'); }
  function openWrapped(year) {
    const d = cache || compute();
    const inY = s => s && s.startsWith(year + '');
    const yDays = Object.keys(d.act).filter(inY);
    const years = [...new Set(Object.keys(d.act).map(s => +s.slice(0, 4)))].sort();
    const done = d.done.filter(t => inY(tsDay(t.completedAt)));
    const xp = Object.entries(d.xpDay).filter(([s]) => inY(s)).reduce((a, [, v]) => a + v, 0);
    const perMonth = Array(12).fill(0), xpMonth = Array(12).fill(0);
    done.forEach(t => perMonth[+tsDay(t.completedAt).slice(5, 7) - 1]++);
    Object.entries(d.xpDay).forEach(([s, v]) => { if (inY(s)) xpMonth[+s.slice(5, 7) - 1] += v; });
    const bestM = xpMonth.indexOf(Math.max(...xpMonth));
    const byDay = {}; done.forEach(t => { const s = tsDay(t.completedAt); byDay[s] = (byDay[s] || 0) + 1; });
    const bestDay = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
    const byF = {}; done.forEach(t => { byF[t.folderId || ''] = (byF[t.folderId || ''] || 0) + 1; });
    const topF = Object.entries(byF).sort((a, b) => b[1] - a[1])[0];
    const fName = id => { const f = d.folders.find(x => x.id === id); return f ? f.name : 'No folder'; };
    const wdC = Array(7).fill(0); yDays.forEach(s => { wdC[wdOf(dayNum(s))] += d.act[s].total; });
    const nums = yDays.map(dayNum).sort((a, b) => a - b); let best = 0, run = 0, prev = null;
    nums.forEach(n => { run = prev !== null && n - prev === 1 ? run + 1 : 1; best = Math.max(best, run); prev = n; });
    const sumK = k => yDays.reduce((a, s) => a + d.act[s][k], 0);
    const notesY = X.notes.filter(n => n.createdAt && inY(tsDay(n.createdAt)));
    const wordsY = notesY.reduce((a, n) => a + ((n.body || '').trim() ? n.body.trim().split(/\s+/).length : 0), 0);
    const wY = d.weights.filter(w => inY(tsDay(w.date)));
    const wCh = wY.length > 1 ? +wY[wY.length - 1].value - +wY[0].value : null;
    let prY = 0;
    d.pEx.forEach(ex => { let max = null; d.pLogs.filter(l => l.exerciseId === ex.id).sort((a, b) => a.date - b.date).forEach(l => { const v = +l.value; if (max !== null && v > max && inY(tsDay(l.date))) prY++; if (max === null || v > max) max = v; }); });
    const isCur = year === new Date().getFullYear();
    const daysIn = isCur ? d.tN - dayNum(year + '-01-01') + 1 : (year % 4 === 0 ? 366 : 365);

    const pts = perMonth.map((v, i) => ({ value: v, xLabel: MON[i][0], tip: `<b>${MON[i]} ${year}</b><br>${plural(v, 'task')} · ${xpMonth[i]} XP` }));
    wrapEl.innerHTML = '';
    const box = el('div', 'st-wr');
    const close = el('button', 'st-wr-close', '×'); close.setAttribute('aria-label', 'Close'); close.addEventListener('click', closeWrapped);
    box.appendChild(close);
    box.appendChild(el('h2', '', esc(year + ' Wrapped')));
    box.appendChild(el('div', 'st-wr-sub', isCur ? 'Your year so far, ' + daysIn + ' days in.' : 'Your year in TGR.'));
    if (years.length > 1) {
      const chips = el('div', 't-chips');
      years.forEach(y => { const b = el('button', 't-chip' + (y === year ? ' on' : ''), y); b.addEventListener('click', () => openWrapped(y)); chips.appendChild(b); });
      box.appendChild(chips);
    }
    if (!yDays.length) { box.appendChild(el('div', 'x-empty', 'No activity in ' + year + '.')); wrapEl.appendChild(box); wrapEl.classList.add('on'); return; }
    box.appendChild(el('div', 'st-wr-hero', `<b>${done.length.toLocaleString('en-US')}</b><span>tasks finished · ${xp.toLocaleString('en-US')} XP earned</span>`));
    const grid = el('div', 'st-wr-grid');
    grid.innerHTML = [
      tile(yDays.length, 'Active days', Math.round(yDays.length / daysIn * 100) + '% of the year'),
      tile(best + ' d', 'Longest active streak'),
      tile(bestDay ? bestDay[1] : 0, 'Best day', bestDay ? fmtDay(bestDay[0]) : ''),
      tile(xpMonth[bestM] ? MON[bestM] : '—', 'Strongest month', xpMonth[bestM] + ' XP'),
      tile(topF ? esc(fName(topF[0])) : '—', 'Top folder', topF ? plural(topF[1], 'task') : ''),
      tile(Math.max(...wdC) ? WD[wdC.indexOf(Math.max(...wdC))] : '—', 'Favourite day'),
      tile(sumK('habits'), 'Habit marks'), tile(sumK('gym'), 'Workouts', prY + ' personal records'),
      tile(notesY.length, 'Notes written', wordsY.toLocaleString('en-US') + ' words'),
      wCh !== null ? tile((wCh > 0 ? '+' : '') + fmtN(wCh) + ' kg', 'Weight change', fmtN(+wY[0].value) + ' → ' + fmtN(+wY[wY.length - 1].value) + ' kg') : tile(Object.values(d.act).length ? sumK('total') : 0, 'Actions')
    ].join('');
    box.appendChild(grid);
    box.appendChild(secHead('Tasks per month'));
    box.appendChild(barChart(pts, ''));
    wrapEl.appendChild(box);
    wrapEl.classList.add('on');
    wrapEl.scrollTop = 0;
  }
})();
