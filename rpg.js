// RPG hero: medieval character drawn as SVG + item catalog for the coin shop (profile page).
// Coins come from the same things that give XP (Levels). Purchases live in appSettings/rpg.
(function () {
  const SLOTS = [
    { id: 'helmet', label: 'Helmet' },
    { id: 'armor', label: 'Armor' },
    { id: 'gloves', label: 'Gloves' },
    { id: 'legs', label: 'Leggings' },
    { id: 'boots', label: 'Boots' },
    { id: 'weapon', label: 'Weapon' },
    { id: 'shield', label: 'Shield' },
    { id: 'cape', label: 'Cape' }
  ];
  // t: tier index. m main, d dark, l light, tr trim, c cloth accent
  const TIERS = [
    { id: 'leather', name: 'Leather', mult: 1, m: '#8b5a2b', d: '#5e3a1a', l: '#b07a45', tr: '#c9a46a', c: '#6b4a2b' },
    { id: 'iron', name: 'Iron', mult: 2.5, m: '#868c94', d: '#585d64', l: '#b4b9c0', tr: '#6b4a2b', c: '#3f5a3a' },
    { id: 'steel', name: 'Steel', mult: 6, m: '#c0c8d2', d: '#7a8491', l: '#eef2f6', tr: '#4a5560', c: '#33475e' },
    { id: 'knight', name: 'Knight', mult: 14, m: '#d6dce4', d: '#8a95a3', l: '#ffffff', tr: '#d4a838', c: '#2e5aa8' },
    { id: 'royal', name: 'Royal', mult: 30, m: '#e2b84a', d: '#a07a1e', l: '#fbe7a1', tr: '#b3202a', c: '#a3162a' }
  ];
  const BASE = { helmet: 60, armor: 120, gloves: 40, legs: 80, boots: 50, weapon: 90, shield: 70, cape: 60 };
  const NAMES = {
    leather: { helmet: 'Leather Cap', armor: 'Leather Jerkin', gloves: 'Leather Gloves', legs: 'Leather Trousers', boots: 'Leather Boots', weapon: "Hunter's Knife", shield: 'Wooden Buckler', cape: 'Traveler Cloak' },
    iron: { helmet: 'Iron Nasal Helm', armor: 'Chainmail', gloves: 'Iron Gauntlets', legs: 'Chain Leggings', boots: 'Iron-shod Boots', weapon: 'Iron Sword', shield: 'Iron Round Shield', cape: 'Ranger Cloak' },
    steel: { helmet: 'Steel Great Helm', armor: 'Steel Cuirass', gloves: 'Steel Gauntlets', legs: 'Steel Greaves', boots: 'Steel Sabatons', weapon: 'Steel Longsword', shield: 'Steel Heater Shield', cape: 'Soldier Cape' },
    knight: { helmet: 'Plumed Knight Helm', armor: 'Knight Plate & Tabard', gloves: 'Knight Gauntlets', legs: 'Knight Greaves', boots: 'Knight Sabatons', weapon: "Knight's Blade", shield: 'Crusader Shield', cape: 'Knight Mantle' },
    royal: { helmet: 'Crowned Helm', armor: 'Royal Gilded Plate', gloves: 'Royal Gauntlets', legs: 'Royal Greaves', boots: 'Royal Sabatons', weapon: 'Royal Greatsword', shield: 'Royal Aegis', cape: 'Royal Mantle' }
  };
  const SET_DISCOUNT = 0.85;
  const ITEMS = [];
  TIERS.forEach((t, ti) => SLOTS.forEach(s => ITEMS.push({
    id: t.id + '-' + s.id, tier: ti, tierId: t.id, slot: s.id, name: NAMES[t.id][s.id],
    price: Math.round(BASE[s.id] * t.mult / 5) * 5
  })));
  const item = id => ITEMS.find(x => x.id === id);
  const SETS = TIERS.map((t, ti) => ({ id: t.id, tier: ti, name: t.name + ' set', items: ITEMS.filter(x => x.tier === ti).map(x => x.id) }));

  const SKIN = '#e9b993', SKIN_D = '#c98f6c', HAIR = '#3b2a20', TUNIC = '#8c7a5e', TUNIC_D = '#6e5e46', PANTS = '#4e4339', SHOE = '#3a2a1e';
  const stroke = 'stroke="#2a1f18" stroke-width="1.3" stroke-linejoin="round"';

  // ---------- parts ----------
  function cape(P, t) {
    const trim = t >= 3 ? `<path d="M38 60 L22 176 L98 176 L82 60" fill="none" stroke="${P.tr}" stroke-width="2.5"/>` : '';
    return `<path d="M38 58 Q60 52 82 58 L98 178 Q60 184 22 178 Z" fill="${P.c}" ${stroke}/>
      <path d="M42 70 L32 172 M78 70 L88 172" stroke="rgba(0,0,0,.18)" stroke-width="3" fill="none"/>` + trim;
  }
  function baseLegs() {
    return `<path d="M45 106 H59 L58 170 H47 Z" fill="${PANTS}" ${stroke}/><path d="M61 106 H75 L73 170 H62 Z" fill="${PANTS}" ${stroke}/>`;
  }
  function legs(P, t) {
    if (t === 0) return `<path d="M44 106 H59 L58 162 H46 Z" fill="${P.m}" ${stroke}/><path d="M61 106 H76 L74 162 H62 Z" fill="${P.m}" ${stroke}/>
      <path d="M48 128 H56 M64 128 H72" stroke="${P.d}" stroke-width="2"/>`;
    if (t === 1) {
      const rings = [];
      for (let y = 112; y < 160; y += 6) rings.push(`M47 ${y} H57 M63 ${y} H73`);
      return `<path d="M44 106 H59 L58 162 H46 Z" fill="${P.m}" ${stroke}/><path d="M61 106 H76 L74 162 H62 Z" fill="${P.m}" ${stroke}/>
        <path d="${rings.join(' ')}" stroke="${P.d}" stroke-width="1.2" stroke-dasharray="2 1.5"/>`;
    }
    return `<path d="M44 106 H59 L58 162 H46 Z" fill="${P.m}" ${stroke}/><path d="M61 106 H76 L74 162 H62 Z" fill="${P.m}" ${stroke}/>
      <path d="M47 110 V158 M63 110 V158" stroke="${P.l}" stroke-width="2"/>
      <ellipse cx="52" cy="136" rx="7" ry="5" fill="${P.l}" ${stroke}/><ellipse cx="68" cy="136" rx="7" ry="5" fill="${P.l}" ${stroke}/>
      ${t >= 3 ? `<circle cx="52" cy="136" r="1.8" fill="${P.tr}"/><circle cx="68" cy="136" r="1.8" fill="${P.tr}"/>` : ''}`;
  }
  function baseBoots() {
    return `<path d="M46 166 H58 V176 H42 Q42 170 46 168 Z" fill="${SHOE}" ${stroke}/><path d="M62 166 H74 V168 Q78 170 78 176 H62 Z" fill="${SHOE}" ${stroke}/>`;
  }
  function boots(P, t) {
    const top = t === 0 ? 152 : 150;
    let s = `<path d="M45 ${top} H59 V177 H40 Q40 169 45 167 Z" fill="${P.m}" ${stroke}/><path d="M61 ${top} H75 V167 Q80 169 80 177 H61 Z" fill="${P.m}" ${stroke}/>`;
    if (t === 0) s += `<path d="M45 ${top + 4} H59 M61 ${top + 4} H75" stroke="${P.tr}" stroke-width="2"/>`;
    else if (t === 1) s += `<path d="M41 174 H59 M61 174 H79" stroke="${P.d}" stroke-width="2.5"/>`;
    else s += `<path d="M42 170 H58 M42 173.5 H58 M62 170 H78 M62 173.5 H78" stroke="${P.d}" stroke-width="1"/>` +
      (t >= 3 ? `<path d="M45 ${top + 2} H59 M61 ${top + 2} H75" stroke="${P.tr}" stroke-width="2"/>` : '');
    return s;
  }
  function baseBody() {
    return `<path d="M40 58 Q60 52 80 58 L77 110 H43 Z" fill="${TUNIC}" ${stroke}/>
      <path d="M43 100 H77" stroke="${TUNIC_D}" stroke-width="5"/>
      <rect x="56" y="50" width="8" height="8" fill="${SKIN_D}"/>`;
  }
  function armor(P, t) {
    if (t === 0) return `<path d="M40 58 Q60 52 80 58 L77 110 H43 Z" fill="${P.m}" ${stroke}/>
      <path d="M60 58 V108" stroke="${P.d}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <path d="M44 66 L76 66 M45 82 L75 82" stroke="${P.d}" stroke-width="1" stroke-dasharray="2 2"/>
      <path d="M43 100 H77" stroke="${P.tr}" stroke-width="5"/><rect x="57" y="97" width="6" height="6" fill="${P.d}"/>`;
    if (t === 1) {
      let rows = '';
      for (let y = 64; y < 108; y += 5) rows += `M43 ${y} H77 `;
      return `<path d="M40 58 Q60 52 80 58 L78 112 H42 Z" fill="${P.m}" ${stroke}/>
        <path d="${rows}" stroke="${P.d}" stroke-width="1.3" stroke-dasharray="2 1.6"/>
        <path d="M42 101 H78" stroke="${P.tr}" stroke-width="5"/><rect x="57" y="98" width="6" height="6" fill="${P.l}" ${stroke}/>`;
    }
    let s = `<path d="M40 58 Q60 52 80 58 L77 104 Q60 110 43 104 Z" fill="${P.m}" ${stroke}/>
      <path d="M60 58 V104" stroke="${P.l}" stroke-width="2.2"/>
      <path d="M46 64 Q60 72 74 64" fill="none" stroke="${P.l}" stroke-width="1.6"/>
      <path d="M43 104 H77 L78 112 H42 Z" fill="${P.d}" ${stroke}/>`;
    if (t >= 3) s += `<path d="M50 70 H70 L68 112 H52 Z" fill="${P.c}" ${stroke}/>
      <path d="M50 70 H70 L68 112 H52 Z" fill="none" stroke="${P.tr}" stroke-width="1.6"/>` +
      (t === 3 ? `<path d="M60 76 V100 M53 84 H67" stroke="${P.tr}" stroke-width="3"/>`
        : `<path d="M53 92 L53 84 L56.5 88 L60 82 L63.5 88 L67 84 L67 92 Z" fill="${P.m}" stroke="${P.d}" stroke-width=".8"/>`);
    return s;
  }
  function pauldrons(P, t) {
    if (t < 2) return '';
    return `<ellipse cx="39" cy="63" rx="10" ry="8" fill="${P.m}" ${stroke}/><ellipse cx="81" cy="63" rx="10" ry="8" fill="${P.m}" ${stroke}/>
      <path d="M31 66 Q39 60 47 66 M73 66 Q81 60 89 66" fill="none" stroke="${P.l}" stroke-width="1.5"/>
      ${t >= 3 ? `<path d="M30 63 Q39 54 48 63 M72 63 Q81 54 90 63" fill="none" stroke="${P.tr}" stroke-width="1.8"/>` : ''}`;
  }
  function arms(sleeve) {
    return `<path d="M41 60 L31 110" stroke="#2a1f18" stroke-width="13" stroke-linecap="round"/><path d="M41 60 L31 110" stroke="${sleeve}" stroke-width="10.4" stroke-linecap="round"/>
      <path d="M79 60 L89 110" stroke="#2a1f18" stroke-width="13" stroke-linecap="round"/><path d="M79 60 L89 110" stroke="${sleeve}" stroke-width="10.4" stroke-linecap="round"/>`;
  }
  function hands() {
    return `<circle cx="31" cy="114" r="6" fill="${SKIN}" ${stroke}/><circle cx="89" cy="114" r="6" fill="${SKIN}" ${stroke}/>`;
  }
  function gloves(P, t) {
    const g = (x) => `<path d="M${x - 7} 102 H${x + 7} L${x + 7} 117 Q${x} 123 ${x - 7} 117 Z" fill="${P.m}" ${stroke}/>` +
      (t >= 2 ? `<path d="M${x - 6} 108 H${x + 6} M${x - 6} 112 H${x + 6}" stroke="${P.d}" stroke-width="1"/>` : '') +
      `<path d="M${x - 8} 102 H${x + 8}" stroke="${t >= 3 ? P.tr : P.d}" stroke-width="3"/>`;
    return g(31) + g(89);
  }
  function head() {
    return `<circle cx="60" cy="36" r="15" fill="${SKIN}" ${stroke}/>
      <circle cx="54.5" cy="37" r="1.7" fill="#2a1f18"/><circle cx="65.5" cy="37" r="1.7" fill="#2a1f18"/>
      <path d="M56 44 Q60 46.5 64 44" fill="none" stroke="#7a4a3a" stroke-width="1.3" stroke-linecap="round"/>`;
  }
  function hair() {
    return `<path d="M45 35 Q45 19 60 19 Q75 19 75 35 Q71 27 63 27 Q58 30 50 28 Q47 31 45 35 Z" fill="${HAIR}" ${stroke}/>`;
  }
  function helmet(P, t) {
    if (t === 0) return `<path d="M44 34 Q44 18 60 18 Q76 18 76 34 L76 42 Q73 44 72 40 L72 32 H48 L48 40 Q47 44 44 42 Z" fill="${P.m}" ${stroke}/>
      <path d="M46 31 H74" stroke="${P.tr}" stroke-width="2"/>`;
    if (t === 1) return `<path d="M44 36 Q44 17 60 17 Q76 17 76 36 Z" fill="${P.m}" ${stroke}/>
      <path d="M43 35 H77" stroke="${P.d}" stroke-width="3.5"/><rect x="58" y="33" width="4" height="13" fill="${P.d}" ${stroke}/>
      <path d="M52 22 Q60 19 68 22" fill="none" stroke="${P.l}" stroke-width="1.6"/>`;
    let s = '';
    if (t === 3) s += `<path d="M60 18 Q54 2 66 0 Q74 6 66 12 Q63 15 62 18 Z" fill="${P.c}" ${stroke}/>`;
    s += `<path d="M44 52 L44 30 Q44 17 60 17 Q76 17 76 30 L76 52 Q60 56 44 52 Z" fill="${P.m}" ${stroke}/>
      <path d="M47 36 H57 M63 36 H73" stroke="#1d1713" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 22 V52" stroke="${P.l}" stroke-width="2"/>
      <circle cx="52" cy="45" r=".9" fill="${P.d}"/><circle cx="55" cy="47" r=".9" fill="${P.d}"/><circle cx="65" cy="47" r=".9" fill="${P.d}"/><circle cx="68" cy="45" r=".9" fill="${P.d}"/>`;
    if (t >= 3) s += `<path d="M44 30 H76" stroke="${P.tr}" stroke-width="2"/>`;
    if (t === 4) s += `<path d="M46 21 L46 11 L52 17 L56 7 L60 15 L64 7 L68 17 L74 11 L74 21 Z" fill="${P.m}" stroke="${P.d}" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="60" cy="18" r="2" fill="${P.tr}"/>`;
    return s;
  }
  function weapon(P, t) {
    // held in the viewer-left hand (31,114), blade up
    if (t === 0) return `<path d="M29 110 L25 82 L29 76 L33 82 Z" fill="#cfd5dc" ${stroke}/>
      <rect x="23" y="108" width="14" height="3.5" rx="1.5" fill="${P.d}" ${stroke}/>`;
    const blade = t >= 2 ? 66 : 56, top = 110 - blade;
    const metal = t === 4 ? '#f2f5f8' : '#d9dee4';
    let s = `<path d="M27.5 108 L27.5 ${top + 8} L31 ${top} L34.5 ${top + 8} L34.5 108 Z" fill="${metal}" ${stroke}/>
      <path d="M31 106 V${top + 6}" stroke="#a6aeb8" stroke-width="1"/>
      <rect x="${t >= 3 ? 18 : 20}" y="106" width="${t >= 3 ? 26 : 22}" height="4" rx="2" fill="${t >= 3 ? P.tr : P.d}" ${stroke}/>
      <rect x="28.5" y="110" width="5" height="12" fill="${t === 4 ? P.tr : '#4a3424'}" ${stroke}/>
      <circle cx="31" cy="124" r="3" fill="${t >= 3 ? P.tr : P.d}" ${stroke}/>`;
    if (t === 4) s += `<circle cx="31" cy="108" r="1.8" fill="#4fc3f7"/>`;
    return s;
  }
  function shield(P, t) {
    const cx = 92, cy = 116;
    if (t === 0) return `<circle cx="${cx}" cy="${cy}" r="19" fill="#a87443" ${stroke}/>
      <path d="M${cx - 8} ${cy - 17} V${cy + 17} M${cx + 8} ${cy - 17} V${cy + 17}" stroke="#7a522e" stroke-width="1.3"/>
      <circle cx="${cx}" cy="${cy}" r="19" fill="none" stroke="${P.d}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="#8a8f96" ${stroke}/>`;
    if (t === 1) return `<circle cx="${cx}" cy="${cy}" r="21" fill="${P.m}" ${stroke}/>
      <circle cx="${cx}" cy="${cy}" r="17" fill="none" stroke="${P.l}" stroke-width="1.5"/>
      <circle cx="${cx}" cy="${cy}" r="6" fill="${P.l}" ${stroke}/>
      <circle cx="${cx}" cy="${cy - 13}" r="1.3" fill="${P.d}"/><circle cx="${cx}" cy="${cy + 13}" r="1.3" fill="${P.d}"/><circle cx="${cx - 13}" cy="${cy}" r="1.3" fill="${P.d}"/><circle cx="${cx + 13}" cy="${cy}" r="1.3" fill="${P.d}"/>`;
    const path = `M${cx - 18} ${cy - 22} H${cx + 18} V${cy - 2} Q${cx + 18} ${cy + 18} ${cx} ${cy + 28} Q${cx - 18} ${cy + 18} ${cx - 18} ${cy - 2} Z`;
    let s = `<path d="${path}" fill="${t >= 3 ? P.c : P.m}" ${stroke}/>
      <path d="${path}" fill="none" stroke="${t >= 3 ? P.tr : P.l}" stroke-width="2.6"/>`;
    if (t === 2) s += `<path d="M${cx} ${cy - 20} V${cy + 24}" stroke="${P.l}" stroke-width="2"/>`;
    if (t === 3) s += `<path d="M${cx} ${cy - 16} V${cy + 18} M${cx - 12} ${cy - 3} H${cx + 12}" stroke="${P.l}" stroke-width="4.5"/>`;
    if (t === 4) s += `<path d="M${cx - 10} ${cy + 6} L${cx - 10} ${cy - 8} L${cx - 5} ${cy - 2} L${cx} ${cy - 12} L${cx + 5} ${cy - 2} L${cx + 10} ${cy - 8} L${cx + 10} ${cy + 6} Z" fill="${P.m}" stroke="${P.d}" stroke-width="1.2" stroke-linejoin="round"/>`;
    return s;
  }

  // equipped: { slot: itemId }
  function draw(equipped, opts) {
    opts = opts || {};
    const eq = {};
    Object.keys(equipped || {}).forEach(s => { const it = item(equipped[s]); if (it && it.slot === s) eq[s] = it; });
    const P = s => TIERS[eq[s].tier], T = s => eq[s].tier;
    const armorTier = eq.armor ? T('armor') : -1;
    const sleeve = eq.armor ? (armorTier >= 2 ? P('armor').d : armorTier === 1 ? P('armor').m : P('armor').d) : TUNIC_D;
    let g = '';
    if (!opts.noShadow) g += '<ellipse cx="60" cy="180" rx="34" ry="5" fill="rgba(0,0,0,.22)"/>';
    if (eq.cape) g += cape(P('cape'), T('cape'));
    g += baseLegs();
    if (eq.legs) g += legs(P('legs'), T('legs'));
    g += eq.boots ? boots(P('boots'), T('boots')) : baseBoots();
    g += arms(sleeve);
    g += baseBody();
    if (eq.armor) g += armor(P('armor'), T('armor')) + pauldrons(P('armor'), T('armor'));
    g += head();
    if (!eq.helmet || T('helmet') < 2) g += hair();
    if (eq.helmet) g += helmet(P('helmet'), T('helmet'));
    if (eq.weapon) g += weapon(P('weapon'), T('weapon'));
    g += eq.gloves ? gloves(P('gloves'), T('gloves')) : hands();
    if (eq.shield) g += shield(P('shield'), T('shield'));
    const h = opts.height || 190, w = Math.round(h * 120 / 190);
    return `<svg class="rpg-hero" width="${w}" height="${h}" viewBox="0 -2 120 190" aria-hidden="true">${g}</svg>`;
  }

  // Small picture of a single item (shop cards): only that piece, cropped to it.
  const CROP = { helmet: '38 -2 44 58', armor: '27 50 66 66', gloves: '20 97 22 30', legs: '40 104 40 62', boots: '36 148 48 32', weapon: '12 40 38 88', shield: '70 88 44 58', cape: '18 50 84 136' };
  const PART = { helmet, armor: (P, t) => armor(P, t) + pauldrons(P, t), gloves, legs, boots, weapon, shield, cape };
  function itemPicture(it, size) {
    const g = PART[it.slot](TIERS[it.tier], it.tier);
    const vb = it.slot === 'weapon' ? (it.tier >= 2 ? '10 30 42 98' : it.tier === 0 ? '12 72 38 46' : CROP.weapon) : CROP[it.slot];
    return `<svg class="rpg-item-pic" width="${size}" height="${size}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${g}</svg>`;
  }

  const coinSVG = (s) => `<svg class="rpg-coin" width="${s}" height="${s}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f2c94c" stroke="#a87a12" stroke-width="1.4"/><circle cx="10" cy="10" r="5.6" fill="none" stroke="#c99a26" stroke-width="1.2"/><path d="M10 6.6V13.4" stroke="#a87a12" stroke-width="1.6" stroke-linecap="round"/></svg>`;

  window.RPG = { SLOTS, TIERS, ITEMS, SETS, SET_DISCOUNT, item, draw, itemPicture, coinSVG };
})();
