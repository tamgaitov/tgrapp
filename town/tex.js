// Small pixel textures drawn in code: noisy, worn, magnified without smoothing.
import * as THREE from 'three';
export function rng(seed) { let q = seed || 1; return () => (q = q * 16807 % 2147483647) / 2147483647; }
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
export function toTex(c, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t;
}
// tileable value noise, 0..1
export function noise(seed, n) {
  const r = rng(seed), g = Array.from({ length: n * n }, r), s = t => t * t * (3 - 2 * t);
  return (u, v) => { u = (u % 1 + 1) % 1 * n; v = (v % 1 + 1) % 1 * n; const x = u | 0, y = v | 0, a = s(u - x), b = s(v - y), x1 = (x + 1) % n, y1 = (y + 1) % n;
    return (g[y * n + x] * (1 - a) + g[y * n + x1] * a) * (1 - b) + (g[y1 * n + x] * (1 - a) + g[y1 * n + x1] * a) * b; };
}
// base colour + big stains + single-pixel grain; f(u, v, colour) can change a pixel further
export function grainy(w, h, rgb, { grain = 14, stain = 20, cells = 5, seed = 7, f } = {}) {
  return canvas(w, h, c => {
    const im = c.createImageData(w, h), r = rng(seed), a = noise(seed + 1, cells), b = noise(seed + 2, cells * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h, d = (a(u, v) - 0.5) * stain + (b(u, v) - 0.5) * stain * 0.7 + (r() - 0.5) * grain, i = (y * w + x) * 4;
      let p = [rgb[0] + d, rgb[1] + d * 0.95, rgb[2] + d * 0.85]; if (f) p = f(u, v, p, r) || p;
      im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  });
}
export const mat = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
export const plain = (color, o = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...o });
