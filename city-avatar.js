// Picture of your City character for the app (profile, sidebar): full body and a head-and-shoulders crop, as data URLs.
import * as THREE from './vendor/three.module.min.js';
import { buildChar } from './city-wear.js';

export function renderAvatar(outfit, look) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.outputColorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Scene();
  s.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.6));
  const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(3, 6, 6); s.add(dl);
  const mats = new Map(), geos = [];
  const M = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85 })); return mats.get(c); };
  const put = (geo, c, x, y, z, g) => { geos.push(geo); const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); g.add(m); return m; };
  const h = {
    box: (w, hh, d, c, x, y, z, g) => put(new THREE.BoxGeometry(w, hh, d), c, x, y, z, g),
    cyl: (rt, rb, hh, c, x, y, z, seg, g) => put(new THREE.CylinderGeometry(rt, rb, hh, seg || 8), c, x, y, z, g),
    ico: (rad, c, x, y, z, g) => put(new THREE.IcosahedronGeometry(rad, 0), c, x, y, z, g)
  };
  const g = new THREE.Group(); buildChar(g, h, outfit, look); g.rotation.y = -0.38; s.add(g);
  const shot = (w, hh, fov, at, dist) => {
    r.setSize(w, hh, false);
    const cam = new THREE.PerspectiveCamera(fov, w / hh, 0.05, 50);
    cam.position.set(Math.sin(0.12) * dist, at.y + dist * 0.12, Math.cos(0.12) * dist); cam.lookAt(at);
    r.render(s, cam); return r.domElement.toDataURL('image/png');
  };
  const full = shot(240, 380, 30, new THREE.Vector3(0, 1.4, 0), 6.4);
  const head = shot(180, 180, 30, new THREE.Vector3(0, 2.02, 0), 2.6);
  geos.forEach(x => x.dispose()); mats.forEach(m => m.dispose()); r.dispose(); r.forceContextLoss();
  return { full, head };
}
