// Catalog of things you can buy in the city and place in your house.
// Each item: footprint w × d (metres, front faces +z at rotation 0), price in coins, which shop sells it, and a builder.
// build(g, h): add meshes to group g with the helpers h.box(w, h, d, color, x, y, z, g) / h.cyl(rt, rb, h, color, x, y, z, seg, g) / h.glow(...)
export const WALLS = [0xf3ead8, 0xdfe9f2, 0xe8dcef, 0xdcefe0, 0xf6d7c3, 0x4a4f5c, 0x2f3b33];
export const FLOORS = [0xb08254, 0xd9b98b, 0x6b4a34, 0xd8d8d8, 0x8a9bb0, 0x3d3f45];

import { kitSwap, kitCar, onKits } from './city-kits.js';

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
  { id: 'hatch', name: 'Hatchback', price: 2000, kind: 'car', max: 16, acc: 6, turn: 1.9, build: carBuild({ col: 0x2f80ed, L: 3.6, cab: [1.9, 0.75, -0.3] }) },
  { id: 'sedan', name: 'Sedan', price: 2800, kind: 'car', max: 19, acc: 6.5, turn: 1.7, build: carBuild({ col: 0xb9c0c8, L: 4.4, cab: [2.1, 0.72, -0.2] }) },
  { id: 'pickup', name: 'Pickup', price: 3500, kind: 'car', max: 18, acc: 6.5, turn: 1.6, build: carBuild({ col: 0xc0392b, L: 4.6, H: 0.9, low: 0.4, r: 0.5, cab: [1.5, 0.8, 0.5], bed: 1.9 }) },
  { id: 'suv', name: 'SUV', price: 4200, kind: 'car', max: 19, acc: 7, turn: 1.6, build: carBuild({ col: 0x2e6b3a, L: 4.5, H: 0.95, low: 0.42, r: 0.52, cab: [2.9, 0.85, -0.45], roof: 0x24542e }) },
  { id: 'sport', name: 'Sports car', price: 6000, kind: 'car', max: 26, acc: 10, turn: 2, build: carBuild({ col: 0xffb300, L: 4.3, H: 0.62, low: 0.18, cab: [1.6, 0.55, -0.4], spoiler: true, stripe: 0x1d1d1d }) },
  { id: 'super', name: 'Supercar', price: 9000, kind: 'car', max: 32, acc: 13, turn: 2.1, build: carBuild({ col: 0xe53935, L: 4.5, W: 2.1, H: 0.55, low: 0.15, cab: [1.4, 0.5, -0.2], spoiler: true }) },
  { id: 'scooter', name: 'Scooter', price: 900, kind: 'moto', max: 13, acc: 6, turn: 2.6, build: motoBuild({ col: 0x7fd1c7, style: 'scooter', r: 0.3 }) },
  { id: 'bike', name: 'Sport bike', price: 2200, kind: 'moto', max: 27, acc: 12, turn: 2.6, build: motoBuild({ col: 0x1e88e5, style: 'sport' }) },
  { id: 'chopper', name: 'Chopper', price: 3000, kind: 'moto', max: 22, acc: 8, turn: 2.2, build: motoBuild({ col: 0x222222, style: 'chopper', long: 1.25, r: 0.42 }) }
].map(v => ({ ...v, shop: 'cars', vehicle: true, w: 0, d: 0 }));
CATALOG.push(...VEHICLES);
export const ITEM = Object.fromEntries(CATALOG.map(i => [i.id, i]));

// ---------- models from the Kenney furniture and cube pets kits ----------
// id: [model, turn] or a list of [kit, model, x, z, turn, size] parts. The hand-made model shows until the kits load.
const KIT = {
  sofa: 'loungeSofa', sofa2: 'loungeSofaCorner', armchair: 'loungeChair', bed: 'bedDouble', bed1: 'bedSingle', nightstand: 'cabinetBedDrawerTable',
  coffee: 'tableCoffee', dining: 'table', chair: 'chair', desk: 'desk', officechair: 'chairDesk', bookshelf: ['bookcaseOpen', Math.PI / 2],
  wardrobe: 'bookcaseClosedDoors', lamp: 'lampRoundFloor', plant: 'plantSmall1', tallplant: 'pottedPlant', rug: 'rugRectangle', roundrug: 'rugRound',
  tvstand: 'cabinetTelevision', sidetable: 'sideTable', fridge: 'kitchenFridge', washer: 'washer', tv2: 'televisionModern', monitor: 'computerScreen',
  notebook: 'laptop', spk: 'speakerSmall', spkpair: [['furniture', 'speakerSmall', -0.4, 0, 0, { fit: [0.4, 0.4] }], ['furniture', 'speakerSmall', 0.4, 0, 0, { fit: [0.4, 0.4] }]],
  kitchen: [['furniture', 'kitchenCabinetDrawer', -0.8, 0, 0, { fit: [0.8, 0.7] }], ['furniture', 'kitchenSink', 0, 0, 0, { fit: [0.8, 0.7] }], ['furniture', 'kitchenStove', 0.8, 0, 0, { fit: [0.8, 0.7] }]],
  cat: [['pets', 'animal-cat', 0, 0, 0, { fit: [0.4, 0.8] }]], dog: [['pets', 'animal-dog', 0, 0, 0, { fit: [0.5, 1] }]]
};
for (const it of CATALOG) {
  const k = KIT[it.id]; if (!k) continue;
  const parts = typeof k === 'string' ? [['furniture', k, 0, 0, 0, { fit: [it.w, it.d] }]] : typeof k[0] === 'string' ? [['furniture', k[0], 0, 0, k[1], { fit: k[1] ? [it.d, it.w] : [it.w, it.d] }]] : k;
  const own = it.build; it.build = (g, h) => kitSwap(g, parts, fb => own(fb, h));
}

// cars from the Kenney car kit: the kit body takes the tuning paint, neon stays; the hand-made car shows until the kit loads
const CAR_KIT = { hatch: 'hatchback-sports', sedan: 'sedan', pickup: 'truck', suv: 'suv-luxury', sport: 'sedan-sports', super: 'race-future' };
for (const v of VEHICLES) {
  const name = CAR_KIT[v.id]; if (!name) continue;
  const own = v.build;
  v.build = (g, h, t = {}) => {
    const fb = new (g.constructor)(); g.add(fb); own(fb, h, t); Object.assign(g.userData, fb.userData);
    onKits(() => {
      const L = fb.userData.L, W = fb.userData.W, kg = new (g.constructor)(); const wheels = kitCar(kg, name, L, W, t.paint ?? null); if (!wheels) return;
      g.remove(fb); fb.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.add(kg); neon(h, g, t, L * 0.8, W * 0.8);
      g.userData.wheels = wheels;
    });
  };
}
