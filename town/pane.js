// Windows look out on the real city: it is drawn from the window's own place to all sides once, and the glass shows the part you see from where you stand.
// The picture is still (no people, no traffic) and is made again, one side in a frame, only when the light, the weather or the place change. Rain and snow fall in the glass itself.
import * as THREE from 'three';
import { env, W } from './env.js';
// src: { p: () => [x, y, z] in the city, a: yaw of the camera there }; ry: how the glass is turned inside
export const source = (p, a) => ({ p, a, rt: null, seen: 0, left: [], sig: '' });
const U = { t: { value: 0 }, wet: { value: new THREE.Vector3() }, lit: { value: 1 } };   // rain, snow, flash of lightning
export function pane(src, ry, o = {}) { const m = new THREE.ShaderMaterial({ uniforms: { map: { value: null }, px: { value: 0.001 }, r: { value: new THREE.Vector2(Math.cos(ry), Math.sin(ry)) }, ...U }, ...o,
  vertexShader: 'varying vec3 d; void main() { vec4 w = modelMatrix * vec4(position, 1.); d = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
  // the sheet is 2 by 1.5 sides: ahead | left half, right half; above | below
  fragmentShader: `uniform sampler2D map; uniform vec2 r; uniform vec3 wet; uniform float t, px, lit; varying vec3 d;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 side(vec2 q, vec2 lo, vec2 hi, vec2 at) { return at + clamp(q, lo + px, hi - px) * .5; }
void main() { vec3 l = vec3(d.x * r.x - d.z * r.y, d.y, d.x * r.y + d.z * r.x); l.z = min(l.z, -1e-4); vec3 a = abs(l); vec2 q;
if (a.z >= a.x && a.z >= a.y) q = side(l.xy / a.z, vec2(-1.), vec2(1.), vec2(.5));
else if (a.x >= a.y) q = l.x < 0. ? side(vec2(a.z, l.y) / a.x, vec2(0., -1.), vec2(1.), vec2(1., .5)) : side(vec2(-a.z, l.y) / a.x, vec2(-1.), vec2(0., 1.), vec2(2., .5));
else q = l.y > 0. ? side(vec2(l.x, -a.z) / a.y, vec2(-1.), vec2(1., 0.), vec2(.5, 1.5)) : side(vec2(l.x, a.z) / a.y, vec2(-1., 0.), vec2(1.), vec2(1.5, 1.));
vec3 c = texture2D(map, q / vec2(2., 1.5)).rgb * .96 + wet.z * vec3(.5, .56, .7);
vec2 s = vec2(atan(l.x, a.z), l.y / length(l.xz));
for (int i = 0; i < 3; i++) { float k = float(i), z = 1. + k * .8;
  if (wet.x > .04) { vec2 u = vec2(s.x * 26. * z + s.y * 1.5, s.y * 2.2 * z + t * 5.5), g = floor(u), f = fract(u); u.y += h1(vec2(g.x, k)) * 7.; g = floor(u); f = fract(u); float n = h1(g + k * 17.); c = mix(c, vec3(.62, .68, .76) * lit, step(n, .34 * min(1.3, wet.x)) * step(abs(f.x - .5), .045 * z) * step(f.y, .22) * .4); }
  if (wet.y > .04) { vec2 u = vec2(s.x * 11. * z + sin(t * .6 + k * 2.) * .35, s.y * 11. * z + t * (1.1 + k * .25)), g = floor(u), f = fract(u) - .5; float n = h1(g + k * 31.); vec2 o = (vec2(h1(g + 3.), h1(g + 9.)) - .5) * .7; float w = .045 + .05 * n; c = mix(c, vec3(.95, .97, 1.) * lit, step(n, .55 * wet.y) * step(abs(f.x - o.x), w) * step(abs(f.y - o.y), w) * .9); } }
gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); m.onBeforeRender = () => { src.seen = src.n; }; m.userData.src = src; (src.mats ||= []).push(m); return m; }
// [yaw, pitch, part of the square view (x, y from the top, w, h), place on the sheet (x, y from the bottom)]
const H = Math.PI / 2, SIDES = [[0, 0, [0, 0, 1, 1], [0, 0]], [H, 0, [0.5, 0, 0.5, 1], [1, 0]], [-H, 0, [0, 0, 0.5, 1], [1.5, 0]], [0, -H, [0, 0, 1, 0.5], [1, 1]], [0, H, [0, 0.5, 1, 0.5], [0, 1]]];
export function makePanes(renderer, touch) {
  const cam = new THREE.PerspectiveCamera(90, 1, 0.3, 620), P = new THREE.Vector3(), N = touch ? 640 : 1024; cam.rotation.order = 'YXZ'; let n = 0, wait = 0; const spare = [];
  function shoot(src, i, yard, sky) { const [ya, pi, [ox, oy, w, h], [sx, sy]] = SIDES[i], a = typeof src.a === 'function' ? src.a() : src.a, p = [...src.p()]; p[0] += 0.071; p[2] += 0.037;   // never exactly on an edge of the ground: seen sideways it breaks
    if (yard.height) p[1] = Math.max(p[1], yard.height(p[0], p[2]) + 1.7);
    if (!src.rt) { src.rt = spare.pop() || new THREE.WebGLRenderTarget(N * 2, N * 1.5, { type: THREE.HalfFloatType, samples: 4 }); for (const m of src.mats) { m.uniforms.map.value = src.rt.texture; m.uniforms.px.value = 1 / N; } }
    cam.position.set(...p); cam.rotation.set(pi, a + ya, 0); cam.updateMatrixWorld(); P.set(p[0] - Math.sin(a) * 9, 0, p[2] - Math.cos(a) * 9); if (yard.height) P.y = yard.height(P.x, P.z);
    yard.step(0, cam, P, false, sky, true); const rt = src.rt, sh = renderer.shadowMap.autoUpdate; rt.viewport.set((sx - ox) * N, (sy - (1 - oy - h)) * N, N, N); rt.scissor.set(sx * N, sy * N, w * N, h * N); rt.scissorTest = true;
    renderer.shadowMap.autoUpdate = i === 0 || shadowOf !== src; shadowOf = src; renderer.setRenderTarget(rt); renderer.render(yard.scene, cam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = sh; }
  let shadowOf = null;
  const sigOf = (s, sky) => { const p = s.p(), h = ((env.h % 24) + 24) % 24, dusk = h > 5 && h < 8.5 || h > 17 && h < 21; return [Math.floor(env.h * (dusk ? 6 : 2)), ...['cloud', 'rain', 'fog', 'fall', 'cover', 'damp', 'spring', 'autumn', 'winter'].map(k => Math.round(W[k] * 5)), ...p.map(v => Math.round(v * 2)), env.season].join(); };
  return {
    // one side at most in a frame, and only of a window that was in sight; all: a new place, every window gets its view ahead at once
    step(list, yard, dt, sky, all) { n++; wait -= dt; U.t.value = (U.t.value + dt) % 600; U.wet.value.set(W.rain, W.fall, W.flash * 0.6); U.lit.value = 0.25 + 0.75 * (sky.day ?? 1); if (all) shadowOf = null; let best = null;
      for (const s of list) { s.n = n; const g = sigOf(s, sky); if (g !== s.sig || !s.rt) { const now = !s.rt || Math.abs(env.h - s.h) > 0.8 || env.season !== s.se;   // a jump in time is shown at once
        s.h = env.h; s.se = env.season; if (all || now || !s.left.length) { s.sig = g; s.left = [0, 1, 2, 3, 4]; s.fast = now || all; } }
        if (all) { shoot(s, s.left.shift(), yard, sky); s.seen = n; } else if (s.left.length && (n - s.seen < 3 || s.fast) && (s.fast || wait < 0) && (!best || s.left.length > best.left.length)) best = s; }
      if (best) { shoot(best, best.left.shift(), yard, sky); wait = touch ? 0.25 : 0.12; } return !!best; },
    free(list) { shadowOf = null; for (const s of list) { s.left = []; if (s.rt) { spare.push(s.rt); s.rt = null; } } } }; }
