// Character animation: every pose is a set of joint angles, and the body eases from one to the next.
// rig = what buildChar returns. Angles are in radians; a negative leg or arm angle swings it forward, a positive knee bends the shin back.
const J = ['legL', 'legR', 'shinL', 'shinR', 'armL', 'armR', 'foreL', 'foreR'];
const ease = (a, b, k) => a + (b - a) * k;

export function createAnim() {
  const a = { legL: 0, legR: 0, shinL: 0, shinR: 0, armL: 0, armR: 0, foreL: 0, foreR: 0, armLz: 0, armRz: 0, bx: 0, by: 0, bz: 0, hx: 0, hy: 0, y: 0, sq: 1, rx: 0 };
  let ph = 0, t = 0, land = 0, wasAir = false, lastHd = null, turn = 0, idleT = 0, lookY = 0;
  // s: { mode: 'walk' | 'sit' | 'lie' | 'drive' | 'ride', speed (m/s), run (0..1), air, vy, hd, dt, steer }
  function step(rig, s, dt) {
    if (!rig) return 0;
    t += dt; const T = { legL: 0, legR: 0, shinL: 0, shinR: 0, armL: 0, armR: 0, foreL: -0.08, foreR: -0.08, armLz: -0.05, armRz: 0.05, bx: 0, by: 0, bz: 0, hx: 0, hy: 0, y: 0, sq: 1 };
    let k = 12, steps = 0;
    if (lastHd === null) lastHd = s.hd; let dh = s.hd - lastHd; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); lastHd = s.hd;
    turn = ease(turn, dt > 0 ? Math.max(-6, Math.min(6, dh / dt)) : 0, Math.min(1, dt * 8));
    if (s.mode === 'sit') {
      const br = Math.sin(t * 1.7); Object.assign(T, { legL: -1.5, legR: -1.5, shinL: 1.45, shinR: 1.45, armL: -0.42 + br * 0.015, armR: -0.42 + br * 0.015, foreL: -0.55, foreR: -0.55, bx: 0.04 + br * 0.012, hy: Math.sin(t * 0.45) * 0.28, hx: Math.sin(t * 0.7) * 0.05 }); k = 9;
    } else if (s.mode === 'lie') { const br = Math.sin(t * 1.2); Object.assign(T, { armL: -0.15 + br * 0.02, armR: -0.15 + br * 0.02, foreL: -0.5, foreR: -0.5, armLz: -0.1, armRz: 0.1, legL: 0.02, legR: -0.02 }); k = 9; }
    else if (s.mode === 'drive' || s.mode === 'ride') { const st = s.steer || 0; Object.assign(T, { legL: -1.4, legR: -1.4, shinL: 1.15, shinR: 1.15, armL: -1.05 + st * 0.18, armR: -1.05 - st * 0.18, foreL: -0.25, foreR: -0.25, bx: 0.2, hx: -0.12, hy: st * 0.25 }); k = 10; }
    else if (s.air) { wasAir = true; const up = s.vy > 0;    // take-off: arms up, one knee lifted; coming down: legs reach for the ground
      Object.assign(T, up ? { legL: -0.95, legR: 0.28, shinL: 1.15, shinR: 0.45, armL: -2.5, armR: -2.5, armLz: -0.3, armRz: 0.3, foreL: -0.25, foreR: -0.25, bx: 0.06, hx: -0.15, sq: 1.03 } : { legL: -0.45, legR: -0.12, shinL: 0.5, shinR: 0.35, armL: -1.35, armR: -1.35, armLz: -0.75, armRz: 0.75, foreL: -0.3, foreR: -0.3, bx: 0.1, hx: 0.12 }); k = 16; }
    else {
      if (wasAir) { wasAir = false; land = 1; }
      const v = s.speed, w = Math.min(1, v / 1.2), r = s.run;
      if (v > 0.25) {
        idleT = 0; const f = 1.75 + r * 0.05, p0 = Math.floor(ph / Math.PI); ph += dt * v * f; if (Math.floor(ph / Math.PI) !== p0) steps = 1;
        const sn = Math.sin(ph), cs = Math.cos(ph), A = (0.62 + r * 0.32) * w;
        // the swinging leg bends at the knee, the standing one stays nearly straight
        T.legL = -sn * A - r * 0.12; T.legR = sn * A - r * 0.12;
        T.shinL = Math.max(0, cs) * (0.75 + r * 0.75) * w + 0.06; T.shinR = Math.max(0, -cs) * (0.75 + r * 0.75) * w + 0.06;
        T.armL = sn * A * 0.95; T.armR = -sn * A * 0.95; T.foreL = -0.2 - r * 1.05 - Math.max(0, -sn) * 0.25; T.foreR = -0.2 - r * 1.05 - Math.max(0, sn) * 0.25;
        T.bx = 0.05 + r * 0.14; T.by = sn * 0.09 * w; T.bz = -turn * 0.022 * (0.4 + r) + cs * 0.02; T.hx = -T.bx * 0.7; T.hy = -T.by * 0.8 + turn * 0.05;
        T.y = (Math.abs(cs) * 0.075 - 0.03) * w * (0.8 + r * 0.7); k = 22;
      } else {
        idleT += dt; ph *= Math.max(0, 1 - dt * 6); const br = Math.sin(t * 1.9);
        T.armL = 0.02 + br * 0.03; T.armR = 0.02 - br * 0.02; T.armLz = -0.05 - br * 0.012; T.armRz = 0.05 + br * 0.012; T.bx = br * 0.012; T.sq = 1 + br * 0.004; T.hy = turn * 0.07;
        if (idleT > 3) { const q = Math.floor(t / 2.6); lookY = Math.sin(q * 12.9) * 0.5 * (q % 3 ? 1 : 0); T.hy = lookY; T.bz = Math.sin(t * 0.6) * 0.018; T.y = -0.004; }   // look around, shift weight
      }
      if (land > 0) { const q = Math.sin(Math.min(1, land) * Math.PI); land -= dt * 4.5; T.y -= 0.13 * q; T.legL -= 0.45 * q; T.legR -= 0.45 * q; T.shinL += 0.85 * q; T.shinR += 0.85 * q; T.bx += 0.2 * q; T.armLz -= 0.25 * q; T.armRz += 0.25 * q; k = 24; }
    }
    const e = 1 - Math.exp(-k * dt); for (const n in T) a[n] = ease(a[n], T[n], e);
    for (const n of J) rig[n].rotation.x = a[n];
    rig.armL.rotation.z = a.armLz; rig.armR.rotation.z = a.armRz;
    rig.body.rotation.set(a.bx, a.by, a.bz); rig.head.rotation.set(a.hx, a.hy, 0); rig.root.position.y = a.y; rig.root.scale.set(2 - a.sq, a.sq, 2 - a.sq);
    return steps;
  }
  return { step, reset() { lastHd = null; turn = 0; land = 0; wasAir = false; } };
}
