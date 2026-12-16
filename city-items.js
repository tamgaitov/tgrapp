// Catalog of things you can buy in the city and place in your house.
// Each item: footprint w × d (metres, front faces +z at rotation 0), price in coins, which shop sells it, and a builder.
// build(g, h): add meshes to group g with the helpers h.box(w, h, d, color, x, y, z, g) / h.cyl(rt, rb, h, color, x, y, z, seg, g) / h.glow(...)
export const WALLS = [0xf3ead8, 0xdfe9f2, 0xe8dcef, 0xdcefe0, 0xf6d7c3, 0x4a4f5c, 0x2f3b33];
export const FLOORS = [0xb08254, 0xd9b98b, 0x6b4a34, 0xd8d8d8, 0x8a9bb0, 0x3d3f45];

const WOOD = 0x9b6b43, DARK = 0x4e342e, LIGHT = 0xdcc39c, WHITE = 0xf2f0ea, BLACK = 0x26262b, METAL = 0x9aa3ab;

function legs(h, g, w, d, y, c = DARK, s = 0.08) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box(s, y, s, c, sx * (w / 2 - s), y / 2, sz * (d / 2 - s), g);
}

export const CATALOG = [
  // ---------- furniture shop ----------
  { id: 'sofa', name: 'Sofa', price: 250, shop: 'furniture', w: 2.6, d: 1, build(g, h) {
    const C = 0x5c7fa3, L = 0x7898bb;
    h.box(2.6, 0.4, 1, C, 0, 0.35, 0, g); h.box(2.6, 0.8, 0.25, C, 0, 0.9, -0.375, g);
    h.box(0.25, 0.6, 1, C, -1.175, 0.6, 0, g); h.box(0.25, 0.6, 1, C, 1.175, 0.6, 0, g);
    h.box(1.04, 0.14, 0.72, L, -0.54, 0.62, 0.1, g); h.box(1.04, 0.14, 0.72, L, 0.54, 0.62, 0.1, g);
    h.box(0.5, 0.42, 0.14, 0xe9c46a, -0.75, 0.9, -0.2, g);
    legs(h, g, 2.5, 0.9, 0.15);
  } },
  { id: 'sofa2', name: 'Corner sofa', price: 420, shop: 'furniture', w: 2.8, d: 2, build(g, h) {
    const C = 0x6b6f76, L = 0x8a8f97;
    h.box(2.8, 0.4, 1, C, 0, 0.35, -0.5, g); h.box(2.8, 0.8, 0.25, C, 0, 0.9, -0.875, g);
    h.box(1, 0.4, 1, C, 0.9, 0.35, 0.5, g); h.box(0.25, 0.8, 2, C, 1.275, 0.9, 0, g);
    h.box(0.25, 0.6, 1, C, -1.275, 0.6, -0.5, g);
    h.box(2.2, 0.14, 0.72, L, -0.15, 0.62, -0.4, g); h.box(0.72, 0.14, 0.9, L, 0.85, 0.62, 0.45, g);
    h.box(0.5, 0.42, 0.14, 0xe76f51, -0.8, 0.9, -0.7, g);
  } },
  { id: 'armchair', name: 'Armchair', price: 120, shop: 'furniture', w: 1.1, d: 1, build(g, h) {
    const C = 0xc26a4a, L = 0xd98563;
    h.box(1.1, 0.4, 1, C, 0, 0.35, 0, g); h.box(1.1, 0.85, 0.22, C, 0, 0.9, -0.39, g);
    h.box(0.2, 0.6, 1, C, -0.45, 0.6, 0, g); h.box(0.2, 0.6, 1, C, 0.45, 0.6, 0, g);
    h.box(0.68, 0.14, 0.74, L, 0, 0.62, 0.08, g); legs(h, g, 1, 0.9, 0.15);
  } },
  { id: 'bed', name: 'Double bed', price: 300, shop: 'furniture', w: 2, d: 2.6, build(g, h) {
    h.box(2, 0.35, 2.6, WOOD, 0, 0.3, 0, g); h.box(1.9, 0.25, 2.48, WHITE, 0, 0.6, 0.02, g);
    h.box(1.94, 0.08, 1.6, 0x4a6fa5, 0, 0.76, 0.45, g); h.box(1.94, 0.3, 0.06, 0x4a6fa5, 0, 0.62, 1.25, g);
    h.box(0.75, 0.18, 0.42, 0xffffff, -0.45, 0.82, -0.9, g); h.box(0.75, 0.18, 0.42, 0xffffff, 0.45, 0.82, -0.9, g);
    h.box(2, 1.15, 0.15, WOOD, 0, 0.75, -1.23, g);
  } },
  { id: 'bed1', name: 'Single bed', price: 160, shop: 'furniture', w: 1.1, d: 2.2, build(g, h) {
    h.box(1.1, 0.35, 2.2, LIGHT, 0, 0.3, 0, g); h.box(1, 0.22, 2.1, WHITE, 0, 0.58, 0, g);
    h.box(1.04, 0.08, 1.3, 0x7cb342, 0, 0.72, 0.4, g); h.box(0.7, 0.16, 0.4, 0xffffff, 0, 0.78, -0.75, g);
    h.box(1.1, 0.9, 0.12, LIGHT, 0, 0.6, -1.04, g);
  } },
  { id: 'nightstand', name: 'Nightstand', price: 60, shop: 'furniture', w: 0.6, d: 0.5, build(g, h) {
    h.box(0.6, 0.55, 0.5, WOOD, 0, 0.275, 0, g); h.box(0.5, 0.03, 0.02, DARK, 0, 0.36, 0.26, g);
    h.cyl(0.05, 0.08, 0.22, 0xdddddd, 0, 0.66, 0, 10, g); h.glow(0.11, 0.17, 0.2, 0xfff1c1, 0, 0.86, 0, 12, g);
  } },
  { id: 'coffee', name: 'Coffee table', price: 80, shop: 'furniture', w: 1.4, d: 0.8, build(g, h) {
    h.box(1.4, 0.08, 0.8, LIGHT, 0, 0.45, 0, g); legs(h, g, 1.3, 0.7, 0.41, WOOD);
    h.box(0.3, 0.04, 0.22, 0xe63946, 0.3, 0.51, 0.1, g); h.cyl(0.06, 0.05, 0.1, WHITE, -0.35, 0.54, -0.1, 10, g);
  } },
  { id: 'dining', name: 'Dining table', price: 150, shop: 'furniture', w: 1.8, d: 1, build(g, h) {
    h.box(1.8, 0.08, 1, WOOD, 0, 0.78, 0, g); legs(h, g, 1.7, 0.9, 0.74, DARK);
    h.cyl(0.12, 0.09, 0.18, 0xffffff, 0, 0.91, 0, 12, g); h.box(0.12, 0.2, 0.12, 0xef476f, 0, 1.05, 0, g);
  } },
  { id: 'chair', name: 'Chair', price: 40, shop: 'furniture', w: 0.55, d: 0.55, build(g, h) {
    h.box(0.5, 0.07, 0.5, WOOD, 0, 0.47, 0, g); legs(h, g, 0.48, 0.48, 0.44, DARK, 0.06);
    h.box(0.5, 0.5, 0.06, WOOD, 0, 0.78, -0.22, g);
  } },
  { id: 'desk', name: 'Desk', price: 130, shop: 'furniture', w: 1.6, d: 0.7, build(g, h) {
    h.box(1.6, 0.07, 0.7, LIGHT, 0, 0.76, 0, g); h.box(0.06, 0.72, 0.66, LIGHT, -0.75, 0.36, 0, g);
    h.box(0.45, 0.72, 0.64, WHITE, 0.5, 0.36, 0, g); h.box(0.3, 0.03, 0.02, METAL, 0.5, 0.5, 0.33, g); h.box(0.3, 0.03, 0.02, METAL, 0.5, 0.25, 0.33, g);
  } },
  { id: 'officechair', name: 'Office chair', price: 90, shop: 'furniture', w: 0.6, d: 0.6, build(g, h) {
    h.cyl(0.3, 0.3, 0.05, BLACK, 0, 0.06, 0, 10, g); h.cyl(0.035, 0.035, 0.35, METAL, 0, 0.27, 0, 8, g);
    h.box(0.55, 0.1, 0.55, BLACK, 0, 0.48, 0, g); h.box(0.5, 0.65, 0.08, BLACK, 0, 0.85, -0.25, g);
  } },
  { id: 'bookshelf', name: 'Bookshelf', price: 140, shop: 'furniture', w: 1.4, d: 0.4, build(g, h) {
    h.box(0.06, 2, 0.4, WOOD, -0.67, 1, 0, g); h.box(0.06, 2, 0.4, WOOD, 0.67, 1, 0, g); h.box(1.4, 2, 0.04, DARK, 0, 1, -0.18, g);
    const cols = [0xe63946, 0x457b9d, 0xf4a261, 0x2a9d8f, 0x8d6cab, 0xe9c46a, 0x264653];
    [0.04, 0.52, 1, 1.48, 1.96].forEach((y, s) => {
      h.box(1.4, 0.05, 0.4, WOOD, 0, y, 0, g);
      if (s < 4) { let x = -0.6; for (let k = 0; x < 0.5; k++) { const bw = 0.08 + ((k * 7 + s * 3) % 4) * 0.02, bh = 0.3 + ((k * 5 + s) % 3) * 0.05;
        h.box(bw, bh, 0.28, cols[(k + s * 2) % cols.length], x + bw / 2, y + 0.03 + bh / 2, 0.02, g); x += bw + 0.015; } }
    });
  } },
  { id: 'wardrobe', name: 'Wardrobe', price: 200, shop: 'furniture', w: 1.6, d: 0.6, build(g, h) {
    h.box(1.6, 2.2, 0.6, 0xece6dc, 0, 1.1, 0, g); h.box(0.02, 2.05, 0.01, 0xa89f91, 0, 1.1, 0.305, g);
    h.box(0.04, 0.3, 0.04, METAL, -0.1, 1.15, 0.32, g); h.box(0.04, 0.3, 0.04, METAL, 0.1, 1.15, 0.32, g);
    h.box(1.66, 0.06, 0.64, WOOD, 0, 2.22, 0, g);
  } },
  { id: 'kitchen', name: 'Kitchen counter', price: 220, shop: 'furniture', w: 2.4, d: 0.7, build(g, h) {
    h.box(2.4, 0.86, 0.68, WHITE, 0, 0.43, 0, g); h.box(2.44, 0.06, 0.72, 0x44474f, 0, 0.89, 0, g);
    h.box(0.6, 0.03, 0.44, 0xb7c0c7, -0.6, 0.92, 0, g); h.cyl(0.02, 0.02, 0.3, METAL, -0.6, 1.07, -0.25, 6, g);
    for (const [x, z] of [[0.45, -0.15], [0.85, -0.15], [0.45, 0.15], [0.85, 0.15]]) h.cyl(0.12, 0.12, 0.02, BLACK, x, 0.93, z, 14, g);
    for (let x = -1.05; x < 1.2; x += 0.6) h.box(0.02, 0.7, 0.01, 0xcfcac0, x, 0.42, 0.345, g);
  } },
  { id: 'lamp', name: 'Floor lamp', price: 50, shop: 'furniture', w: 0.45, d: 0.45, build(g, h) {
    h.cyl(0.2, 0.22, 0.05, BLACK, 0, 0.025, 0, 12, g); h.cyl(0.025, 0.025, 1.55, BLACK, 0, 0.8, 0, 6, g);
    h.glow(0.17, 0.27, 0.35, 0xfff1c1, 0, 1.6, 0, 14, g);
  } },
  { id: 'plant', name: 'Plant', price: 30, shop: 'furniture', w: 0.6, d: 0.6, build(g, h) {
    h.cyl(0.22, 0.17, 0.4, 0xc0703f, 0, 0.2, 0, 10, g);
    h.ico(0.36, 0x3f9b4b, 0, 0.75, 0, g); h.ico(0.26, 0x4fae5a, 0.15, 0.58, 0.12, g);
  } },
  { id: 'tallplant', name: 'Tall plant', price: 45, shop: 'furniture', w: 0.6, d: 0.6, build(g, h) {
    h.cyl(0.2, 0.2, 0.5, WHITE, 0, 0.25, 0, 10, g); h.cyl(0.03, 0.03, 0.8, DARK, 0, 0.8, 0, 6, g);
    h.cone(0.42, 1.1, 0x2f8a46, 0, 1.55, 0, g);
  } },
  { id: 'rug', name: 'Rug', price: 60, shop: 'furniture', w: 2.4, d: 1.6, walk: true, build(g, h) {
    h.box(2.4, 0.03, 1.6, 0xb5524a, 0, 0.015, 0, g, false); h.box(2, 0.032, 1.2, 0xe9c46a, 0, 0.017, 0, g, false); h.box(1.6, 0.034, 0.8, 0xb5524a, 0, 0.019, 0, g, false);
  } },
  { id: 'roundrug', name: 'Round rug', price: 50, shop: 'furniture', w: 2, d: 2, walk: true, build(g, h) {
    h.cyl(1, 1, 0.03, 0x6a8caf, 0, 0.015, 0, 28, g); h.cyl(0.7, 0.7, 0.032, 0xdfe7ef, 0, 0.017, 0, 28, g);
  } },
  { id: 'painting', name: 'Painting', price: 70, shop: 'furniture', w: 1.2, d: 0.2, build(g, h) {
    h.box(0.05, 1.1, 0.05, DARK, -0.4, 0.55, -0.05, g); h.box(0.05, 1.1, 0.05, DARK, 0.4, 0.55, -0.05, g);
    h.box(1.2, 0.85, 0.06, DARK, 0, 1.45, 0, g); h.box(1.08, 0.73, 0.02, 0x8ecae6, 0, 1.45, 0.035, g);
    h.box(0.5, 0.3, 0.02, 0x2a9d8f, -0.2, 1.24, 0.045, g); h.box(0.15, 0.15, 0.02, 0xffb703, 0.3, 1.6, 0.045, g);
  } },
  // ---------- electronics shop ----------
  { id: 'tv', name: 'TV with stand', price: 350, shop: 'tech', w: 1.8, d: 0.5, build(g, h) {
    h.box(1.8, 0.45, 0.45, DARK, 0, 0.225, 0, g); h.box(0.3, 0.04, 0.2, BLACK, 0, 0.47, 0, g); h.box(0.06, 0.12, 0.06, BLACK, 0, 0.55, 0, g);
    h.box(1.5, 0.86, 0.06, BLACK, 0, 1.03, 0, g); h.glow(1.4, 0.76, 0.01, 0x3a86c8, 0, 1.03, 0.035, 0, g);
  } },
  { id: 'gaming', name: 'Gaming setup', price: 500, shop: 'tech', w: 1.6, d: 0.7, build(g, h) {
    h.box(1.6, 0.07, 0.7, BLACK, 0, 0.76, 0, g); legs(h, g, 1.5, 0.6, 0.72, BLACK, 0.06);
    h.box(0.9, 0.5, 0.04, BLACK, -0.15, 1.15, -0.2, g); h.glow(0.84, 0.44, 0.01, 0x7b2cbf, -0.15, 1.15, -0.175, 0, g);
    h.box(0.08, 0.2, 0.08, BLACK, -0.15, 0.88, -0.2, g); h.box(0.55, 0.03, 0.18, 0x333333, -0.15, 0.81, 0.12, g);
    h.box(0.25, 0.5, 0.5, BLACK, 0.6, 1.05, -0.05, g); h.glow(0.01, 0.4, 0.4, 0x00f5d4, 0.474, 1.05, -0.05, 0, g);
  } },
  { id: 'laptop', name: 'Laptop', price: 180, shop: 'tech', w: 0.5, d: 0.4, build(g, h) {
    h.box(0.4, 0.62, 0.35, LIGHT, 0, 0.31, 0, g);
    h.box(0.36, 0.02, 0.25, 0xb0b5ba, 0, 0.63, 0.04, g); h.box(0.36, 0.24, 0.02, 0xb0b5ba, 0, 0.75, -0.08, g); h.glow(0.32, 0.2, 0.005, 0x8ecae6, 0, 0.75, -0.068, 0, g);
  } },
  { id: 'speaker', name: 'Speakers', price: 120, shop: 'tech', w: 1.2, d: 0.4, build(g, h) {
    for (const x of [-0.4, 0.4]) { h.box(0.36, 1, 0.36, BLACK, x, 0.5, 0, g); h.cyl(0.12, 0.12, 0.02, 0x444444, x, 0.65, 0.18, 14, g).rotation.x = Math.PI / 2;
      h.cyl(0.07, 0.07, 0.02, 0x444444, x, 0.32, 0.18, 12, g).rotation.x = Math.PI / 2; }
  } },
  { id: 'fridge', name: 'Fridge', price: 260, shop: 'tech', w: 0.8, d: 0.7, build(g, h) {
    h.box(0.8, 1.9, 0.7, 0xe8eef2, 0, 0.95, 0, g); h.box(0.8, 0.02, 0.01, 0xa0a8ae, 0, 1.25, 0.355, g);
    h.box(0.04, 0.35, 0.04, METAL, 0.32, 1.5, 0.38, g); h.box(0.04, 0.3, 0.04, METAL, 0.32, 0.95, 0.38, g);
  } },
  { id: 'washer', name: 'Washing machine', price: 200, shop: 'tech', w: 0.7, d: 0.7, build(g, h) {
    h.box(0.7, 0.85, 0.65, WHITE, 0, 0.425, 0, g); h.cyl(0.22, 0.22, 0.04, 0x9fb3c4, 0, 0.42, 0.33, 18, g).rotation.x = Math.PI / 2;
    h.box(0.5, 0.06, 0.02, 0x666666, 0, 0.75, 0.33, g);
  } },
  { id: 'console', name: 'Game console', price: 240, shop: 'tech', w: 0.9, d: 0.5, build(g, h) {
    h.box(0.9, 0.5, 0.45, WOOD, 0, 0.25, 0, g); h.box(0.45, 0.08, 0.3, WHITE, -0.1, 0.54, 0, g); h.glow(0.3, 0.01, 0.02, 0x4cc9f0, -0.1, 0.585, 0.1, 0, g);
    h.box(0.16, 0.04, 0.1, BLACK, 0.3, 0.52, 0.05, g);
  } },
  // free, everyone has one: shows your open ToDo
  { id: 'board', name: 'ToDo board', price: 0, shop: null, w: 2.4, d: 0.4, build(g, h) {
    h.box(0.08, 2.3, 0.08, 0x8a8f96, -1.1, 1.15, 0, g); h.box(0.08, 2.3, 0.08, 0x8a8f96, 1.1, 1.15, 0, g);
    h.box(0.5, 0.05, 0.4, 0x8a8f96, -1.1, 0.025, 0, g); h.box(0.5, 0.05, 0.4, 0x8a8f96, 1.1, 0.025, 0, g);
    h.box(2.2, 1.5, 0.06, 0xcfd4da, 0, 1.55, 0, g); h.board(2.08, 1.38, 0, 1.55, 0.035, g);
    h.box(1.2, 0.05, 0.12, 0x8a8f96, 0, 0.78, 0.06, g);
  } }
];
export const ITEM = Object.fromEntries(CATALOG.map(i => [i.id, i]));
