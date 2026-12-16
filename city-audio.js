// City sounds, all synthesized with Web Audio (no sound files): street ambience, birds, fountain, passing traffic,
// footsteps, engine that follows speed, horn, coins and doors. Mute state is kept in localStorage.
const LS = 'tgr_city_mute';

export function createAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const noop = () => {};
  if (!AC) return { resume: noop, update: noop, step: noop, coin: noop, door: noop, horn: noop, bump: noop, click: noop, muted: () => true, setMuted: noop, dispose: noop };
  const ctx = new AC();
  let muted = false; try { muted = localStorage.getItem(LS) === '1'; } catch (e) {}
  const master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
  const now = () => ctx.currentTime;
  const ramp = (p, v, t = 0.15) => p.setTargetAtTime(v, now(), t);

  // noise buffers
  const buf = (fill, sec = 2) => { const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); fill(d); return b; };
  const white = buf(d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
  const brown = buf(d => { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } }, 4);
  const loop = (b, ...chain) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; let n = s; chain.forEach(c => { n.connect(c); n = c; }); n.connect(master); s.start(); return s; };
  const filt = (type, f, q = 0.7) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };

  // ambience: city air (low rumble + wind), passing traffic, fountain
  const ambF = filt('lowpass', 500), ambG = gain(0.0);
  const windF = filt('bandpass', 700, 0.4), windG = gain(0.0);
  const trafF = filt('lowpass', 260), trafG = gain(0);
  const fontF = filt('bandpass', 1500, 0.6), fontG = gain(0);
  const srcs = [loop(brown, ambF, ambG), loop(white, windF, windG), loop(brown, trafF, trafG), loop(white, fontF, fontG)];

  // engine: two detuned oscillators through a lowpass
  const engF = filt('lowpass', 600, 1.2), engG = gain(0);
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
  o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = 40; o2.frequency.value = 40.6;
  o1.connect(engF); o2.connect(engF); engF.connect(engG); engG.connect(master); o1.start(); o2.start();

  // one-shot helpers
  function burst(dur, f, q, vol, type = 'bandpass', src = white) {
    const s = ctx.createBufferSource(); s.buffer = src; const fl = filt(type, f, q), g = gain(0);
    s.connect(fl); fl.connect(g); g.connect(master);
    const t = now(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  function tone(f, dur, vol, type = 'sine', at = 0, f2) {
    const o = ctx.createOscillator(), g = gain(0); o.type = type; o.connect(g); g.connect(master);
    const t = now() + at; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // birds: short chirp phrases at random moments while outside
  let birdT = 0, outside = true;
  function birds() {
    if (outside && !muted) {
      const base = 2600 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) tone(base * (0.9 + Math.random() * 0.25), 0.07 + Math.random() * 0.05, 0.035, 'sine', i * (0.09 + Math.random() * 0.05), base * (1.15 + Math.random() * 0.3));
    }
    birdT = setTimeout(birds, 2500 + Math.random() * 6000);
  }
  birdT = setTimeout(birds, 1500);

  let lastHorn = 0;
  return {
    resume() { if (ctx.state !== 'running') ctx.resume().catch(() => {}); },
    suspend() { ctx.suspend().catch(() => {}); },
    // s: { inside, traffic (distance to nearest car), fountain (distance), drive: { speed, max, thr, kind } | null }
    update(s) {
      outside = !s.inside;
      ramp(ambG.gain, s.inside ? 0.05 : 0.11); ramp(ambF.frequency, s.inside ? 180 : 500);
      ramp(windG.gain, s.inside ? 0 : 0.018, 0.6);
      ramp(trafG.gain, s.inside ? 0 : Math.max(0, 1 - s.traffic / 30) * 0.5);
      ramp(fontG.gain, s.inside ? 0 : Math.max(0, 1 - s.fountain / 14) * 0.08);
      const d = s.drive;
      if (d) {
        const k = Math.min(1, Math.abs(d.speed) / d.max), moto = d.kind === 'moto';
        const gear = k < 0.35 ? k / 0.35 : k < 0.7 ? (k - 0.35) / 0.35 : (k - 0.7) / 0.3; // fake gear shifts
        const f = (moto ? 55 : 38) + gear * (moto ? 90 : 55) + k * 25 + Math.abs(d.thr) * 6;
        ramp(o1.frequency, f, 0.08); ramp(o2.frequency, f * 1.012, 0.08);
        ramp(engF.frequency, 350 + k * 900 + Math.abs(d.thr) * 400, 0.1);
        ramp(engG.gain, 0.06 + k * 0.08 + Math.abs(d.thr) * 0.05, 0.1);
      } else ramp(engG.gain, 0, 0.2);
    },
    step(inside) { burst(inside ? 0.07 : 0.09, inside ? 300 + Math.random() * 120 : 700 + Math.random() * 500, inside ? 1.2 : 0.8, inside ? 0.35 : 0.22, 'bandpass', inside ? brown : white); },
    coin() { tone(988, 0.12, 0.25, 'square'); tone(1319, 0.35, 0.22, 'square', 0.09); },
    door(car) { if (car) { burst(0.12, 180, 1, 0.6, 'lowpass', brown); tone(90, 0.12, 0.2, 'sine', 0.02); } else { tone(140, 0.15, 0.3, 'sine'); burst(0.05, 2500, 1, 0.15, 'bandpass', white); } },
    click() { tone(1800, 0.04, 0.08, 'square'); },
    horn() { if (now() - lastHorn < 0.5) return; lastHorn = now(); tone(392, 0.45, 0.16, 'square'); tone(494, 0.45, 0.14, 'square'); },
    bump() { burst(0.25, 120, 0.8, 0.9, 'lowpass', brown); burst(0.08, 1800, 1, 0.2, 'bandpass', white); },
    muted: () => muted,
    setMuted(m) { muted = m; ramp(master.gain, m ? 0 : 0.9, 0.05); try { localStorage.setItem(LS, m ? '1' : '0'); } catch (e) {} },
    dispose() { clearTimeout(birdT); try { srcs.forEach(s => s.stop()); o1.stop(); o2.stop(); } catch (e) {} ctx.close().catch(() => {}); }
  };
}
