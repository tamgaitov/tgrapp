import { bodyPart, fabric } from './city-body.js';
// Clothes for your character (tops, bottoms, shoes, hats, accessories) sold in the Clothes shop,
// and the free look picked at the Barber: skin tone, eyes, hairstyle, hair colour and beard.
// buildChar(g, h, outfit, look) builds the character and returns its moving parts.
// The body is the blocky R15 rig from BlockyCharacter.fbx (city-body.js), coloured by the outfit, with a classic smiley face.
export const SKIN = 0xf1c27d;
export const SLOTS = [['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['hat', 'Hats'], ['acc', 'Accessories']];
export const DEFAULT_OUTFIT = { top: 'tee_yellow', bottom: 'jeans', shoes: 'sneak_black', hat: null, acc: null };
export const SKINS = [0xffe0c4, 0xf6d0a8, 0xf1c27d, 0xe0ac69, 0xc68642, 0xa86b3c, 0x8d5524, 0x5e3a1f];
export const EYES = [['dot', 'Classic'], ['round', 'Round'], ['big', 'Big'], ['calm', 'Calm'], ['lash', 'Lashes'], ['sharp', 'Sharp']];
export const EYE_COLORS = [0x2a1d14, 0x5a3a1e, 0x3f7fbf, 0x3f8f5a, 0x7a8590, 0x9a7a3a];
export const HAIRS = [['short', 'Short'], ['side', 'Side part'], ['spiky', 'Spiky'], ['buzz', 'Buzz cut'], ['curly', 'Curly'], ['afro', 'Afro'],
  ['long', 'Long'], ['pony', 'Ponytail'], ['bun', 'Bun'], ['mohawk', 'Mohawk'], ['bald', 'Bald']];
export const HAIR_COLORS = [0x16161a, 0x2e2118, 0x4a3020, 0x7a5230, 0xe0b85a, 0xc0562a, 0x9a9da3, 0xf2f0ea, 0x2f6fd6, 0xe87fb0, 0x3fa864];
export const BEARDS = [['none', 'None'], ['stubble', 'Stubble'], ['mous', 'Moustache'], ['goatee', 'Goatee'], ['full', 'Full beard']];
export const DEFAULT_LOOK = { skin: 0xf1c27d, eyes: 'dot', eyec: 0x2a1d14, hair: 'short', hairc: 0x2e2118, beard: 'none' };
// older saves kept hair as a clothes item: turn it into the free look
const OLD_HAIR = { short_brown: ['short', 0x3b2a1a], short_black: ['short', 0x16161a], short_blond: ['short', 0xe0b85a], buzz: ['buzz', 0x2a1f15], long_brown: ['long', 0x4a3020],
  long_ginger: ['long', 0xc0562a], mohawk: ['mohawk', 0x2f6fd6], curly: ['curly', 0x2a1f15], bald: ['bald', 0x2a1f15] };
export function lookFrom(look, outfit) {
  const l = { ...DEFAULT_LOOK };
  const old = outfit && OLD_HAIR[outfit.hair]; if (old) { l.hair = old[0]; l.hairc = old[1]; }
  return { ...l, ...(look || {}) };
}
const FREE = new Set(Object.values(DEFAULT_OUTFIT).filter(Boolean));
const OPTIONAL = new Set(['hat', 'acc']);   // these can be taken off

const W = [];
const add = (slot, id, name, price, o) => W.push({ slot, id, name, price, ...o });
// tops
for (const [n, c] of [['Yellow', 0xffb300], ['White', 0xf4f4f2], ['Black', 0x2a2b30], ['Red', 0xd63a3a], ['Blue', 0x2f6fd6], ['Green', 0x3a9a5b], ['Pink', 0xf28cb1]]) add('top', 'tee_' + n.toLowerCase(), n + ' T-shirt', 40, { style: 'tee', c });
for (const [n, c] of [['Grey', 0x8d939b], ['Navy', 0x26355e], ['Orange', 0xf08a24], ['Purple', 0x7b4fc9]]) add('top', 'hoodie_' + n.toLowerCase(), n + ' hoodie', 120, { style: 'hoodie', c });
add('top', 'tank_white', 'White tank top', 35, { style: 'tank', c: 0xf4f4f2 });
add('top', 'tank_lime', 'Lime tank top', 35, { style: 'tank', c: 0xa6d84a });
add('top', 'sweater_red', 'Striped sweater', 140, { style: 'stripes', c: 0xc8373b, c2: 0xf4efe6 });
add('top', 'sweater_blue', 'Navy striped sweater', 140, { style: 'stripes', c: 0x26355e, c2: 0xe8eef5 });
add('top', 'jacket_denim', 'Denim jacket', 180, { style: 'jacket', c: 0x4c6f9e, c2: 0xf4f4f2 });
add('top', 'jacket_leather', 'Leather jacket', 260, { style: 'jacket', c: 0x24262b, c2: 0x9aa3ab });
add('top', 'jacket_bomber', 'Green bomber', 220, { style: 'jacket', c: 0x4a5a3a, c2: 0xe07a2f });
add('top', 'coveralls', 'Work coveralls (orange)', 160, { style: 'work', c: 0xf07c1a, c2: 0xe8e8e8 });
add('top', 'suit_black', 'Black suit', 400, { style: 'suit', c: 0x1e2026, c2: 0xc8102e });
add('top', 'suit_grey', 'Grey suit', 380, { style: 'suit', c: 0x6b7079, c2: 0x2f6fd6 });
// tops from the Roblox clothing kit (fabric textures)
add('top', 'kit_flannel', 'Flannel shirt', 160, { style: 'long', c: 0x9b1b2a, tex: 'flannel' });
add('top', 'kit_raglan', 'Raglan tee', 90, { style: 'raglan', c: 0xf4f4f2, c2: 0xc8202e });
add('top', 'kit_tiedye', 'Tie-dye tee', 110, { style: 'tee', c: 0xe85d9c, tex: 'tiedye' });
add('top', 'kit_camo', 'Camo tee', 100, { style: 'tee', c: 0x5a8fc4, tex: 'camo' });
add('top', 'kit_puffer', 'Puffer jacket', 280, { style: 'long', c: 0x56b4ea, tex: 'puffer' });
add('top', 'kit_hoodie', 'Orange kit hoodie', 150, { style: 'hoodie', c: 0xe08a2a, tex: 'hoodie' });
// bottoms
add('bottom', 'jeans', 'Blue jeans', 60, { style: 'long', c: 0x2b3a55 });
add('bottom', 'jeans_black', 'Black jeans', 70, { style: 'long', c: 0x23252a });
add('bottom', 'chinos', 'Beige chinos', 80, { style: 'long', c: 0xc9b28a });
add('bottom', 'trousers', 'Grey trousers', 90, { style: 'long', c: 0x5c6068 });
add('bottom', 'joggers', 'Joggers', 70, { style: 'long', c: 0x3d4148, c2: 0xffffff });
add('bottom', 'shorts_khaki', 'Khaki shorts', 45, { style: 'shorts', c: 0xb59d6b });
add('bottom', 'shorts_blue', 'Denim shorts', 45, { style: 'shorts', c: 0x4c6f9e });
add('bottom', 'shorts_red', 'Sport shorts', 40, { style: 'shorts', c: 0xd63a3a, c2: 0xffffff });
add('bottom', 'kit_cargo', 'Cargo pants', 120, { style: 'long', c: 0x3a2e22, tex: 'cargo' });
add('bottom', 'kit_jeans', 'Washed jeans', 110, { style: 'long', c: 0x3b5a8a, tex: 'denim' });
add('bottom', 'kit_cargoshorts', 'Cargo shorts', 70, { style: 'shorts', c: 0xbca57e, tex: 'khaki' });
add('bottom', 'kit_jshorts', 'Washed denim shorts', 70, { style: 'shorts', c: 0x3b5a8a, tex: 'denim' });
// shoes
add('shoes', 'sneak_black', 'Black sneakers', 50, { style: 'sneak', c: 0x222222, c2: 0xdddddd });
add('shoes', 'sneak_white', 'White sneakers', 70, { style: 'sneak', c: 0xf4f4f2, c2: 0xffffff });
add('shoes', 'sneak_red', 'Red sneakers', 80, { style: 'sneak', c: 0xd63a3a, c2: 0xffffff });
add('shoes', 'boots', 'Brown boots', 110, { style: 'boots', c: 0x6b4426, c2: 0x3a2414 });
add('shoes', 'workboots', 'Work boots', 120, { style: 'boots', c: 0xb8862f, c2: 0x2a2a2a });
add('shoes', 'slides', 'Slides', 25, { style: 'slides', c: 0x2f6fd6 });
add('shoes', 'kit_boots', 'Kit work boots', 140, { style: 'boots', c: 0xc08a3e, c2: 0x3a2414, tex: 'boots' });
add('shoes', 'kit_skate', 'Skate shoes', 90, { style: 'sneak', c: 0xd9888c, c2: 0xffffff, tex: 'skate' });
// hats
add('hat', 'cap_red', 'Red cap', 50, { style: 'cap', c: 0xd63a3a });
add('hat', 'cap_black', 'Black cap', 50, { style: 'cap', c: 0x23252a });
add('hat', 'cap_blue', 'Blue cap', 50, { style: 'cap', c: 0x2f6fd6 });
add('hat', 'beanie', 'Beanie', 60, { style: 'beanie', c: 0x3a9a5b });
add('hat', 'beanie_grey', 'Grey beanie', 60, { style: 'beanie', c: 0x8d939b });
add('hat', 'hardhat', 'Hard hat', 90, { style: 'hardhat', c: 0xffd21f });
add('hat', 'cowboy', 'Cowboy hat', 150, { style: 'cowboy', c: 0x8a5a2b });
add('hat', 'tophat', 'Top hat', 200, { style: 'tophat', c: 0x1e2026 });
add('hat', 'headphones', 'Headphones', 180, { style: 'phones', c: 0x2a2b30, c2: 0xd63a3a });
add('hat', 'crown', 'Crown', 1500, { style: 'crown', c: 0xf2c94c });
// accessories
add('acc', 'glasses', 'Glasses', 60, { style: 'glasses', c: 0x1e2026 });
add('acc', 'sunglasses', 'Sunglasses', 80, { style: 'sun', c: 0x111111 });
add('acc', 'backpack', 'Backpack', 90, { style: 'backpack', c: 0x2f6fd6 });
add('acc', 'chain', 'Gold chain', 300, { style: 'chain', c: 0xf2c94c });
add('acc', 'scarf', 'Scarf', 70, { style: 'scarf', c: 0xd63a3a });

export const WEAR = W.map(w => ({ ...w, free: FREE.has(w.id), optional: OPTIONAL.has(w.slot) }));
export const WEAR_BY = Object.fromEntries(WEAR.map(w => [w.id, w]));

export function buildChar(g, h, outfit, look) {
  const o = { ...DEFAULT_OUTFIT, ...(outfit || {}) }, L = lookFrom(look, outfit), SKIN = L.skin;
  const it = s => WEAR_BY[o[s]] || null;
  const top = it('top') || WEAR_BY[DEFAULT_OUTFIT.top], bot = it('bottom') || WEAR_BY.jeans, sh = it('shoes') || WEAR_BY.sneak_black;
  const hat = it('hat'), hair = { style: L.hair, c: L.hairc }, acc = it('acc');
  const B = (w, hh, d, c, x, y, z, p = g) => h.box(w, hh, d, c, x, y, z, p);
  const limb = (x, y) => { const p = new (g.constructor)(); p.position.set(x, y, 0); g.add(p); return p; };
  let legL, legR, armL, armR;
  if (h.blocky !== false) {
    // blocky body (city-body.js): limbs hang from pivots at the hip and the shoulder, clothes colour the parts
    const part = (name, c, p, px = 0, py = 0, tex = null) => { const m = B(0.01, 0.01, 0.01, tex ? 0xffffff : c, 0, 0, 0, p); m.geometry.dispose(); m.geometry = bodyPart(name, px, py, 0); if (tex) m.material = fabric(tex); return m; };
    const shorts = bot.style === 'shorts', sleeve = top.style === 'tank' ? 0 : top.style === 'tee' ? 1 : 2;
    legL = limb(-0.235, 0.98); legR = limb(0.235, 0.98); armL = limb(-0.705, 1.8); armR = limb(0.705, 1.8);
    for (const [L, S, x] of [[legL, 'Right', -0.235], [legR, 'Left', 0.235]]) {
      part(S + 'UpperLeg', bot.c, L, x, 0.98, bot.tex); if (shorts) part(S + 'LowerLeg', SKIN, L, x, 0.98); else part(S + 'LowerLeg', bot.c, L, x, 0.98, bot.tex); part(S + 'Foot', sh.c, L, x, 0.98, sh.tex);
    }
    part('LowerTorso', bot.c2 && !shorts ? bot.c2 : bot.c, g, 0, 0, bot.c2 && !shorts ? null : bot.tex); part('UpperTorso', top.c, g, 0, 0, top.tex);
    if (top.style === 'stripes') for (const y of [1.28, 1.52, 1.76]) B(0.96, 0.08, 0.49, top.c2, 0, y, 0);
    if (top.style === 'jacket' || top.style === 'suit') B(0.26, 0.74, 0.02, top.style === 'suit' ? 0xf4f4f2 : top.c2, 0, 1.5, 0.245);
    if (top.style === 'suit') B(0.08, 0.46, 0.025, top.c2, 0, 1.6, 0.26);
    if (top.style === 'work') { B(0.62, 0.06, 0.49, top.c2, 0, 1.35, 0); B(0.62, 0.06, 0.49, top.c2, 0, 1.7, 0); }
    if (top.style === 'hoodie') B(0.66, 0.3, 0.2, top.c, 0, 1.92, -0.3);
    for (const [A, S, x] of [[armL, 'Right', -0.705], [armR, 'Left', 0.705]]) {
      const sc = top.style === 'raglan' ? top.c2 : top.c, st = top.style === 'raglan' ? null : top.tex;
      if (sleeve) part(S + 'UpperArm', sc, A, x, 1.8, st); else part(S + 'UpperArm', SKIN, A, x, 1.8); if (sleeve > 1) part(S + 'LowerArm', sc, A, x, 1.8, st); else part(S + 'LowerArm', SKIN, A, x, 1.8); part(S + 'Hand', SKIN, A, x, 1.8);
    }
    part('Head', SKIN, g);
  } else {
  // legs: pivot at the hip
  legL = limb(-0.17, 0.85), legR = limb(0.17, 0.85);
  for (const L of [legL, legR]) {
    const shorts = bot.style === 'shorts';
    B(0.32, 0.45, 0.34, bot.c, 0, -0.225, 0, L);
    B(0.3, 0.4, 0.32, shorts ? SKIN : bot.c, 0, -0.65, 0, L);
    if (bot.c2) B(0.33, 0.06, 0.35, bot.c2, 0, shorts ? -0.42 : -0.8, 0, L);
    if (sh.style === 'boots') { B(0.36, 0.3, 0.42, sh.c, 0, -0.74, 0.03, L); B(0.37, 0.06, 0.5, sh.c2, 0, -0.87, 0.06, L); }
    else if (sh.style === 'slides') { B(0.36, 0.05, 0.5, sh.c, 0, -0.86, 0.06, L); B(0.3, 0.08, 0.38, SKIN, 0, -0.8, 0.06, L); }
    else { B(0.36, 0.12, 0.5, sh.c, 0, -0.79, 0.06, L); B(0.37, 0.05, 0.52, sh.c2, 0, -0.86, 0.06, L); }
  }
  // torso
  const tc = top.c, t2 = top.c2;
  B(0.78, 0.95, 0.46, tc, 0, 1.33, 0);
  if (top.style === 'stripes') for (const y of [1.08, 1.33, 1.58]) B(0.79, 0.1, 0.47, t2, 0, y, 0);
  if (top.style === 'jacket' || top.style === 'suit') { B(0.24, 0.9, 0.02, top.style === 'suit' ? 0xf4f4f2 : t2, 0, 1.34, 0.235); }
  if (top.style === 'suit') { B(0.08, 0.5, 0.025, t2, 0, 1.5, 0.25); B(0.1, 0.08, 0.03, t2, 0, 1.75, 0.25); }
  if (top.style === 'jacket') B(0.8, 0.08, 0.48, 0x2a2b30, 0, 0.9, 0);
  if (top.style === 'work') { B(0.6, 0.06, 0.47, t2, 0, 1.15, 0); B(0.6, 0.06, 0.47, t2, 0, 1.55, 0); B(0.22, 0.2, 0.02, 0xf9f9f9, 0.18, 1.55, 0.236); }
  if (top.style === 'hoodie') { B(0.66, 0.34, 0.2, tc, 0, 1.92, -0.3); B(0.4, 0.22, 0.03, tc, 0, 1.1, 0.24); B(0.03, 0.3, 0.03, 0xf4f4f2, -0.08, 1.65, 0.245); B(0.03, 0.3, 0.03, 0xf4f4f2, 0.08, 1.65, 0.245); }
  // arms: pivot at the shoulder
  armL = limb(-0.51, 1.75), armR = limb(0.51, 1.75);
  const sleeve = top.style === 'tank' ? 0 : top.style === 'tee' ? 0.35 : 0.85;
  for (const A of [armL, armR]) {
    if (sleeve) B(0.22, sleeve, 0.24, tc, 0, -sleeve / 2, 0, A);
    if (sleeve < 0.85) B(0.2, 0.85 - sleeve, 0.22, SKIN, 0, -sleeve - (0.85 - sleeve) / 2, 0, A);
    B(0.2, 0.22, 0.22, SKIN, 0, -0.9, 0, A);
  }
  if (top.style === 'work' || top.style === 'jacket') for (const A of [armL, armR]) B(0.23, 0.06, 0.25, top.style === 'work' ? t2 : 0x2a2b30, 0, -0.82, 0, A);
  // head
  B(0.58, 0.58, 0.56, SKIN, 0, 2.12, 0);
  }
  const ec = L.eyec, brow = L.hair === 'bald' ? 0x3a2a1e : L.hairc;
  for (const sx of [-1, 1]) {
    const x = sx * 0.13;
    if (L.eyes === 'round') { B(0.13, 0.12, 0.02, 0xffffff, x, 2.16, 0.285); B(0.07, 0.08, 0.03, ec, x, 2.155, 0.29); }
    else if (L.eyes === 'big') { B(0.15, 0.15, 0.02, 0xffffff, x, 2.17, 0.285); B(0.09, 0.1, 0.03, ec, x, 2.16, 0.29); B(0.03, 0.03, 0.035, 0xffffff, x + 0.025, 2.19, 0.292); }
    else if (L.eyes === 'calm') { B(0.12, 0.05, 0.03, ec, x, 2.15, 0.29); B(0.13, 0.025, 0.032, SKIN, x, 2.18, 0.29); }
    else if (L.eyes === 'lash') { B(0.12, 0.11, 0.02, 0xffffff, x, 2.16, 0.285); B(0.07, 0.08, 0.03, ec, x, 2.155, 0.29); B(0.15, 0.025, 0.035, 0x16161a, x + sx * 0.01, 2.22, 0.29); B(0.03, 0.04, 0.035, 0x16161a, x + sx * 0.08, 2.235, 0.29); }
    else if (L.eyes === 'sharp') { B(0.13, 0.07, 0.02, 0xffffff, x, 2.16, 0.285); B(0.06, 0.07, 0.03, ec, x - sx * 0.01, 2.16, 0.29); B(0.15, 0.03, 0.035, brow, x, 2.205, 0.29).rotation.z = sx * 0.25; }
    else if (h.blocky !== false) B(0.085, 0.15, 0.03, 0x16161a, x * 0.85, 2.18, 0.29);  // classic smiley: two tall black eyes, no brows
    else B(0.08, 0.08, 0.04, ec === 0x2a1d14 ? 0x222222 : ec, x, 2.16, 0.29);
    if (L.eyes !== 'sharp' && L.eyes !== 'lash' && !(h.blocky !== false && L.eyes === 'dot')) B(0.14, 0.03, 0.03, brow, x, 2.26, 0.288);
  }
  if (h.blocky !== false) for (let i = -4; i <= 4; i++) { const a = i * 0.27; B(0.06, 0.032, 0.03, 0x16161a, Math.sin(a) * 0.16, 2.1 - Math.cos(a) * 0.1, 0.29).rotation.z = a; }  // smile
  else B(0.14, 0.04, 0.03, 0xb5694a, 0, 1.98, 0.285);
  // beard
  const bc = L.hairc === 0x9a9da3 || L.hairc === 0xf2f0ea ? L.hairc : L.hair === 'bald' ? 0x2a1f15 : L.hairc;
  const mix = (a, c, t) => [16, 8, 0].reduce((v, sh) => v | Math.round(((a >> sh) & 255) * (1 - t) + ((c >> sh) & 255) * t) << sh, 0);
  if (L.beard === 'stubble') { B(0.6, 0.18, 0.03, mix(SKIN, bc, 0.45), 0, 1.92, 0.27); B(0.04, 0.24, 0.4, mix(SKIN, bc, 0.45), -0.285, 2.0, 0.04); B(0.04, 0.24, 0.4, mix(SKIN, bc, 0.45), 0.285, 2.0, 0.04); }
  else if (L.beard === 'mous') B(0.24, 0.05, 0.04, bc, 0, 2.03, 0.29);
  else if (L.beard === 'goatee') { B(0.22, 0.05, 0.04, bc, 0, 2.03, 0.29); B(0.16, 0.14, 0.05, bc, 0, 1.9, 0.28); }
  else if (L.beard === 'full') { B(0.6, 0.24, 0.08, bc, 0, 1.92, 0.27); B(0.08, 0.3, 0.5, bc, -0.29, 2.02, 0.02); B(0.08, 0.3, 0.5, bc, 0.29, 2.02, 0.02); B(0.24, 0.05, 0.04, bc, 0, 2.03, 0.315); B(0.14, 0.04, 0.03, 0xb5694a, 0, 1.98, 0.315); }
  // hair (under a hat only the back shows)
  const hc = hair.c, cover = !!hat && hat.style !== 'phones';
  if (hair.style === 'short') { if (!cover) B(0.62, 0.2, 0.6, hc, 0, 2.46, -0.02); B(0.62, 0.4, 0.14, hc, 0, 2.28, -0.26); B(0.08, 0.22, 0.4, hc, -0.3, 2.3, -0.06); B(0.08, 0.22, 0.4, hc, 0.3, 2.3, -0.06); }
  else if (hair.style === 'buzz') { if (!cover) B(0.6, 0.06, 0.58, hc, 0, 2.43, 0); B(0.6, 0.3, 0.06, hc, 0, 2.28, -0.28); }
  else if (hair.style === 'long') { if (!cover) B(0.64, 0.2, 0.62, hc, 0, 2.46, -0.02); B(0.66, 0.85, 0.16, hc, 0, 2.02, -0.28); B(0.1, 0.6, 0.5, hc, -0.31, 2.15, -0.04); B(0.1, 0.6, 0.5, hc, 0.31, 2.15, -0.04); }
  else if (hair.style === 'mohawk') { if (!cover) B(0.14, 0.3, 0.62, hc, 0, 2.56, -0.02); B(0.3, 0.25, 0.06, hc, 0, 2.3, -0.28); }
  else if (hair.style === 'side') { if (!cover) { B(0.62, 0.16, 0.6, hc, 0, 2.45, -0.02); B(0.4, 0.12, 0.6, hc, 0.11, 2.56, -0.02); } B(0.62, 0.42, 0.14, hc, 0, 2.27, -0.26); B(0.08, 0.24, 0.4, hc, -0.3, 2.3, -0.06); B(0.08, 0.24, 0.4, hc, 0.3, 2.3, -0.06); }
  else if (hair.style === 'spiky') { if (!cover) { B(0.62, 0.14, 0.6, hc, 0, 2.44, -0.02); for (const [x, z] of [[-0.18, -0.15], [0.18, -0.15], [0, 0.05], [-0.2, 0.18], [0.2, 0.18], [0, -0.22]]) h.cyl(0, 0.1, 0.24, hc, x, 2.6, z, 4, g); } B(0.62, 0.36, 0.14, hc, 0, 2.28, -0.26); }
  else if (hair.style === 'afro') { if (!cover) h.ico(0.5, hc, 0, 2.48, -0.06, g); else B(0.8, 0.5, 0.3, hc, 0, 2.25, -0.26); }
  else if (hair.style === 'pony') { if (!cover) B(0.64, 0.2, 0.62, hc, 0, 2.46, -0.02); B(0.64, 0.42, 0.14, hc, 0, 2.27, -0.26); B(0.08, 0.3, 0.42, hc, -0.31, 2.26, -0.05); B(0.08, 0.3, 0.42, hc, 0.31, 2.26, -0.05); B(0.16, 0.6, 0.16, hc, 0, 2.05, -0.42); }
  else if (hair.style === 'bun') { if (!cover) { B(0.64, 0.2, 0.62, hc, 0, 2.46, -0.02); h.ico(0.17, hc, 0, 2.66, -0.12, g); } B(0.64, 0.42, 0.14, hc, 0, 2.27, -0.26); B(0.08, 0.3, 0.42, hc, -0.31, 2.26, -0.05); B(0.08, 0.3, 0.42, hc, 0.31, 2.26, -0.05); }
  else if (hair.style === 'curly') { if (!cover) for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [0, 0.12], [-0.22, 0.12], [0.22, 0.12], [0, -0.22]]) h.ico(0.17, hc, x, 2.46, z, g); B(0.62, 0.36, 0.14, hc, 0, 2.28, -0.26); }
  // hats
  if (hat) {
    const c = hat.c;
    if (hat.style === 'cap') { B(0.64, 0.22, 0.62, c, 0, 2.5, -0.01); B(0.52, 0.05, 0.32, c, 0, 2.42, 0.42); }
    else if (hat.style === 'beanie') { B(0.66, 0.3, 0.64, c, 0, 2.5, -0.01); B(0.68, 0.1, 0.66, c, 0, 2.38, -0.01); h.ico(0.1, 0xf4f4f2, 0, 2.7, 0, g); }
    else if (hat.style === 'hardhat') { h.cyl(0.3, 0.36, 0.28, c, 0, 2.55, 0, 10, g); B(0.78, 0.04, 0.78, c, 0, 2.42, 0.04); B(0.06, 0.3, 0.6, c, 0, 2.58, 0); }
    else if (hat.style === 'cowboy') { B(1.1, 0.05, 1.0, c, 0, 2.44, 0); B(0.6, 0.32, 0.56, c, 0, 2.62, 0); B(0.62, 0.06, 0.58, 0x2a1a0e, 0, 2.5, 0); }
    else if (hat.style === 'tophat') { B(0.9, 0.04, 0.86, c, 0, 2.44, 0); h.cyl(0.27, 0.27, 0.6, c, 0, 2.76, 0, 12, g); h.cyl(0.275, 0.275, 0.08, 0xc8102e, 0, 2.52, 0, 12, g); }
    else if (hat.style === 'crown') { B(0.62, 0.16, 0.6, c, 0, 2.5, 0); for (const [x, z] of [[-0.26, -0.25], [0.26, -0.25], [-0.26, 0.25], [0.26, 0.25], [0, 0.25], [0, -0.25]]) B(0.1, 0.2, 0.1, c, x, 2.66, z); h.ico(0.06, 0xd63a3a, 0, 2.52, 0.31, g); }
    else if (hat.style === 'phones') { B(0.68, 0.06, 0.14, c, 0, 2.5, 0); for (const x of [-0.33, 0.33]) { B(0.06, 0.3, 0.06, c, x, 2.38, 0); B(0.1, 0.24, 0.24, hat.c2, x, 2.16, 0); } }
  }
  // accessories
  if (acc) {
    const c = acc.c;
    if (acc.style === 'glasses' || acc.style === 'sun') { for (const x of [-0.13, 0.13]) B(0.18, 0.13, 0.03, acc.style === 'sun' ? 0x111111 : 0xd8eef8, x, 2.16, 0.3); B(0.6, 0.03, 0.03, c, 0, 2.21, 0.3); }
    else if (acc.style === 'backpack') { B(0.6, 0.7, 0.26, c, 0, 1.38, -0.36); B(0.5, 0.25, 0.06, 0x1e4f9e, 0, 1.2, -0.5); for (const x of [-0.22, 0.22]) B(0.06, 0.8, 0.04, 0x1e2026, x, 1.5, 0.24); }
    else if (acc.style === 'chain') { B(0.42, 0.04, 0.03, c, 0, 1.72, 0.245); B(0.04, 0.22, 0.03, c, -0.19, 1.62, 0.245); B(0.04, 0.22, 0.03, c, 0.19, 1.62, 0.245); B(0.36, 0.04, 0.03, c, 0, 1.52, 0.245); B(0.1, 0.1, 0.03, c, 0, 1.47, 0.25); }
    else if (acc.style === 'scarf') { B(0.66, 0.14, 0.5, c, 0, 1.84, 0); B(0.14, 0.42, 0.05, c, 0.14, 1.6, 0.25); }
  }
  return { legL, legR, armL, armR };
}
