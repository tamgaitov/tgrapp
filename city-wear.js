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
  ['long', 'Long'], ['pony', 'Ponytail'], ['bun', 'Bun'], ['mohawk', 'Mohawk'], ['bald', 'Bald'],
  ['fringe', 'Fringe'], ['undercut', 'Undercut'], ['quiff', 'Quiff'], ['pomp', 'Pompadour'], ['slick', 'Slicked back'], ['messy', 'Messy'], ['fade', 'Fade with curls'], ['bowl', 'Bowl cut'], ['emo', 'Side sweep'], ['mullet', 'Mullet'],
  ['mid', 'Middle part'], ['wavy', 'Long waves'], ['bob', 'Bob'], ['bobfringe', 'Bob with fringe'], ['twin', 'Two ponytails'], ['braids', 'Two braids'], ['braid', 'Long braid'], ['highpony', 'High ponytail'], ['space', 'Space buns'], ['topknot', 'Top knot'], ['dreads', 'Dreadlocks'], ['corn', 'Cornrows']];
export const HAIR_COLORS = [0x16161a, 0x2e2118, 0x4a3020, 0x7a5230, 0xe0b85a, 0xc0562a, 0x9a9da3, 0xf2f0ea, 0x2f6fd6, 0xe87fb0, 0x3fa864, 0x8a3b2a, 0xc99a5b, 0x6f4fc0, 0x33b5c4, 0xd63a3a];
export const BEARDS = [['none', 'None'], ['stubble', 'Stubble'], ['mous', 'Moustache'], ['goatee', 'Goatee'], ['full', 'Full beard'], ['short', 'Short beard'], ['long', 'Long beard'], ['handle', 'Handlebar'], ['chin', 'Chin strap']];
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

// more tops
for (const [n, c] of [['Beige', 0xd9c6a3], ['Sky', 0x8fc3ea], ['Burgundy', 0x7d2438], ['Olive', 0x6f7a45], ['Lilac', 0xb79be0]]) add('top', 'tee_' + n.toLowerCase(), n + ' T-shirt', 40, { style: 'tee', c });
for (const [n, c] of [['Black', 0x23252a], ['Cream', 0xe9dfc8], ['Red', 0xb8323a], ['Green', 0x4f7a55], ['Pink', 0xeaa0bd]]) add('top', 'hoodie_' + n.toLowerCase(), n + ' hoodie', 120, { style: 'hoodie', c });
add('top', 'tee_logo', 'Star T-shirt', 60, { style: 'tee', c: 0x2a2b30, print: 'star', c2: 0xffd21f });
add('top', 'tee_smile', 'Smiley T-shirt', 60, { style: 'tee', c: 0xf4f4f2, print: 'smile', c2: 0xffd21f });
add('top', 'tee_heart', 'Heart T-shirt', 60, { style: 'tee', c: 0xf7d6df, print: 'heart', c2: 0xd63a3a });
add('top', 'tee_bolt', 'Lightning T-shirt', 60, { style: 'tee', c: 0x26355e, print: 'bolt', c2: 0xffc83d });
add('top', 'jersey_10', 'Football shirt', 130, { style: 'tee', c: 0x7ab8e8, stripes: 0xf4f4f2, print: 'ten', c2: 0x1e2026 });
add('top', 'jersey_red', 'Basketball vest', 110, { style: 'tank', c: 0xc8202e, print: 'ten', c2: 0xf4f4f2, trim: 0xf4f4f2 });
add('top', 'polo_white', 'White polo', 80, { style: 'polo', c: 0xf4f4f2, c2: 0x26355e });
add('top', 'polo_green', 'Green polo', 80, { style: 'polo', c: 0x3f7a55, c2: 0xf4f4f2 });
add('top', 'shirt_white', 'White shirt', 100, { style: 'shirt', c: 0xf4f4f2 });
add('top', 'shirt_blue', 'Blue shirt', 100, { style: 'shirt', c: 0xa9c6e6 });
add('top', 'shirt_tie', 'Shirt and tie', 150, { style: 'shirt', c: 0xf4f4f2, tie: 0x9b1b2a });
add('top', 'turtle_black', 'Black turtleneck', 130, { style: 'turtle', c: 0x1e2026 });
add('top', 'turtle_camel', 'Camel turtleneck', 130, { style: 'turtle', c: 0xc49a6c });
add('top', 'cardigan', 'Cardigan', 150, { style: 'jacket', c: 0x8a6f54, c2: 0xf4efe6, buttons: 0x4a3524 });
add('top', 'vest_puffer', 'Puffer vest', 190, { style: 'vest', c: 0xc0562a, c2: 0x3d4148 });
add('top', 'varsity', 'College jacket', 240, { style: 'jacket', c: 0x8c1d2c, c2: 0xf4f4f2, arms: 0xf0ead9, print: 'letter' });
add('top', 'track_black', 'Track jacket', 170, { style: 'track', c: 0x1e2026, c2: 0xf4f4f2 });
add('top', 'track_blue', 'Blue track jacket', 170, { style: 'track', c: 0x1e63d6, c2: 0xf4f4f2 });
add('top', 'coat_camel', 'Camel coat', 320, { style: 'coat', c: 0xb98d5a, c2: 0x1e2026 });
add('top', 'coat_black', 'Black coat', 320, { style: 'coat', c: 0x24262b, c2: 0xdedad0 });
add('top', 'raincoat', 'Yellow raincoat', 200, { style: 'coat', c: 0xf2c12e, c2: 0xf2c12e, buttons: 0x2a2b30, hood: 1 });
add('top', 'suit_navy', 'Navy suit', 420, { style: 'suit', c: 0x22315a, c2: 0xc9a227 });
add('top', 'suit_white', 'White suit', 600, { style: 'suit', c: 0xf1eee6, c2: 0x1e2026, in: 0x1e2026 });
add('top', 'hivis', 'Hi-vis vest', 90, { style: 'hivis', c: 0xd8f23a, c2: 0xe8e8e8 });
add('top', 'dress_red', 'Red dress', 220, { style: 'dress', c: 0xc8323e });
add('top', 'dress_black', 'Black dress', 240, { style: 'dress', c: 0x23252a, trim: 0xc9a227 });
add('top', 'dress_flower', 'Summer dress', 200, { style: 'dress', c: 0xf3d36b, dots: 0xf4f4f2 });
// more bottoms
add('bottom', 'jeans_light', 'Light jeans', 65, { style: 'long', c: 0x7f9fc4 });
add('bottom', 'jeans_ripped', 'Ripped jeans', 95, { style: 'long', c: 0x4c6f9e, rips: 1 });
add('bottom', 'trousers_navy', 'Navy trousers', 100, { style: 'long', c: 0x22315a });
add('bottom', 'trousers_white', 'White trousers', 110, { style: 'long', c: 0xf1eee6 });
add('bottom', 'cords_brown', 'Brown corduroys', 90, { style: 'long', c: 0x7a5230 });
add('bottom', 'track_pants', 'Track pants', 90, { style: 'long', c: 0x1e2026, side: 0xf4f4f2 });
add('bottom', 'track_pants_blue', 'Blue track pants', 90, { style: 'long', c: 0x1e63d6, side: 0xf4f4f2 });
add('bottom', 'shorts_black', 'Black shorts', 40, { style: 'shorts', c: 0x23252a });
add('bottom', 'shorts_ball', 'Basketball shorts', 55, { style: 'shorts', c: 0xc8202e, side: 0xf4f4f2 });
add('bottom', 'skirt_black', 'Black skirt', 70, { style: 'skirt', c: 0x23252a });
add('bottom', 'skirt_check', 'Pleated skirt', 90, { style: 'skirt', c: 0x9b1b2a, tex: 'flannel' });
add('bottom', 'skirt_denim', 'Denim skirt', 80, { style: 'skirt', c: 0x4c6f9e, tex: 'denim' });
add('bottom', 'leggings', 'Leggings', 50, { style: 'long', c: 0x1b1c20 });
// more shoes
add('shoes', 'sneak_blue', 'Blue sneakers', 80, { style: 'sneak', c: 0x2f6fd6, c2: 0xffffff });
add('shoes', 'sneak_green', 'Green sneakers', 80, { style: 'sneak', c: 0x3a9a5b, c2: 0xffffff });
add('shoes', 'high_red', 'Red high-tops', 130, { style: 'high', c: 0xc8202e, c2: 0xffffff });
add('shoes', 'high_black', 'Black high-tops', 130, { style: 'high', c: 0x1e2026, c2: 0xffffff });
add('shoes', 'runner', 'Neon runners', 150, { style: 'sneak', c: 0xc6f23a, c2: 0x23252a });
add('shoes', 'dress_shoes', 'Dress shoes', 160, { style: 'shoe', c: 0x1b1512, c2: 0x0f0c0a });
add('shoes', 'loafers', 'Brown loafers', 140, { style: 'shoe', c: 0x6b3f22, c2: 0x2a1a10 });
add('shoes', 'boots_black', 'Black boots', 130, { style: 'boots', c: 0x202227, c2: 0x111214 });
add('shoes', 'wellies', 'Yellow wellies', 60, { style: 'boots', c: 0xf2c12e, c2: 0x3a3d44 });
// more hats
add('hat', 'cap_white', 'White cap', 50, { style: 'cap', c: 0xf4f4f2 });
add('hat', 'cap_back', 'Cap backwards', 55, { style: 'capback', c: 0x23252a });
add('hat', 'bucket', 'Bucket hat', 70, { style: 'bucket', c: 0xd9c6a3 });
add('hat', 'bucket_black', 'Black bucket hat', 70, { style: 'bucket', c: 0x23252a });
add('hat', 'beret', 'Beret', 80, { style: 'beret', c: 0x9b1b2a });
add('hat', 'fedora', 'Fedora', 140, { style: 'fedora', c: 0x5a4636 });
add('hat', 'straw', 'Straw hat', 90, { style: 'cowboy', c: 0xe0c37c });
add('hat', 'beanie_black', 'Black beanie', 60, { style: 'beanie', c: 0x23252a, plain: 1 });
add('hat', 'beanie_red', 'Red beanie', 60, { style: 'beanie', c: 0xc8373b });
add('hat', 'chef', 'Chef hat', 100, { style: 'chef', c: 0xf7f7f4 });
add('hat', 'helmet', 'Bike helmet', 160, { style: 'helmet', c: 0x1e63d6, c2: 0x15161a });
add('hat', 'headband', 'Sweatband', 25, { style: 'band', c: 0xf4f4f2 });
add('hat', 'santa', 'Santa hat', 120, { style: 'santa', c: 0xc8202e });
add('hat', 'party', 'Party hat', 40, { style: 'party', c: 0xe85d9c, c2: 0xffd21f });
add('hat', 'cat_ears', 'Cat ears', 90, { style: 'ears', c: 0x23252a, c2: 0xf28cb1 });
add('hat', 'bunny_ears', 'Bunny ears', 90, { style: 'bunny', c: 0xf4f4f2, c2: 0xf6b6cc });
add('hat', 'halo', 'Halo', 900, { style: 'halo', c: 0xffe27a });
add('hat', 'phones_white', 'White headphones', 200, { style: 'phones', c: 0xf4f4f2, c2: 0xd9dde2 });
// more accessories
add('acc', 'aviators', 'Aviators', 110, { style: 'sun', c: 0xc9a227, lens: 0x3b2f1c });
add('acc', 'glasses_red', 'Red glasses', 60, { style: 'glasses', c: 0xc8202e });
add('acc', 'glasses_round', 'Round glasses', 75, { style: 'roundg', c: 0xc9a227 });
add('acc', 'shades3d', '3D glasses', 40, { style: 'g3d', c: 0xf4f4f2 });
add('acc', 'mask', 'Face mask', 20, { style: 'mask', c: 0xbfe0ee });
add('acc', 'backpack_red', 'Red backpack', 90, { style: 'backpack', c: 0xc8323e });
add('acc', 'backpack_black', 'Black backpack', 100, { style: 'backpack', c: 0x26282e });
add('acc', 'satchel', 'Shoulder bag', 120, { style: 'satchel', c: 0x7a4f2c });
add('acc', 'scarf_grey', 'Grey scarf', 70, { style: 'scarf', c: 0x8d939b });
add('acc', 'scarf_yellow', 'Yellow scarf', 70, { style: 'scarf', c: 0xe0b030 });
add('acc', 'watch', 'Gold watch', 350, { style: 'watch', c: 0xc9a227 });
add('acc', 'smartwatch', 'Smart watch', 250, { style: 'watch', c: 0x1e2026, face: 0x29d3ff });
add('acc', 'bowtie', 'Bow tie', 45, { style: 'bow', c: 0xc8102e });
add('acc', 'cape', 'Cape', 400, { style: 'cape', c: 0xa61e2b });
add('acc', 'wings', 'Angel wings', 1200, { style: 'wings', c: 0xf7f7f4 });
add('acc', 'guitar', 'Guitar on the back', 500, { style: 'guitar', c: 0xb5652b });
add('acc', 'katana', 'Katana', 600, { style: 'katana', c: 0x1e2026, c2: 0xc8102e });

export const WEAR = W.map(w => ({ ...w, free: FREE.has(w.id), optional: OPTIONAL.has(w.slot) }));
export const WEAR_BY = Object.fromEntries(WEAR.map(w => [w.id, w]));

// The body: legs and arms bend at the hip/shoulder and at the knee/elbow; torso and head are groups of their own, so everything can be animated.
const KNEE = 0.55, ELBOW = 1.43;
export function buildChar(g, h, outfit, look) {
  const o = { ...DEFAULT_OUTFIT, ...(outfit || {}) }, L = lookFrom(look, outfit), SKIN = L.skin;
  const it = s => WEAR_BY[o[s]] || null;
  const top = it('top') || WEAR_BY[DEFAULT_OUTFIT.top], bot = it('bottom') || WEAR_BY.jeans, sh = it('shoes') || WEAR_BY.sneak_black, hat = it('hat'), acc = it('acc');
  const Grp = g.constructor;
  // a joint at (x, y): what hangs from it is placed in body coordinates
  const joint = (x, y, z, p, px = 0, py = 0, pz = 0) => { const j = new Grp(); j.position.set(x - px, y - py, z - pz); p.add(j); const inn = new Grp(); inn.position.set(-x, -y, -z); j.add(inn); j.inn = inn; return j; };
  const root = new Grp(); g.add(root);
  const body = joint(0, 0.98, 0, root), head = joint(0, 1.86, 0, body.inn);
  const legL = joint(-0.235, 0.98, 0, root), legR = joint(0.235, 0.98, 0, root), shinL = joint(-0.235, KNEE, 0, legL.inn), shinR = joint(0.235, KNEE, 0, legR.inn);
  const armL = joint(-0.705, 1.8, 0, body.inn), armR = joint(0.705, 1.8, 0, body.inn), foreL = joint(-0.705, ELBOW, 0, armL.inn), foreR = joint(0.705, ELBOW, 0, armR.inn);
  const on = p => (w, hh, d, c, x, y, z) => h.box(w, hh, d, c, x, y, z, p.inn);
  const T = on(body), F = on(head);
  const part = (name, c, p, tex = null) => { const m = h.box(0.01, 0.01, 0.01, tex ? 0xffffff : c, 0, 0, 0, p.inn); m.geometry.dispose(); m.geometry = bodyPart(name, 0, 0, 0); if (tex) m.material = fabric(tex); return m; };
  const dark = (c, k = 0.75) => [16, 8, 0].reduce((v, s) => v | Math.round(((c >> s) & 255) * k) << s, 0);
  const mix = (a, c, t) => [16, 8, 0].reduce((v, s) => v | Math.round(((a >> s) & 255) * (1 - t) + ((c >> s) & 255) * t) << s, 0);

  // ---------- legs and shoes ----------
  const skirt = bot.style === 'skirt' || top.style === 'dress', shorts = bot.style === 'shorts';
  for (const [U, K, S, x] of [[legL, shinL, 'Right', -0.235], [legR, shinR, 'Left', 0.235]]) {
    const up = on(U), lo = on(K);
    part(S + 'UpperLeg', skirt ? SKIN : bot.c, U, skirt ? null : bot.tex); part(S + 'LowerLeg', shorts || skirt ? SKIN : bot.c, K, shorts || skirt ? null : bot.tex);
    if (bot.side && !skirt) { up(0.02, 0.42, 0.1, bot.side, x * 2.02, 0.74, 0); if (!shorts) lo(0.02, 0.38, 0.1, bot.side, x * 2.02, 0.36, 0); }
    if (bot.c2 && !skirt) (shorts ? up : lo)(0.478, 0.05, 0.476, bot.c2, x, shorts ? 0.5 : 0.17, 0);
    if (shorts) up(0.49, 0.12, 0.49, bot.tex ? dark(bot.c, 0.9) : bot.c, x, 0.52, 0);
    if (bot.rips && !skirt) { up(0.2, 0.05, 0.02, SKIN, x + 0.03, 0.66, 0.235); lo(0.22, 0.07, 0.02, SKIN, x - 0.02, 0.45, 0.235); }
    part(S + 'Foot', sh.style === 'slides' ? SKIN : sh.c, K, sh.tex);
    if (sh.style === 'slides') { lo(0.48, 0.05, 0.5, dark(sh.c), x, 0.025, 0.01); lo(0.48, 0.06, 0.16, sh.c, x, 0.13, 0.12); }
    else if (sh.style === 'boots') { lo(0.485, 0.2, 0.485, sh.c, x, 0.2, 0); lo(0.49, 0.06, 0.52, sh.c2, x, 0.03, 0.015); lo(0.2, 0.03, 0.02, sh.c2, x, 0.22, 0.245); }
    else if (sh.style === 'high') { lo(0.482, 0.14, 0.482, sh.c, x, 0.19, 0); lo(0.488, 0.05, 0.52, sh.c2, x, 0.025, 0.015); lo(0.24, 0.05, 0.03, sh.c2, x, 0.055, 0.24); for (const y of [0.13, 0.19, 0.24]) lo(0.2, 0.018, 0.02, sh.c2, x, y, 0.245); }
    else { lo(0.486, 0.045, 0.52, sh.c2, x, 0.022, 0.015); if (sh.style === 'sneak') for (const y of [0.08, 0.115]) lo(0.2, 0.016, 0.02, sh.c2, x, y, 0.24); else lo(0.24, 0.02, 0.03, dark(sh.c, 1.4), x, 0.1, 0.23); }
  }
  // ---------- torso ----------
  const isDress = top.style === 'dress', lower = isDress ? top : bot;
  part('LowerTorso', lower.c, body, lower.tex); part('UpperTorso', top.c, body, top.tex);
  if (!isDress && bot.style !== 'skirt') T(0.948, 0.05, 0.476, dark(bot.c, 0.6), 0, 1.1, 0);
  if (skirt) { const c = lower.c, m = [[1, 0.2, 0.54, 0.98], [1.08, 0.2, 0.62, 0.8], [1.16, isDress ? 0.24 : 0.14, 0.7, isDress ? 0.6 : 0.65]]; for (const [w, hh, d, y] of m) { const b = T(w, hh, d, c, 0, y, 0); if (lower.tex) b.material = fabric(lower.tex); }
    for (let k = -3; k <= 3; k++) T(0.025, 0.4, 0.02, dark(c, 0.8), k * 0.16, 0.75, 0.345); }
  const front = 0.24, st = top.style;
  if (st === 'stripes') for (const y of [1.28, 1.52, 1.76]) T(0.955, 0.08, 0.482, top.c2, 0, y, 0);
  if (top.stripes) for (const x of [-0.3, 0, 0.3]) T(0.13, 0.74, 0.482, top.stripes, x, 1.5, 0);
  if (st === 'jacket' || st === 'coat') { T(0.26, 0.74, 0.02, top.c2, 0, 1.5, front); for (const s of [-1, 1]) { T(0.03, 0.74, 0.03, dark(top.c), s * 0.14, 1.5, front); T(0.1, 0.2, 0.03, dark(top.c, 0.85), s * 0.17, 1.76, front + 0.005).rotation.z = s * 0.3; T(0.18, 0.03, 0.02, dark(top.c, 0.7), s * 0.31, 1.3, front); } T(0.955, 0.06, 0.482, dark(top.c), 0, 1.14, 0); }
  if (st === 'coat') { T(1, 0.42, 0.53, top.c, 0, 0.92, -0.005); T(0.03, 0.42, 0.02, dark(top.c, 0.6), 0, 0.92, 0.265); T(1.01, 0.06, 0.54, dark(top.c, 0.8), 0, 1.13, 0); if (top.hood) T(0.62, 0.22, 0.2, top.c, 0, 1.84, -0.28); }
  if (top.buttons) for (const y of [1.25, 1.42, 1.59]) T(0.045, 0.045, 0.03, top.buttons, 0.06, y, front + 0.012);
  if (st === 'suit') { T(0.3, 0.5, 0.02, top.in || 0xf4f4f2, 0, 1.63, front); T(0.08, 0.44, 0.025, top.c2, 0, 1.6, front + 0.012); T(0.12, 0.07, 0.04, top.c2, 0, 1.83, front + 0.012);
    for (const s of [-1, 1]) T(0.11, 0.5, 0.03, dark(top.c, 0.82), s * 0.17, 1.63, front + 0.008).rotation.z = -s * 0.16; for (const y of [1.2, 1.32]) T(0.045, 0.045, 0.03, dark(top.c, 0.5), 0.03, y, front + 0.012); T(0.12, 0.05, 0.02, 0xf4f4f2, 0.31, 1.68, front + 0.005); }
  if (st === 'work') { for (const y of [1.35, 1.7]) T(0.955, 0.06, 0.482, top.c2, 0, y, 0); T(0.02, 0.74, 0.02, dark(top.c, 0.6), 0, 1.5, front); T(0.2, 0.14, 0.02, dark(top.c, 0.85), 0.26, 1.55, front + 0.003); }
  if (st === 'hoodie') { T(0.62, 0.26, 0.2, dark(top.c, 0.92), 0, 1.82, -0.28); T(0.7, 0.08, 0.2, dark(top.c, 0.92), 0, 1.86, 0.02 + 0.13); T(0.5, 0.2, 0.03, dark(top.c, 0.88), 0, 1.27, front + 0.005); for (const s of [-1, 1]) T(0.025, 0.26, 0.025, 0xf4f4f2, s * 0.1, 1.68, front + 0.012); T(0.955, 0.06, 0.482, dark(top.c, 0.82), 0, 1.14, 0); }
  if (st === 'polo' || st === 'shirt') { for (const s of [-1, 1]) T(0.2, 0.08, 0.05, st === 'polo' ? top.c2 : dark(top.c, 0.93), s * 0.12, 1.85, front - 0.005).rotation.z = s * 0.35; T(0.05, st === 'polo' ? 0.26 : 0.72, 0.02, dark(top.c, 0.9), 0, st === 'polo' ? 1.7 : 1.48, front); for (let y = st === 'polo' ? 1.62 : 1.24; y < 1.8; y += 0.13) T(0.028, 0.028, 0.03, dark(top.c, 0.55), 0, y, front + 0.004); if (st === 'shirt') T(0.17, 0.16, 0.02, dark(top.c, 0.93), 0.26, 1.6, front + 0.002); }
  if (top.tie) { T(0.09, 0.5, 0.03, top.tie, 0, 1.55, front + 0.014); T(0.12, 0.07, 0.04, dark(top.tie), 0, 1.81, front + 0.014); }
  if (st === 'turtle') { T(0.66, 0.12, 0.42, dark(top.c, 1.1), 0, 1.88, 0); for (let k = -3; k <= 3; k++) T(0.02, 0.7, 0.012, dark(top.c, 0.85), k * 0.13, 1.5, front); }
  if (st === 'vest' || st === 'hivis') { T(0.955, 0.06, 0.482, dark(top.c, 0.8), 0, 1.14, 0); T(0.02, 0.74, 0.02, dark(top.c, 0.55), 0, 1.5, front); if (st === 'vest') for (const y of [1.3, 1.46, 1.62, 1.78]) T(0.956, 0.02, 0.484, dark(top.c, 0.8), 0, y, 0); else { for (const y of [1.3, 1.55]) T(0.956, 0.07, 0.484, top.c2, 0, y, 0); for (const s of [-1, 1]) T(0.08, 0.76, 0.482, top.c2, s * 0.3, 1.5, 0); } }
  if (st === 'track') { T(0.025, 0.74, 0.02, top.c2, 0, 1.5, front); T(0.6, 0.08, 0.3, top.c, 0, 1.88, 0.05); for (const s of [-1, 1]) T(0.08, 0.05, 0.482, top.c2, s * 0.43, 1.845, 0); T(0.955, 0.06, 0.482, dark(top.c, 0.8), 0, 1.14, 0); }
  if (isDress) { T(0.96, 0.07, 0.484, top.trim || dark(top.c, 0.7), 0, 1.14, 0); if (top.dots) for (const [x, y] of [[-0.3, 1.7], [0.05, 1.6], [0.32, 1.75], [-0.15, 1.42], [0.25, 1.38], [-0.34, 1.28]]) T(0.07, 0.07, 0.02, top.dots, x, y, front); }
  if (st === 'tank') { for (const s of [-1, 1]) T(0.14, 0.02, 0.476, SKIN, s * 0.41, 1.878, 0); if (top.trim) T(0.955, 0.04, 0.482, top.trim, 0, 1.15, 0); }
  if (st === 'tee' || st === 'raglan' || st === 'tank') T(0.4, 0.035, 0.03, dark(top.c, 0.8), 0, 1.855, front - 0.012);
  const Z = front + 0.004, pc = top.c2;
  if (top.print === 'star') { T(0.3, 0.09, 0.02, pc, 0, 1.6, Z); T(0.1, 0.2, 0.02, pc, 0, 1.66, Z); for (const s of [-1, 1]) T(0.09, 0.18, 0.02, pc, s * 0.075, 1.5, Z).rotation.z = s * 0.45; }
  if (top.print === 'smile') { T(0.34, 0.3, 0.015, pc, 0, 1.57, Z); T(0.28, 0.36, 0.014, pc, 0, 1.57, Z); for (const s of [-1, 1]) { T(0.04, 0.08, 0.02, 0x16161a, s * 0.07, 1.62, Z + 0.004); T(0.04, 0.04, 0.02, 0x16161a, s * 0.1, 1.51, Z + 0.004); } T(0.17, 0.035, 0.02, 0x16161a, 0, 1.485, Z + 0.004); }
  if (top.print === 'heart') { for (const s of [-1, 1]) { T(0.13, 0.12, 0.02, pc, s * 0.075, 1.65, Z); } T(0.24, 0.08, 0.02, pc, 0, 1.58, Z); T(0.15, 0.06, 0.02, pc, 0, 1.52, Z); T(0.06, 0.05, 0.02, pc, 0, 1.47, Z); }
  if (top.print === 'bolt') { T(0.1, 0.2, 0.02, pc, 0.04, 1.66, Z).rotation.z = -0.35; T(0.22, 0.05, 0.02, pc, 0, 1.56, Z); T(0.1, 0.2, 0.02, pc, -0.04, 1.47, Z).rotation.z = -0.35; }
  if (top.print === 'ten') { T(0.05, 0.28, 0.02, pc, -0.12, 1.55, Z); for (const s of [0, 1]) T(0.05, 0.28, 0.02, pc, 0.02 + s * 0.14, 1.55, Z); for (const y of [1.435, 1.665]) T(0.19, 0.05, 0.02, pc, 0.09, y, Z); }
  if (top.print === 'letter') { T(0.045, 0.18, 0.03, 0xf2c94c, 0.24, 1.62, Z); for (const y of [1.55, 1.62, 1.69]) T(0.11, 0.035, 0.03, 0xf2c94c, 0.28, y, Z); }
  // ---------- arms ----------
  const sleeve = ['tank', 'dress', 'hivis'].includes(st) ? (st === 'hivis' ? 3 : 0) : ['tee', 'polo'].includes(st) ? 1 : 2;
  for (const [U, E, S, x] of [[armL, foreL, 'Right', -0.705], [armR, foreR, 'Left', 0.705]]) {
    const sc = st === 'raglan' ? top.c2 : st === 'vest' ? top.c2 : st === 'hivis' ? 0x3d4a63 : top.arms || top.c, tx = st === 'raglan' ? null : top.tex, up = on(U), lo = on(E);
    part(S + 'UpperArm', sleeve ? sc : SKIN, U, sleeve ? tx : null); part(S + 'LowerArm', sleeve > 1 ? sc : SKIN, E, sleeve > 1 ? tx : null); part(S + 'Hand', SKIN, E);
    if (sleeve === 1) up(0.482, 0.05, 0.482, st === 'polo' ? top.c2 : tx ? dark(top.c, 0.9) : dark(sc, 0.88), x, 1.46, 0);
    if (st === 'track') { up(0.02, 0.4, 0.1, top.c2, x * 1.336, 1.64, 0); lo(0.02, 0.4, 0.1, top.c2, x * 1.336, 1.26, 0); }
    if (sleeve > 1 && ['hoodie', 'jacket', 'track', 'work', 'coat', 'shirt', 'suit', 'stripes'].includes(st)) lo(0.482, 0.06, 0.482, st === 'work' || st === 'stripes' ? top.c2 : st === 'suit' ? 0xf4f4f2 : dark(sc, 0.82), x, 1.1, 0);
    if (acc && acc.style === 'watch' && x > 0) { lo(0.49, 0.06, 0.49, acc.face ? 0x1e2026 : acc.c, x, 1.17, 0); lo(0.02, 0.13, 0.15, acc.face || 0xf4f4f2, x + 0.25, 1.17, 0); }
  }
  // ---------- head and face ----------
  part('Head', SKIN, head);
  const ec = L.eyec, brow = L.hair === 'bald' ? 0x3a2a1e : L.hairc, blk = 0x16161a;
  for (const sx of [-1, 1]) {
    const x = sx * 0.13;
    if (L.eyes === 'round') { F(0.13, 0.12, 0.02, 0xffffff, x, 2.16, 0.285); F(0.07, 0.08, 0.03, ec, x, 2.155, 0.29); }
    else if (L.eyes === 'big') { F(0.15, 0.15, 0.02, 0xffffff, x, 2.17, 0.285); F(0.09, 0.1, 0.03, ec, x, 2.16, 0.29); F(0.03, 0.03, 0.035, 0xffffff, x + 0.025, 2.19, 0.292); }
    else if (L.eyes === 'calm') { F(0.12, 0.05, 0.03, ec, x, 2.15, 0.29); F(0.13, 0.025, 0.032, SKIN, x, 2.18, 0.29); }
    else if (L.eyes === 'lash') { F(0.12, 0.11, 0.02, 0xffffff, x, 2.16, 0.285); F(0.07, 0.08, 0.03, ec, x, 2.155, 0.29); F(0.15, 0.025, 0.035, blk, x + sx * 0.01, 2.22, 0.29); F(0.03, 0.04, 0.035, blk, x + sx * 0.08, 2.235, 0.29); }
    else if (L.eyes === 'sharp') { F(0.13, 0.07, 0.02, 0xffffff, x, 2.16, 0.285); F(0.06, 0.07, 0.03, ec, x - sx * 0.01, 2.16, 0.29); F(0.15, 0.03, 0.035, brow, x, 2.205, 0.29).rotation.z = sx * 0.25; }
    else F(0.085, 0.15, 0.03, blk, x * 0.85, 2.18, 0.29);  // classic smiley: two tall black eyes, no brows
    if (['round', 'big', 'calm'].includes(L.eyes)) F(0.14, 0.03, 0.03, brow, x, 2.26, 0.288);
  }
  for (let i = -4; i <= 4; i++) { const a = i * 0.27; F(0.06, 0.032, 0.03, blk, Math.sin(a) * 0.16, 2.1 - Math.cos(a) * 0.1, 0.29).rotation.z = a; }  // smile
  // beard
  const bc = L.hair === 'bald' && L.hairc === DEFAULT_LOOK.hairc ? 0x2a1f15 : L.hairc, sb = mix(SKIN, bc, 0.45);
  if (L.beard === 'stubble') { F(0.6, 0.18, 0.03, sb, 0, 1.92, 0.27); for (const s of [-1, 1]) F(0.04, 0.24, 0.4, sb, s * 0.285, 2, 0.04); }
  else if (L.beard === 'mous') F(0.24, 0.05, 0.04, bc, 0, 2.05, 0.3);
  else if (L.beard === 'handle') { F(0.26, 0.05, 0.04, bc, 0, 2.05, 0.3); for (const s of [-1, 1]) F(0.05, 0.12, 0.04, bc, s * 0.14, 2, 0.3); }
  else if (L.beard === 'goatee') { F(0.22, 0.05, 0.04, bc, 0, 2.05, 0.3); F(0.16, 0.12, 0.05, bc, 0, 1.89, 0.29); }
  else if (L.beard === 'chin') { F(0.6, 0.07, 0.05, bc, 0, 1.87, 0.275); for (const s of [-1, 1]) F(0.04, 0.4, 0.14, bc, s * 0.29, 2.05, 0.1); }
  else if (L.beard === 'full' || L.beard === 'short' || L.beard === 'long') { const t = L.beard === 'short' ? 0.05 : 0.09;
    F(0.6, 0.12, t, bc, 0, 1.88, 0.27 + t / 2); for (const s of [-1, 1]) { F(0.06, 0.34, 0.5, bc, s * 0.29, 2.02, 0.03); F(0.16, 0.2, t, bc, s * 0.22, 1.98, 0.27 + t / 2); } F(0.26, 0.05, t, bc, 0, 2.06, 0.275 + t / 2);
    if (L.beard === 'long') { F(0.44, 0.2, 0.12, bc, 0, 1.76, 0.3); F(0.28, 0.14, 0.1, bc, 0, 1.62, 0.3); } }

  // ---------- hair (under a hat only the back and the sides show) ----------
  const hs = L.hair, hc = L.hairc, hd = dark(hc, 0.82), hl = mix(hc, 0xffffff, 0.12), open = !hat || ['phones', 'band', 'ears', 'bunny', 'halo', 'crown'].includes(hat.style);
  const ico = (r, c, x, y, z) => h.ico(r, c, x, y, z, head.inn), cyl = (a, b, hh, c, x, y, z, s) => h.cyl(a, b, hh, c, x, y, z, s, head.inn);
  const capH = (t = 0.12, c = hc) => { if (open) F(0.63, t, 0.63, c, 0, 2.39 + t / 2, -0.015); };                         // over the top
  const back = (y, t = 0.1, w = 0.63, c = hc) => F(w, 2.42 - y, t, c, 0, (2.42 + y) / 2, -0.27 - t / 2 + 0.02);             // down the back to y
  const sides = (y, z0 = -0.3, z1 = 0.1, t = 0.07, c = hc) => { for (const s of [-1, 1]) F(t, 2.42 - y, z1 - z0, c, s * (0.28 + t / 2), (2.42 + y) / 2, (z0 + z1) / 2); };
  const locks = (list, c) => { if (open) for (const [w, hh, d, x, y, z, rz = 0, rx = 0] of list) { const b = F(w, hh, d, c || (Math.round(x * 50) % 2 ? hl : hc), x, y, z); b.rotation.z = rz; b.rotation.x = rx; } };
  const strand = (x, z, y0, y1, w, wave = 0) => { const n = Math.max(2, Math.round((y0 - y1) / 0.14)); for (let k = 0; k < n; k++) { const y = y0 - (y0 - y1) * (k + 0.5) / n; F(w * (1 - k / n * 0.25), (y0 - y1) / n + 0.01, w * (1 - k / n * 0.25), k % 2 ? hd : hc, x + Math.sin(k * 1.6) * wave, y, z); } };
  if (hs === 'short') { capH(0.12); back(2.08); sides(2.2, -0.3, 0.08); locks([[0.2, 0.1, 0.12, -0.2, 2.42, 0.29], [0.18, 0.13, 0.12, 0, 2.41, 0.3], [0.2, 0.1, 0.12, 0.2, 2.42, 0.29]]); }
  else if (hs === 'buzz') { capH(0.045); back(2.12, 0.05); sides(2.22, -0.28, 0.12, 0.035); }
  else if (hs === 'long') { capH(0.13); back(1.55, 0.14, 0.66); sides(1.68, -0.3, 0.16, 0.09); locks([[0.3, 0.12, 0.1, -0.16, 2.42, 0.29], [0.3, 0.12, 0.1, 0.16, 2.42, 0.29]]); }
  else if (hs === 'mohawk') { back(2.12, 0.05, 0.63, hd); sides(2.24, -0.28, 0.12, 0.03, hd); locks([[0.15, 0.24, 0.16, 0, 2.52, 0.2], [0.16, 0.3, 0.16, 0, 2.55, 0.05], [0.16, 0.3, 0.16, 0, 2.55, -0.1], [0.15, 0.26, 0.16, 0, 2.5, -0.24]]); F(0.16, 0.34, 0.1, hc, 0, 2.25, -0.33); }
  else if (hs === 'side') { capH(0.12); back(2.08); sides(2.18, -0.3, 0.1); locks([[0.42, 0.12, 0.6, 0.1, 2.54, 0], [0.44, 0.13, 0.12, 0.1, 2.45, 0.3, -0.12], [0.12, 0.1, 0.1, -0.24, 2.42, 0.29]]); }
  else if (hs === 'spiky') { capH(0.1); back(2.1); sides(2.22); if (open) for (const [x, z] of [[-0.2, -0.18], [0.02, -0.2], [0.22, -0.16], [-0.22, 0.04], [0, 0.02], [0.2, 0.06], [-0.2, 0.24], [0.02, 0.26], [0.22, 0.24]]) cyl(0, 0.1, 0.26, (x + z) * 50 % 2 > 0 ? hl : hc, x, 2.58, z, 4).rotation.x = z > 0.2 ? 0.45 : 0; }
  else if (hs === 'afro') { if (open) { ico(0.5, hc, 0, 2.5, -0.06); for (const s of [-1, 1]) ico(0.26, hc, s * 0.36, 2.32, -0.08); ico(0.3, hc, 0, 2.62, 0.05); } F(0.74, 0.44, 0.24, hc, 0, 2.24, -0.32); }
  else if (hs === 'pony' || hs === 'highpony') { capH(0.12); back(2.1); sides(2.14, -0.3, 0.12); locks([[0.3, 0.1, 0.1, -0.16, 2.42, 0.29], [0.3, 0.1, 0.1, 0.16, 2.42, 0.29]]);
    if (hs === 'pony') { F(0.2, 0.09, 0.12, 0xd63a3a, 0, 2.3, -0.4); strand(0, -0.46, 2.3, 1.55, 0.2); } else if (open) { F(0.18, 0.14, 0.18, 0xf4f4f2, 0, 2.57, -0.2); F(0.24, 0.2, 0.3, hc, 0, 2.72, -0.32); strand(0, -0.5, 2.72, 1.7, 0.24, 0.02); } }
  else if (hs === 'bun' || hs === 'topknot') { if (hs === 'bun') { capH(0.12); back(2.08); sides(2.14, -0.3, 0.12); F(0.3, 0.26, 0.2, hc, 0, 2.36, -0.42); F(0.22, 0.32, 0.18, hd, 0, 2.36, -0.42); } else { back(2.14, 0.05, 0.63, hd); sides(2.26, -0.28, 0.12, 0.03, hd); capH(0.1); if (open) { F(0.12, 0.08, 0.12, 0x2a2b30, 0, 2.52, -0.12); F(0.26, 0.2, 0.26, hc, 0, 2.64, -0.12); F(0.2, 0.26, 0.2, hl, 0, 2.64, -0.12); } } }
  else if (hs === 'curly' || hs === 'fade') { const f = hs === 'fade'; if (open) for (const [x, z, r] of [[-0.21, -0.2, 0.17], [0.02, -0.22, 0.18], [0.22, -0.18, 0.17], [-0.23, 0.02, 0.17], [0, 0, 0.2], [0.23, 0.03, 0.17], [-0.2, 0.23, 0.15], [0.01, 0.25, 0.16], [0.21, 0.22, 0.15]]) ico(r, r > 0.165 ? hc : hl, x, f ? 2.5 : 2.46, z); if (f) { back(2.14, 0.05, 0.63, hd); sides(2.24, -0.28, 0.12, 0.03, hd); } else { back(2.06, 0.13); sides(2.14, -0.3, 0.06, 0.09); for (const s of [-1, 1]) ico(0.13, hc, s * 0.32, 2.24, -0.1); } }
  else if (hs === 'fringe') { capH(0.13); back(2.04, 0.12); sides(2.1, -0.3, 0.14, 0.08); locks([[0.16, 0.2, 0.1, -0.23, 2.37, 0.3], [0.16, 0.17, 0.11, -0.08, 2.38, 0.3], [0.16, 0.19, 0.1, 0.08, 2.37, 0.3], [0.16, 0.16, 0.11, 0.23, 2.39, 0.3]]); }
  else if (hs === 'undercut') { back(2.16, 0.045, 0.63, hd); sides(2.24, -0.28, 0.14, 0.03, hd); locks([[0.56, 0.14, 0.6, 0.02, 2.5, 0.01], [0.5, 0.1, 0.5, 0.04, 2.6, 0.02], [0.52, 0.12, 0.12, 0.04, 2.48, 0.32, -0.1]]); }
  else if (hs === 'quiff') { capH(0.1); back(2.1, 0.08); sides(2.2, -0.3, 0.08, 0.05); locks([[0.6, 0.16, 0.3, 0, 2.55, 0.16, 0, -0.25], [0.5, 0.14, 0.2, 0, 2.68, 0.24, 0, -0.3], [0.56, 0.1, 0.3, 0, 2.52, -0.14]]); }
  else if (hs === 'pomp') { capH(0.12); back(2.06); sides(2.12, -0.3, 0.1, 0.06); locks([[0.6, 0.24, 0.34, 0, 2.58, 0.16], [0.52, 0.12, 0.3, 0, 2.74, 0.12], [0.54, 0.18, 0.14, 0, 2.58, 0.36], [0.56, 0.14, 0.32, 0, 2.55, -0.14]]); }
  else if (hs === 'slick') { capH(0.09); back(1.98, 0.12); sides(2.16, -0.32, 0.06, 0.05); if (open) for (const x of [-0.2, -0.07, 0.07, 0.2]) F(0.1, 0.03, 0.62, hl, x, 2.49, -0.02); }
  else if (hs === 'messy') { capH(0.13); back(2.04, 0.13); sides(2.12, -0.32, 0.12, 0.08); locks([[0.2, 0.2, 0.2, -0.22, 2.53, 0.16, 0.5], [0.22, 0.18, 0.22, 0.06, 2.56, 0.18, -0.35], [0.2, 0.2, 0.2, 0.24, 2.52, 0.02, -0.6], [0.24, 0.18, 0.22, -0.08, 2.56, -0.12, 0.3], [0.2, 0.16, 0.12, -0.18, 2.39, 0.31, 0.25], [0.2, 0.2, 0.12, 0.04, 2.38, 0.31, -0.2], [0.18, 0.15, 0.12, 0.22, 2.4, 0.3, 0.3], [0.2, 0.2, 0.2, 0.16, 2.54, -0.22, 0.4]]); }
  else if (hs === 'bowl') { capH(0.15); back(2.12, 0.12, 0.68); sides(2.18, -0.3, 0.3, 0.07); if (open) F(0.7, 0.2, 0.08, hc, 0, 2.37, 0.31); }
  else if (hs === 'emo') { capH(0.13); back(1.92, 0.13); sides(2, -0.3, 0.06, 0.08); locks([[0.46, 0.2, 0.09, -0.12, 2.36, 0.31, 0.3], [0.2, 0.34, 0.09, -0.25, 2.26, 0.31, 0.12], [0.24, 0.12, 0.09, 0.19, 2.42, 0.3]]); }
  else if (hs === 'mullet') { capH(0.13); back(1.62, 0.12, 0.56); sides(2.18, -0.3, 0.06, 0.07); locks([[0.2, 0.14, 0.1, -0.2, 2.41, 0.29], [0.2, 0.12, 0.1, 0, 2.42, 0.3], [0.2, 0.14, 0.1, 0.2, 2.41, 0.29]]); }
  else if (hs === 'mid') { capH(0.13); back(1.98, 0.12); sides(2.02, -0.3, 0.2, 0.08); locks([[0.2, 0.26, 0.1, -0.22, 2.36, 0.3, -0.35], [0.2, 0.26, 0.1, 0.22, 2.36, 0.3, 0.35]]); }
  else if (hs === 'wavy') { capH(0.14); back(1.6, 0.14, 0.66); for (const s of [-1, 1]) { strand(s * 0.34, 0.12, 2.44, 1.55, 0.15, 0.025); strand(s * 0.35, -0.06, 2.44, 1.5, 0.17, 0.025); strand(s * 0.3, -0.24, 2.44, 1.45, 0.2, 0.025); } locks([[0.3, 0.14, 0.1, -0.17, 2.42, 0.3, -0.12], [0.3, 0.14, 0.1, 0.17, 2.42, 0.3, 0.12]]); }
  else if (hs === 'bob' || hs === 'bobfringe') { capH(0.14); back(1.88, 0.14, 0.7); sides(1.9, -0.32, 0.22, 0.1); if (hs === 'bob') locks([[0.34, 0.14, 0.1, 0.14, 2.42, 0.3, -0.12], [0.24, 0.12, 0.1, -0.18, 2.43, 0.3]]); else if (open) F(0.66, 0.17, 0.09, hc, 0, 2.37, 0.31); }
  else if (hs === 'twin') { capH(0.12); back(2.1); sides(2.2, -0.3, 0.12); locks([[0.3, 0.12, 0.1, -0.17, 2.42, 0.29, -0.1], [0.3, 0.12, 0.1, 0.17, 2.42, 0.29, 0.1]]); for (const s of [-1, 1]) { F(0.1, 0.14, 0.14, 0xe85d9c, s * 0.36, 2.36, -0.12); strand(s * 0.48, -0.12, 2.44, 1.62, 0.21, 0.02); } }
  else if (hs === 'braids') { capH(0.12); back(2.04); sides(2.06, -0.3, 0.12, 0.08); locks([[0.3, 0.12, 0.1, -0.17, 2.42, 0.29, -0.15], [0.3, 0.12, 0.1, 0.17, 2.42, 0.29, 0.15]]); for (const s of [-1, 1]) { strand(s * 0.33, 0.16, 2.1, 1.4, 0.14, 0.02); F(0.12, 0.05, 0.12, 0x2f6fd6, s * 0.33, 1.42, 0.16); } }
  else if (hs === 'braid') { capH(0.12); back(2.02); sides(2.1, -0.3, 0.12, 0.08); locks([[0.42, 0.13, 0.1, 0.1, 2.43, 0.3, -0.12], [0.18, 0.1, 0.1, -0.22, 2.43, 0.29]]); strand(0, -0.4, 2.24, 1.1, 0.2, 0.03); F(0.15, 0.06, 0.15, 0xf2c94c, 0, 1.13, -0.4); }
  else if (hs === 'space') { capH(0.12); back(2.08); sides(2.12, -0.3, 0.12); locks([[0.3, 0.12, 0.1, -0.17, 2.42, 0.29, -0.1], [0.3, 0.12, 0.1, 0.17, 2.42, 0.29, 0.1]]); if (open) for (const s of [-1, 1]) { F(0.26, 0.2, 0.26, hc, s * 0.25, 2.6, -0.06); F(0.2, 0.26, 0.2, hl, s * 0.25, 2.6, -0.06); } }
  else if (hs === 'dreads') { capH(0.14); for (const s of [-1, 1]) for (const z of [-0.2, -0.05, 0.1]) strand(s * 0.34, z, 2.44, 1.72, 0.1, 0.015); for (const x of [-0.26, -0.13, 0, 0.13, 0.26]) strand(x, -0.34, 2.44, 1.58, 0.11, 0.015); locks([[0.11, 0.2, 0.1, -0.24, 2.4, 0.3, 0.15], [0.11, 0.16, 0.1, -0.1, 2.42, 0.31], [0.11, 0.18, 0.1, 0.22, 2.41, 0.3, -0.15]]); }
  else if (hs === 'corn') { back(2.16, 0.03, 0.62, mix(SKIN, hc, 0.7)); if (open) { F(0.6, 0.03, 0.6, mix(SKIN, hc, 0.7), 0, 2.43, -0.01); for (let k = -2; k <= 2; k++) F(0.07, 0.05, 0.62, hc, k * 0.125, 2.46, -0.02); } for (let k = -2; k <= 2; k++) strand(k * 0.125, -0.32, 2.46, 1.75, 0.08, 0.006); sides(2.26, -0.28, 0.1, 0.02, mix(SKIN, hc, 0.7)); }

  // ---------- hats ----------
  if (hat) {
    const c = hat.c, st2 = hat.style;
    if (st2 === 'cap' || st2 === 'capback') { const s = st2 === 'cap' ? 1 : -1; F(0.67, 0.2, 0.66, c, 0, 2.46, -0.01); F(0.58, 0.08, 0.56, c, 0, 2.59, -0.01); F(0.56, 0.045, 0.32, dark(c, 0.85), 0, 2.4, s * 0.46); F(0.06, 0.03, 0.06, dark(c, 0.85), 0, 2.64, -0.01); if (s > 0) F(0.18, 0.12, 0.02, mix(c, 0xffffff, c === 0xf4f4f2 ? 0 : 0.75), 0, 2.5, 0.325); }
    else if (st2 === 'beanie') { F(0.66, 0.24, 0.65, c, 0, 2.5, -0.01); F(0.54, 0.1, 0.53, c, 0, 2.66, -0.01); F(0.69, 0.13, 0.68, dark(c, 0.85), 0, 2.39, -0.01); if (!hat.plain) ico(0.11, 0xf4f4f2, 0, 2.78, 0); }
    else if (st2 === 'hardhat') { cyl(0.3, 0.4, 0.26, c, 0, 2.54, 0, 12); cyl(0.2, 0.3, 0.08, c, 0, 2.7, 0, 12); F(0.82, 0.045, 0.86, c, 0, 2.41, 0.04); F(0.08, 0.34, 0.62, dark(c, 0.92), 0, 2.58, 0); }
    else if (st2 === 'cowboy') { F(1.12, 0.05, 0.94, c, 0, 2.42, 0); for (const s of [-1, 1]) F(0.05, 0.12, 0.8, c, s * 0.56, 2.47, 0); F(0.62, 0.26, 0.58, c, 0, 2.56, 0); F(0.24, 0.1, 0.54, c, -0.17, 2.73, 0); F(0.24, 0.1, 0.54, c, 0.17, 2.73, 0); F(0.64, 0.07, 0.6, dark(c, 0.4), 0, 2.48, 0); }
    else if (st2 === 'tophat') { cyl(0.5, 0.5, 0.045, c, 0, 2.43, 0, 16); cyl(0.33, 0.31, 0.58, c, 0, 2.73, 0, 16); cyl(0.32, 0.32, 0.09, 0xc8102e, 0, 2.51, 0, 16); }
    else if (st2 === 'crown') { for (const [w, d, x, z] of [[0.66, 0.05, 0, 0.31], [0.66, 0.05, 0, -0.31], [0.05, 0.62, 0.31, 0], [0.05, 0.62, -0.31, 0]]) F(w, 0.16, d, c, x, 2.5, z); for (const [x, z] of [[-0.31, -0.31], [0.31, -0.31], [-0.31, 0.31], [0.31, 0.31], [0, 0.31], [0, -0.31], [0.31, 0], [-0.31, 0]]) { F(0.1, 0.18, 0.06, c, x, 2.63, z); F(0.05, 0.05, 0.05, 0xd63a3a, x * 1.03, 2.5, z * 1.06); } }
    else if (st2 === 'phones') { F(0.72, 0.06, 0.14, c, 0, 2.55, 0); for (const s of [-1, 1]) { F(0.06, 0.36, 0.1, c, s * 0.36, 2.38, 0); F(0.1, 0.27, 0.27, hat.c2, s * 0.36, 2.15, 0); F(0.05, 0.19, 0.19, c, s * 0.42, 2.15, 0); } }
    else if (st2 === 'bucket') { F(0.66, 0.22, 0.65, c, 0, 2.5, 0); F(0.8, 0.07, 0.8, dark(c, 0.92), 0, 2.38, 0); F(0.9, 0.06, 0.9, c, 0, 2.33, 0).scale.set(1, 1, 1); }
    else if (st2 === 'beret') { cyl(0.42, 0.36, 0.13, c, 0.05, 2.49, -0.02, 14); cyl(0.3, 0.42, 0.06, c, 0.06, 2.58, -0.02, 14); F(0.04, 0.07, 0.04, dark(c), 0.06, 2.64, -0.02); }
    else if (st2 === 'fedora') { cyl(0.5, 0.5, 0.045, c, 0, 2.42, 0, 16); cyl(0.29, 0.34, 0.26, c, 0, 2.56, 0, 14); cyl(0.345, 0.345, 0.07, 0x1e1712, 0, 2.48, 0, 14); }
    else if (st2 === 'chef') { cyl(0.34, 0.34, 0.24, c, 0, 2.52, 0, 14); cyl(0.46, 0.38, 0.2, c, 0, 2.74, 0, 10); cyl(0.36, 0.46, 0.1, c, 0, 2.88, 0, 10); }
    else if (st2 === 'helmet') { F(0.7, 0.24, 0.7, c, 0, 2.5, -0.01); F(0.6, 0.1, 0.6, c, 0, 2.66, -0.01); F(0.7, 0.36, 0.2, c, 0, 2.2, -0.27); for (const s of [-1, 1]) F(0.08, 0.36, 0.46, c, s * 0.33, 2.2, -0.08); for (const x of [-0.18, 0, 0.18]) F(0.07, 0.03, 0.44, hat.c2, x, 2.72, 0); F(0.62, 0.07, 0.12, hat.c2, 0, 2.42, 0.36); }
    else if (st2 === 'band') F(0.64, 0.09, 0.62, c, 0, 2.33, -0.005);
    else if (st2 === 'santa') { F(0.7, 0.13, 0.69, 0xf7f7f4, 0, 2.4, 0); F(0.6, 0.2, 0.58, c, 0, 2.55, 0); F(0.42, 0.18, 0.4, c, 0.06, 2.72, -0.02); F(0.24, 0.16, 0.24, c, 0.18, 2.85, -0.04); F(0.26, 0.14, 0.18, c, 0.32, 2.82, -0.05); ico(0.11, 0xf7f7f4, 0.46, 2.76, -0.05); }
    else if (st2 === 'party') { cyl(0, 0.24, 0.5, c, 0, 2.68, 0, 10); cyl(0.13, 0.18, 0.08, hat.c2, 0, 2.6, 0, 10); ico(0.08, hat.c2, 0, 2.94, 0); }
    else if (st2 === 'ears') { F(0.66, 0.05, 0.07, c, 0, 2.52, 0); for (const s of [-1, 1]) { cyl(0, 0.16, 0.26, c, s * 0.21, 2.64, 0, 4); cyl(0, 0.09, 0.16, hat.c2, s * 0.21, 2.61, 0.06, 4); } }
    else if (st2 === 'bunny') { F(0.66, 0.05, 0.07, c, 0, 2.52, 0); for (const s of [-1, 1]) { F(0.14, 0.46, 0.08, c, s * 0.16, 2.76, 0).rotation.z = -s * 0.12; F(0.07, 0.34, 0.03, hat.c2, s * 0.16, 2.76, 0.04).rotation.z = -s * 0.12; } }
    else if (st2 === 'halo') { for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; F(0.17, 0.05, 0.06, c, Math.sin(a) * 0.29, 2.78, Math.cos(a) * 0.29).rotation.y = a; } }
  }
  // ---------- accessories ----------
  if (acc) {
    const c = acc.c, s2 = acc.style;
    if (s2 === 'glasses' || s2 === 'sun' || s2 === 'g3d') { [-1, 1].forEach((s, i) => { F(0.22, 0.17, 0.025, c, s * 0.135, 2.16, 0.305); F(0.17, 0.12, 0.03, s2 === 'sun' ? acc.lens || 0x0c0d10 : s2 === 'g3d' ? [0xe53935, 0x29a3e0][i] : 0xd8eef8, s * 0.135, 2.16, 0.309); F(0.025, 0.03, 0.34, c, s * 0.295, 2.2, 0.14); if (s2 === 'glasses') F(0.05, 0.09, 0.032, blk, s * 0.115, 2.15, 0.31); }); F(0.08, 0.03, 0.03, c, 0, 2.19, 0.305); }
    else if (s2 === 'roundg') { for (const s of [-1, 1]) { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; F(0.062, 0.02, 0.025, c, s * 0.135 + Math.cos(a) * 0.09, 2.165 + Math.sin(a) * 0.09, 0.31).rotation.z = a + Math.PI / 2; } F(0.025, 0.025, 0.34, c, s * 0.295, 2.19, 0.14); } F(0.09, 0.02, 0.025, c, 0, 2.19, 0.31); }
    else if (s2 === 'mask') { F(0.44, 0.2, 0.05, c, 0, 1.99, 0.3); for (const y of [1.94, 2, 2.06]) F(0.445, 0.012, 0.052, dark(c, 0.88), 0, y, 0.302); for (const s of [-1, 1]) F(0.02, 0.03, 0.36, 0xffffff, s * 0.292, 2.04, 0.12); }
    else if (s2 === 'backpack') { T(0.62, 0.68, 0.26, c, 0, 1.45, -0.36); T(0.5, 0.28, 0.1, dark(c, 0.82), 0, 1.28, -0.52); T(0.63, 0.1, 0.27, dark(c, 0.88), 0, 1.76, -0.36); for (const s of [-1, 1]) { T(0.09, 0.74, 0.03, dark(c, 0.6), s * 0.27, 1.5, 0.245); T(0.09, 0.03, 0.5, dark(c, 0.6), s * 0.27, 1.89, 0); } }
    else if (s2 === 'chain') { for (let k = -5; k <= 5; k++) { const a = k * 0.27; T(0.05, 0.035, 0.03, c, Math.sin(a) * 0.23, 1.8 - Math.cos(a) * 0.24, 0.255).rotation.z = a; } T(0.11, 0.11, 0.035, c, 0, 1.51, 0.26); }
    else if (s2 === 'scarf') { T(0.72, 0.16, 0.56, c, 0, 1.87, 0.01); T(0.17, 0.46, 0.06, c, 0.16, 1.6, 0.265); T(0.17, 0.05, 0.065, dark(c, 0.75), 0.16, 1.44, 0.266); T(0.74, 0.05, 0.58, dark(c, 0.88), 0, 1.86, 0.01); }
    else if (s2 === 'satchel') { T(0.09, 1, 0.03, dark(c, 0.7), 0.02, 1.5, 0.25).rotation.z = 0.75; T(0.09, 1, 0.03, dark(c, 0.7), 0.02, 1.5, -0.25).rotation.z = 0.75; T(0.16, 0.36, 0.5, c, -0.55, 1.06, -0.02); T(0.02, 0.2, 0.5, dark(c, 0.85), -0.64, 1.14, -0.02); }
    else if (s2 === 'bow') { for (const s of [-1, 1]) T(0.12, 0.12, 0.05, c, s * 0.085, 1.82, 0.26); T(0.05, 0.07, 0.06, dark(c), 0, 1.82, 0.265); }
    else if (s2 === 'cape') { T(0.96, 0.06, 0.54, dark(c, 0.85), 0, 1.89, -0.01); for (const [w, y, z] of [[0.96, 1.65, -0.28], [1.04, 1.25, -0.32], [1.12, 0.85, -0.37]]) T(w, 0.42, 0.04, c, 0, y, z).rotation.x = 0.1; T(0.1, 0.1, 0.05, 0xf2c94c, 0, 1.84, 0.26); }
    else if (s2 === 'wings') for (const s of [-1, 1]) for (let k = 0; k < 5; k++) T(0.6 - k * 0.07, 0.13, 0.05, k % 2 ? 0xe9ecef : c, s * (0.52 - k * 0.045), 1.78 - k * 0.125, -0.32 - k * 0.012).rotation.z = s * (0.5 - k * 0.12);
    else if (s2 === 'guitar') { const G = new Grp(); G.position.set(0, 1.45, -0.32); G.rotation.z = 0.6; body.inn.add(G); const q = (w, hh, d, cc, x, y, z) => h.box(w, hh, d, cc, x, y, z, G); q(0.46, 0.36, 0.1, c, 0, -0.3, 0); q(0.34, 0.3, 0.1, c, 0, 0, 0); q(0.12, 0.12, 0.11, 0x1a1210, 0, -0.12, 0); q(0.07, 0.75, 0.05, 0x5a3a22, 0, 0.5, 0); q(0.12, 0.18, 0.05, 0x3a2415, 0, 0.93, 0); T(0.07, 1.05, 0.03, 0x2a2b30, 0, 1.5, 0.25).rotation.z = -0.7; }
    else if (s2 === 'katana') { const G = new Grp(); G.position.set(0, 1.5, -0.3); G.rotation.z = -0.75; body.inn.add(G); const q = (w, hh, d, cc, x, y, z) => h.box(w, hh, d, cc, x, y, z, G); q(0.07, 1.15, 0.05, c, 0, -0.1, 0); q(0.16, 0.03, 0.12, 0xc9a227, 0, 0.49, 0); q(0.06, 0.34, 0.05, acc.c2, 0, 0.67, 0); T(0.05, 1.05, 0.03, 0x1e2026, 0, 1.5, 0.25).rotation.z = 0.75; }
  }
  return { root, body, head, legL, legR, shinL, shinR, armL, armR, foreL, foreR };
}
