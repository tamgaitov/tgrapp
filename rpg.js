// RPG hero: character drawn as SVG + item catalog (collections × 8 slots) for the coin shop in Profile.
// Coins come from XP (Levels) plus rewards; purchases live in appSettings/rpg.
(function () {
  const SLOTS = [
    { id: 'helmet', label: 'Head' },
    { id: 'armor', label: 'Body' },
    { id: 'gloves', label: 'Hands' },
    { id: 'legs', label: 'Legs' },
    { id: 'boots', label: 'Feet' },
    { id: 'weapon', label: 'Weapon' },
    { id: 'shield', label: 'Off-hand' },
    { id: 'cape', label: 'Cape' }
  ];
  const BANDS = [
    { id: 'cheap', name: 'Cheap', max: 2 },
    { id: 'medium', name: 'Medium', max: 7 },
    { id: 'expensive', name: 'Expensive', max: 18 },
    { id: 'legendary', name: 'Legendary', max: Infinity }
  ];
  // Collections. styles: shape per slot; names: item names per slot. Palette: m main, d dark, l light, tr trim, c cloth.
  const C = (id, name, kind, mult, pal, styles, names) => ({ id, name, kind, mult, pal, styles, names });
  const COLLECTIONS = [
    C('leather', 'Leather', 'Warrior', 1, { m: '#8b5a2b', d: '#5e3a1a', l: '#b07a45', tr: '#c9a46a', c: '#6b4a2b' },
      ['cap', 'jerkin', 'glove', 'trousers', 'boot', 'knife', 'buckler', 'cape'],
      ['Leather Cap', 'Leather Jerkin', 'Leather Gloves', 'Leather Trousers', 'Leather Boots', "Hunter's Knife", 'Wooden Buckler', 'Traveler Cloak']),
    C('hunter', 'Hunter', 'Ranger', 1.2, { m: '#4f6b3a', d: '#33472a', l: '#7a9659', tr: '#a07a45', c: '#3d5530', blade: '#cfd5dc' },
      ['hood', 'jerkin', 'glove', 'trousers', 'boot', 'bow', 'dagger2', 'cape'],
      ['Ranger Hood', 'Hunter Vest', 'Archer Gloves', 'Forest Trousers', 'Soft Boots', 'Yew Longbow', 'Skinning Knife', 'Moss Cloak']),
    C('apprentice', 'Apprentice', 'Mage', 1.4, { m: '#3d5ba8', d: '#2a3f78', l: '#6f8ad0', tr: '#d9c27a', c: '#7a2f2f', glow: '#6fd3ff' },
      ['wizard', 'robe', 'glove', 'trousers', 'boot', 'staff', 'book', 'cape'],
      ['Apprentice Hat', 'Apprentice Robe', 'Cloth Gloves', 'Linen Leggings', 'Cloth Shoes', 'Oak Staff', 'Book of Sparks', 'Student Cape']),
    C('bandit', 'Bandit', 'Rogue', 1.7, { m: '#6b4d33', d: '#45301f', l: '#8f6a48', tr: '#8a2b2b', c: '#8a2b2b', blade: '#cfd5dc' },
      ['bandana', 'assassin', 'wraps', 'trousers', 'wrap', 'dagger', 'buckler', 'tattered'],
      ['Bandit Mask', 'Strapped Vest', 'Hand Wraps', 'Patched Trousers', 'Wrapped Boots', 'Rusty Dagger', 'Stolen Buckler', 'Ragged Cloak']),
    C('iron', 'Iron', 'Warrior', 2.5, { m: '#868c94', d: '#585d64', l: '#b4b9c0', tr: '#6b4a2b', c: '#3f5a3a' },
      ['nasal', 'chain', 'gauntlet', 'chain', 'ironshod', 'sword', 'round', 'cape'],
      ['Iron Nasal Helm', 'Chainmail', 'Iron Gauntlets', 'Chain Leggings', 'Iron-shod Boots', 'Iron Sword', 'Iron Round Shield', 'Ranger Cloak']),
    C('nord', 'Nordic', 'Barbarian', 3.2, { m: '#7a5a3a', d: '#4e3823', l: '#a07a52', tr: '#9aa1a9', c: '#5d5d5d', fur: '#d9cfbd', blade: '#c4cad1' },
      ['horned', 'fur', 'glove', 'trousers', 'fur', 'axe', 'round', 'fur'],
      ['Horned Helm', 'Fur Armor', 'Fur Gloves', 'Hide Trousers', 'Fur Boots', 'Nordic War Axe', 'Shield of the North', 'Wolf Pelt']),
    C('druid', 'Druid', 'Mage', 3.6, { m: '#3f6b45', d: '#2a4a30', l: '#6d9b6f', tr: '#c9a46a', c: '#6b4a2b', glow: '#9be37a' },
      ['hood', 'robe', 'wraps', 'trousers', 'boot', 'staff', 'orb', 'cape'],
      ['Druid Hood', 'Robe of the Grove', 'Vine Wraps', 'Bark Leggings', 'Root Boots', 'Living Staff', 'Seed of Life', 'Leaf Mantle']),
    C('assassin', 'Assassin', 'Rogue', 4.2, { m: '#2b2b33', d: '#18181d', l: '#4a4a55', tr: '#8e1b24', c: '#8e1b24', blade: '#d6dbe1' },
      ['hoodmask', 'assassin', 'wraps', 'trousers', 'wrap', 'dagger', 'dagger2', 'tattered'],
      ['Assassin Hood', 'Assassin Leathers', 'Silent Wraps', 'Shadow Trousers', 'Silent Boots', 'Curved Dagger', 'Hidden Blade', 'Night Cloak']),
    C('steel', 'Steel', 'Warrior', 6, { m: '#c0c8d2', d: '#7a8491', l: '#eef2f6', tr: '#4a5560', c: '#33475e' },
      ['great', 'plate', 'gauntlet', 'plate', 'sabaton', 'longsword', 'heater', 'cape'],
      ['Steel Great Helm', 'Steel Cuirass', 'Steel Gauntlets', 'Steel Greaves', 'Steel Sabatons', 'Steel Longsword', 'Steel Heater Shield', 'Soldier Cape']),
    C('battlemage', 'Battlemage', 'Mage', 9, { m: '#4b2a6e', d: '#2f1a47', l: '#7a52a3', tr: '#c9a14a', c: '#c9a14a', glow: '#c77dff', fancy: 1, pauldrons: 1, metal: '#9aa1ab' },
      ['circlet', 'robe', 'gauntlet', 'plate', 'sabaton', 'staff', 'orb', 'cape'],
      ['Circlet of Focus', 'Battlemage Robe', 'Runed Gauntlets', 'Runed Greaves', 'Runed Sabatons', 'Staff of Storms', 'Orb of Lightning', 'Arcane Cape']),
    C('elven', 'Elven', 'Ranger', 10, { m: '#c9b46a', d: '#7f6f35', l: '#f1e3a6', tr: '#3f7d4e', c: '#3f7d4e', fancy: 1, blade: '#e9eef2' },
      ['circlet', 'scale', 'gauntlet', 'plate', 'sabaton', 'curved', 'heater', 'cape'],
      ['Elven Circlet', 'Elven Scale Armor', 'Elven Gauntlets', 'Elven Greaves', 'Elven Boots', 'Elven Saber', 'Elven Shield', 'Elven Cape']),
    C('knight', 'Knight', 'Warrior', 14, { m: '#d6dce4', d: '#8a95a3', l: '#ffffff', tr: '#d4a838', c: '#2e5aa8', fancy: 1 },
      ['plume', 'tabardCross', 'gauntlet', 'plate', 'sabaton', 'longsword', 'heaterCross', 'cape'],
      ['Plumed Knight Helm', 'Knight Plate & Tabard', 'Knight Gauntlets', 'Knight Greaves', 'Knight Sabatons', "Knight's Blade", 'Crusader Shield', 'Knight Mantle']),
    C('shadow', 'Shadow Master', 'Rogue', 16, { m: '#1c1626', d: '#0d0a13', l: '#3b2d52', tr: '#9b5de5', c: '#3a1f5c', glow: '#b388ff', blade: '#b388ff', fancy: 1 },
      ['hoodmask', 'assassin', 'wraps', 'trousers', 'wrap', 'dagger', 'dagger2', 'tattered'],
      ['Hood of the Void', 'Shadow Leathers', 'Grip of Silence', 'Void Trousers', 'Steps of Night', 'Soulfang Dagger', 'Shadow Fang', 'Cloak of Shadows']),
    C('glass', 'Glass', 'Warrior', 22, { m: '#9fe0b4', d: '#4f9e6e', l: '#e6fff0', tr: '#c8d6cf', c: '#2f6b4a', blade: '#bff5d2', fancy: 1 },
      ['great', 'scale', 'gauntlet', 'plate', 'sabaton', 'curved', 'heater', 'cape'],
      ['Glass Helmet', 'Glass Armor', 'Glass Gauntlets', 'Glass Greaves', 'Glass Boots', 'Glass Sword', 'Glass Shield', 'Malachite Cape']),
    C('ebony', 'Ebony', 'Warrior', 26, { m: '#2b2d33', d: '#15161a', l: '#4c5059', tr: '#3fd6c4', c: '#1d2a33', blade: '#3a3d45', fancy: 1 },
      ['great', 'plate', 'gauntlet', 'plate', 'sabaton', 'longsword', 'heater', 'cape'],
      ['Ebony Helmet', 'Ebony Armor', 'Ebony Gauntlets', 'Ebony Greaves', 'Ebony Boots', 'Ebony Blade', 'Ebony Shield', 'Ebony Mantle']),
    C('archmage', 'Archmage', 'Mage', 28, { m: '#eef0f6', d: '#a9b0c2', l: '#ffffff', tr: '#d4a838', c: '#2c4fa3', glow: '#7fd8ff', fancy: 1, crystal: 1 },
      ['wizard', 'robe', 'glove', 'trousers', 'boot', 'staff', 'book', 'cape'],
      ["Archmage's Hat", "Archmage's Robe", 'Silk Gloves', 'Silk Leggings', 'Starwalk Shoes', 'Staff of Magnus', 'Tome of Ages', 'Cape of the Stars']),
    C('royal', 'Royal', 'Warrior', 30, { m: '#e2b84a', d: '#a07a1e', l: '#fbe7a1', tr: '#b3202a', c: '#a3162a', fancy: 1, gem: 1 },
      ['crown', 'tabardCrown', 'gauntlet', 'plate', 'sabaton', 'longsword', 'heaterCrown', 'cape'],
      ['Crowned Helm', 'Royal Gilded Plate', 'Royal Gauntlets', 'Royal Greaves', 'Royal Sabatons', 'Royal Greatsword', 'Royal Aegis', 'Royal Mantle']),
    C('dragon', 'Dragonbone', 'Warrior', 40, { m: '#e8dfc8', d: '#a99c7c', l: '#fffaf0', tr: '#5a4a3a', c: '#4a3a2e', fancy: 1, blade: '#efe6d0', spiky: 1 },
      ['skull', 'bone', 'gauntlet', 'plate', 'sabaton', 'greatsword', 'heater', 'cape'],
      ['Dragonbone Helm', 'Dragonbone Armor', 'Dragonbone Gauntlets', 'Dragonbone Greaves', 'Dragonbone Boots', 'Dragonbone Greatsword', 'Dragonbone Shield', 'Dragonhide Cape']),
    C('demon', 'Demonic', 'Warrior', 55, { m: '#3a1216', d: '#1a0709', l: '#6b232a', tr: '#ff3b2f', c: '#2a0b0e', glow: '#ff3b2f', blade: '#5a1a1f', fancy: 1, spiky: 1 },
      ['demon', 'demon', 'gauntlet', 'plate', 'sabaton', 'greatsword', 'heater', 'tattered'],
      ['Demon Helm', 'Demonic Armor', 'Demonic Gauntlets', 'Demonic Greaves', 'Demonic Boots', 'Demonic Greatsword', 'Demonic Shield', 'Cloak of Ash'])
  ];
  const BASE = { helmet: 60, armor: 120, gloves: 40, legs: 80, boots: 50, weapon: 90, shield: 70, cape: 60 };
  const SET_DISCOUNT = 0.85;
  const bandOf = mult => BANDS.findIndex(b => mult < b.max);
  COLLECTIONS.forEach(c => { c.band = bandOf(c.mult); });
  const ITEMS = [];
  COLLECTIONS.forEach((c, ci) => SLOTS.forEach((s, si) => ITEMS.push({
    id: c.id + '-' + s.id, col: c.id, ci, band: c.band, slot: s.id, style: c.styles[si], name: c.names[si],
    price: Math.round(BASE[s.id] * c.mult / 5) * 5, score: Math.round(10 * c.mult)
  })));
  const item = id => ITEMS.find(x => x.id === id);
  const col = id => COLLECTIONS.find(x => x.id === id);
  const SETS = COLLECTIONS.map((c, ci) => ({ id: c.id, ci, band: c.band, kind: c.kind, name: c.name + ' set', items: SLOTS.map(s => c.id + '-' + s.id) }));

  const SKIN = '#e9b993', SKIN_D = '#c98f6c', HAIR = '#3b2a20', TUNIC = '#8c7a5e', TUNIC_D = '#6e5e46', PANTS = '#4e4339', SHOE = '#3a2a1e';
  // Pixel mode (default) renders the same SVG art into a low-res sprite; thicker outlines so they survive the pixel grid.
  const K_SMOOTH = 'stroke="#2a1f18" stroke-width="1.3" stroke-linejoin="round"', K_PIXEL = 'stroke="#2a1f18" stroke-width="2.4" stroke-linejoin="round"';
  let K = K_SMOOTH, PX = false;
  const glowC = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r * 1.7}" fill="${c}" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="${r * 1.25}" fill="${c}" opacity=".25"/>`;

  // ---------- cape ----------
  const CAPE = {
    cape: P => `<path d="M38 58 Q60 52 82 58 L98 178 Q60 184 22 178 Z" fill="${P.c}" ${K}/>
      <path d="M42 70 L32 172 M78 70 L88 172" stroke="rgba(0,0,0,.18)" stroke-width="3" fill="none"/>` +
      (P.fancy ? `<path d="M38 60 L22 176 L98 176 L82 60" fill="none" stroke="${P.tr}" stroke-width="2.5"/>` : ''),
    fur: P => CAPE.cape({ ...P, fancy: 0 }) + `<path d="M34 60 Q60 44 86 60 Q80 70 60 66 Q40 70 34 60 Z" fill="${P.fur || '#d9cfbd'}" ${K}/>`,
    tattered: P => `<path d="M38 58 Q60 52 82 58 L96 170 L90 178 L84 168 L76 180 L68 170 L60 182 L52 170 L44 180 L36 168 L30 178 L24 170 Z" fill="${P.c}" ${K}/>
      <path d="M44 72 L36 160 M76 72 L84 160" stroke="rgba(0,0,0,.25)" stroke-width="3"/>` + (P.glow ? `<path d="M38 60 L24 170 M82 60 L96 170" stroke="${P.glow}" stroke-width="1.5" opacity=".7"/>` : '')
  };
  // ---------- legs ----------
  const legShape = P => `<path d="M44 106 H59 L58 162 H46 Z" fill="${P.m}" ${K}/><path d="M61 106 H76 L74 162 H62 Z" fill="${P.m}" ${K}/>`;
  const LEGS = {
    trousers: P => legShape(P) + `<path d="M48 128 H56 M64 128 H72" stroke="${P.d}" stroke-width="2"/>`,
    chain: P => { let r = ''; for (let y = 112; y < 160; y += 6) r += `M47 ${y} H57 M63 ${y} H73 `; return legShape(P) + `<path d="${r}" stroke="${P.d}" stroke-width="1.2" stroke-dasharray="2 1.5"/>`; },
    plate: P => legShape({ ...P, m: P.metal || P.m }) + `<path d="M47 110 V158 M63 110 V158" stroke="${P.l}" stroke-width="2"/>
      <ellipse cx="52" cy="136" rx="7" ry="5" fill="${P.metal || P.l}" ${K}/><ellipse cx="68" cy="136" rx="7" ry="5" fill="${P.metal || P.l}" ${K}/>` +
      (P.fancy ? `<circle cx="52" cy="136" r="1.8" fill="${P.tr}"/><circle cx="68" cy="136" r="1.8" fill="${P.tr}"/>` : '')
  };
  // ---------- boots ----------
  const bootShape = (P, top) => `<path d="M45 ${top} H59 V177 H40 Q40 169 45 167 Z" fill="${P.m}" ${K}/><path d="M61 ${top} H75 V167 Q80 169 80 177 H61 Z" fill="${P.m}" ${K}/>`;
  const BOOTS = {
    boot: P => bootShape(P, 152) + `<path d="M45 156 H59 M61 156 H75" stroke="${P.tr}" stroke-width="2"/>`,
    ironshod: P => bootShape(P, 150) + `<path d="M41 174 H59 M61 174 H79" stroke="${P.d}" stroke-width="2.5"/>`,
    sabaton: P => bootShape({ ...P, m: P.metal || P.m }, 150) + `<path d="M42 170 H58 M42 173.5 H58 M62 170 H78 M62 173.5 H78" stroke="${P.d}" stroke-width="1"/>` +
      (P.fancy ? `<path d="M45 152 H59 M61 152 H75" stroke="${P.tr}" stroke-width="2"/>` : ''),
    fur: P => bootShape(P, 150) + `<path d="M43 148 Q52 144 61 148 Q59 156 52 154 Q45 156 43 148 Z M59 148 Q68 144 77 148 Q75 156 68 154 Q61 156 59 148 Z" fill="${P.fur || '#d9cfbd'}" ${K}/>`,
    wrap: P => bootShape(P, 148) + `<path d="M45 154 L59 158 M45 160 L59 164 M61 158 L75 154 M61 164 L75 160" stroke="${P.l}" stroke-width="1.5"/>`
  };
  // ---------- body ----------
  const torso = P => `<path d="M40 58 Q60 52 80 58 L77 110 H43 Z" fill="${P.m}" ${K}/>`;
  const plateBody = P => `<path d="M40 58 Q60 52 80 58 L77 104 Q60 110 43 104 Z" fill="${P.m}" ${K}/>
      <path d="M60 58 V104" stroke="${P.l}" stroke-width="2.2"/><path d="M46 64 Q60 72 74 64" fill="none" stroke="${P.l}" stroke-width="1.6"/>
      <path d="M43 104 H77 L78 112 H42 Z" fill="${P.d}" ${K}/>`;
  const tabard = (P, emblem) => `<path d="M50 70 H70 L68 112 H52 Z" fill="${P.c}" ${K}/><path d="M50 70 H70 L68 112 H52 Z" fill="none" stroke="${P.tr}" stroke-width="1.6"/>` + emblem;
  const ARMOR = {
    jerkin: P => torso(P) + `<path d="M60 58 V108" stroke="${P.d}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <path d="M44 66 L76 66 M45 82 L75 82" stroke="${P.d}" stroke-width="1" stroke-dasharray="2 2"/>
      <path d="M43 100 H77" stroke="${P.tr}" stroke-width="5"/><rect x="57" y="97" width="6" height="6" fill="${P.d}"/>`,
    chain: P => { let r = ''; for (let y = 64; y < 108; y += 5) r += `M43 ${y} H77 `;
      return `<path d="M40 58 Q60 52 80 58 L78 112 H42 Z" fill="${P.m}" ${K}/><path d="${r}" stroke="${P.d}" stroke-width="1.3" stroke-dasharray="2 1.6"/>
        <path d="M42 101 H78" stroke="${P.tr}" stroke-width="5"/><rect x="57" y="98" width="6" height="6" fill="${P.l}" ${K}/>`; },
    plate: P => plateBody(P),
    tabardCross: P => plateBody(P) + tabard(P, `<path d="M60 76 V100 M53 84 H67" stroke="${P.tr}" stroke-width="3"/>`),
    tabardCrown: P => plateBody(P) + tabard(P, `<path d="M53 92 L53 84 L56.5 88 L60 82 L63.5 88 L67 84 L67 92 Z" fill="${P.m}" stroke="${P.d}" stroke-width=".8"/>`),
    robe: P => `<path d="M40 58 Q60 52 80 58 L86 150 Q60 156 34 150 Z" fill="${P.m}" ${K}/>
      <path d="M60 60 V153" stroke="${P.tr}" stroke-width="2.5"/><path d="M35 146 Q60 152 85 146" fill="none" stroke="${P.tr}" stroke-width="2.5"/>
      <path d="M48 58 L60 72 L72 58" fill="none" stroke="${P.tr}" stroke-width="2"/>
      <path d="M42 98 H78 L78 104 H42 Z" fill="${P.c}" ${K}/><path d="M62 104 L66 124 L61 124 L59 104 Z" fill="${P.c}" ${K}/>` +
      (P.glow ? `<circle cx="60" cy="86" r="3" fill="${P.glow}"/>` : ''),
    assassin: P => torso(P) + `<path d="M43 62 L77 104 M77 62 L43 104" stroke="${P.d}" stroke-width="3.2"/>
      <circle cx="60" cy="83" r="3" fill="${P.tr}" ${K}/>
      <path d="M43 99 H77 L77 106 H43 Z" fill="${P.c}" ${K}/><path d="M66 106 L72 128 L67 129 L62 106 Z" fill="${P.c}" ${K}/>` +
      (P.glow ? `<path d="M46 66 L74 100 M74 66 L46 100" stroke="${P.glow}" stroke-width=".9" opacity=".8"/>` : ''),
    fur: P => torso(P) + `<path d="M44 74 H76 M44 86 H76" stroke="${P.d}" stroke-width="1.2" stroke-dasharray="3 2"/>
      <path d="M43 100 H77" stroke="${P.d}" stroke-width="6"/><rect x="56" y="96.5" width="8" height="7" fill="${P.tr}" ${K}/>
      <path d="M35 62 Q60 46 85 62 Q79 72 60 68 Q41 72 35 62 Z" fill="${P.fur}" ${K}/>
      <path d="M42 62 L44 66 M50 60 L51 65 M60 59 V64 M70 60 L69 65 M78 62 L76 66" stroke="rgba(0,0,0,.2)" stroke-width="1.2"/>`,
    scale: P => { let r = ''; for (let y = 66, i = 0; y < 100; y += 6, i++) for (let x = 45 + (i % 2) * 3; x < 73; x += 6) r += `M${x} ${y} q3 4 6 0 `;
      return plateBody(P) + `<path d="${r}" fill="none" stroke="${P.d}" stroke-width="1"/>` + (P.fancy ? `<path d="M50 104 H70" stroke="${P.tr}" stroke-width="2.5"/>` : ''); },
    bone: P => plateBody(P) + `<path d="M47 72 Q60 78 73 72 M47 80 Q60 86 73 80 M47 88 Q60 94 73 88" fill="none" stroke="${P.d}" stroke-width="2"/>
      <path d="M60 60 V104" stroke="${P.d}" stroke-width="2.5"/>`,
    demon: P => plateBody(P) + `<path d="M48 68 L60 80 L72 68 M60 80 V100" fill="none" stroke="${P.glow}" stroke-width="1.6"/>
      <path d="M54 88 L60 96 L66 88" fill="none" stroke="${P.glow}" stroke-width="1.2"/>`
  };
  const SLEEVE = { jerkin: 'd', chain: 'm', plate: 'd', tabardCross: 'd', tabardCrown: 'd', robe: 'm', assassin: 'd', fur: 'm', scale: 'd', bone: 'd', demon: 'd' };
  const PAULDRON_STYLES = ['plate', 'tabardCross', 'tabardCrown', 'scale', 'bone', 'demon'];
  function pauldrons(P) {
    const metal = P.metal || P.m;
    let s = `<ellipse cx="39" cy="63" rx="10" ry="8" fill="${metal}" ${K}/><ellipse cx="81" cy="63" rx="10" ry="8" fill="${metal}" ${K}/>
      <path d="M31 66 Q39 60 47 66 M73 66 Q81 60 89 66" fill="none" stroke="${P.l}" stroke-width="1.5"/>`;
    if (P.spiky) s += `<path d="M33 58 L30 46 L38 56 Z M40 56 L40 43 L45 56 Z M87 58 L90 46 L82 56 Z M80 56 L80 43 L75 56 Z" fill="${P.l}" ${K}/>`;
    if (P.fancy) s += `<path d="M30 63 Q39 54 48 63 M72 63 Q81 54 90 63" fill="none" stroke="${P.tr}" stroke-width="1.8"/>`;
    return s;
  }
  const arms = sleeve => { const o = PX ? 15 : 13;
    return `<path d="M41 60 L31 110" stroke="#2a1f18" stroke-width="${o}" stroke-linecap="round"/><path d="M41 60 L31 110" stroke="${sleeve}" stroke-width="10.4" stroke-linecap="round"/>
      <path d="M79 60 L89 110" stroke="#2a1f18" stroke-width="${o}" stroke-linecap="round"/><path d="M79 60 L89 110" stroke="${sleeve}" stroke-width="10.4" stroke-linecap="round"/>`; };
  const hands = () => `<circle cx="31" cy="114" r="6" fill="${SKIN}" ${K}/><circle cx="89" cy="114" r="6" fill="${SKIN}" ${K}/>`;
  const GLOVES = {
    glove: P => [31, 89].map(x => `<path d="M${x - 7} 102 H${x + 7} L${x + 7} 117 Q${x} 123 ${x - 7} 117 Z" fill="${P.m}" ${K}/><path d="M${x - 8} 102 H${x + 8}" stroke="${P.fancy ? P.tr : P.d}" stroke-width="3"/>`).join(''),
    gauntlet: P => [31, 89].map(x => `<path d="M${x - 7} 102 H${x + 7} L${x + 7} 117 Q${x} 123 ${x - 7} 117 Z" fill="${P.metal || P.m}" ${K}/>
      <path d="M${x - 6} 108 H${x + 6} M${x - 6} 112 H${x + 6}" stroke="${P.d}" stroke-width="1"/><path d="M${x - 8} 102 H${x + 8}" stroke="${P.fancy ? P.tr : P.d}" stroke-width="3"/>`).join(''),
    wraps: P => [31, 89].map(x => `<path d="M${x - 7} 100 H${x + 7} L${x + 7} 117 Q${x} 123 ${x - 7} 117 Z" fill="${P.m}" ${K}/>
      <path d="M${x - 7} 104 L${x + 7} 108 M${x - 7} 109 L${x + 7} 113 M${x - 7} 114 L${x + 6} 118" stroke="${P.l}" stroke-width="1.3"/>`).join('')
  };
  // ---------- head ----------
  const head = () => PX
    ? `<circle cx="60" cy="36" r="15" fill="${SKIN}" ${K}/><rect x="52" y="30" width="4" height="2" fill="${HAIR}"/><rect x="64" y="30" width="4" height="2" fill="${HAIR}"/>
      <rect x="54" y="34" width="2" height="4" fill="#1d1713"/><rect x="64" y="34" width="2" height="4" fill="#1d1713"/><rect x="52" y="40" width="2" height="2" fill="#e39a86"/><rect x="66" y="40" width="2" height="2" fill="#e39a86"/>
      <rect x="58" y="44" width="4" height="2" fill="#9a5a48"/>`
    : `<circle cx="60" cy="36" r="15" fill="${SKIN}" ${K}/>
      <circle cx="54.5" cy="37" r="1.7" fill="#2a1f18"/><circle cx="65.5" cy="37" r="1.7" fill="#2a1f18"/>
      <path d="M56 44 Q60 46.5 64 44" fill="none" stroke="#7a4a3a" stroke-width="1.3" stroke-linecap="round"/>`;
  const hair = () => `<path d="M45 35 Q45 19 60 19 Q75 19 75 35 Q71 27 63 27 Q58 30 50 28 Q47 31 45 35 Z" fill="${HAIR}" ${K}/>`;
  const greatShape = P => `<path d="M44 52 L44 30 Q44 17 60 17 Q76 17 76 30 L76 52 Q60 56 44 52 Z" fill="${P.m}" ${K}/>
      <path d="M47 36 H57 M63 36 H73" stroke="${P.glow && P.spiky ? P.glow : '#1d1713'}" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 22 V52" stroke="${P.l}" stroke-width="2"/>
      <circle cx="52" cy="45" r=".9" fill="${P.d}"/><circle cx="55" cy="47" r=".9" fill="${P.d}"/><circle cx="65" cy="47" r=".9" fill="${P.d}"/><circle cx="68" cy="45" r=".9" fill="${P.d}"/>` +
      (P.fancy ? `<path d="M44 30 H76" stroke="${P.tr}" stroke-width="2"/>` : '');
  const mask = P => `<path d="M46 40 Q60 44 74 40 L73 48 Q60 54 47 48 Z" fill="${P.d}" ${K}/>`;
  const hoodShape = P => `<path d="M41 56 Q37 17 60 14 Q83 17 79 56 L73 57 Q75 30 60 28 Q45 30 47 57 Z" fill="${P.m}" ${K}/>
      <path d="M47 30 Q60 24 73 30" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`;
  const HELMET = {
    cap: P => `<path d="M44 34 Q44 18 60 18 Q76 18 76 34 L76 42 Q73 44 72 40 L72 32 H48 L48 40 Q47 44 44 42 Z" fill="${P.m}" ${K}/><path d="M46 31 H74" stroke="${P.tr}" stroke-width="2"/>`,
    nasal: P => `<path d="M44 36 Q44 17 60 17 Q76 17 76 36 Z" fill="${P.m}" ${K}/>
      <path d="M43 35 H77" stroke="${P.d}" stroke-width="3.5"/><rect x="58" y="33" width="4" height="13" fill="${P.d}" ${K}/>
      <path d="M52 22 Q60 19 68 22" fill="none" stroke="${P.l}" stroke-width="1.6"/>`,
    great: greatShape,
    plume: P => `<path d="M60 18 Q54 2 66 0 Q74 6 66 12 Q63 15 62 18 Z" fill="${P.c}" ${K}/>` + greatShape(P),
    crown: P => greatShape(P) + `<path d="M46 21 L46 11 L52 17 L56 7 L60 15 L64 7 L68 17 L74 11 L74 21 Z" fill="${P.m}" stroke="${P.d}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="60" cy="18" r="2" fill="${P.tr}"/>`,
    hood: P => hoodShape(P),
    hoodmask: P => hoodShape(P) + mask(P) + (P.glow ? `<circle cx="54.5" cy="37" r="2.4" fill="${P.glow}" opacity=".55"/><circle cx="65.5" cy="37" r="2.4" fill="${P.glow}" opacity=".55"/>` : ''),
    bandana: P => mask({ ...P, d: P.tr }) + `<path d="M45 28 Q60 22 75 28 L75 32 Q60 27 45 32 Z" fill="${P.tr}" ${K}/>`,
    wizard: P => `<path d="M45 26 Q50 12 57 0 Q61 -3 62 2 Q66 12 75 26 Z" fill="${P.m}" ${K}/>
      <path d="M48 21 Q60 17 72 21" fill="none" stroke="${P.tr}" stroke-width="3"/>
      <ellipse cx="60" cy="26" rx="23" ry="5" fill="${P.m}" ${K}/>` + (P.fancy ? `<path d="M58 10 l1.5 3 3 .4 -2.2 2 .6 3 -2.9 -1.5 -2.9 1.5 .6 -3 -2.2 -2 3 -.4 Z" fill="${P.tr}"/>` : ''),
    horned: P => `<path d="M46 28 Q34 24 31 8 Q38 19 48 22 Z M74 28 Q86 24 89 8 Q82 19 72 22 Z" fill="${P.fur || '#efe6d0'}" ${K}/>
      <path d="M44 36 Q44 17 60 17 Q76 17 76 36 Z" fill="${P.tr}" ${K}/><path d="M43 35 H77" stroke="${P.d}" stroke-width="3.5"/>
      <rect x="58" y="33" width="4" height="12" fill="${P.d}" ${K}/>`,
    circlet: P => `<path d="M45 29 Q60 21 75 29" fill="none" stroke="${P.metal ? P.tr : P.m}" stroke-width="2.8"/><path d="M57 25 L60 20 L63 25 L60 28 Z" fill="${P.glow || P.tr}" ${K}/>`,
    skull: P => `<path d="M48 22 Q38 10 42 -2 Q46 10 54 17 Z M72 22 Q82 10 78 -2 Q74 10 66 17 Z" fill="${P.l}" ${K}/>` + greatShape(P) +
      `<path d="M48 50 V54 M52 51 V55 M56 51.5 V55.5 M64 51.5 V55.5 M68 51 V55 M72 50 V54" stroke="${P.l}" stroke-width="1.8"/>`,
    demon: P => `<path d="M47 26 Q28 22 26 2 Q34 16 50 18 Z M73 26 Q92 22 94 2 Q86 16 70 18 Z" fill="${P.l}" ${K}/>` + greatShape(P)
  };
  const HIDES_HAIR = ['great', 'plume', 'crown', 'hood', 'hoodmask', 'skull', 'demon'];
  // ---------- weapon (viewer-left hand at 31,114) ----------
  const hilt = (P, wide) => `<rect x="${wide ? 18 : 20}" y="106" width="${wide ? 26 : 22}" height="4" rx="2" fill="${P.fancy ? P.tr : P.d}" ${K}/>
      <rect x="28.5" y="110" width="5" height="12" fill="${P.gem ? P.tr : '#4a3424'}" ${K}/><circle cx="31" cy="124" r="3" fill="${P.fancy ? P.tr : P.d}" ${K}/>`;
  const straight = (P, len, w) => { const top = 110 - len, b = P.blade || (P.gem ? '#f2f5f8' : '#d9dee4');
    return `<path d="M${31 - w} 108 L${31 - w} ${top + 8} L31 ${top} L${31 + w} ${top + 8} L${31 + w} 108 Z" fill="${b}" ${K}/>
      <path d="M31 106 V${top + 6}" stroke="rgba(0,0,0,.22)" stroke-width="1"/>`; };
  const WEAPON = {
    knife: P => `<path d="M29 110 L25 82 L29 76 L33 82 Z" fill="#cfd5dc" ${K}/><rect x="23" y="108" width="14" height="3.5" rx="1.5" fill="${P.d}" ${K}/>`,
    sword: P => straight(P, 56, 3.5) + hilt(P, false),
    longsword: P => straight(P, 66, 3.5) + hilt(P, P.fancy) + (P.gem ? `<circle cx="31" cy="108" r="1.8" fill="#4fc3f7"/>` : '') + (P.tr === '#3fd6c4' ? `<path d="M31 104 V50" stroke="${P.tr}" stroke-width="1.2" opacity=".8"/>` : ''),
    greatsword: P => straight(P, 80, 5.5) + hilt(P, true) + (P.glow ? `<path d="M31 104 V36" stroke="${P.glow}" stroke-width="1.6" opacity=".85"/>` : ''),
    curved: P => `<path d="M28 108 Q20 78 36 44 Q30 78 35 108 Z" fill="${P.blade || '#e9eef2'}" ${K}/>` + hilt(P, false),
    dagger: P => (P.glow ? glowC(29, 90, 8, P.glow) : '') + `<path d="M29 109 Q23 92 30 76 Q34 94 34 109 Z" fill="${P.blade || '#d6dbe1'}" ${K}/>
      <rect x="23" y="107" width="16" height="3.5" rx="1.5" fill="${P.tr}" ${K}/>`,
    staff: P => `<path d="M29 186 L29 24 L33 24 L33 186 Z" fill="${P.crystal ? '#d9d2c3' : '#7a5230'}" ${K}/>
      <path d="M25 30 Q31 12 37 30" fill="none" stroke="${P.fancy ? P.tr : '#5a3a20'}" stroke-width="2.5"/>` + glowC(31, 18, 7, P.glow || '#6fd3ff') +
      (P.crystal ? `<path d="M31 4 L38 16 L31 30 L24 16 Z" fill="${P.glow}" ${K}/><path d="M31 4 L31 30" stroke="#fff" stroke-width=".8" opacity=".7"/>`
        : `<circle cx="31" cy="18" r="7" fill="${P.glow || '#6fd3ff'}" ${K}/><circle cx="29" cy="16" r="2" fill="#fff" opacity=".7"/>`),
    axe: P => `<rect x="29" y="54" width="4" height="74" fill="#6b4a2b" ${K}/>
      <path d="M33 58 Q50 52 52 70 Q50 88 33 82 Z" fill="${P.blade || '#c4cad1'}" ${K}/><path d="M29 60 Q22 64 22 72 Q22 78 29 80 Z" fill="${P.blade || '#c4cad1'}" ${K}/>
      <path d="M28 66 H34 M28 74 H34" stroke="${P.tr}" stroke-width="1.5"/>`,
    bow: P => `<path d="M30 54 Q8 114 30 174" fill="none" stroke="#2a1f18" stroke-width="5" stroke-linecap="round"/>
      <path d="M30 54 Q8 114 30 174" fill="none" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 54 L30 174" stroke="#e8e2d0" stroke-width=".9"/>`
  };
  // ---------- off-hand (viewer-right hand at 89,114) ----------
  const heaterPath = (cx, cy) => `M${cx - 18} ${cy - 22} H${cx + 18} V${cy - 2} Q${cx + 18} ${cy + 18} ${cx} ${cy + 28} Q${cx - 18} ${cy + 18} ${cx - 18} ${cy - 2} Z`;
  const heater = (P, inner) => { const p = heaterPath(92, 116);
    return `<path d="${p}" fill="${P.fancy && inner ? P.c : P.m}" ${K}/><path d="${p}" fill="none" stroke="${P.fancy ? P.tr : P.l}" stroke-width="2.6"/>` + (inner || `<path d="M92 96 V140" stroke="${P.l}" stroke-width="2"/>`) +
      (P.glow && !inner ? `<path d="M84 104 L92 120 L100 104" fill="none" stroke="${P.glow}" stroke-width="1.8"/>` : ''); };
  const OFF = {
    buckler: P => `<circle cx="92" cy="116" r="19" fill="#a87443" ${K}/><path d="M84 99 V133 M100 99 V133" stroke="#7a522e" stroke-width="1.3"/>
      <circle cx="92" cy="116" r="19" fill="none" stroke="${P.d}" stroke-width="3"/><circle cx="92" cy="116" r="4" fill="#8a8f96" ${K}/>`,
    round: P => P.fur ? `<circle cx="92" cy="116" r="21" fill="#9a6a3c" ${K}/><path d="M92 95 V137 M71 116 H113" stroke="${P.c}" stroke-width="5"/>
      <circle cx="92" cy="116" r="21" fill="none" stroke="${P.tr}" stroke-width="3"/><circle cx="92" cy="116" r="5" fill="${P.tr}" ${K}/>`
      : `<circle cx="92" cy="116" r="21" fill="${P.m}" ${K}/><circle cx="92" cy="116" r="17" fill="none" stroke="${P.l}" stroke-width="1.5"/>
      <circle cx="92" cy="116" r="6" fill="${P.l}" ${K}/><circle cx="92" cy="103" r="1.3" fill="${P.d}"/><circle cx="92" cy="129" r="1.3" fill="${P.d}"/><circle cx="79" cy="116" r="1.3" fill="${P.d}"/><circle cx="105" cy="116" r="1.3" fill="${P.d}"/>`,
    heater: P => heater(P),
    heaterCross: P => heater(P, `<path d="M92 100 V134 M80 113 H104" stroke="${P.l}" stroke-width="4.5"/>`),
    heaterCrown: P => heater(P, `<path d="M82 122 L82 108 L87 114 L92 104 L97 114 L102 108 L102 122 Z" fill="${P.m}" stroke="${P.d}" stroke-width="1.2" stroke-linejoin="round"/>`),
    book: P => `<path d="M80 102 L100 98 L104 124 L84 128 Z" fill="${P.c}" ${K}/><path d="M82 103 L86 127" stroke="${P.tr}" stroke-width="2.5"/>
      <circle cx="93" cy="113" r="4" fill="none" stroke="${P.tr}" stroke-width="1.5"/>` + (P.glow ? `<circle cx="93" cy="113" r="1.6" fill="${P.glow}"/>` : ''),
    orb: P => glowC(97, 94, 8, P.glow || '#6fd3ff') + `<circle cx="97" cy="94" r="8" fill="${P.glow || '#6fd3ff'}" ${K}/><circle cx="94.5" cy="91.5" r="2.3" fill="#fff" opacity=".75"/>`,
    dagger2: P => (P.glow ? glowC(91, 90, 8, P.glow) : '') + `<path d="M91 109 Q97 92 90 76 Q86 94 86 109 Z" fill="${P.blade || '#d6dbe1'}" ${K}/>
      <rect x="81" y="107" width="16" height="3.5" rx="1.5" fill="${P.tr}" ${K}/>`
  };
  const OFF_BEFORE_HANDS = ['dagger2'];

  const palOf = it => COLLECTIONS[it.ci].pal;
  // equipped: { slot: itemId }
  function draw(equipped, opts) {
    opts = opts || {};
    const px = pixelOn(); PX = px; K = px ? K_PIXEL : K_SMOOTH;
    try { return drawInner(equipped, opts, px); } finally { PX = false; K = K_SMOOTH; }
  }
  function drawInner(equipped, opts, px) {
    const eq = {};
    Object.keys(equipped || {}).forEach(s => { const it = item(equipped[s]); if (it && it.slot === s) eq[s] = it; });
    const P = s => palOf(eq[s]), S = s => eq[s].style;
    const sleeve = eq.armor ? P('armor')[SLEEVE[S('armor')] || 'd'] : TUNIC_D;
    let g = '';
    if (!opts.noShadow) g += '<ellipse cx="60" cy="180" rx="34" ry="5" fill="rgba(0,0,0,.22)"/>';
    if (eq.cape) g += CAPE[S('cape')](P('cape'));
    g += `<path d="M45 106 H59 L58 170 H47 Z" fill="${PANTS}" ${K}/><path d="M61 106 H75 L73 170 H62 Z" fill="${PANTS}" ${K}/>`;
    if (eq.legs) g += LEGS[S('legs')](P('legs'));
    g += eq.boots ? BOOTS[S('boots')](P('boots'))
      : `<path d="M46 166 H58 V176 H42 Q42 170 46 168 Z" fill="${SHOE}" ${K}/><path d="M62 166 H74 V168 Q78 170 78 176 H62 Z" fill="${SHOE}" ${K}/>`;
    if (eq.weapon && S('weapon') === 'staff') g += WEAPON.staff(P('weapon'));
    g += arms(sleeve);
    g += `<path d="M40 58 Q60 52 80 58 L77 110 H43 Z" fill="${TUNIC}" ${K}/><path d="M43 100 H77" stroke="${TUNIC_D}" stroke-width="5"/><rect x="56" y="50" width="8" height="8" fill="${SKIN_D}"/>`;
    if (eq.armor) { g += ARMOR[S('armor')](P('armor')); if (PAULDRON_STYLES.includes(S('armor')) || P('armor').pauldrons) g += pauldrons(P('armor')); }
    g += head();
    if (!eq.helmet || !HIDES_HAIR.includes(S('helmet'))) g += hair();
    if (eq.helmet) g += HELMET[S('helmet')](P('helmet'));
    if (eq.weapon && S('weapon') !== 'staff') g += WEAPON[S('weapon')](P('weapon'));
    if (eq.shield && OFF_BEFORE_HANDS.includes(S('shield'))) g += OFF[S('shield')](P('shield'));
    g += eq.gloves ? GLOVES[S('gloves')](P('gloves')) : hands();
    if (eq.shield && !OFF_BEFORE_HANDS.includes(S('shield'))) g += OFF[S('shield')](P('shield'));
    const h = opts.height || 190, w = Math.round(h * 120 / 192);
    if (px) return pixelImg(g, [0, -4, 120, 192], w, h, 'rpg-hero');
    return `<svg class="rpg-hero" width="${w}" height="${h}" viewBox="0 -4 120 192" aria-hidden="true">${g}</svg>`;
  }

  // Shop icon: only that piece, cropped to it.
  const CROP = {
    helmet: { _: '38 -2 44 58', wizard: '34 -6 52 40', horned: '28 4 64 46', circlet: '42 16 36 16', skull: '36 -6 48 64', demon: '24 -2 72 58', hood: '36 12 48 48', hoodmask: '36 12 48 48', bandana: '42 20 36 32' },
    armor: { _: '27 50 66 66', robe: '30 50 60 108', fur: '32 44 56 72' },
    gloves: { _: '20 97 22 30' }, legs: { _: '40 104 40 62' }, boots: { _: '36 144 48 36' },
    weapon: { _: '12 40 38 88', knife: '12 72 38 46', longsword: '10 30 42 98', greatsword: '6 22 50 106', staff: '8 0 46 64', axe: '14 50 42 80', bow: '0 50 40 128', dagger: '14 72 32 42', curved: '10 40 40 90' },
    shield: { _: '70 88 44 58', buckler: '70 94 44 44', round: '68 92 48 48', book: '76 94 32 38', orb: '82 79 30 30', dagger2: '74 72 32 42' },
    cape: { _: '18 50 84 136' }
  };
  const PART = { helmet: HELMET, armor: ARMOR, gloves: GLOVES, legs: LEGS, boots: BOOTS, weapon: WEAPON, shield: OFF, cape: CAPE };
  function itemPicture(it, size) {
    const px = pixelOn(); PX = px; K = px ? K_PIXEL : K_SMOOTH;
    try { return itemInner(it, size, px); } finally { PX = false; K = K_SMOOTH; }
  }
  function itemInner(it, size, px) {
    const P = palOf(it);
    let g = PART[it.slot][it.style](P);
    if (it.slot === 'armor' && (PAULDRON_STYLES.includes(it.style) || P.pauldrons)) g += pauldrons(P);
    const cr = CROP[it.slot], vb = cr[it.style] || cr._;
    if (px) { const v = vb.split(' ').map(Number), k = Math.min(size / v[2], size / v[3]);
      // snap the crop to the 2-unit pixel grid so every icon shares the hero's pixel size
      const x0 = Math.floor(v[0] / 2) * 2, y0 = Math.floor(v[1] / 2) * 2, x1 = Math.ceil((v[0] + v[2]) / 2) * 2, y1 = Math.ceil((v[1] + v[3]) / 2) * 2;
      return pixelImg(g, [x0, y0, x1 - x0, y1 - y0], Math.round((x1 - x0) * k), Math.round((y1 - y0) * k), 'rpg-item-pic', size); }
    return `<svg class="rpg-item-pic" width="${size}" height="${size}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${g}</svg>`;
  }

  // ---------- pixel renderer ----------
  // SVG → 4× supersampled canvas → 1 pixel per 2 SVG units, each pixel takes the most common real colour of its block
  // (no blurry in-between shades), then a dark 1-px outline around the silhouette. Async; <img> tags get their src when ready.
  const UNIT = 2, SS = 4, OUTLINE = [27, 20, 15];
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const pxCache = new Map(), pxPending = new Map();
  let pxBroken = false;
  function pixelOn() { if (pxBroken) return false; try { return localStorage.getItem('tgr_rpg_style') !== 'smooth'; } catch (e) { return true; } }
  function setPixel(on) { try { localStorage.setItem('tgr_rpg_style', on ? 'pixel' : 'smooth'); } catch (e) {} }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + str.length.toString(36); }
  function pixelImg(g, vb, w, h, cls, box) {
    const pw = Math.round(vb[2] / UNIT), ph = Math.round(vb[3] / UNIT);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pw * SS}" height="${ph * SS}" viewBox="${vb.join(' ')}" shape-rendering="crispEdges">${g}</svg>`;
    const key = hash(svg);
    const src = pxCache.get(key);
    if (!src) queuePixel(key, svg, pw, ph);
    const st = `image-rendering:pixelated;image-rendering:crisp-edges;object-fit:contain;flex-shrink:0;${box ? `width:${box}px;height:${box}px` : `width:${w}px;height:${h}px`}`;
    return `<img class="${cls} rpg-px" data-px="${key}" src="${src || BLANK}" width="${box || w}" height="${box || h}" style="${st}" alt="" aria-hidden="true" draggable="false">`;
  }
  function queuePixel(key, svg, pw, ph) {
    if (pxPending.has(key)) return;
    pxPending.set(key, true);
    const img = new Image();
    img.onload = () => {
      let url;
      try { url = pixelate(img, pw, ph); } catch (e) { pxBroken = true; }
      pxPending.delete(key);
      if (!url) { url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
      pxCache.set(key, url);
      document.querySelectorAll('img[data-px="' + key + '"]').forEach(el => { el.src = url; });
    };
    img.onerror = () => { pxPending.delete(key); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function pixelate(img, pw, ph) {
    const big = document.createElement('canvas'); big.width = pw * SS; big.height = ph * SS;
    const bx = big.getContext('2d', { willReadFrequently: true }); bx.drawImage(img, 0, 0, big.width, big.height);
    const src = bx.getImageData(0, 0, big.width, big.height).data;
    const out = document.createElement('canvas'); out.width = pw; out.height = ph;
    const ox = out.getContext('2d'), od = ox.createImageData(pw, ph), o = od.data;
    const solid = new Uint8Array(pw * ph);
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      const counts = new Map(); let clear = 0, best = null, bestN = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const i = ((y * SS + sy) * big.width + x * SS + sx) * 4;
        if (src[i + 3] < 110) { clear++; continue; }
        const k = (src[i] >> 3) << 10 | (src[i + 1] >> 3) << 5 | (src[i + 2] >> 3);
        const c = counts.get(k); if (c) c.n++; else counts.set(k, { n: 1, i });
      }
      if (clear * 2 > SS * SS) continue;
      counts.forEach(c => { if (c.n > bestN) { bestN = c.n; best = c.i; } });
      const j = (y * pw + x) * 4;
      o[j] = src[best]; o[j + 1] = src[best + 1]; o[j + 2] = src[best + 2]; o[j + 3] = 255; solid[y * pw + x] = 1;
    }
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      if (solid[y * pw + x]) continue;
      if ((x > 0 && solid[y * pw + x - 1]) || (x < pw - 1 && solid[y * pw + x + 1]) || (y > 0 && solid[(y - 1) * pw + x]) || (y < ph - 1 && solid[(y + 1) * pw + x])) {
        const j = (y * pw + x) * 4; o[j] = OUTLINE[0]; o[j + 1] = OUTLINE[1]; o[j + 2] = OUTLINE[2]; o[j + 3] = 255;
      }
    }
    ox.putImageData(od, 0, 0);
    return out.toDataURL('image/png');
  }

  const coinSVG = s => `<svg class="rpg-coin" width="${s}" height="${s}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f2c94c" stroke="#a87a12" stroke-width="1.4"/><circle cx="10" cy="10" r="5.6" fill="none" stroke="#c99a26" stroke-width="1.2"/><path d="M10 6.6V13.4" stroke="#a87a12" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const chestSVG = (s, open) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">
    ${open ? '<circle cx="20" cy="16" r="12" fill="#f2c94c" opacity=".35"/>' : ''}
    <rect x="5" y="17" width="30" height="17" rx="2" fill="#8b5a2b" stroke="#3a2412" stroke-width="1.5"/>
    <path d="${open ? 'M5 17 L9 6 H31 L35 17 Z' : 'M5 17 Q5 8 20 8 Q35 8 35 17 Z'}" fill="#a86f38" stroke="#3a2412" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M5 21 H35 M12 17 V34 M28 17 V34" stroke="#c9a14a" stroke-width="2"/><rect x="17" y="18" width="6" height="7" rx="1" fill="#e2b84a" stroke="#3a2412" stroke-width="1"/></svg>`;

  window.RPG = { SLOTS, BANDS, COLLECTIONS, ITEMS, SETS, SET_DISCOUNT, item, col, draw, itemPicture, coinSVG, chestSVG, pixelOn, setPixel };
})();
