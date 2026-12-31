// Windows look out on the real city: it is drawn from the window's own place into a picture, and the glass shows the part you see from where you stand.
import * as THREE from 'three';
const TX = 1.75, TY = 1.12;   // half the width and height of the picture at a distance of one
// src: { p: () => [x, y, z] in the city, a: yaw of the camera there }; ry: how the glass is turned inside
export const source = (p, a) => ({ p, a, rt: null, seen: 0, t: 0 });
export function pane(src, ry, o = {}) { const m = new THREE.ShaderMaterial({ uniforms: { map: { value: null }, r: { value: new THREE.Vector2(Math.cos(ry), Math.sin(ry)) } }, ...o,
  vertexShader: 'varying vec3 d; void main() { vec4 w = modelMatrix * vec4(position, 1.); d = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D map; uniform vec2 r; varying vec3 d; void main() { vec3 l = vec3(d.x * r.x - d.z * r.y, d.y, d.x * r.y + d.z * r.x); vec2 q = l.xy / max(.05, -l.z) / vec2(${TX}, ${TY}); gl_FragColor = vec4(texture2D(map, clamp(q * .5 + .5, .002, .998)).rgb * .96, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); m.onBeforeRender = () => { src.seen = src.n; }; m.userData.src = src; (src.mats ||= []).push(m); return m; }
export function makePanes(renderer, touch) {
  const cam = new THREE.PerspectiveCamera(2 * Math.atan(TY) * 180 / Math.PI, TX / TY, 0.3, 620), P = new THREE.Vector3(), W = touch ? 896 : 1408; let n = 0, spare = [];
  function shoot(src, yard, dt, sky) { if (!src.rt) { src.rt = spare.pop() || new THREE.WebGLRenderTarget(W, Math.round(W * TY / TX), { type: THREE.HalfFloatType, samples: touch ? 0 : 2 }); for (const m of src.mats) m.uniforms.map.value = src.rt.texture; }
    const p = [...src.p()]; if (yard.height) p[1] = Math.max(p[1], yard.height(p[0], p[2]) + 1.7); cam.position.set(...p); cam.rotation.set(0, typeof src.a === 'function' ? src.a() : src.a, 0); cam.updateMatrixWorld(); P.set(p[0] - Math.sin(cam.rotation.y) * 9, 0, p[2] - Math.cos(cam.rotation.y) * 9); if (yard.height) P.y = yard.height(P.x, P.z);
    yard.step(dt, cam, P, false, sky); renderer.setRenderTarget(src.rt); renderer.render(yard.scene, cam); renderer.setRenderTarget(null); src.t = 0; }
  return {
    // one picture at most in a frame, and only of a window that was in sight
    step(list, yard, dt, sky, all) { n++; let best = null; for (const s of list) { s.n = n; s.t += dt; if (all) { shoot(s, yard, 0, sky); s.seen = n; } else if (n - s.seen < 3 && s.t > (touch ? 0.3 : 0.09) && (!best || s.t > best.t)) best = s; } if (best) shoot(best, yard, Math.min(best.t, 0.35), sky); return !!best; },
    free(list) { for (const s of list) if (s.rt) { spare.push(s.rt); s.rt = null; } } }; }
