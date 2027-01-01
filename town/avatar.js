// Picture of the new City's character for the app (profile, sidebar): full body and a head-and-shoulders crop, as data URLs.
import * as THREE from 'three';
import { makeHero } from './hero.js';
import { START } from './wear.js';
export function renderAvatar(outfit, look) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new THREE.Scene(), h = makeHero(null); r.setPixelRatio(1); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const k = new THREE.DirectionalLight(0xfff0d8, 2.6), b = new THREE.DirectionalLight(0xa8c0ff, 1.2); k.position.set(2, 4, 4); b.position.set(-3, 3, -2); s.add(new THREE.HemisphereLight(0xf0ece4, 0x8a7c6c, 2.2), k, b);
  h.dress({ ...START, shoes: 'sneak_white', ...(outfit || {}) }, { skin: 1, eyes: 0, hair: 'short', hairc: 0, beard: 'stubble', ...(look || {}) }); for (let i = 0; i < 40; i++) h.animate({ speed: 0, run: 0, air: false, vy: 0 }, 0.05); h.root.rotation.y = 0.38; s.add(h.root);
  const shot = (w, hh, fov, y, d, up) => { r.setSize(w, hh, false); const c = new THREE.PerspectiveCamera(fov, w / hh, 0.05, 50); c.position.set(0, y + up, d); c.lookAt(0, y, 0); r.render(s, c); return r.domElement.toDataURL('image/png'); };
  const full = shot(240, 380, 24, 0.9, 4.7, 0.25), head = shot(180, 180, 24, 1.62, 1.2, 0.04); h.root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); r.dispose(); r.forceContextLoss(); return { full, head }; }
