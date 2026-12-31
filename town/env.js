// Season, weather and time of day: what is chosen, what changes by itself, and what it does to the materials outside.
import * as THREE from 'three';
import { S, save } from './state.js';
export const SEASONS = [['spring', 'Весна'], ['summer', 'Лето'], ['autumn', 'Осень'], ['winter', 'Зима']], TIMES = [['morning', 'Утро', 7.6], ['day', 'День', 13], ['evening', 'Вечер', 18.3], ['night', 'Ночь', 23.5]], WEATHER = [['clear', 'Ясно'], ['clouds', 'Облачно'], ['rain', 'Дождь'], ['storm', 'Гроза'], ['fog', 'Туман'], ['snow', 'Снег']];
const KIND = { clear: [0.08, 0, 0, 0], clouds: [0.8, 0, 0, 0], rain: [0.92, 1, 0, 0], storm: [1, 1.35, 0, 0], fog: [0.6, 0, 1, 0], snow: [0.75, 0, 0.12, 1] };   // cloud, rain, fog, snowfall
const ODDS = { spring: { clear: 48, clouds: 25, rain: 20, storm: 3, fog: 4 }, summer: { clear: 68, clouds: 15, rain: 7, storm: 8, fog: 2 }, autumn: { clear: 38, clouds: 25, rain: 24, storm: 3, fog: 10 }, winter: { clear: 42, clouds: 20, snow: 33, fog: 5 } };
const YEAR = ['summer', 'autumn', 'winter', 'spring'], LONG = 72;   // a season lasts three days of the game
const E = S.env = { season: 'auto', time: 'auto', weather: 'auto', h: 10, now: 'clear', until: 17, ...(S.env || {}) };
export const env = E, seasonNow = () => E.season === 'auto' ? YEAR[Math.floor(E.h / LONG) % 4] : E.season, weatherNow = () => E.weather === 'auto' ? E.now : E.weather;
const roll = () => { const o = ODDS[seasonNow()]; let r = Math.random() * 100, k = 'clear'; for (const q in o) { r -= o[q]; if (r <= 0) { k = q; break; } } E.now = k; E.until = E.h + 5 + Math.random() * 6; };
export const W = { cloud: 0, rain: 0, fog: 0, fall: 0, cover: 0, damp: 0, spring: 0, autumn: 0, winter: 0, flash: 0, bolt: 0 };
export const choose = (k, v) => { E[k] = v; if (k === 'time' && v !== 'auto') { const t = TIMES.find(q => q[0] === v)[2]; E.h = Math.floor(E.h / 24) * 24 + t; } if (k === 'season' || k === 'weather') { if (v === 'auto') roll(); if (k === 'season' && E.weather === 'auto' && !(E.now in ODDS[seasonNow()])) roll(); } fast = 3; save(); };
let fast = 0, set = false;
// called every frame; returns true at the moment lightning strikes
export function weather(dt) {
  if (E.weather === 'auto' && (E.h > E.until || E.until - E.h > 24 || !(E.now in ODDS[seasonNow()]))) roll();
  const s = seasonNow(), k = KIND[weatherNow()], r = set ? 1 - Math.exp(-dt * (fast > 0 ? 1.6 : 0.25)) : 1, to = (q, v, m = r) => { W[q] += (v - W[q]) * m; if (Math.abs(W[q] - v) < 0.003) W[q] = v; }; fast -= dt; set = true;
  to('cloud', k[0]); to('rain', k[1]); to('fog', k[2]); to('fall', k[3]); for (const q of ['spring', 'autumn', 'winter']) to(q, s === q ? 1 : 0);
  to('cover', s === 'winter' ? 1 : k[3] ? 0.8 : 0); to('damp', Math.min(1, k[1]) * (W.cover > 0.4 ? 0 : 1), k[1] ? r : r * 0.35);
  W.flash *= Math.exp(-7 * dt); if (weatherNow() === 'storm' && (W.bolt -= dt) < 0) { W.bolt = 5 + Math.random() * 12; W.flash = 1; return true; } return false; }

// ---------- materials: the same numbers for all of them, zero while a room is drawn ----------
const U = { uSnow: { value: 0 }, uDamp: { value: 0 }, uSpr: { value: 0 }, uAut: { value: 0 }, uBare: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) } }, leaves = [], T = { summer: [1.12, 1.42, 0.86], spring: [1.12, 1.62, 0.92], autumn: [1.62, 1.12, 0.72], winter: [1.25, 1.12, 0.95] };
export function outside(on) { U.uSnow.value = on ? W.cover : 0; U.uDamp.value = on ? W.damp : 0; if (!on) return; U.uSpr.value = W.spring; U.uAut.value = W.autumn; U.uBare.value = W.winter; const s = 1 - Math.min(1, W.spring + W.autumn + W.winter); U.uTint.value.set(...[0, 1, 2].map(i => T.summer[i] * s + T.spring[i] * W.spring + T.autumn[i] * W.autumn + T.winter[i] * W.winter)); for (const m of leaves) m.visible = W.winter < 0.97; }
// snow: how much stays on it; kind: '' | 'grass' | 'hill' (green parts only) | 'leaf'
export function weathered(m, snow = 1, kind = '') { if (m.userData.out) return m; m.userData.out = true; if (kind === 'leaf') leaves.push(m); const A = snow.toFixed(2);
  m.onBeforeCompile = q => { Object.assign(q.uniforms, U); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOut;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wOut = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwOut = instanceMatrix * wOut;\n#endif\nvOut = (modelMatrix * wOut).xyz;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOut; uniform float uSnow, uDamp, uSpr, uAut, uBare; uniform vec3 uTint;
float hOut(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float nOut(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hOut(i), hOut(i + vec2(1., 0.)), f.x), mix(hOut(i + vec2(0., 1.)), hOut(i + vec2(1., 1.)), f.x), f.y); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float up = dot(normal, viewMatrix[1].xyz);
${kind === 'leaf' ? `float gr = texture2D(map, vMapUv).g * 1.25, id = fract(vColor.g * 431. + vColor.r * 173.); if (hOut(floor(vOut.xz * 4.) + floor(vOut.y * 4.)) < uBare * 1.05) discard;
vec3 fallC = id > .72 ? vec3(.44, .11, .04) : mix(vec3(.58, .23, .04), vec3(.62, .4, .06), id * 1.38), sprC = id > .68 ? vec3(.78, .5, .56) : id > .5 ? vec3(.8, .78, .7) : vColor * vec3(1.7, 2.1, 1.2);
diffuseColor.rgb = mix(mix(diffuseColor.rgb * vec3(1.15, 1.5, .95), sprC * gr, uSpr), fallC * gr, uAut);` : ''}
${kind === 'grass' ? `diffuseColor.rgb *= uTint; { vec2 c = floor(vOut.xz * 7.); float h = hOut(c); if (h > 1. - .1 * uAut * smoothstep(.35, .7, nOut(vOut.xz * .12))) diffuseColor.rgb = mix(vec3(.5, .2, .04), vec3(.6, .4, .08), hOut(c + 7.)); if (h < .012 * uSpr) diffuseColor.rgb = h < .006 ? vec3(.75, .65, .15) : vec3(.75, .75, .72); }` : ''}
${kind === 'hill' ? 'if (vColor.g > vColor.r * 1.02) diffuseColor.rgb *= uTint;' : ''}
diffuseColor.rgb *= 1. - .3 * uDamp * smoothstep(.5, .9, up);
if (uSnow > .001) { float n = nOut(vOut.xz * .7) * .7 + nOut(vOut.xz * 3.1) * .3; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.7, .74, .82) * (.92 + .08 * n), smoothstep(.42, .72, up) * smoothstep(n * .8, n * .8 + .22, uSnow * ${A} * 1.02)); } }`); };
  m.customProgramCacheKey = () => 'out' + A + kind; m.needsUpdate = true; return m; }
