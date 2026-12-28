// Catalog of things you can buy in the city and place in your house.
// Each item: footprint w × d (metres, front faces +z at rotation 0), price in coins, which shop sells it, and a builder.
// build(g, h): add meshes to group g with the helpers h.box(w, h, d, color, x, y, z, g) / h.cyl(rt, rb, h, color, x, y, z, seg, g) / h.glow(...)
export const WALLS = [0xf3ead8, 0xdfe9f2, 0xe8dcef, 0xdcefe0, 0xf6d7c3, 0x4a4f5c, 0x2f3b33];
export const FLOORS = [0xb08254, 0xd9b98b, 0x6b4a34, 0xd8d8d8, 0x8a9bb0, 0x3d3f45];

import { kitSwap, kitCar, bakeCar, onKits } from './city-kits.js';

const WOOD = 0x9b6b43, DARK = 0x4e342e, LIGHT = 0xdcc39c, WHITE = 0xf2f0ea, BLACK = 0x26262b, METAL = 0x9aa3ab;

function legs(h, g, w, d, y, c = DARK, s = 0.08) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box(s, y, s, c, sx * (w / 2 - s), y / 2, sz * (d / 2 - s), g);
}

export const CATALOG = [
  // ---------- furniture shop ----------
  { id: 'sofa', name: 'Sofa', price: 500, shop: 'furniture', w: 2.6, d: 1, seat: [[-0.6, 0.08, 0.69], [0.6, 0.08, 0.69]], build(g, h) {
    const C = 0x5c7fa3, L = 0x7898bb;
    h.box(2.6, 0.4, 1, C, 0, 0.35, 0, g); h.box(2.6, 0.8, 0.25, C, 0, 0.9, -0.375, g);
    h.box(0.25, 0.6, 1, C, -1.175, 0.6, 0, g); h.box(0.25, 0.6, 1, C, 1.175, 0.6, 0, g);
    h.box(1.04, 0.14, 0.72, L, -0.54, 0.62, 0.1, g); h.box(1.04, 0.14, 0.72, L, 0.54, 0.62, 0.1, g);
    h.box(0.5, 0.42, 0.14, 0xe9c46a, -0.75, 0.9, -0.2, g);
    legs(h, g, 2.5, 0.9, 0.15);
  } },
  { id: 'sofa2', name: 'Corner sofa', price: 840, shop: 'furniture', w: 2.8, d: 2, seat: [[-0.9, -0.32, 0.69], [0.2, -0.32, 0.69]], build(g, h) {
    const C = 0x6b6f76, L = 0x8a8f97;
    h.box(2.8, 0.4, 1, C, 0, 0.35, -0.5, g); h.box(2.8, 0.8, 0.25, C, 0, 0.9, -0.875, g);
    h.box(1, 0.4, 1, C, 0.9, 0.35, 0.5, g); h.box(0.25, 0.8, 2, C, 1.275, 0.9, 0, g);
    h.box(0.25, 0.6, 1, C, -1.275, 0.6, -0.5, g);
    h.box(2.2, 0.14, 0.72, L, -0.15, 0.62, -0.4, g); h.box(0.72, 0.14, 0.9, L, 0.85, 0.62, 0.45, g);
    h.box(0.5, 0.42, 0.14, 0xe76f51, -0.8, 0.9, -0.7, g);
  } },
  { id: 'armchair', name: 'Armchair', price: 240, shop: 'furniture', w: 1.1, d: 1, seat: [[0, 0.06, 0.69]], build(g, h) {
    const C = 0xc26a4a, L = 0xd98563;
    h.box(1.1, 0.4, 1, C, 0, 0.35, 0, g); h.box(1.1, 0.85, 0.22, C, 0, 0.9, -0.39, g);
    h.box(0.2, 0.6, 1, C, -0.45, 0.6, 0, g); h.box(0.2, 0.6, 1, C, 0.45, 0.6, 0, g);
    h.box(0.68, 0.14, 0.74, L, 0, 0.62, 0.08, g); legs(h, g, 1, 0.9, 0.15);
  } },
  { id: 'bed', name: 'Double bed', price: 600, shop: 'furniture', w: 2.6, d: 3.3, lie: [0.95, 1.03], build(g, h) {
    h.box(2.6, 0.35, 3.3, WOOD, 0, 0.3, 0, g); h.box(2.48, 0.25, 3.18, WHITE, 0, 0.6, 0.02, g);
    h.box(2.54, 0.06, 2, 0x4a6fa5, 0, 0.755, 0.6, g); h.box(2.54, 0.32, 0.06, 0x4a6fa5, 0, 0.62, 1.62, g);
    h.box(0.95, 0.12, 0.5, 0xffffff, -0.62, 0.785, -1.22, g); h.box(0.95, 0.12, 0.5, 0xffffff, 0.62, 0.785, -1.22, g);
    h.box(2.6, 1.25, 0.15, WOOD, 0, 0.82, -1.58, g); h.box(2.4, 0.12, 0.16, DARK, 0, 1.4, -1.58, g);
  } },
  { id: 'bed1', name: 'Single bed', price: 320, shop: 'furniture', w: 1.5, d: 3.1, lie: [0.97, 0.99], build(g, h) {
    h.box(1.5, 0.35, 3.1, LIGHT, 0, 0.3, 0, g); h.box(1.4, 0.22, 3, WHITE, 0, 0.58, 0, g);
    h.box(1.44, 0.06, 1.9, 0x7cb342, 0, 0.72, 0.52, g); h.box(1.44, 0.3, 0.05, 0x7cb342, 0, 0.6, 1.49, g);
    h.box(0.95, 0.11, 0.48, 0xffffff, 0, 0.745, -1.16, g);
    h.box(1.5, 1, 0.12, LIGHT, 0, 0.62, -1.5, g);
  } },
  { id: 'nightstand', name: 'Nightstand', price: 120, shop: 'furniture', w: 0.6, d: 0.5, build(g, h) {
    h.box(0.6, 0.55, 0.5, WOOD, 0, 0.275, 0, g); h.box(0.5, 0.03, 0.02, DARK, 0, 0.36, 0.26, g);
    h.cyl(0.05, 0.08, 0.22, 0xdddddd, 0, 0.66, 0, 10, g); h.glow(0.11, 0.17, 0.2, 0xfff1c1, 0, 0.86, 0, 12, g);
  } },
  { id: 'coffee', name: 'Coffee table', price: 160, shop: 'furniture', w: 1.4, d: 0.8, surf: 0.49, build(g, h) {
    h.box(1.4, 0.08, 0.8, LIGHT, 0, 0.45, 0, g); legs(h, g, 1.3, 0.7, 0.41, WOOD);
    h.box(0.3, 0.04, 0.22, 0xe63946, 0.3, 0.51, 0.1, g); h.cyl(0.06, 0.05, 0.1, WHITE, -0.35, 0.54, -0.1, 10, g);
  } },
  { id: 'dining', name: 'Dining table', price: 300, shop: 'furniture', w: 1.8, d: 1, surf: 0.82, build(g, h) {
    h.box(1.8, 0.08, 1, WOOD, 0, 0.78, 0, g); legs(h, g, 1.7, 0.9, 0.74, DARK);
    h.cyl(0.12, 0.09, 0.18, 0xffffff, 0, 0.91, 0, 12, g); h.box(0.12, 0.2, 0.12, 0xef476f, 0, 1.05, 0, g);
  } },
  { id: 'chair', name: 'Chair', price: 80, shop: 'furniture', w: 0.55, d: 0.55, seat: [[0, 0.02, 0.51]], build(g, h) {
    h.box(0.5, 0.07, 0.5, WOOD, 0, 0.47, 0, g); legs(h, g, 0.48, 0.48, 0.44, DARK, 0.06);
    h.box(0.5, 0.5, 0.06, WOOD, 0, 0.78, -0.22, g);
  } },
  { id: 'desk', name: 'Desk', price: 260, shop: 'furniture', w: 1.6, d: 0.7, surf: 0.795, build(g, h) {
    h.box(1.6, 0.07, 0.7, LIGHT, 0, 0.76, 0, g); h.box(0.06, 0.72, 0.66, LIGHT, -0.75, 0.36, 0, g);
    h.box(0.45, 0.72, 0.64, WHITE, 0.5, 0.36, 0, g); h.box(0.3, 0.03, 0.02, METAL, 0.5, 0.5, 0.33, g); h.box(0.3, 0.03, 0.02, METAL, 0.5, 0.25, 0.33, g);
  } },
  { id: 'officechair', name: 'Office chair', price: 180, shop: 'furniture', w: 0.6, d: 0.6, seat: [[0, 0.03, 0.53]], build(g, h) {
    h.cyl(0.3, 0.3, 0.05, BLACK, 0, 0.06, 0, 10, g); h.cyl(0.035, 0.035, 0.35, METAL, 0, 0.27, 0, 8, g);
    h.box(0.55, 0.1, 0.55, BLACK, 0, 0.48, 0, g); h.box(0.5, 0.65, 0.08, BLACK, 0, 0.85, -0.25, g);
  } },
  { id: 'bookshelf', name: 'Bookshelf', price: 280, shop: 'furniture', w: 1.4, d: 0.4, build(g, h) {
    h.box(0.06, 2, 0.4, WOOD, -0.67, 1, 0, g); h.box(0.06, 2, 0.4, WOOD, 0.67, 1, 0, g); h.box(1.4, 2, 0.04, DARK, 0, 1, -0.18, g);
    const cols = [0xe63946, 0x457b9d, 0xf4a261, 0x2a9d8f, 0x8d6cab, 0xe9c46a, 0x264653];
    [0.04, 0.52, 1, 1.48, 1.96].forEach((y, s) => {
      h.box(1.4, 0.05, 0.4, WOOD, 0, y, 0, g);
      if (s < 4) { let x = -0.6; for (let k = 0; x < 0.5; k++) { const bw = 0.08 + ((k * 7 + s * 3) % 4) * 0.02, bh = 0.3 + ((k * 5 + s) % 3) * 0.05;
        h.box(bw, bh, 0.28, cols[(k + s * 2) % cols.length], x + bw / 2, y + 0.03 + bh / 2, 0.02, g); x += bw + 0.015; } }
    });
  } },
  { id: 'wardrobe', name: 'Wardrobe', price: 400, shop: 'furniture', w: 1.6, d: 0.6, use: 'closet', build(g, h) {
    h.box(1.6, 2.2, 0.6, 0xece6dc, 0, 1.1, 0, g); h.box(0.02, 2.05, 0.01, 0xa89f91, 0, 1.1, 0.305, g);
    h.box(0.04, 0.3, 0.04, METAL, -0.1, 1.15, 0.32, g); h.box(0.04, 0.3, 0.04, METAL, 0.1, 1.15, 0.32, g);
    h.box(1.66, 0.06, 0.64, WOOD, 0, 2.22, 0, g);
  } },
  { id: 'kitchen', name: 'Kitchen counter', price: 440, shop: 'furniture', w: 2.4, d: 0.7, surf: 0.92, build(g, h) {
    h.box(2.4, 0.86, 0.68, WHITE, 0, 0.43, 0, g); h.box(2.44, 0.06, 0.72, 0x44474f, 0, 0.89, 0, g);
    // sink: steel rim, deep basin, drain
    h.box(0.66, 0.012, 0.48, 0xc9d0d6, -0.6, 0.926, 0.03, g); h.box(0.54, 0.014, 0.36, 0x6f7880, -0.6, 0.93, 0.03, g); h.cyl(0.035, 0.035, 0.016, 0x2b2f33, -0.6, 0.932, 0.03, 10, g);
    // tap: base, tall neck, spout over the basin, two handles
    h.cyl(0.045, 0.055, 0.05, METAL, -0.6, 0.945, -0.26, 12, g); h.cyl(0.025, 0.025, 0.42, METAL, -0.6, 1.17, -0.26, 10, g);
    h.box(0.05, 0.05, 0.3, METAL, -0.6, 1.38, -0.13, g); h.cyl(0.03, 0.025, 0.1, METAL, -0.6, 1.33, 0.0, 10, g);
    for (const x of [-0.75, -0.45]) { h.cyl(0.03, 0.03, 0.06, METAL, x, 0.95, -0.26, 8, g); h.box(0.1, 0.02, 0.025, 0xd32f2f * (x < -0.6) + 0x1976d2 * (x > -0.6), x, 0.99, -0.26, g); }
    // hob and oven
    h.box(0.86, 0.012, 0.56, 0x1d1e22, 0.65, 0.926, 0, g);
    for (const [x, z] of [[0.45, -0.13], [0.85, -0.13], [0.45, 0.15], [0.85, 0.15]]) h.cyl(0.11, 0.11, 0.008, 0x3a3c42, x, 0.936, z, 16, g);
    h.box(0.76, 0.5, 0.02, 0x23252b, 0.65, 0.42, 0.345, g); h.box(0.6, 0.3, 0.01, 0x3b4452, 0.65, 0.42, 0.357, g); h.box(0.5, 0.03, 0.04, METAL, 0.65, 0.72, 0.37, g);
    // cabinet doors and handles
    for (const x of [-1.05, -0.45, 0.2, 1.1]) h.box(0.02, 0.7, 0.01, 0xcfcac0, x, 0.42, 0.345, g);
    for (const x of [-0.95, -0.55, -0.15]) h.box(0.03, 0.14, 0.03, METAL, x, 0.65, 0.36, g);
  } },
  { id: 'lamp', name: 'Floor lamp', price: 100, shop: 'furniture', w: 0.45, d: 0.45, build(g, h) {
    h.cyl(0.2, 0.22, 0.05, BLACK, 0, 0.025, 0, 12, g); h.cyl(0.025, 0.025, 1.55, BLACK, 0, 0.8, 0, 6, g);
    h.glow(0.17, 0.27, 0.35, 0xfff1c1, 0, 1.6, 0, 14, g);
  } },
  { id: 'plant', name: 'Plant', price: 60, shop: 'furniture', w: 0.6, d: 0.6, build(g, h) {
    h.cyl(0.22, 0.17, 0.4, 0xc0703f, 0, 0.2, 0, 10, g);
    h.ico(0.36, 0x3f9b4b, 0, 0.75, 0, g); h.ico(0.26, 0x4fae5a, 0.15, 0.58, 0.12, g);
  } },
  { id: 'tallplant', name: 'Tall plant', price: 90, shop: 'furniture', w: 0.6, d: 0.6, build(g, h) {
    h.cyl(0.2, 0.2, 0.5, WHITE, 0, 0.25, 0, 10, g); h.cyl(0.03, 0.03, 0.8, DARK, 0, 0.8, 0, 6, g);
    h.cone(0.42, 1.1, 0x2f8a46, 0, 1.55, 0, g);
  } },
  { id: 'rug', name: 'Rug', price: 120, shop: 'furniture', w: 2.4, d: 1.6, walk: true, build(g, h) {
    h.box(2.4, 0.03, 1.6, 0xb5524a, 0, 0.015, 0, g, false); h.box(2, 0.032, 1.2, 0xe9c46a, 0, 0.017, 0, g, false); h.box(1.6, 0.034, 0.8, 0xb5524a, 0, 0.019, 0, g, false);
  } },
  { id: 'roundrug', name: 'Round rug', price: 100, shop: 'furniture', w: 2, d: 2, walk: true, build(g, h) {
    h.cyl(1, 1, 0.03, 0x6a8caf, 0, 0.015, 0, 28, g); h.cyl(0.7, 0.7, 0.032, 0xdfe7ef, 0, 0.017, 0, 28, g);
  } },
  { id: 'tvstand', name: 'TV stand', price: 220, shop: 'furniture', w: 1.8, d: 0.5, surf: 0.5, build(g, h) {
    h.box(1.8, 0.46, 0.48, DARK, 0, 0.27, 0, g); h.box(1.84, 0.04, 0.5, WOOD, 0, 0.48, 0, g);
    h.box(0.84, 0.3, 0.01, 0x3a2a22, -0.44, 0.27, 0.242, g); h.box(0.84, 0.3, 0.01, 0x3a2a22, 0.44, 0.27, 0.242, g);
    for (const x of [-0.8, 0.8]) h.box(0.08, 0.04, 0.4, BLACK, x, 0.02, 0, g);
  } },
  { id: 'sidetable', name: 'Side table', price: 90, shop: 'furniture', w: 0.7, d: 0.6, surf: 0.66, build(g, h) {
    h.box(0.7, 0.05, 0.6, WOOD, 0, 0.635, 0, g); h.box(0.62, 0.03, 0.52, WOOD, 0, 0.22, 0, g); legs(h, g, 0.6, 0.5, 0.61, DARK, 0.05);
  } },
  // pets: not placed, they live in your house and walk around on their own
  { id: 'cat', name: 'Cat', price: 600, shop: 'furniture', pet: 1, w: 0.4, d: 0.8, build(g, h) {
    const C = 0xe8913a, D = 0xb8661f;
    h.box(0.26, 0.22, 0.52, C, 0, 0.3, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box(0.07, 0.2, 0.07, sz > 0 ? C : D, sx * 0.08, 0.1, sz * 0.18, g);
    h.box(0.24, 0.2, 0.2, C, 0, 0.46, 0.3, g); h.box(0.1, 0.06, 0.04, 0xf3d6b5, 0, 0.41, 0.41, g);
    for (const sx of [-1, 1]) { h.cone(0.05, 0.1, D, sx * 0.07, 0.6, 0.29, g, 4); h.box(0.04, 0.04, 0.02, 0x2b3a1f, sx * 0.06, 0.48, 0.405, g); }
    const t = h.box(0.05, 0.32, 0.05, D, 0, 0.48, -0.28, g); t.rotation.x = -0.35; t.name = 'tail';
  } },
  { id: 'dog', name: 'Dog', price: 800, shop: 'furniture', pet: 1, w: 0.5, d: 1, build(g, h) {
    const C = 0xc89a63, D = 0x7a5532;
    h.box(0.34, 0.3, 0.7, C, 0, 0.42, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box(0.1, 0.3, 0.1, C, sx * 0.11, 0.15, sz * 0.25, g);
    h.box(0.3, 0.28, 0.28, C, 0, 0.66, 0.42, g); h.box(0.16, 0.12, 0.16, 0xe0c39a, 0, 0.6, 0.6, g); h.box(0.07, 0.05, 0.04, 0x1d1d1d, 0, 0.65, 0.68, g);
    for (const sx of [-1, 1]) { h.box(0.06, 0.18, 0.12, D, sx * 0.17, 0.66, 0.4, g); h.box(0.04, 0.04, 0.02, 0x1d1d1d, sx * 0.07, 0.72, 0.565, g); }
    h.box(0.36, 0.05, 0.05, 0xd32f2f, 0, 0.55, 0.3, g);
    const t = h.box(0.06, 0.26, 0.06, D, 0, 0.62, -0.38, g); t.rotation.x = -0.6; t.name = 'tail';
  } },
  { id: 'painting', name: 'Painting', price: 140, shop: 'furniture', w: 1.2, d: 0.2, build(g, h) {
    h.box(0.05, 1.1, 0.05, DARK, -0.4, 0.55, -0.05, g); h.box(0.05, 1.1, 0.05, DARK, 0.4, 0.55, -0.05, g);
    h.box(1.2, 0.85, 0.06, DARK, 0, 1.45, 0, g); h.box(1.08, 0.73, 0.02, 0x8ecae6, 0, 1.45, 0.035, g);
    h.box(0.5, 0.3, 0.02, 0x2a9d8f, -0.2, 1.24, 0.045, g); h.box(0.15, 0.15, 0.02, 0xffb703, 0.3, 1.6, 0.045, g);
  } },
  // ---------- electronics shop ----------
  { id: 'tv', name: 'TV with stand', price: 350, shop: null, w: 1.8, d: 0.5, build(g, h) {
    h.box(1.8, 0.45, 0.45, DARK, 0, 0.225, 0, g); h.box(0.3, 0.04, 0.2, BLACK, 0, 0.47, 0, g); h.box(0.06, 0.12, 0.06, BLACK, 0, 0.55, 0, g);
    h.box(1.5, 0.86, 0.06, BLACK, 0, 1.03, 0, g); h.glow(1.4, 0.76, 0.01, 0x3a86c8, 0, 1.03, 0.035, 0, g);
  } },
  { id: 'gaming', name: 'Gaming setup', price: 500, shop: null, w: 1.6, d: 0.7, use: 'pc', build(g, h) {
    h.box(1.6, 0.07, 0.7, BLACK, 0, 0.76, 0, g); legs(h, g, 1.5, 0.6, 0.72, BLACK, 0.06);
    h.box(0.9, 0.5, 0.04, BLACK, -0.15, 1.15, -0.2, g); h.screen(0.84, 0.44, -0.15, 1.15, -0.172, g);
    h.box(0.08, 0.2, 0.08, BLACK, -0.15, 0.88, -0.2, g); h.box(0.55, 0.03, 0.18, 0x333333, -0.15, 0.81, 0.12, g);
    h.box(0.25, 0.5, 0.5, BLACK, 0.6, 1.05, -0.05, g); h.glow(0.01, 0.4, 0.4, 0x00f5d4, 0.474, 1.05, -0.05, 0, g);
  } },
  { id: 'laptop', name: 'Laptop on a stand', price: 180, shop: null, w: 0.5, d: 0.4, use: 'pc', build(g, h) {
    h.box(0.4, 0.62, 0.35, LIGHT, 0, 0.31, 0, g);
    h.box(0.36, 0.02, 0.25, 0xb0b5ba, 0, 0.63, 0.04, g); h.box(0.36, 0.24, 0.02, 0xb0b5ba, 0, 0.75, -0.08, g); h.screen(0.32, 0.2, 0, 0.75, -0.066, g);
  } },
  { id: 'speaker', name: 'Speakers', price: 120, shop: null, w: 1.2, d: 0.4, build(g, h) {
    for (const x of [-0.4, 0.4]) { h.box(0.36, 1, 0.36, BLACK, x, 0.5, 0, g); h.cyl(0.12, 0.12, 0.02, 0x444444, x, 0.65, 0.18, 14, g).rotation.x = Math.PI / 2;
      h.cyl(0.07, 0.07, 0.02, 0x444444, x, 0.32, 0.18, 12, g).rotation.x = Math.PI / 2; }
  } },
  { id: 'fridge', name: 'Fridge', price: 390, shop: 'tech', w: 0.8, d: 0.7, build(g, h) {
    h.box(0.8, 1.9, 0.7, 0xe8eef2, 0, 0.95, 0, g); h.box(0.8, 0.02, 0.01, 0xa0a8ae, 0, 1.25, 0.355, g);
    h.box(0.04, 0.35, 0.04, METAL, 0.32, 1.5, 0.38, g); h.box(0.04, 0.3, 0.04, METAL, 0.32, 0.95, 0.38, g);
  } },
  { id: 'washer', name: 'Washing machine', price: 300, shop: 'tech', w: 0.7, d: 0.7, build(g, h) {
    h.box(0.7, 0.85, 0.65, WHITE, 0, 0.425, 0, g); h.cyl(0.22, 0.22, 0.04, 0x9fb3c4, 0, 0.42, 0.33, 18, g).rotation.x = Math.PI / 2;
    h.box(0.5, 0.06, 0.02, 0x666666, 0, 0.75, 0.33, g);
  } },
  { id: 'console', name: 'Game console', price: 240, shop: null, w: 0.9, d: 0.5, build(g, h) {
    h.box(0.9, 0.5, 0.45, WOOD, 0, 0.25, 0, g); h.box(0.45, 0.08, 0.3, WHITE, -0.1, 0.54, 0, g); h.glow(0.3, 0.01, 0.02, 0x4cc9f0, -0.1, 0.585, 0.1, 0, g);
    h.box(0.16, 0.04, 0.1, BLACK, 0.3, 0.52, 0.05, g);
  } },
  // computers: put them on a desk or table (top: true), walk up and use them to open your real ToDo
  { id: 'notebook', name: 'Laptop', price: 330, shop: 'tech', w: 0.42, d: 0.32, top: true, use: 'pc', build(g, h) {
    h.box(0.4, 0.02, 0.28, 0x3a3f47, 0, 0.01, 0.02, g); h.box(0.34, 0.01, 0.14, 0x22252b, 0, 0.022, 0.03, g);
    const lid = h.box(0.4, 0.26, 0.015, 0x3a3f47, 0, 0.14, -0.12, g); lid.rotation.x = -0.18; h.screen(0.36, 0.22, 0, 0.14, -0.108, g).rotation.x = -0.18;
  } },
  { id: 'pcdesk', name: 'Desktop PC', price: 680, shop: 'tech', w: 1, d: 0.45, top: true, use: 'pc', build(g, h) {
    h.box(0.2, 0.02, 0.14, BLACK, -0.1, 0.01, -0.1, g); h.box(0.04, 0.22, 0.04, BLACK, -0.1, 0.12, -0.12, g);
    h.box(0.62, 0.38, 0.03, BLACK, -0.1, 0.42, -0.12, g); h.screen(0.58, 0.34, -0.1, 0.42, -0.103, g);
    h.box(0.44, 0.02, 0.13, 0xd9dde2, -0.1, 0.012, 0.12, g); h.box(0.07, 0.02, 0.1, 0xd9dde2, 0.22, 0.012, 0.13, g);
    h.box(0.2, 0.44, 0.4, 0x2b2f36, 0.38, 0.22, -0.02, g); h.glow(0.005, 0.3, 0.02, 0x4cc9f0, 0.278, 0.24, 0.12, 0, g);
  } },
  { id: 'aio', name: 'All-in-one computer', price: 700, shop: null, w: 0.75, d: 0.35, top: true, use: 'pc', build(g, h) {
    h.box(0.24, 0.015, 0.16, 0xc9ced4, 0, 0.008, -0.08, g); h.box(0.12, 0.26, 0.03, 0xc9ced4, 0, 0.14, -0.1, g);
    h.box(0.72, 0.48, 0.03, 0xe6e9ed, 0, 0.47, -0.08, g); h.box(0.72, 0.07, 0.032, 0xc9ced4, 0, 0.255, -0.08, g); h.screen(0.68, 0.38, 0, 0.5, -0.063, g);
    h.box(0.4, 0.012, 0.12, 0xf2f3f5, 0, 0.007, 0.1, g);
  } },
  { id: 'ultra', name: 'Gaming PC', price: 1350, shop: 'tech', w: 1.6, d: 0.45, top: true, use: 'pc', build(g, h) {
    h.box(0.22, 0.48, 0.42, 0x15161a, 0.68, 0.24, -0.02, g); h.glow(0.005, 0.4, 0.34, 0xff3d81, 0.568, 0.24, -0.02, 0, g);
    h.box(0.3, 0.02, 0.16, BLACK, 0, 0.01, -0.1, g); h.box(0.05, 0.24, 0.05, BLACK, 0, 0.13, -0.12, g);
    h.box(1.1, 0.4, 0.03, BLACK, 0, 0.44, -0.12, g); h.screen(1.06, 0.36, 0, 0.44, -0.103, g);
    h.box(0.5, 0.02, 0.14, 0x1d1f24, 0, 0.012, 0.12, g); h.glow(0.48, 0.005, 0.12, 0x9b5de5, 0, 0.024, 0.12, 0, g);
  } },
  { id: 'monitor', name: 'Monitor', price: 240, shop: 'tech', w: 0.7, d: 0.3, top: true, build(g, h) {
    h.box(0.24, 0.02, 0.16, BLACK, 0, 0.01, -0.04, g); h.box(0.05, 0.24, 0.05, BLACK, 0, 0.13, -0.06, g);
    h.box(0.66, 0.4, 0.03, BLACK, 0, 0.42, -0.06, g); h.screen(0.62, 0.36, 0, 0.42, -0.043, g);
  } },
  { id: 'tv2', name: 'TV', price: 450, shop: 'tech', w: 1.6, d: 0.35, top: true, build(g, h) {
    h.box(0.5, 0.03, 0.26, BLACK, 0, 0.015, 0, g); h.box(0.08, 0.14, 0.06, BLACK, 0, 0.09, -0.02, g);
    h.box(1.55, 0.9, 0.06, BLACK, 0, 0.62, -0.02, g); h.glow(1.45, 0.8, 0.01, 0x3a86c8, 0, 0.62, 0.015, 0, g);
  } },
  { id: 'console2', name: 'Game console', price: 360, shop: 'tech', w: 0.5, d: 0.35, top: true, build(g, h) {
    h.box(0.42, 0.08, 0.3, WHITE, 0, 0.04, -0.02, g); h.glow(0.3, 0.01, 0.02, 0x4cc9f0, 0, 0.085, 0.13, 0, g);
    h.box(0.16, 0.04, 0.1, BLACK, 0.12, 0.02, 0.24, g); h.box(0.05, 0.03, 0.05, BLACK, 0.06, 0.02, 0.25, g); h.box(0.05, 0.03, 0.05, BLACK, 0.18, 0.02, 0.25, g);
  } },
  { id: 'spk', name: 'Speaker', price: 60, shop: null, w: 0.4, d: 0.4, build(g, h) {
    h.box(0.36, 1, 0.36, BLACK, 0, 0.5, 0, g); h.cyl(0.12, 0.12, 0.02, 0x444444, 0, 0.65, 0.18, 14, g).rotation.x = Math.PI / 2;
    h.cyl(0.07, 0.07, 0.02, 0x444444, 0, 0.32, 0.18, 12, g).rotation.x = Math.PI / 2;
  } },
  // sold as a pair: you get two separate speakers to place anywhere
  { id: 'spkpair', name: 'Speakers (pair)', price: 180, shop: 'tech', gives: 'spk', n: 2, w: 1.2, d: 0.4, build(g, h) {
    for (const x of [-0.4, 0.4]) { h.box(0.36, 1, 0.36, BLACK, x, 0.5, 0, g); h.cyl(0.12, 0.12, 0.02, 0x444444, x, 0.65, 0.18, 14, g).rotation.x = Math.PI / 2;
      h.cyl(0.07, 0.07, 0.02, 0x444444, x, 0.32, 0.18, 12, g).rotation.x = Math.PI / 2; }
  } },
  // phones: you carry them (Phone button in the corner) and open your real ToDo on them
  { id: 'phone', name: 'Phone', price: 220, shop: 'tech', carry: true, w: 0.3, d: 0.3, build(g, h) {
    h.box(0.32, 0.64, 0.04, 0x2b2f36, 0, 0.34, 0, g); h.screen(0.28, 0.56, 0, 0.34, 0.022, g);
  } },
  { id: 'phonepro', name: 'Phone Pro', price: 600, shop: 'tech', carry: true, w: 0.3, d: 0.3, build(g, h) {
    h.box(0.34, 0.68, 0.04, 0xc8b48a, 0, 0.36, 0, g); h.screen(0.31, 0.64, 0, 0.36, 0.022, g);
    h.box(0.1, 0.1, 0.02, 0x22252b, -0.08, 0.6, -0.025, g);
  } },
  // free, everyone has one: shows your open ToDo
  { id: 'board', name: 'ToDo board', price: 0, shop: null, w: 2.4, d: 0.4, build(g, h) {
    h.box(0.08, 2.3, 0.08, 0x8a8f96, -1.1, 1.15, 0, g); h.box(0.08, 2.3, 0.08, 0x8a8f96, 1.1, 1.15, 0, g);
    h.box(0.5, 0.05, 0.4, 0x8a8f96, -1.1, 0.025, 0, g); h.box(0.5, 0.05, 0.4, 0x8a8f96, 1.1, 0.025, 0, g);
    h.box(2.2, 1.5, 0.06, 0xcfd4da, 0, 1.55, 0, g); h.board(2.08, 1.38, 0, 1.55, 0.035, g);
    h.box(1.2, 0.05, 0.12, 0x8a8f96, 0, 0.78, 0.06, g);
  } }
];

// ---------- vehicles (car dealership) ----------
// Front of a vehicle faces +x. max: top speed (m/s), acc: acceleration, turn: steering rate. g.userData.wheels spin while driving.
// vehicles take a tune (paint, rims, spoiler, tint, neon, interior; engine stage only changes speed)
export const RIMS = { std: 0xbfc5cc, sport: 0x3a3d44, gold: 0xd4af37, black: 0x141414, red: 0xd32f2f };
function neon(h, g, t, l, w) { if (t.neon) h.glow(l, 0.04, w, t.neon, 0, 0.1, 0, 0, g); }
function carBuild(o) {
  return (g, h, t = {}) => {
    const L = o.L, Wd = o.W || 2, H = o.H || 0.8, r = o.r || 0.42, low = o.low ?? 0.25, col = t.paint ?? o.col, ic = t.int ?? 0x2a2b30;
    const y0 = low + 0.15, top = y0 + H, tint = t.tint ?? 0;
    h.box(L, H, Wd, col, 0, y0 + H / 2, 0, g);
    h.box(L + 0.08, 0.2, Wd + 0.04, 0x2b2d31, 0, y0 + 0.08, 0, g);
    const [cl, ch, cx] = o.cab, cw = Wd * 0.9, rc = o.roof && t.paint == null ? o.roof : col;
    // open cabin: roof, pillars and see-through windows, so the inside shows
    h.box(cl, 0.08, cw, rc, cx, top + ch - 0.04, 0, g);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box(0.1, ch, 0.1, rc, cx + sx * (cl / 2 - 0.05), top + ch / 2, sz * (cw / 2 - 0.05), g);
    h.pane(0.04, ch * 0.86, cw - 0.2, cx + cl / 2 - 0.05, top + ch * 0.45, 0, g, tint);
    h.pane(0.04, ch * 0.86, cw - 0.2, cx - cl / 2 + 0.05, top + ch * 0.45, 0, g, tint);
    for (const sz of [-1, 1]) h.pane(cl - 0.2, ch * 0.82, 0.04, cx, top + ch * 0.45, sz * (cw / 2 - 0.04), g, tint);
    // interior: dashboard, steering wheel on the left, seats
    h.box(0.3, 0.22, cw - 0.2, 0x1e1f23, cx + cl / 2 - 0.22, top + 0.11, 0, g);
    const sw = h.cyl(0.12, 0.12, 0.03, 0x111111, cx + cl / 2 - 0.5, top + 0.2, -cw * 0.24, 12, g); sw.rotation.z = Math.PI / 2 - 0.5;
    for (const sz of [-1, 1]) { const sx = cx - cl * 0.02; h.box(0.5, 0.12, 0.46, ic, sx, top + 0.06, sz * cw * 0.24, g); h.box(0.12, Math.min(0.55, ch * 0.75), 0.46, ic, sx - 0.28, top + Math.min(0.55, ch * 0.75) / 2, sz * cw * 0.24, g); }
    if (cl > 1.7) h.box(0.5, 0.12, cw - 0.25, ic, cx - cl / 2 + 0.4, top + 0.06, 0, g);
    for (const s of [-1, 1]) {
      h.glow(0.06, 0.18, 0.38, 0xfff3c4, L / 2 + 0.02, top - 0.2, s * (Wd / 2 - 0.32), 0, g);
      h.box(0.06, 0.16, 0.38, 0xd62828, -L / 2 - 0.02, top - 0.2, s * (Wd / 2 - 0.32), g);
    }
    if (o.bed) { const bx = -L / 2 + o.bed / 2; h.box(o.bed, 0.4, 0.1, col, bx, top + 0.2, Wd / 2 - 0.05, g); h.box(o.bed, 0.4, 0.1, col, bx, top + 0.2, -Wd / 2 + 0.05, g); h.box(0.1, 0.4, Wd, col, -L / 2 + 0.05, top + 0.2, 0, g); h.box(o.bed - 0.1, 0.02, Wd - 0.2, 0x3a3a3a, bx + 0.05, top + 0.01, 0, g); }
    const sp = t.spoiler ?? (o.spoiler ? 1 : 0);
    if (sp) { const hh = sp > 1 ? 0.5 : 0.3; h.box(sp > 1 ? 0.45 : 0.3, 0.06, Wd * (sp > 1 ? 1 : 0.9), 0x1d1d1d, -L / 2 + 0.2, top + hh + 0.05, 0, g); for (const z of [0.6, -0.6]) h.box(0.08, hh, 0.08, 0x1d1d1d, -L / 2 + 0.2, top + hh / 2, z, g); }
    if (o.stripe && t.paint == null) h.box(L + 0.01, 0.02, 0.3, o.stripe, 0, top + 0.005, 0, g);
    const wheels = [], wx = L / 2 - r * 1.45, rim = RIMS[t.rims] ?? RIMS.std;
    for (const x of [wx, -wx]) for (const z of [Wd / 2 - 0.12, -Wd / 2 + 0.12]) {
      const w = h.cyl(r, r, 0.32, 0x1c1c1c, x, r, z, 14, g); w.rotation.x = Math.PI / 2; wheels.push(w);
      h.cyl(r * 0.55, r * 0.55, 0.34, rim, 0, 0, 0, t.rims && t.rims !== 'std' ? 5 : 6, w);
    }
    neon(h, g, t, L * 0.8, Wd * 0.8);
    g.userData.L = L; g.userData.W = Wd;
    g.userData.wheels = wheels; g.userData.seat = top + Math.max(0.3, ch * 0.72); g.userData.camX = cx - cl * 0.09; g.userData.camZ = -cw * 0.24; g.userData.r = r;
  };
}
function motoBuild(o) {
  return (g, h, t = {}) => {
    const r = o.r || 0.38, wheels = [], col = t.paint ?? o.col, rim = RIMS[t.rims] ?? RIMS.std;
    for (const x of [0.78, -0.78]) { const w = h.cyl(r, r, 0.14, 0x1c1c1c, x * (o.long || 1), r, 0, 14, g); w.rotation.x = Math.PI / 2; wheels.push(w); h.cyl(r * 0.45, r * 0.45, 0.16, rim, 0, 0, 0, 6, w); }
    neon(h, g, t, 1.6, 0.3);
    if (o.style === 'scooter') {
      h.box(1.0, 0.12, 0.42, 0x2b2d31, -0.05, 0.42, 0, g); h.box(0.7, 0.45, 0.42, col, -0.45, 0.68, 0, g);
      h.box(0.5, 0.12, 0.36, 0x222222, -0.42, 0.96, 0, g); h.box(0.16, 0.9, 0.46, col, 0.55, 0.9, 0, g);
      h.box(0.06, 0.06, 0.7, 0x333333, 0.62, 1.38, 0, g); h.glow(0.04, 0.12, 0.18, 0xfff3c4, 0.64, 1.15, 0, 0, g);
    } else {
      const lx = o.long || 1;
      h.box(1.2 * lx, 0.32, 0.3, 0x2b2d31, 0, 0.62, 0, g);
      h.box(0.62, 0.34, 0.42, col, 0.2, 0.92, 0, g);
      h.box(0.62, 0.12, 0.34, 0x1d1d1d, -0.35 * lx, o.style === 'chopper' ? 0.8 : 0.98, 0, g);
      if (o.style === 'sport') { h.box(0.45, 0.4, 0.44, col, 0.62, 1.0, 0, g); h.box(0.12, 0.22, 0.36, 0x26303b, 0.72, 1.28, 0, g); h.box(0.5, 0.2, 0.32, col, -0.62, 1.06, 0, g); }
      else { h.box(0.1, 0.1, o.style === 'chopper' ? 1.0 : 0.8, 0x333333, 0.74 * lx, o.style === 'chopper' ? 1.55 : 1.3, 0, g); h.box(0.5 * lx, 0.08, 0.08, 0x9aa3ab, 0.75 * lx - 0.2, 1.0, 0.1, g); }
    }
    g.userData.wheels = wheels; g.userData.seat = 1.9; g.userData.r = r;
  };
}
export const VEHICLES = [
  { id: 'hatch', name: 'Hatchback', price: 2000, kind: 'car', max: 16, acc: 6, turn: 1.9, build: carBuild({ col: 0x2f80ed, L: 4.2, W: 2.05, cab: [1.9, 0.75, -0.3] }) },
  { id: 'sedan', name: 'Sedan', price: 2800, kind: 'car', max: 19, acc: 6.5, turn: 1.7, build: carBuild({ col: 0xb9c0c8, L: 4, W: 2.25, cab: [2.1, 0.72, -0.2] }) },
  { id: 'pickup', name: 'Pickup', price: 3500, kind: 'car', max: 18, acc: 6.5, turn: 1.6, build: carBuild({ col: 0xc0392b, L: 4.5, W: 2.25, H: 0.9, low: 0.4, r: 0.5, cab: [1.5, 0.8, 0.5], bed: 1.9 }) },
  { id: 'suv', name: 'SUV', price: 4200, kind: 'car', max: 19, acc: 7, turn: 1.6, build: carBuild({ col: 0x2e6b3a, L: 4.3, W: 2.25, H: 0.95, low: 0.42, r: 0.52, cab: [2.9, 0.85, -0.45], roof: 0x24542e }) },
  { id: 'sport', name: 'Sports car', price: 6000, kind: 'car', max: 26, acc: 10, turn: 2, build: carBuild({ col: 0xffb300, L: 4.1, W: 2.1, H: 0.62, low: 0.18, cab: [1.6, 0.55, -0.4], spoiler: true, stripe: 0x1d1d1d }) },
  { id: 'super', name: 'Supercar', price: 9000, kind: 'car', max: 32, acc: 13, turn: 2.1, build: carBuild({ col: 0xe53935, L: 4.6, W: 2.15, H: 0.55, low: 0.15, cab: [1.4, 0.5, -0.2], spoiler: true }) },
  { id: 'scooter', name: 'Scooter', price: 900, kind: 'moto', max: 13, acc: 6, turn: 2.6, build: motoBuild({ col: 0x7fd1c7, style: 'scooter', r: 0.3 }) },
  { id: 'bike', name: 'Sport bike', price: 2200, kind: 'moto', max: 27, acc: 12, turn: 2.6, build: motoBuild({ col: 0x1e88e5, style: 'sport' }) },
  { id: 'chopper', name: 'Chopper', price: 3000, kind: 'moto', max: 22, acc: 8, turn: 2.2, build: motoBuild({ col: 0x222222, style: 'chopper', long: 1.25, r: 0.42 }) },
  { id: 'suv2', name: 'Off-roader', price: 3800, kind: 'car', max: 18, acc: 7, turn: 1.7, build: carBuild({ col: 0x6b7a4a, L: 4.05, W: 2.25, H: 0.95, low: 0.4, r: 0.45, cab: [2.6, 0.85, -0.3] }) },
  { id: 'van', name: 'Van', price: 3200, kind: 'car', max: 17, acc: 5.5, turn: 1.5, build: carBuild({ col: 0xe8e4da, L: 4.1, W: 2.25, H: 1, cab: [3, 0.8, -0.2] }) },
  { id: 'race', name: 'Formula car', price: 12000, kind: 'car', max: 36, acc: 15, turn: 2.3, build: carBuild({ col: 0xd9402a, L: 4.4, W: 2.25, H: 0.4, low: 0.12, cab: [1, 0.4, -0.2] }) },
  { id: 'taxi', name: 'Taxi', price: 3000, tab: 'work', kind: 'car', max: 19, acc: 6.5, turn: 1.7, build: carBuild({ col: 0xf2b233, L: 4.1, W: 2.25, cab: [2.1, 0.72, -0.2] }) },
  { id: 'police', name: 'Police car', price: 5000, tab: 'work', kind: 'car', max: 25, acc: 9, turn: 1.9, build: carBuild({ col: 0x2c3e66, L: 4.6, W: 2.25, cab: [2.1, 0.72, -0.2] }) },
  { id: 'ambulance', name: 'Ambulance', price: 5200, tab: 'work', kind: 'car', max: 22, acc: 7, turn: 1.5, build: carBuild({ col: 0xf4f4f2, L: 5, W: 2.3, H: 1.2, cab: [1.4, 0.9, 1.2] }) },
  { id: 'delivery', name: 'Delivery truck', price: 4600, tab: 'work', kind: 'car', max: 16, acc: 5, turn: 1.4, build: carBuild({ col: 0xc98a4a, L: 5, W: 2.3, H: 1.2, cab: [1.4, 0.9, 1.2] }) },
  { id: 'flatbed', name: 'Flatbed truck', price: 3900, tab: 'work', kind: 'car', max: 17, acc: 6, turn: 1.5, build: carBuild({ col: 0x7d8a96, L: 4.2, W: 2.25, H: 0.9, cab: [1.4, 0.8, 0.6] }) },
  { id: 'firetruck', name: 'Fire truck', price: 8500, tab: 'work', kind: 'car', max: 19, acc: 5.5, turn: 1.3, build: carBuild({ col: 0xc62828, L: 5.6, W: 2.45, H: 1.3, cab: [1.4, 0.9, 1.6] }) },
  { id: 'garbage', name: 'Garbage truck', price: 5400, tab: 'work', kind: 'car', max: 14, acc: 4.5, turn: 1.3, build: carBuild({ col: 0x7a8a3f, L: 5.6, W: 2.6, H: 1.3, cab: [1.4, 0.9, 1.6] }) },
  { id: 'tractor', name: 'Tractor', price: 2600, tab: 'work', kind: 'car', max: 10, acc: 5, turn: 2, build: carBuild({ col: 0x3f8a3f, L: 3.6, W: 2.2, H: 1, cab: [1.4, 0.9, -0.4] }) }
].map(v => ({ ...v, shop: 'cars', vehicle: true, w: 0, d: 0 }));
CATALOG.push(...VEHICLES);
export const ITEM = Object.fromEntries(CATALOG.map(i => [i.id, i]));

// ---------- models from the kits ----------
// size of each home model as it comes, in metres: [width, height, depth]
const DIM = { 'tt-armchair': [1.51, 1.52, 1.17], 'tt-bath-mat': [1.4, 0.07, 0.91], 'tt-bathroom-mirror': [0.88, 1.05, 0.07], 'tt-bathtub': [1.4, 1.13, 2.1], 'tt-bed': [1.13, 0.83, 2.1], 'tt-bedroom-rug': [2.1, 0.07, 2.1], 'tt-bedside-lamp': [0.52, 0.63, 0.52], 'tt-book-stack': [0.51, 0.33, 0.37],
  'tt-bookcase': [1.26, 2.16, 0.46], 'tt-cactus-pot': [0.69, 0.6, 0.69], 'tt-chest-of-drawers': [1.4, 1.05, 1.03], 'tt-club-chair': [1.26, 0.9, 1.17], 'tt-coffee-table': [1.75, 0.35, 1.05], 'tt-computer': [0.7, 0.8, 0.56], 'tt-cooking-pot': [0.7, 0.28, 0.49], 'tt-curtain': [1.41, 2.45, 0.24], 'tt-desk-chair': [0.56, 0.8, 0.69],
  'tt-desk-lamp': [0.38, 0.7, 0.73], 'tt-dish-rack': [0.52, 0.55, 0.56], 'tt-extractor-hood': [1.4, 1.4, 1.12], 'tt-fireplace': [2.1, 1.47, 1.29], 'tt-floor-lamp': [0.84, 2.02, 0.84], 'tt-flower-vase': [0.39, 0.55, 0.35], 'tt-fridge': [1.43, 2.1, 1.13], 'tt-kettle': [0.57, 0.42, 0.42], 'tt-kitchen-chair': [0.56, 0.85, 0.64],
  'tt-kitchen-corner-counter': [1.23, 0.7, 1.23], 'tt-kitchen-drawers': [1.4, 0.7, 1.05], 'tt-kitchen-sink': [1.4, 1.23, 1.05], 'tt-low-shelf': [1.4, 1.19, 0.35], 'tt-monstera-small': [0.88, 0.92, 0.75], 'tt-nightstand': [0.7, 0.7, 0.68], 'tt-pothos': [0.5, 0.71, 0.48], 'tt-pouf': [0.56, 0.31, 0.56], 'tt-radiator': [1.37, 0.65, 0.2],
  'tt-rocking-chair': [0.82, 1.08, 0.9], 'tt-rubber-duck': [0.21, 0.28, 0.29], 'tt-rug-large': [3.5, 0.07, 2.1], 'tt-rug-small': [1.05, 0.07, 1.05], 'tt-shower': [0.8, 1.4, 0.82], 'tt-snake-plant': [0.84, 1.57, 0.68], 'tt-sofa-large': [2.8, 0.9, 1.17], 'tt-sofa': [2.1, 0.9, 1.17], 'tt-standing-clock': [1, 2.76, 0.59], 'tt-stove': [1.4, 0.91, 1.17],
  'tt-table-lamp': [0.49, 0.63, 0.49], 'tt-teddy-bear': [0.56, 0.56, 0.42], 'tt-toaster': [0.64, 0.42, 0.35], 'tt-toilet': [0.71, 0.85, 0.89], 'tt-towel-stack': [0.56, 0.42, 0.56], 'tt-tv-stand': [1.4, 0.84, 0.76], 'tt-tv': [1.5, 1.16, 0.31], 'tt-vanity-unit': [1.4, 1.38, 1.08], 'tt-wall-cabinet': [1.4, 0.7, 0.7], 'tt-yucca': [0.66, 1.23, 0.64], 'tt-zz-plant': [0.35, 0.92, 0.39],
  'kk-armchair-cushions': [1.26, 0.86, 1.12], 'kk-bed-double-b': [2.17, 0.7, 2.1], 'kk-bed-single-b': [1.12, 0.7, 2.1], 'kk-book-set': [0.55, 0.35, 0.26], 'kk-cabinet-medium-decorated': [1.43, 1.28, 0.7], 'kk-cabinet-small-decorated': [0.73, 1.13, 0.77], 'kk-cactus-medium-a': [0.62, 0.58, 0.59], 'kk-cactus-small-a': [0.35, 0.39, 0.35], 'kk-chair-b': [0.52, 0.88, 0.59],
  'kk-coffee-table-decorated': [1.68, 0.74, 1.05], 'kk-desk-chair-a': [0.49, 0.9, 0.64], 'kk-desk-chair-b': [0.75, 0.83, 0.64], 'kk-desk': [2.1, 0.7, 1.05], 'kk-desk-decorated': [2.1, 1.53, 1.07], 'kk-desk-large': [2.8, 0.7, 1.05], 'kk-floor-lamp': [0.7, 1.76, 0.7], 'kk-game-console-handheld': [0.74, 0.13, 0.31], 'kk-picture-large-a': [0.71, 0.84, 0.14], 'kk-picture-large-b': [1.4, 0.84, 0.14],
  'kk-picture-medium': [0.49, 0.63, 0.14], 'kk-rug-a': [2.1, 0.07, 1.4], 'kk-rug-oval-b': [2.1, 0.07, 1.4], 'kk-rug-striped-a': [2.1, 0.07, 1.4], 'kk-shelf-b-large-decorated': [1.4, 0.57, 0.35], 'kk-shelf-b-small-decorated': [0.7, 0.71, 0.4], 'kk-sofa-cushions': [2.1, 0.86, 1.12], 'kk-stool': [0.52, 0.35, 0.52], 'kk-table-lamp': [0.7, 0.72, 0.7], 'kk-table-long': [2.1, 0.7, 1.4],
  'kr-bar-stool': [0.53, 0.35, 0.53], 'kr-range-cooker-decorated': [1.54, 1.2, 1.6], 'kr-round-table-cloth-red': [2.1, 0.7, 2.1], 'kr-counter-decorated-style-b': [1.4, 1.34, 1.43], 'kr-counter-sink-style-b': [1.4, 1.26, 1.43], 'kr-wall-cabinet-half-style-b': [1.4, 0.7, 0.73], 'kr-fridge-b': [1.4, 1.75, 1.57], 'kf-bunk-bed': [1.03, 1.53, 1.97], 'kf-coat-stand': [0.49, 1.39, 0.49],
  'kf-coffee-machine': [0.34, 0.32, 0.43], 'kf-corner-desk': [1.75, 0.69, 1.75], 'kf-dryer': [0.7, 0.85, 0.68], 'kf-microwave': [0.52, 0.32, 0.41], 'kf-radio': [0.57, 0.41, 0.18], 'kf-speaker': [0.27, 1.15, 0.27], 'kf-washer-dryer-stack': [0.7, 1.69, 0.7], 'kf-wardrobe': [0.72, 1.53, 0.45], 'kf-breakfast-bar': [0.77, 0.76, 0.38] };
const r2 = v => Math.round(v * 100) / 100;
// one model at a scale: footprint, builder and the height of its top come from the model. extra: flags; surf: true = things can stand on it
const fromKit = (model, sc, extra = {}) => { const [w, h, d] = DIM[model]; const o = { w: r2(w * sc), d: r2(d * sc), ...extra };
  if (o.surf === true) o.surf = r2(h * sc); o.build = (g, H) => { kitSwap(g, [['home', model, 0, 0, 0, { w: Math.max(w, d) * sc }]], () => {}); if (extra.more) extra.more(g, H, sc); }; delete o.more; return o; };
const restyle = (id, model, sc, extra) => Object.assign(CATALOG.find(i => i.id === id), fromKit(model, sc, extra));
restyle('sofa', 'tt-sofa', 1.2, { seat: [[-0.55, 0.15, 0.58], [0.55, 0.15, 0.58]] }); restyle('armchair', 'kk-armchair-cushions', 1.15, { seat: [[0, 0.12, 0.5]] });
restyle('bed', 'kk-bed-double-b', 1.42, { lie: [0.95, 0.78] }); restyle('bed1', 'tt-bed', 1.42, { lie: [0.97, 0.8] }); restyle('nightstand', 'tt-nightstand', 1, { surf: true });
restyle('coffee', 'tt-coffee-table', 1.1, { surf: true }); restyle('dining', 'kk-table-long', 1.12, { surf: true }); restyle('chair', 'tt-kitchen-chair', 1.18, { seat: [[0, 0.05, 0.54]] });
restyle('desk', 'kk-desk', 1.1, { surf: true }); restyle('officechair', 'kk-desk-chair-b', 1.2, { seat: [[0, 0.05, 0.56]] }); restyle('bookshelf', 'tt-bookcase', 1.08); restyle('wardrobe', 'kf-wardrobe', 1.65, { use: 'closet' });
restyle('lamp', 'tt-floor-lamp', 1.05); restyle('plant', 'tt-monstera-small', 1); restyle('tallplant', 'tt-snake-plant', 1); restyle('rug', 'kk-rug-striped-a', 1.3, { walk: true }); restyle('roundrug', 'kk-rug-oval-b', 1.3, { walk: true });
restyle('tvstand', 'tt-tv-stand', 1.2, { surf: true }); restyle('fridge', 'tt-fridge', 1.05); restyle('tv2', 'tt-tv', 1.15, { top: true });
Object.assign(CATALOG.find(i => i.id === 'kitchen'), { w: 3.08, d: 1.16, surf: 0.77, build: g => kitSwap(g, [['home', 'tt-kitchen-sink', -0.77, 0, 0, { w: 1.54 }], ['home', 'tt-kitchen-drawers', 0.77, 0, 0, { w: 1.54 }]], () => {}) });
const TAB = { sofa: 'living', sofa2: 'living', armchair: 'living', bed: 'bed', bed1: 'bed', nightstand: 'bed', coffee: 'living', dining: 'kitchen', chair: 'kitchen', desk: 'office', officechair: 'office', bookshelf: 'office', wardrobe: 'bed', kitchen: 'kitchen', lamp: 'decor', plant: 'decor', tallplant: 'decor', rug: 'decor', roundrug: 'decor', tvstand: 'living', sidetable: 'living', cat: 'pets', dog: 'pets', painting: 'decor', fridge: 'home', washer: 'home', notebook: 'pc', pcdesk: 'pc', ultra: 'pc', monitor: 'pc', tv2: 'media', console2: 'media', spkpair: 'media', phone: 'phones', phonepro: 'phones' };
for (const it of CATALOG) if (TAB[it.id]) it.tab = TAB[it.id];
const put = (shop, tab, list) => list.forEach(([id, name, price, model, sc, extra]) => CATALOG.push({ id, name, price, shop, tab, ...(typeof model === 'string' ? fromKit(model, sc, extra) : model) }));
put('furniture', 'living', [
  ['sofa3', 'Long sofa', 680, 'tt-sofa-large', 1.2, { seat: [[-1, 0.15, 0.58], [0, 0.15, 0.58], [1, 0.15, 0.58]] }], ['sofa4', 'Soft sofa with cushions', 560, 'kk-sofa-cushions', 1.2, { seat: [[-0.5, 0.15, 0.52], [0.5, 0.15, 0.52]] }],
  ['wing', 'Wing chair', 320, 'tt-armchair', 1.1, { seat: [[0, 0.15, 0.62]] }], ['club', 'Club chair', 260, 'tt-club-chair', 1.15, { seat: [[0, 0.12, 0.56]] }], ['rocker', 'Rocking chair', 210, 'tt-rocking-chair', 1.25, { seat: [[0, 0.05, 0.6]] }], ['pouf', 'Pouf', 60, 'tt-pouf', 1.35, { seat: [[0, 0, 0.42]] }],
  ['coffee2', 'Coffee table with things', 230, 'kk-coffee-table-decorated', 1.1], ['lowshelf', 'Low shelf', 190, 'tt-low-shelf', 1, { surf: true }], ['cab2', 'Cabinet with a cactus', 260, 'kk-cabinet-medium-decorated', 1.05], ['cab1', 'Small cabinet', 170, 'kk-cabinet-small-decorated', 1.05],
  ['fire', 'Fireplace', 900, 'tt-fireplace', 1.1, { more: (g, H) => H.glow(0.5, 0.18, 0.1, 0xff9a3c, 0, 0.42, 0.35, 0, g) }], ['clock', 'Grandfather clock', 480, 'tt-standing-clock', 1], ['coat', 'Coat stand', 80, 'kf-coat-stand', 1.5], ['radiator', 'Radiator', 110, 'tt-radiator', 1]
]);
put('furniture', 'bed', [
  ['bed2', 'Simple bed', 340, 'kk-bed-single-b', 1.42, { lie: [0.97, 0.78] }], ['bunk', 'Bunk bed', 520, 'kf-bunk-bed', 1.6, { lie: [0.95, 0.75] }], ['chest', 'Chest of drawers', 240, 'tt-chest-of-drawers', 1, { surf: true }], ['bedlamp', 'Bedside lamp', 50, 'tt-bedside-lamp', 0.8, { top: true }], ['teddy', 'Teddy bear', 45, 'tt-teddy-bear', 1.1, { top: true }]
]);
put('furniture', 'office', [
  ['deskbig', 'Big desk', 380, 'kk-desk-large', 1.08, { surf: true }], ['deskc', 'Corner desk', 420, 'kf-corner-desk', 1.2, { surf: true }], ['deskset', 'Desk with everything', 720, 'kk-desk-decorated', 1.1, { use: 'pc' }], ['chair2', 'Soft desk chair', 200, 'kk-desk-chair-a', 1.25, { seat: [[0, 0.05, 0.58]] }], ['chair3', 'White desk chair', 190, 'tt-desk-chair', 1.25, { seat: [[0, 0.05, 0.55]] }], ['desklamp', 'Desk lamp', 45, 'tt-desk-lamp', 0.9, { top: true }]
]);
put('furniture', 'kitchen', [
  ['kdraw', 'Kitchen drawers', 180, 'tt-kitchen-drawers', 1.1, { surf: true }], ['ksink', 'Kitchen sink', 240, 'tt-kitchen-sink', 1.1], ['kcorner', 'Corner counter', 200, 'tt-kitchen-corner-counter', 1.1, { surf: true }], ['kcab', 'Wall cabinet', 120, 'tt-wall-cabinet', 1.1, { wall: 1.95 }],
  ['kdark', 'Dark counter', 260, 'kr-counter-decorated-style-b', 1.05], ['ksink2', 'Dark sink', 270, 'kr-counter-sink-style-b', 1.05], ['kcab2', 'Dark wall cabinet', 130, 'kr-wall-cabinet-half-style-b', 1.05, { wall: 1.95 }], ['roundt', 'Round table', 280, 'kr-round-table-cloth-red', 1.1, { surf: true }],
  ['bar', 'Breakfast bar', 210, 'kf-breakfast-bar', 1.9, { surf: true }], ['barstool', 'Bar stool', 70, 'kr-bar-stool', 1.4, { seat: [[0, 0, 0.5]] }], ['chairb', 'Dining chair', 90, 'kk-chair-b', 1.2, { seat: [[0, 0.05, 0.55]] }], ['pot', 'Cooking pot', 25, 'tt-cooking-pot', 0.8, { top: true }], ['dishes', 'Dish rack', 40, 'tt-dish-rack', 0.9, { top: true }]
]);
put('furniture', 'bath', [
  ['bathtub', 'Bathtub', 520, 'tt-bathtub', 1.2], ['shower', 'Shower', 260, 'tt-shower', 1.2, { wall: 0.85 }], ['toilet', 'Toilet', 220, 'tt-toilet', 1.1, { seat: [[0, 0.15, 0.55]] }], ['vanity', 'Washbasin', 300, 'tt-vanity-unit', 1.05], ['bmirror', 'Round mirror', 90, 'tt-bathroom-mirror', 1.1, { wall: 1.55 }],
  ['bathmat', 'Bath mat', 30, 'tt-bath-mat', 1.1, { walk: true }], ['towels', 'Towels', 30, 'tt-towel-stack', 1], ['duck', 'Rubber duck', 15, 'tt-rubber-duck', 1, { top: true }]
]);
// pictures: a frame from the kit and a painted canvas in it
const pic = (id, name, price, model, sc, art) => { const [w, h] = DIM[model]; return [id, name, price, model, sc, { wall: 1.55, more: (g, H) => { if (H.art) H.art((w - 0.16) * sc, (h - 0.16) * sc, art, 0, h * sc / 2, 0.05 * sc, g); } }]; };
put('furniture', 'decor', [
  pic('art_sea', 'Sunset picture', 90, 'kk-picture-large-b', 1.25, 0), pic('art_mount', 'Mountain picture', 90, 'kk-picture-large-b', 1.25, 1), pic('art_abs', 'Abstract picture', 110, 'kk-picture-large-a', 1.3, 2), pic('art_city', 'Night city picture', 110, 'kk-picture-large-b', 1.25, 3), pic('art_cat', 'Cat portrait', 80, 'kk-picture-medium', 1.4, 4), pic('art_wave', 'Big wave picture', 130, 'kk-picture-large-b', 1.4, 5),
  ['shelfw', 'Wall shelf with books', 110, 'kk-shelf-b-large-decorated', 1.1, { wall: 1.6 }], ['shelfs', 'Small wall shelf', 80, 'kk-shelf-b-small-decorated', 1.1, { wall: 1.6 }], ['curtain', 'Curtain', 70, 'tt-curtain', 1, { wall: 0.6 }],
  ['lamp2', 'Modern floor lamp', 120, 'kk-floor-lamp', 1.2], ['tlamp', 'Table lamp', 55, 'tt-table-lamp', 0.9, { top: true }], ['yucca', 'Yucca', 90, 'tt-yucca', 1.3], ['zz', 'ZZ plant', 60, 'tt-zz-plant', 1.2], ['pothos', 'Pothos', 40, 'tt-pothos', 0.8, { top: true }], ['cactus', 'Cactus', 30, 'tt-cactus-pot', 0.7, { top: true }], ['vase', 'Vase with flowers', 45, 'tt-flower-vase', 0.8, { top: true }],
  ['books', 'Books', 20, 'tt-book-stack', 0.8, { top: true }], ['bookset', 'Row of books', 25, 'kk-book-set', 0.9, { top: true }], ['ruglarge', 'Large rug', 240, 'tt-rug-large', 1.3, { walk: true }], ['rugbed', 'Square rug', 150, 'tt-bedroom-rug', 1.25, { walk: true }], ['ruga', 'Plain rug', 130, 'kk-rug-a', 1.4, { walk: true }], ['rugs', 'Small rug', 60, 'tt-rug-small', 1.3, { walk: true }],
  ['tank', 'Aquarium', 420, { w: 1.4, d: 0.6, build(g, h) { h.box(1.4, 0.75, 0.55, 0x5b4636, 0, 0.375, 0, g); h.box(1.3, 0.06, 0.48, 0x222428, 0, 0.78, 0, g); h.box(1.24, 0.08, 0.42, 0xd9c08a, 0, 0.85, 0, g); h.glow(1.24, 0.5, 0.4, 0x3aa6cf, 0, 1.14, -0.01, 0, g).material.transparent = false;
    for (const [x, y, c] of [[-0.4, 1.2, 0xff8a3c], [0.1, 1.05, 0xffd54a], [0.42, 1.27, 0xff5a5a]]) { h.box(0.14, 0.09, 0.02, c, x, y, 0.21, g); h.box(0.05, 0.08, 0.02, c, x - 0.09, y, 0.21, g); } for (const x of [-0.52, -0.15, 0.3]) h.box(0.03, 0.25, 0.02, 0x3f9b4b, x, 1.0, 0.205, g); h.box(1.34, 0.08, 0.5, 0x222428, 0, 1.44, 0, g); } }]
]);
put('tech', 'home', [
  ['stove', 'Stove', 420, 'tt-stove', 1.1], ['stove2', 'Red range cooker', 640, 'kr-range-cooker-decorated', 0.95], ['fridge2', 'Retro fridge', 520, 'kr-fridge-b', 1.15], ['hood', 'Cooker hood', 210, 'tt-extractor-hood', 1.05, { wall: 1.72 }], ['dryer', 'Dryer', 320, 'kf-dryer', 1.2], ['stack', 'Washer and dryer', 640, 'kf-washer-dryer-stack', 1.2],
  ['micro', 'Microwave', 120, 'kf-microwave', 1.1, { top: true }], ['coffeem', 'Coffee machine', 160, 'kf-coffee-machine', 1.2, { top: true }], ['toaster', 'Toaster', 50, 'tt-toaster', 0.8, { top: true }], ['kettle', 'Kettle', 45, 'tt-kettle', 0.9, { top: true }]
]);
const RGB = [0xff3d81, 0x7b5cff, 0x29d3ff];
put('tech', 'pc', [
  ['retro', 'Retro computer', 260, 'tt-computer', 0.95, { top: true, use: 'pc', more: (g, H) => H.screen(0.42, 0.32, 0, 0.5, 0.245, g) }],
  ['macbook', 'Silver laptop', 620, { w: 0.55, d: 0.42, top: true, use: 'pc', build(g, h) { h.box(0.54, 0.025, 0.37, 0xcfd3d8, 0, 0.013, 0.03, g); h.box(0.46, 0.01, 0.17, 0x2b2d31, 0, 0.027, -0.02, g); h.box(0.18, 0.01, 0.1, 0xb9bec4, 0, 0.027, 0.14, g); const l = h.box(0.54, 0.36, 0.02, 0xcfd3d8, 0, 0.19, -0.2, g); l.rotation.x = -0.2; h.screen(0.5, 0.31, 0, 0.195, -0.186, g).rotation.x = -0.2; } }],
  ['aio2', 'All-in-one', 760, { w: 0.95, d: 0.45, top: true, use: 'pc', build(g, h) { h.box(0.3, 0.02, 0.22, 0xd9dde2, 0, 0.01, -0.08, g); h.box(0.1, 0.24, 0.03, 0xd9dde2, 0, 0.13, -0.13, g); h.box(0.9, 0.58, 0.035, 0xf2f3f5, 0, 0.5, -0.1, g); h.screen(0.84, 0.47, 0, 0.53, -0.08, g); h.box(0.46, 0.015, 0.14, 0xf2f3f5, -0.05, 0.01, 0.13, g); h.box(0.07, 0.025, 0.11, 0xf2f3f5, 0.3, 0.013, 0.13, g); } }],
  ['dual', 'Two-monitor workstation', 1100, { w: 1.7, d: 0.5, top: true, use: 'pc', build(g, h) { for (const s of [-1, 1]) { h.box(0.72, 0.44, 0.03, BLACK, s * 0.38, 0.5, -0.1, g).rotation.y = -s * 0.22; const sc = h.screen(0.67, 0.39, s * 0.376, 0.5, -0.082, g); sc.rotation.y = -s * 0.22; h.box(0.2, 0.02, 0.18, BLACK, s * 0.4, 0.01, -0.12, g); h.box(0.04, 0.3, 0.04, BLACK, s * 0.4, 0.15, -0.14, g); }
    h.box(0.5, 0.025, 0.16, 0x33363c, 0, 0.013, 0.14, g); h.box(0.07, 0.03, 0.1, 0x33363c, 0.36, 0.015, 0.14, g); } }],
  ['stream', 'Streamer setup', 2200, { w: 2.1, d: 0.6, top: true, use: 'pc', build(g, h) { h.box(1.15, 0.5, 0.035, BLACK, -0.15, 0.56, -0.14, g); h.screen(1.1, 0.45, -0.15, 0.56, -0.12, g); h.box(0.34, 0.02, 0.2, BLACK, -0.15, 0.01, -0.12, g); h.box(0.05, 0.32, 0.05, BLACK, -0.15, 0.16, -0.16, g);
    h.box(0.3, 0.62, 0.5, 0x17181c, 0.85, 0.31, -0.02, g); h.glass(0.01, 0.54, 0.42, 0.695, 0.31, -0.02, g); RGB.forEach((c, i) => h.glow(0.012, 0.13, 0.13, c, 0.705, 0.14 + i * 0.17, 0.06, 0, g));
    h.box(0.6, 0.025, 0.17, 0x1d1f24, -0.15, 0.013, 0.14, g); RGB.forEach((c, i) => h.glow(0.19, 0.008, 0.14, c, -0.35 + i * 0.2, 0.029, 0.14, 0, g)); h.box(0.08, 0.03, 0.12, 0x1d1f24, 0.3, 0.015, 0.14, g);
    h.cyl(0.06, 0.07, 0.03, BLACK, -0.9, 0.015, 0.05, 12, g); h.cyl(0.012, 0.012, 0.4, METAL, -0.9, 0.2, 0.05, 6, g); h.cyl(0.05, 0.05, 0.14, 0x2b2d31, -0.9, 0.45, 0.05, 12, g); h.glow(0.03, 0.008, 0.03, 0xff3b30, -0.9, 0.36, 0.09, 0, g); h.box(0.12, 0.09, 0.09, 0x111214, -0.15, 0.86, -0.13, g); } }],
  ['printer', 'Printer', 190, { w: 0.7, d: 0.5, top: true, build(g, h) { h.box(0.66, 0.26, 0.44, 0xe9ebee, 0, 0.13, 0, g); h.box(0.5, 0.02, 0.2, 0x33363c, 0, 0.27, 0.02, g); h.box(0.44, 0.01, 0.26, 0xffffff, 0, 0.1, 0.28, g); h.glow(0.05, 0.02, 0.01, 0x4cd964, 0.25, 0.2, 0.225, 0, g); } }]
]);
put('tech', 'media', [
  ['towerspk', 'Tower speaker', 140, 'kf-speaker', 1.2], ['radio', 'Radio', 60, 'kf-radio', 0.9, { top: true }], ['handheld', 'Handheld console', 190, 'kk-game-console-handheld', 0.7, { top: true }],
  ['tvbig', 'Huge TV for the wall', 1200, { w: 2.6, d: 0.12, wall: 1.15, build(g, h) { h.box(2.6, 1.5, 0.07, BLACK, 0, 0.75, 0, g); h.art(2.5, 1.4, 6, 0, 0.75, 0.04, g); } }],
  ['arcade', 'Arcade machine', 950, { w: 0.95, d: 0.95, build(g, h) { h.box(0.9, 0.9, 0.85, 0x6a3bc4, 0, 0.45, 0, g); h.box(0.9, 1.25, 0.6, 0x6a3bc4, 0, 1.5, -0.12, g); h.box(0.78, 0.6, 0.02, 0x111214, 0, 1.45, 0.19, g); h.art(0.7, 0.52, 7, 0, 1.45, 0.205, g); const p = h.box(0.86, 0.06, 0.4, 0x1d1f24, 0, 0.98, 0.26, g); p.rotation.x = 0.18; h.cyl(0.02, 0.02, 0.14, METAL, -0.22, 1.07, 0.28, 6, g); h.ico(0.05, 0xe53935, -0.22, 1.16, 0.28, g);
    for (const [x, c] of [[0.05, 0xffd21f], [0.18, 0x29d3ff], [0.31, 0xff3d81]]) h.cyl(0.04, 0.04, 0.04, c, x, 1.02, 0.29, 10, g); h.glow(0.84, 0.22, 0.05, 0xff3d81, 0, 1.97, 0.19, 0, g); for (const s of [-1, 1]) h.box(0.04, 1.7, 0.75, 0xf2c94c, s * 0.46, 1.2, -0.02, g); } }],
  ['vr', 'VR headset', 480, { w: 0.4, d: 0.35, top: true, build(g, h) { h.box(0.3, 0.16, 0.16, 0xf2f3f5, 0, 0.09, 0.04, g); h.box(0.26, 0.12, 0.02, 0x15161a, 0, 0.09, 0.125, g); h.box(0.03, 0.05, 0.24, 0x33363c, -0.14, 0.1, -0.1, g); h.box(0.03, 0.05, 0.24, 0x33363c, 0.14, 0.1, -0.1, g); } }]
]);
export const SHOP_TABS = { furniture: [['living', 'Living room'], ['bed', 'Bedroom'], ['kitchen', 'Kitchen'], ['bath', 'Bathroom'], ['office', 'Study'], ['decor', 'Decor'], ['pets', 'Pets']], tech: [['pc', 'Computers'], ['media', 'TV and games'], ['home', 'Appliances'], ['phones', 'Phones']], cars: [['car', 'Cars'], ['work', 'Work and special'], ['moto', 'Two wheels']] };
for (const it of CATALOG) if (it.vehicle && !it.tab) it.tab = it.kind === 'moto' ? 'moto' : 'car';
for (const it of CATALOG) ITEM[it.id] = it;

const KIT = {
  sofa2: 'loungeSofaCorner', sidetable: 'sideTable', washer: 'washer', monitor: 'computerScreen', spk: 'speakerSmall', spkpair: [['furniture', 'speakerSmall', -0.4, 0, 0, { fit: [0.4, 0.4] }], ['furniture', 'speakerSmall', 0.4, 0, 0, { fit: [0.4, 0.4] }]],
  cat: [['pets', 'animal-cat', 0, 0, 0, { fit: [0.4, 0.8] }]], dog: [['pets', 'animal-dog', 0, 0, 0, { fit: [0.5, 1] }]]
};
for (const it of CATALOG) {
  const k = KIT[it.id]; if (!k) continue;
  const parts = typeof k === 'string' ? [['furniture', k, 0, 0, 0, { fit: [it.w, it.d] }]] : k;
  const own = it.build; it.build = (g, h) => kitSwap(g, parts, fb => own(fb, h));
}

// The furniture your first house comes with: [item, x, z, turn, flag]. Things you already own are used first, the rest is a present.
export const HOME_SET = [
  ['bed1', -7.9, -4.45, 0], ['nightstand', -6.6, -5.6, 0], ['bedlamp', -6.6, -5.6, 0], ['wardrobe', -4.1, -5.6, 0], ['chest', -8.45, -1.75, 1], ['teddy', -8.45, -1.75, 1], ['rugbed', -5.7, -3.2, 0], ['curtain', -7.35, -6, 0], ['curtain', -5.05, -6, 0], ['art_mount', -9, -3.2, 1],
  ['desk', -8.4, 2, 1], ['pcdesk', -8.5, 2, 1], ['officechair', -7.2, 2, 3], ['roundrug', -6.7, 2, 0], ['bookshelf', -8.7, 4.6, 1], ['lamp', -8.5, 0.15, 0], ['shelfw', -9, 2, 1], ['cactus', -8.5, 2.95, 0], ['wing', -5.2, 4.7, 2], ['zz', -6.6, 5.6, 0],
  ['ruglarge', 0.3, -2, 0], ['tvstand', -1.55, -5.5, 0], ['tv2', -1.55, -5.5, 0], ['sofa3', 0.3, 0.3, 2], ['coffee2', 0.3, -1.9, 0], ['armchair', -2.3, -2.2, 1], ['yucca', 3.75, -5.45, 0], ['tallplant', -2.75, -5.6, 0], ['art_sea', 3.62, -6, 0],
  ['fridge', 8.4, -0.6, 3], ['kitchen', 8.42, 1.75, 3], ['stove', 8.35, 4.1, 3], ['hood', 9, 4.1, 3], ['kcab', 9, 2.55, 3], ['toaster', 8.6, 0.6, 3], ['coffeem', 8.6, 1.2, 3], ['pot', 8.35, 4.1, 3], ['dining', 4.7, 2.6, 0], ['vase', 4.7, 2.6, 0], ['chair', 4.1, 1.4, 0], ['chair', 5.3, 1.4, 0], ['chair', 4.1, 3.8, 2], ['chair', 5.3, 3.8, 2],
  ['bathtub', 8.1, -4.6, 0], ['toilet', 5, -5.45, 0], ['vanity', 6.4, -5.4, 0], ['bmirror', 6.4, -6, 0], ['bathmat', 6.4, -3.9, 0], ['towels', 4.75, -4, 0], ['washer', 4.75, -2.2, 1],
  ['coat', -1.9, 5.55, 0], ['rug', 0, 3.5, 0], ['plant', 2.1, 5.5, 0], ['art_city', -9, 4.6, 1]
];

// cars from the Kenney car kit: the kit body takes the tuning paint, neon stays; the hand-made car shows until the kit loads
const CAR_KIT = { hatch: 'hatchback-sports', sedan: 'sedan', pickup: 'truck', suv: 'suv-luxury', sport: 'sedan-sports', super: 'race-future', suv2: 'suv', van: 'van', taxi: 'taxi', police: 'police', ambulance: 'ambulance', delivery: 'delivery', flatbed: 'truck-flat', firetruck: 'firetruck', garbage: 'garbage-truck', tractor: 'tractor', race: 'race' };
for (const v of VEHICLES) {
  const name = CAR_KIT[v.id]; if (!name) continue;
  const own = v.build;
  v.build = (g, h, t = {}) => {
    const fb = new (g.constructor)(); g.add(fb); own(fb, h, t); Object.assign(g.userData, fb.userData);
    onKits(() => {
      const L = fb.userData.L, W = fb.userData.W, kg = new (g.constructor)(); const wheels = kitCar(kg, name, L, W, t.paint ?? null); if (!wheels) return;
      g.remove(fb); fb.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.add(kg); neon(h, g, t, L * 0.8, W * 0.8);
      g.userData.wheels = wheels; bakeCar(g, wheels);
    });
  };
}
