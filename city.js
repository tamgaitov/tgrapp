// City mini-game: a small low-poly town you walk around in. Loaded on demand from the City button in the sidebar.
// Coins come from the app (window.TgrCity bridge in extras.js). Furniture and electronics shops sell items you place in your house.
import * as THREE from './vendor/three.module.min.js';
import { CATALOG, ITEM, WALLS, FLOORS, SHOP_TABS, HOME_SET } from './city-items.js';
import { createAudio } from './city-audio.js';
import { drawBoardSnap } from './city-board.js';
import { WEAR, WEAR_BY, SLOTS, DEFAULT_OUTFIT, buildChar, lookFrom, SKINS, EYES, EYE_COLORS, HAIRS, HAIR_COLORS, BEARDS } from './city-wear.js';
import { kitPut, loadKits, onKits, kitsLoaded, bake, nightMats } from './city-kits.js';
import { PLOTS, mountH, HOUSES, HOUSE, HOUSE_Z, MATS, MAT, MAT_TABS } from './city-build.js';
import { buildWorld, BUILDINGS, XMAX, GARAGE } from './city-world.js';
import { createAnim } from './city-anim.js';
import { makeFolk } from './city-folk.js';

const SHOPS = ['furniture', 'tech', 'cars', 'clothes', 'realty', 'build', 'barber', 'casino', 'tuning'];
const SOON = {};

const CSS = `
#city.app-open>:not(canvas){display:none!important}
#city{position:fixed;inset:0;z-index:10000;background:#a9d8f5;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#1c1c24}
#city canvas{display:block;width:100%;height:100%}
#city .c-top{position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;right:12px;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
#city .c-pill{pointer-events:auto;background:rgba(255,255,255,.93);border-radius:16px;padding:7px 14px;font-weight:700;font-size:16px;
  box-shadow:0 4px 14px rgba(0,0,0,.14);display:flex;align-items:center;gap:7px;border:none;color:inherit;font-family:inherit;cursor:pointer}
#city .c-pill svg{display:block}
#city .c-sp{flex:1}
#city .c-close{width:40px;height:40px;padding:0;justify-content:center;font-size:22px;line-height:1}
#city .c-tasks{position:absolute;top:calc(62px + env(safe-area-inset-top));right:12px;width:240px;background:rgba(255,255,255,.93);border-radius:14px;
  padding:10px 14px;box-shadow:0 4px 14px rgba(0,0,0,.14);font-size:13.5px;display:none}
#city .c-tasks.on{display:block}
#city .c-tasks b{display:block;margin-bottom:6px;font-size:14px}
#city .c-tasks div{padding:3px 0;border-top:1px solid #eee;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#city .c-tasks .c-empty{color:#888;border:none}
#city .c-joy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.28);
  border:3px solid rgba(255,255,255,.75);pointer-events:none;display:none}
#city .c-joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(255,255,255,.95);
  box-shadow:0 2px 8px rgba(0,0,0,.2)}
#city .c-joy.idle{display:block;left:96px;top:calc(100% - 110px - env(safe-area-inset-bottom));opacity:.7}
#city .c-act{position:absolute;right:24px;bottom:calc(32px + env(safe-area-inset-bottom));min-width:96px;height:96px;padding:0 18px;border-radius:48px;border:none;
  background:#4c8bf5;color:#fff;font-family:inherit;font-weight:700;font-size:15px;line-height:1.2;box-shadow:0 6px 18px rgba(0,0,0,.25);display:none;cursor:pointer}
#city .c-act.on{display:block}
#city .c-hint{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,30,.7);color:#fff;
  padding:8px 14px;border-radius:12px;font-size:13px;white-space:nowrap;pointer-events:none;transition:opacity .4s}
#city .c-cross{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.45);display:none;pointer-events:none}
#city.fp .c-cross{display:block}
#city .c-modal{position:absolute;inset:0;background:rgba(10,12,20,.45);display:none;align-items:center;justify-content:center;padding:20px}
#city .c-modal.on{display:flex}
#city .c-mb{display:flex;gap:8px}
#city .c-card .c-mb button.c-sec{background:#eef1f5;color:#1c1c24}
#city .c-card{background:#fff;border-radius:18px;padding:20px 22px;max-width:340px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.3)}
#city .c-card h3{margin:0 0 8px;font-size:19px}
#city .c-card p{margin:0 0 16px;color:#555;font-size:14.5px;line-height:1.45}
#city .c-card button{width:100%;height:44px;border:none;border-radius:12px;background:#4c8bf5;color:#fff;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer}
#city .c-pill{padding:7px 12px;font-size:15px}
#city .c-editb{display:none;background:#ffd43b}
#city .c-horn{position:absolute;right:136px;bottom:calc(44px + env(safe-area-inset-bottom));width:72px;height:72px;border-radius:50%;border:none;background:rgba(255,255,255,.92);font-family:inherit;font-weight:700;font-size:13px;color:#1c1c24;box-shadow:0 6px 18px rgba(0,0,0,.2);display:none;cursor:pointer}
#city.driving .c-horn{display:block}
#city .c-snd{width:40px;height:40px;padding:0;justify-content:center}
#city .c-speed{display:none;font-variant-numeric:tabular-nums}
#city.driving .c-speed{display:flex}
#city.inside .c-editb{display:flex}
#city.editing .c-joy,#city.editing .c-act,#city.editing .c-view{display:none!important}
#city .c-edit{position:absolute;left:0;right:0;bottom:0;background:rgba(255,255,255,.96);border-radius:18px 18px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.18);
  padding:10px 12px calc(10px + env(safe-area-inset-bottom));display:none;flex-direction:column;gap:8px}
#city.editing .c-edit{display:flex}
#city .c-sel{display:none;align-items:center;gap:8px}
#city .c-sel.on{display:flex}
#city .c-sel b{flex:1;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#city .c-sel button,#city .c-shop button{border:none;border-radius:10px;padding:8px 12px;background:#eef1f5;font-family:inherit;font-weight:700;font-size:14px;color:#1c1c24;cursor:pointer}
#city .c-sel button.c-pri{background:#4c8bf5;color:#fff}
#city .c-inv{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;min-height:86px;align-items:stretch;touch-action:pan-x}
#city .c-inv .c-empty{color:#777;font-size:13.5px;align-self:center;padding:0 4px}
#city .c-it{flex:none;width:78px;border:none;border-radius:12px;background:#f2f4f7;padding:4px;font-family:inherit;font-size:11.5px;font-weight:600;color:#333;cursor:pointer;position:relative}
#city .c-it img{width:70px;height:56px;object-fit:contain;display:block}
#city .c-it i{position:absolute;top:3px;right:5px;font-style:normal;background:#4c8bf5;color:#fff;border-radius:8px;padding:0 5px;font-size:11px}
#city .c-row{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#555;flex-wrap:wrap}
#city .c-sw{display:flex;gap:6px}
#city .c-sw button{width:26px;height:26px;border-radius:50%;border:2px solid rgba(0,0,0,.15);padding:0;cursor:pointer}
#city .c-sw button.on{border:3px solid #4c8bf5}
#city .c-shop{position:absolute;inset:0;background:rgba(10,12,20,.45);display:none;align-items:center;justify-content:center;padding:14px}
#city .c-shop.on{display:flex}
#city .c-shop-card{background:#fff;border-radius:18px;width:100%;max-width:760px;max-height:100%;display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.3);overflow:hidden}
#city .c-shop-h{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #eee}
#city .c-shop-h b{flex:1;font-size:19px}
#city .c-shop-h span{display:flex;align-items:center;gap:5px;font-weight:700}
#city .c-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:14px;overflow-y:auto;touch-action:pan-y}
#city .c-lookpv{grid-column:1/-1;align-items:center}#city .c-lookpv img{height:220px;width:auto}#city .c-gi.c-tunepv img{width:100%;height:auto;max-height:280px;object-fit:contain}
#city .c-sw{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:8px}#city .c-sw button{width:42px;height:42px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #ccd;cursor:pointer}#city .c-sw button.on{box-shadow:0 0 0 3px #2f6fd6}
#city .c-trow{grid-column:1/-1;display:flex;flex-direction:column;gap:6px}#city .c-trow>div{display:flex;flex-wrap:wrap;gap:6px}
#city .c-trow button{border:1px solid #d6d9e0;background:#fff;border-radius:14px;padding:7px 11px;font-weight:600;cursor:pointer}#city .c-trow button i{font-style:normal;color:#b8860b;font-weight:700}
#city .c-trow button.on{background:#2f6fd6;color:#fff;border-color:#2f6fd6}#city .c-trow button:disabled:not(.on){opacity:.45}#city .c-trow .c-swb{width:36px;height:36px;border-radius:50%;padding:0;border:3px solid #fff;box-shadow:0 0 0 1px #ccd}#city .c-trow .c-swb.on{box-shadow:0 0 0 3px #2f6fd6}
#city .c-casino{grid-column:1/-1;display:flex;flex-direction:column;gap:12px;align-items:center}
#city .c-bets{display:flex;gap:6px;align-items:center;font-weight:700}#city .c-bets button{border:1px solid #d6d9e0;background:#fff;border-radius:16px;padding:6px 12px;font-weight:700;cursor:pointer}#city .c-bets button.on{background:#c9a227;color:#fff;border-color:#c9a227}
#city .c-games{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}#city .c-game{border:1px solid #eceef2;border-radius:16px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px;width:250px;background:#1d1430;color:#fff}
#city .c-game small{color:#cbbfe0;text-align:center;font-size:11px}#city .c-reels{display:flex;gap:6px}#city .c-reels span{width:62px;height:72px;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;font:800 26px -apple-system,Segoe UI,Roboto,sans-serif}
#city .c-spin,#city .c-wb button{border:none;border-radius:12px;padding:10px 14px;font-weight:800;cursor:pointer;background:#c9a227;color:#1d1430}#city .c-wb{display:flex;gap:6px}#city .c-wb .r{background:#d32f2f;color:#fff}#city .c-wb .b{background:#000;color:#fff}#city .c-wb .g{background:#2e9e4f;color:#fff}
#city .c-res{min-height:22px;font-weight:700}
#city .c-gi{border:1px solid #eceef2;border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:4px}
#city .c-gi img{width:100%;height:100px;object-fit:contain;background:#f5f7fa;border-radius:10px}
#city .c-gi b{font-size:14px}
#city .c-gi small{color:#888;font-size:12px}
#city .c-gi .c-pr{display:flex;align-items:center;gap:4px;font-weight:700;font-size:14px}
#city .c-gi button{margin-top:4px;background:#4c8bf5;color:#fff}
#city .c-gi button:disabled{background:#d5d9df;color:#888;cursor:default}
#city.editing .c-hint{top:calc(64px + env(safe-area-inset-top));bottom:auto}
#city .c-toast{position:absolute;left:50%;top:calc(64px + env(safe-area-inset-top));transform:translateX(-50%);background:rgba(20,20,30,.85);color:#fff;padding:9px 16px;
  border-radius:12px;font-size:14px;font-weight:600;opacity:0;transition:opacity .3s;pointer-events:none;max-width:90%;text-align:center}
#city .c-toast.on{opacity:1}
#city .c-jump{position:absolute;right:36px;bottom:calc(140px + env(safe-area-inset-bottom));width:72px;height:72px;border-radius:50%;border:none;background:rgba(255,255,255,.85);font-family:inherit;font-weight:700;font-size:13px;color:#1c1c24;box-shadow:0 6px 18px rgba(0,0,0,.2);cursor:pointer;display:none}
#city.touch .c-jump{display:block}
#city .c-act2.on~.c-jump{bottom:calc(208px + env(safe-area-inset-bottom))}
#city.driving .c-jump,#city.editing .c-jump,#city.seated .c-jump{display:none!important}
#city .c-act small{display:block;font-size:11px;opacity:.75;font-weight:600}
#city .c-act2{position:absolute;right:24px;bottom:calc(140px + env(safe-area-inset-bottom));min-width:96px;height:56px;padding:0 18px;border-radius:28px;border:none;background:#3d3a8c;color:#fff;font-family:inherit;font-weight:700;font-size:15px;box-shadow:0 6px 18px rgba(0,0,0,.25);display:none;cursor:pointer}
#city .c-act2.on{display:block}
#city .c-clock{font-variant-numeric:tabular-nums}
#city .c-fade{position:absolute;inset:0;background:#05060c;opacity:0;pointer-events:none;transition:opacity .8s;display:flex;align-items:center;justify-content:center;color:#cfd6ff;font-weight:700;font-size:22px}
#city .c-fade.on{opacity:1}
#city .c-tabs{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
#city .c-tabs button{background:#eef1f5;color:#1c1c24}
#city .c-tabs button.on{background:#1c1c24;color:#fff}
#city .c-build{position:absolute;left:0;right:0;bottom:0;background:rgba(255,255,255,.96);border-radius:18px 18px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.18);
  padding:10px 12px calc(10px + env(safe-area-inset-bottom));display:none;flex-direction:column;gap:8px}
#city.building .c-build{display:flex}
#city.building .c-joy,#city.building .c-act,#city.building .c-act2,#city.building .c-view,#city.building .c-jump,#city.building .c-tasks{display:none!important}
#city.building .c-hint{top:calc(64px + env(safe-area-inset-top));bottom:auto}
#city .c-it.on{outline:3px solid #4c8bf5;background:#e8f0ff}
#city .c-it.none{opacity:.45}
#city .c-two{display:flex;gap:6px}
#city .c-two button{flex:1;padding:8px 4px}
#city .c-bsel{display:none;align-items:center;gap:8px}
#city .c-bsel.on{display:flex}
#city .c-bsel b{flex:1;font-size:15px}
#city .c-bsel button,#city .c-build .c-row button{border:none;border-radius:10px;padding:8px 12px;background:#eef1f5;font-family:inherit;font-weight:700;font-size:14px;color:#1c1c24;cursor:pointer}
#city .c-bsel button.c-pri,#city .c-build .c-row button.c-pri{background:#4c8bf5;color:#fff}
#city .c-phone{display:none}
#city .c-phone.on{display:flex}
#city .c-pill{white-space:nowrap}
#city .c-hint{max-width:92%;white-space:normal;text-align:center}
#city.touch .c-hint{max-width:min(92%,calc(100% - 330px))}
@media (max-width:620px){
  #city .c-top{gap:5px;left:8px;right:8px}
  #city .c-pill{padding:6px 9px;font-size:13.5px;gap:5px}
  #city .c-clock .ph,#city .c-view .vw,#city .c-phone .vw,#city .c-mapb .vw{display:none}
  #city .c-snd,#city .c-close{width:34px;height:34px;padding:0;flex:none}
  #city .c-top{flex-wrap:wrap;row-gap:6px} #city .c-sp{flex:0 0 100%;height:0} #city .c-close{position:absolute;right:0;top:0}
  #city .c-hint,#city.touch .c-hint{bottom:calc(230px + env(safe-area-inset-bottom));max-width:70%}
  #city .c-tasks{top:calc(98px + env(safe-area-inset-top))}
  #city .c-coins svg{width:16px;height:16px}
}
#city .c-mapw{position:absolute;inset:0;background:rgba(10,12,20,.45);display:none;align-items:center;justify-content:center;padding:14px}
#city .c-mapw.on{display:flex}
#city .c-mapc{background:#fff;border-radius:18px;width:100%;max-width:900px;max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.3)}
#city .c-mapc small{color:#888;flex:1}
#city .c-mapc button{border:none;border-radius:10px;padding:8px 12px;background:#eef1f5;font-family:inherit;font-weight:700;font-size:14px;cursor:pointer}
#city .c-mapc .c-shop-h{flex:none}
#city .c-maps{overflow-y:auto;min-height:0;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#city .c-mapc canvas{display:block;width:100%;touch-action:pan-y;cursor:pointer}
#city .c-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;color:#2b5a7a}
`;

const COIN = s => `<svg width="${s}" height="${s}" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#f2c94c" stroke="#a87a12" stroke-width="1.4"/><circle cx="10" cy="10" r="5.6" fill="none" stroke="#c99a26" stroke-width="1.2"/><path d="M10 6.6V13.4" stroke="#a87a12" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function open(api) {
  if (!document.getElementById('city-css')) { const st = document.createElement('style'); st.id = 'city-css'; st.textContent = CSS; document.head.appendChild(st); }
  const root = document.createElement('div'); root.id = 'city';
  root.innerHTML = `<div class="c-load">Loading city…</div>
    <div class="c-top"><div class="c-pill c-coins">${COIN(20)}<span>0</span></div><button class="c-pill c-clock" title="Time of day (tap to skip ahead)"></button><div class="c-pill c-speed"><span>0</span>&nbsp;km/h</div><div class="c-sp"></div>
      <button class="c-pill c-snd" aria-label="Sound"></button><button class="c-pill c-look" title="Switch to the new City">New look</button><button class="c-pill c-editb">Edit room</button><button class="c-pill c-view" title="Switch view (V)">1st<span class="vw"> person</span></button><button class="c-pill c-phone" title="Phone (P)"><svg width="16" height="18" viewBox="0 0 16 20" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="1" width="12" height="18" rx="2.5"/><path d="M6.5 16h3" stroke-linecap="round"/></svg><span class="vw">Phone</span></button><button class="c-pill c-mapb" title="Map (M)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2Z"/><path d="M9 4v14M15 6v14"/></svg><span class="vw">Map</span></button><button class="c-pill c-tbtn">ToDo</button><button class="c-pill c-close" aria-label="Close">×</button></div>
    <div class="c-tasks"></div>
    <div class="c-joy idle"><i></i></div>
    <button class="c-act"></button><button class="c-act2"></button><button class="c-horn">Horn</button><button class="c-jump">Jump</button>
    <div class="c-hint"></div><div class="c-cross"></div>
    <div class="c-modal"><div class="c-card"><h3></h3><p></p><div class="c-mb"></div></div></div>
    <div class="c-edit"><div class="c-sel"><b></b><button data-a="size" class="c-bopt"></button><button data-a="show" class="c-bopt"></button><button data-a="rot">Rotate</button><button data-a="away">Put away</button><button data-a="ok" class="c-pri">OK</button></div>
      <div class="c-inv"></div>
      <div class="c-row">Walls<div class="c-sw c-walls"></div>Floor<div class="c-sw c-floors"></div></div></div>
    <div class="c-build"><div class="c-bsel"><b></b><button data-b="rot">Rotate</button><button data-b="del">Remove</button><button data-b="ok" class="c-pri">OK</button></div>
      <div class="c-row"><div class="c-tabs c-btabs" style="flex:1"></div><button class="c-pri c-bdone">Done</button></div><div class="c-inv c-pal"></div></div>
    <div class="c-shop"><div class="c-shop-card"><div class="c-shop-h"><b></b><span></span><button class="c-shop-x">Close</button></div><div class="c-grid"></div></div></div>
    <div class="c-mapw"><div class="c-mapc"><div class="c-shop-h"><b>Map</b><small>Tap a place to go there</small><button class="c-mapx">Close</button></div><div class="c-maps"><canvas></canvas></div></div></div>
    <div class="c-toast"></div><div class="c-fade"></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const sfx = createAudio();
  const SPK = on => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9H8L13 5V19L8 15H4Z" fill="currentColor"/>${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
  const sndBtn = root.querySelector('.c-snd'); sndBtn.innerHTML = SPK(!sfx.muted());
  sndBtn.addEventListener('click', e => { e.stopPropagation(); sfx.resume(); sfx.setMuted(!sfx.muted()); sndBtn.innerHTML = SPK(!sfx.muted()); });
  const wake = () => sfx.resume();
  root.addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  sfx.resume();
  let hintT = 0;
  if (!touch) $('.c-joy').style.display = 'none'; else root.classList.add('touch');

  // ---------- renderer & scene ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  // picture quality steps down by itself on a slow phone: [pixels, shadow map]
  const QUAL = [[1, 2048], [0.85, 1536], [0.7, 1024], [0.55, 1024]], basePR = Math.min(devicePixelRatio || 1, touch ? 1.6 : 2);
  let quality = api.quality ?? 0; if (api.quality == null) try { quality = Math.min(QUAL.length - 1, +(localStorage.getItem('tgr_city_q') || 0)); } catch (e) {}
  renderer.setPixelRatio(basePR * QUAL[quality][0]);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  root.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfe6f5, 85, 230);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.3, 420);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xa39a80, 1.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.1);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(QUAL[quality][1]);
  Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 130 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  // the sky: deeper blue overhead, light at the horizon
  const skyU = { top: { value: new THREE.Color(0x5fa8dc) }, low: { value: new THREE.Color(0xcfe6f5) } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 12), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, pow(clamp(h * 1.5, 0., 1.), .65)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  const mats = new Map();
  const M = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85 })); return mats.get(c); };
  const solids = [];  // axis-aligned boxes the player can't walk through: [minX, minZ, maxX, maxZ]
  const circles = []; // round obstacles: [x, z, r]
  const floors = [];  // raised walkable surfaces: [minX, minZ, maxX, maxZ, topY]
  const flat = (w, d, x, z, top) => floors.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, top]);
  function box(w, h, d, c, x, y, z, p = scene, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = true; p.add(m); return m;
  }
  function cyl(rt, rb, h, c, x, y, z, seg = 8, p = scene) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c)); m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
  }
  function sign(text, bg, fg, w, h, x, y, z, p = scene) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
    const t = cv.getContext('2d'); t.fillStyle = bg; t.fillRect(0, 0, cv.width, cv.height);
    t.fillStyle = fg; t.font = `bold ${Math.round(cv.height * 0.55)}px -apple-system,Segoe UI,Roboto,sans-serif`;
    { const tw = t.measureText(text).width, room = cv.width * 0.92; if (tw > room) t.font = `bold ${Math.floor(cv.height * 0.55 * room / tw)}px -apple-system,Segoe UI,Roboto,sans-serif`; }
    t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText(text, cv.width / 2, cv.height * 0.54);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); p.add(m); return m;
  }

  // ---------- buildings ----------
  const glowC = new Map(), GL0 = c => { if (!glowC.has(c)) glowC.set(c, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 })); return glowC.get(c); };
  const m0 = (geo, mat, x, y, z, g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const H0 = { box: (w, hh, d, c, x, y, z, g) => box(w, hh, d, c, x, y, z, g), cyl: (rt, rb, hh, c, x, y, z, seg, g) => cyl(rt, rb, hh, c, x, y, z, seg || 8, g),
    cone: (r, hh, c, x, y, z, g, seg) => m0(new THREE.ConeGeometry(r, hh, seg || 7), M(c), x, y, z, g), ico: (r, c, x, y, z, g) => m0(new THREE.IcosahedronGeometry(r, 0), M(c), x, y, z, g),
    glow: (a, b, c2, col, x, y, z, seg, g) => m0(seg ? new THREE.CylinderGeometry(a, b, c2, seg) : new THREE.BoxGeometry(a, b, c2), GL0(col), x, y, z, g),
    glass: (w, hh, d, x, y, z, g) => box(w, hh, d, 0x9fd3ff, x, y, z, g) };
  const doors = [];
  const world = buildWorld({ scene, M, box, cyl, sign, solids, circles, floors, flat, doors });
  const { traffic, benchSeats, clouds, cloudMat, poolMat } = world;
  const hb = BUILDINGS.find(b => b.id === 'house'), hbX = hb.x + hb.dx, hbZ = hb.z + hb.d / 2 + 3.3;

  const cityW = { scene, solids, circles, doors, out: (x, z) => Math.abs(x) > XMAX - 1 || z > 68.5 || z < -238 };

  // ---------- player ----------
  const player = new THREE.Group(); scene.add(player);
  let rig = null, folk = null; const anim = createAnim();
  const PH = { box: (w, h, d, c, x, y, z, g) => box(w, h, d, c, x, y, z, g), cyl: (rt, rb, h, c, x, y, z, seg, g) => cyl(rt, rb, h, c, x, y, z, seg || 8, g),
    ico: (r, c, x, y, z, g) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), M(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; } };
  function dress(outfit) {
    player.traverse(o => { if (o.geometry) o.geometry.dispose(); }); player.clear();
    rig = buildChar(player, PH, outfit, state.look);
    // each moving part becomes one or two meshes
    const parts = Object.values(rig); for (const j of parts) if (j !== rig.root) j.userData.dyn = true;
    for (const j of parts) if (j !== rig.root) bake(j.inn);
  }
  player.position.set(hbX, 0, hbZ + 1); // start in front of the house
  let heading = Math.PI, walk = 0;

  // ---------- home (interior, a dollhouse room) ----------
  const RW = 18, RD = 12, RH = 3.2;
  const GLOW_EARLY = new THREE.MeshStandardMaterial({ color: 0xfff6dd, emissive: 0xfff6dd, emissiveIntensity: 0.8 });
  const homeScene = new THREE.Scene(); homeScene.background = new THREE.Color(0xcfe0ea);
  const homeHemi = new THREE.HemisphereLight(0xffffff, 0xb0a08c, 1.5); homeScene.add(homeHemi);
  const lamp = new THREE.DirectionalLight(0xfff4e0, 1.7); lamp.position.set(5, 12, 8); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048);
  Object.assign(lamp.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); lamp.shadow.bias = -0.0005; lamp.shadow.normalBias = 0.03; homeScene.add(lamp);
  let closed = false;
  const state = Object.assign({ inv: [], home: [], wall: 0, floor: 0 }, (api.state && api.state()) || {});
  state.inv = Array.isArray(state.inv) ? state.inv : []; state.home = Array.isArray(state.home) ? state.home : []; state.gear = Array.isArray(state.gear) ? state.gear : [];
  state.wardrobe = Array.isArray(state.wardrobe) ? state.wardrobe : [];
  state.look = lookFrom(state.look, state.outfit);
  state.outfit = { ...DEFAULT_OUTFIT, ...(state.outfit || {}) }; delete state.outfit.hair;
  dress(state.outfit);
  // kits (buildings, cars, trees, the mannequin hero) load in the background; then the hero and the shop pictures are redrawn
  loadKits(); onKits(() => setTimeout(() => { if (closed) return; dress(state.outfit); thumbs.clear(); if (shopOn) renderShop(); }, 0));
  upgrade();
  // older saves: the first house grew (your own furniture gets a place in it), and some plots moved
  function upgrade() {
    if ((state.v | 0) === 2) { unfurnish(); return; }
    if ((state.v | 0) > 2) return;
    const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const oldBoard = state.home.find(e => e.id === 'board'), pool = state.home.filter(e => e.id !== 'board').map(e => e.id).concat(state.inv);
    state.home = [{ u: 'b0', id: 'board', ...(oldBoard || {}), x: 1.35, z: -5.7, r: 0, s: 3 }];
    for (const e of state.home.slice(1)) pool.push(e.id);
    for (const [it, x, z, r] of HOME_SET) { const i = pool.indexOf(it); if (i < 0) continue; pool.splice(i, 1); state.home.push({ u: id(), id: it, x, z, r }); }
    state.inv = pool;
    for (const h of Object.values(state.homes || {})) for (const e of h.home || []) { if (Math.abs(e.x) > 4.5) e.x += Math.sign(e.x) * 2; if (Math.abs(e.z) > 3) e.z += Math.sign(e.z); }
    const known = new Set(PLOTS.map(p => p.id)), pls = state.plots && typeof state.plots === 'object' ? state.plots : {};
    for (const k of Object.keys(pls)) if (!known.has(k)) { const d = pls[k], need = d.house && HOUSE[d.house] ? HOUSE[d.house].need : 0; delete pls[k];
      const to = PLOTS.find(p => !pls[p.id] && !p.ready && p.w >= need) || PLOTS.find(p => !pls[p.id] && p.w >= need); if (!to) continue;
      pls[to.id] = d; if (state.homes && state.homes[k]) { state.homes[to.id] = state.homes[k]; delete state.homes[k]; }
      for (const e of d.build || []) { e.x = Math.max(-to.w / 2 + 1, Math.min(to.w / 2 - 1, e.x)); e.z = Math.max(-to.d / 2 + 1, Math.min(to.d / 2 - 1, e.z)); } }
    state.pos = null; state.v = 3;
  }
  // version 2 filled the house with free furniture: take that away again, keep what was bought before it and since
  function unfurnish() {
    const had = ['bed1', 'desk', 'officechair', 'lamp', 'kitchen', 'wardrobe', 'rug', 'plant'];
    for (const [it, x, z] of HOME_SET) {
      const h = had.indexOf(it); if (h >= 0) { had.splice(h, 1); continue; }
      let i = state.home.findIndex(e => e.id === it && Math.abs(e.x - x) < 0.6 && Math.abs(e.z - z) < 0.6);   // still where it was put
      if (i < 0) { const k = state.inv.indexOf(it); if (k >= 0) { state.inv.splice(k, 1); continue; } i = state.home.findIndex(e => e.id === it); }
      if (i >= 0) state.home.splice(i, 1);
    }
    state.pos = null; state.v = 3;
  }
  let saveT = 0, dirty = false;
  const flush = () => { clearTimeout(saveT); if (dirty && api.save) api.save(JSON.parse(JSON.stringify(state))); dirty = false; };
  const persist = () => { dirty = true; clearTimeout(saveT); saveT = setTimeout(flush, 600); };
  let cur = state, homeKey = 'main';   // which house you are in: your first house, or one on a plot (state.homes[plotId])
  const wallMat = new THREE.MeshStandardMaterial({ color: WALLS[state.wall] || WALLS[0], flatShading: true, roughness: 0.95 });
  // floorboards: grey planks in a picture, tinted by the floor colour you picked; tiles for the kitchen and the bathroom
  const drawn = (w, h, f, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
  const plankTex = drawn(512, 256, c => { let q = 5; const rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (let r = 0; r < 4; r++) { let x = -rn() * 200; while (x < 512) { const w = 150 + rn() * 130, v = 218 + Math.floor(rn() * 34); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, r * 64, w, 64); c.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 0; k < 4; k++) c.fillRect(x, r * 64 + rn() * 62, w, 1.5); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, r * 64, 2, 64); x += w; } c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, r * 64, 512, 2); } }, 4.5, 6);
  const tileTex = (a, b, rx, ry) => drawn(128, 128, c => { c.fillStyle = a; c.fillRect(0, 0, 128, 128); c.fillStyle = b; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (const q of [0, 64]) { c.strokeRect(q, 0, 64, 128); c.strokeRect(0, q, 128, 64); } }, rx, ry);
  const floorMat = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.75 });
  const paint = () => { wallMat.color.set(WALLS[cur.wall] || WALLS[0]); floorMat.color.set(FLOORS[cur.floor] || FLOORS[0]); };
  paint();
  const slab = (w, hh, d, x, y, z, mat, p = homeScene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  slab(RW + 0.4, 0.2, RD + 0.4, 0, -0.1, 0, floorMat);
  slab(RW + 0.4, RH, 0.2, 0, RH / 2, -RD / 2 - 0.1, wallMat);
  slab(0.2, RH, RD, -RW / 2 - 0.1, RH / 2, 0, wallMat); slab(0.2, RH, RD, RW / 2 + 0.1, RH / 2, 0, wallMat);
  const frontWall = new THREE.Group(); homeScene.add(frontWall);
  slab(RW / 2 - 0.8, RH, 0.2, -RW / 4 - 0.6, RH / 2, RD / 2 + 0.1, wallMat, frontWall); slab(RW / 2 - 0.8, RH, 0.2, RW / 4 + 0.6, RH / 2, RD / 2 + 0.1, wallMat, frontWall);
  slab(2, RH - 2.4, 0.2, 0, (RH + 2.4) / 2, RD / 2 + 0.1, wallMat, frontWall);
  // ceiling (first person only): soft white, a cornice around the walls and a pendant lamp hanging from a ceiling rose
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0xf3f0ea, emissive: 0x8e8a82, roughness: 1, flatShading: true });
  slab(RW + 0.4, 0.15, RD + 0.4, 0, RH + 0.075, 0, ceilMat, frontWall).castShadow = false;
  for (const [w, d, x, z] of [[RW, 0.14, 0, -RD / 2 + 0.07], [RW, 0.14, 0, RD / 2 - 0.07], [0.14, RD, -RW / 2 + 0.07, 0], [0.14, RD, RW / 2 - 0.07, 0]]) slab(w, 0.12, d, x, RH - 0.06, z, ceilMat, frontWall).castShadow = false;
  { const L = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.set(0, y, 0); frontWall.add(m); return m; };
    L(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 20), ceilMat, RH - 0.025);
    L(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), M(0x333333), RH - 0.2);
    L(new THREE.CylinderGeometry(0.1, 0.42, 0.32, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2f3a45, side: THREE.DoubleSide, flatShading: true }), RH - 0.5);
    L(new THREE.SphereGeometry(0.1, 12, 8), GLOW_EARLY, RH - 0.6); }
  // rooms of the first house: a bedroom, a bathroom and a kitchen corner. The other houses are one open room.
  const roomsG = new THREE.Group(), openG = new THREE.Group(), wallsLow = new THREE.Group(), wallsFull = new THREE.Group(); homeScene.add(roomsG, openG); roomsG.add(wallsLow, wallsFull);
  const PART = [[-3, -RD / 2, -1.1], [4.4, -RD / 2, -1.5]];
  for (const [x, z0, z1] of PART) { const L = z1 - z0, c = (z0 + z1) / 2;
    slab(0.16, 1.15, L, x, 0.575, c, wallMat, wallsLow); box(0.22, 0.06, L + 0.04, 0xffffff, x, 1.18, c, wallsLow, false);
    slab(0.16, RH, L, x, RH / 2, c, wallMat, wallsFull); box(0.24, RH, 0.12, 0xffffff, x, RH / 2, z1, wallsFull, false); box(0.2, 0.12, L, 0xffffff, x, 0.06, c, roomsG, false); }
  const tiles = (x0, x1, z0, z1, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.006, (z0 + z1) / 2); m.receiveShadow = true; roomsG.add(m); box(0.06, 0.02, z1 - z0, 0xb9a98e, x0, 0.01, (z0 + z1) / 2, roomsG, false); };
  tiles(4.48, 9, -6, -1.4, tileTex('#dfeaee', '#b9d3dc', 4.6, 4.6)); tiles(6.3, 9, -1.4, 6, tileTex('#efe9dd', '#d6cbb6', 2.7, 7.4));
  box(2.6, 0.02, 0.06, 0xb9a98e, 7.65, 0.012, -1.4, roomsG, false);
  // windows: frame, glass, a cross and a sill. wall: 'b' back, 'l' left, 'r' right
  const windowAt = (g, wall, at, w = 2, hh = 1.4, y = 1.75) => { const q = new THREE.Group(); q.position.set(wall === 'b' ? at : wall === 'l' ? -RW / 2 : RW / 2, y, wall === 'b' ? -RD / 2 : at); q.rotation.y = wall === 'b' ? 0 : wall === 'l' ? Math.PI / 2 : -Math.PI / 2; g.add(q);
    box(w + 0.2, hh + 0.2, 0.06, 0xffffff, 0, 0, 0.02, q, false); box(w, hh, 0.06, 0x9fd4ff, 0, 0, 0.03, q, false); box(0.07, hh, 0.08, 0xffffff, 0, 0, 0.035, q, false); box(w, 0.07, 0.08, 0xffffff, 0, hh * 0.18, 0.035, q, false); box(w + 0.4, 0.08, 0.26, 0xffffff, 0, -hh / 2 - 0.12, 0.12, q, false); };
  M(0x9fd4ff).userData.keep = true;
  windowAt(roomsG, 'b', -6.2, 1.9); windowAt(roomsG, 'b', 8.1, 1.1, 0.9, 2.05); windowAt(roomsG, 'r', 0.95, 1.5, 1.05, 1.95); windowAt(roomsG, 'l', 0.1, 1.6);
  windowAt(openG, 'b', -5, 2.6); windowAt(openG, 'b', 5, 2.6); windowAt(openG, 'l', 1, 2.2); windowAt(openG, 'r', 1, 2.2);
  bake(openG); wallMat.userData.keep = true; for (const q of [wallsLow, wallsFull]) q.userData.dyn = true; bake(wallsLow); bake(wallsFull); bake(roomsG);
  box(RW, 0.12, 0.04, 0xffffff, 0, 0.06, -RD / 2 + 0.02, homeScene, false);
  box(0.04, 0.12, RD, 0xffffff, -RW / 2 + 0.02, 0.06, 0, homeScene, false); box(0.04, 0.12, RD, 0xffffff, RW / 2 - 0.02, 0.06, 0, homeScene, false);
  box(1.6, 0.02, 0.9, 0x8d6e63, 0, 0.01, RD / 2 - 0.6, homeScene, false);
  const exitRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.75, 28), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85 }));
  exitRing.rotation.x = -Math.PI / 2; exitRing.position.set(0, 0.03, RD / 2 - 0.7); homeScene.add(exitRing);
  const homeW = { scene: homeScene, solids: [], circles: [], doors: [{ b: { id: 'exit', name: 'Street' }, x: 0, z: RD / 2 - 0.7, ring: exitRing }],
    out: (x, z) => Math.abs(x) > RW / 2 - 0.45 || z < -RD / 2 + 0.45 || z > RD / 2 - 0.3 };
  homeW.room = true;
  const partSolids = PART.map(([x, z0, z1]) => [x - 0.08, z0, x + 0.08, z1]);

  let casWheel = null, casMode = null;
  const WHEEL = Array.from({ length: 15 }, (_, i) => i === 0 ? 'g' : i % 2 ? 'r' : 'b');
  // ---------- casino hall: walk in, play at a slot machine or at the wheel table ----------
  const CW = 16, CD = 11, CH = 4;
  const casScene = new THREE.Scene(); casScene.background = new THREE.Color(0x120a1e);
  casScene.add(new THREE.HemisphereLight(0xffe6c0, 0x6a4a80, 2.1));
  { const l = new THREE.DirectionalLight(0xffe2b0, 1.3); l.position.set(3, 12, 8); l.castShadow = true; l.shadow.mapSize.set(1024, 1024);
    Object.assign(l.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); casScene.add(l); }
  const casFront = new THREE.Group(); casScene.add(casFront);
  const casSolids = [], casSeats = [], casDoors = [];
  { const S = casScene, gold = 0xc9a227;
    box(CW + 0.4, 0.2, CD + 0.4, 0x6a1736, 0, -0.1, 0, S, false);
    for (let x = -CW / 2 + 1; x < CW / 2; x += 2) for (let z = -CD / 2 + 1; z < CD / 2; z += 2) { const t = box(0.45, 0.01, 0.45, gold, x, 0.006, z, S, false); t.rotation.y = Math.PI / 4; }
    box(CW + 0.4, CH, 0.2, 0x2a1840, 0, CH / 2, -CD / 2 - 0.1, S); box(0.2, CH, CD, 0x2a1840, -CW / 2 - 0.1, CH / 2, 0, S); box(0.2, CH, CD, 0x2a1840, CW / 2 + 0.1, CH / 2, 0, S);
    box(CW, 0.12, 0.05, gold, 0, 1.1, -CD / 2 + 0.03, S, false); box(CW, 0.12, 0.05, gold, 0, CH - 0.35, -CD / 2 + 0.03, S, false);
    for (const sx of [-1, 1]) { box(0.05, 0.12, CD, gold, sx * (CW / 2 - 0.03), 1.1, 0, S, false); box(0.05, 0.12, CD, gold, sx * (CW / 2 - 0.03), CH - 0.35, 0, S, false); }
    sign('CASINO', '#2a1840', '#ffd54a', 5, 0.9, 0, CH - 0.95, -CD / 2 + 0.06, S);
    for (let i = -2.2; i <= 2.2; i += 0.55) H0.glow(0.16, 0.16, 0.06, Math.round(i / 0.55) % 2 ? 0xffd54a : 0xff4fa3, i, CH - 0.35, -CD / 2 + 0.1, 0, S);
    // front wall with a doorway, ceiling and chandelier: only drawn in first person, like at home
    box(7, CH, 0.2, 0x2a1840, -4.5, CH / 2, CD / 2 + 0.1, casFront); box(7, CH, 0.2, 0x2a1840, 4.5, CH / 2, CD / 2 + 0.1, casFront); box(2, CH - 2.6, 0.2, 0x2a1840, 0, (CH + 2.6) / 2, CD / 2 + 0.1, casFront);
    box(CW + 0.4, 0.15, CD + 0.4, 0x1d1030, 0, CH + 0.075, 0, casFront, false);
    for (const [x, z] of [[-4, 0], [4, 0]]) { cyl(0.02, 0.02, 0.6, gold, x, CH - 0.3, z, 6, casFront); cyl(0.7, 0.4, 0.35, gold, x, CH - 0.75, z, 12, casFront); H0.glow(0.5, 0.5, 0.2, 0xfff1c0, x, CH - 0.98, z, 12, casFront); }
    // slot machines along the back wall
    const slot = (x, col) => { const z = -CD / 2 + 0.55;
      box(1.15, 0.3, 0.85, 0x1d1030, x, 0.15, z, S); box(1.1, 1.6, 0.8, col, x, 1.1, z, S);
      box(0.95, 0.5, 0.06, 0x111111, x, 1.35, z + 0.41, S, false); H0.glow(0.8, 0.38, 0.04, 0xfff6dd, x, 1.35, z + 0.44, 0, S);
      for (let k = -1; k <= 1; k++) H0.glow(0.18, 0.28, 0.03, [0xe53935, 0xf2b705, 0x2f6fd6][k + 1], x + k * 0.25, 1.35, z + 0.47, 0, S);
      box(1.1, 0.12, 0.35, 0x2a1840, x, 0.95, z + 0.5, S, false); H0.glow(1.1, 0.35, 0.8, 0xffd54a, x, 2.08, z, 0, S);
      cyl(0.03, 0.03, 0.5, 0xbbbbbb, x + 0.62, 1.45, z + 0.1, 6, S); H0.glow(0.09, 0.09, 0.09, 0xe53935, x + 0.62, 1.73, z + 0.1, 0, S);
      casSolids.push([x - 0.6, -CD / 2, x + 0.75, z + 0.7]);
      casDoors.push({ b: { id: 'cslots', name: 'Play slots', play: 1 }, x, z: z + 1.35 }); };
    [-6.6, -4.9, -3.2, 3.2, 4.9, 6.6].forEach((x, i) => slot(x, [0x7b1fa2, 0xc62828, 0x1565c0][i % 3]));
    // wheel table in the middle
    { const tx = 0, tz = -0.6;
      box(3.6, 0.85, 2, 0x4e2a12, tx, 0.43, tz, S); box(3.4, 0.06, 1.8, 0x1f7a3a, tx, 0.88, tz, S, false);
      box(3.8, 0.1, 2.2, 0x6d3a1a, tx, 0.86, tz, S, false);
      const cvw = document.createElement('canvas'); cvw.width = cvw.height = 256; drawWheel(cvw, 0);
      const tex = new THREE.CanvasTexture(cvw); tex.colorSpace = THREE.SRGBColorSpace;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.12, 32), [M(gold), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), M(gold)]);
      disc.position.set(tx - 0.8, 0.97, tz); S.add(disc); casWheel = disc;
      for (let k = 0; k < 3; k++) { box(0.4, 0.04, 0.6, [0xd32f2f, 0x2e9e4f, 0x1d1f24][k], tx + 0.6 + k * 0.45, 0.92, tz, S, false); }
      for (const [cx, cz] of [[0.9, 0.35], [1.5, 0.3]]) { cyl(0.08, 0.08, 0.05, 0xffffff, tx + cx, 0.94, tz + cz, 12, S); cyl(0.08, 0.08, 0.05, 0xe53935, tx + cx, 0.99, tz + cz, 12, S); }
      casSolids.push([tx - 1.9, tz - 1.1, tx + 1.9, tz + 1.1]);
      casDoors.push({ b: { id: 'cwheel', name: 'Spin the wheel', play: 1 }, x: tx, z: tz + 1.9 }); }
    // bar along the right wall with stools you can sit on
    { const bx = CW / 2 - 1.1;
      box(0.9, 1.1, 5, 0x3a1f10, bx, 0.55, 1.4, S); box(1.1, 0.08, 5.2, gold, bx, 1.14, 1.4, S, false);
      box(0.4, 2, 5, 0x24132e, CW / 2 - 0.2, 1.6, 1.4, S); for (let k = 0; k < 2; k++) box(0.45, 0.05, 5, 0x6d3a1a, CW / 2 - 0.25, 1.5 + k * 0.6, 1.4, S, false);
      for (let z = -0.8; z <= 3.6; z += 0.4) for (let k = 0; k < 2; k++) cyl(0.06, 0.06, 0.35, [0x2e7d32, 0x8d6e63, 0xb71c1c, 0xf2b705][Math.floor(z * 5 + k) & 3], CW / 2 - 0.28, 1.7 + k * 0.6, z, 6, S);
      casSolids.push([bx - 0.5, -1.2, CW / 2, 4]);
      for (const z of [0, 1.4, 2.8]) { cyl(0.05, 0.05, 0.75, 0x888888, bx - 1, 0.38, z, 6, S); cyl(0.26, 0.26, 0.1, 0xb71c1c, bx - 1, 0.78, z, 12, S); casSeats.push({ x: bx - 1, z, y: 0.84, hd: Math.PI / 2, name: 'Bar stool' }); } }
    // velvet ropes and plants by the door
    for (const sx of [-1, 1]) { cyl(0.05, 0.05, 1, gold, sx * 1.4, 0.5, CD / 2 - 1.6, 8, S); H0.ico(0.08, gold, sx * 1.4, 1.02, CD / 2 - 1.6, S);
      cyl(0.35, 0.28, 0.6, 0x3a1f10, sx * (CW / 2 - 0.7), 0.3, CD / 2 - 0.8, 10, S); H0.ico(0.6, 0x2e7d32, sx * (CW / 2 - 0.7), 1.05, CD / 2 - 0.8, S);
      casSolids.push([sx * (CW / 2 - 0.7) - 0.4, CD / 2 - 1.2, sx * (CW / 2 - 0.7) + 0.4, CD / 2 - 0.4]); }
    casDoors.push({ b: { id: 'exit', name: 'Street' }, x: 0, z: CD / 2 - 0.7 });
    for (const d of casDoors) { const r = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.55, 24), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85 }));
      r.rotation.x = -Math.PI / 2; r.position.set(d.x, 0.03, d.z); S.add(r); d.ring = r; } }
  const casW = { scene: casScene, solids: casSolids, circles: [], doors: casDoors, room: true, rw: CW, rd: CD,
    out: (x, z) => Math.abs(x) > CW / 2 - 0.45 || z < -CD / 2 + 0.45 || z > CD / 2 - 0.3 };

  // whiteboards: each shows one of your boards from the app (or all open tasks), drawn like the app's Board view
  const BSIZE = [0.6, 0.8, 1, 1.3], BNAME = ['S', 'M', 'L', 'XL'];
  const boardTexs = new Map();
  function snapFor(ctx) {
    if (ctx === 'all') { const f = api.mainFolder && api.mainFolder(), sn = f && api.boardSnap && api.boardSnap(f); if (sn) return sn; const ts = api.tasks(12); return { name: 'ToDo', cards: ts.map((t, i) => ({ id: 't' + i, x: (i % 3) * 240, y: Math.floor(i / 3) * 100, text: t })) }; }
    return (api.boardSnap && api.boardSnap(ctx)) || null;
  }
  // drawn again only when something on the board changed, so it costs nothing while you walk around
  function redrawBoard(ctx, o) {
    let snap = null; try { snap = snapFor(ctx); } catch (e) { console.error(e); }
    if (!snap) { if (o.sig) return; snap = { cards: [] }; }   // nothing came back: what is drawn stays
    const sig = JSON.stringify(snap); if (sig === o.sig) return; o.sig = sig;
    const draw = () => { if (closed || o.sig !== sig) return; drawBoardSnap(o.cv, snap, { empty: ctx === 'all' ? 'All done. Nice!' : 'Empty board', again: () => { clearTimeout(o.t); o.t = setTimeout(draw, 60); } }); o.tex.needsUpdate = true; };
    draw();
  }
  function texFor(key, w, h, dark) {
    if (!boardTexs.has(key)) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const o = { cv, tex, mat: new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), sig: null, dark, ctx: dark ? 'all' : key };
      o.mat.userData.keep = true; boardTexs.set(key, o); redrawBoard(o.ctx, o);
    }
    return boardTexs.get(key).mat;
  }
  const refreshBoards = () => { for (const o of boardTexs.values()) redrawBoard(o.ctx, o); };
  const boardCtx = e => (e && e.ctx) || 'all';
  const glowMats = new Map();
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35, roughness: 0.1 });
  const GLOW = c => { if (!glowMats.has(c)) glowMats.set(c, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.7, roughness: 0.5 })); return glowMats.get(c); };
  const mesh = (geo, mat, x, y, z, g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const paneMats = [[0xcfe9f7, 0.2], [0x4a6070, 0.55], [0x1f262d, 0.78], [0x0b0d10, 0.92]].map(([c, o]) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.1, metalness: 0.2, depthWrite: false }));
  const H = {
    box: (w, hh, d, c, x, y, z, g, cast = true) => box(w, hh, d, c, x, y, z, g, cast),
    cyl: (rt, rb, hh, c, x, y, z, seg, g) => cyl(rt, rb, hh, c, x, y, z, seg || 8, g),
    glow: (a, b, c2, col, x, y, z, seg, g) => mesh(seg ? new THREE.CylinderGeometry(a, b, c2, seg) : new THREE.BoxGeometry(a, b, c2), GLOW(col), x, y, z, g),
    ico: (r, c, x, y, z, g) => mesh(new THREE.IcosahedronGeometry(r, 0), M(c), x, y, z, g),
    cone: (r, hh, c, x, y, z, g, seg) => mesh(new THREE.ConeGeometry(r, hh, seg || 7), M(c), x, y, z, g),
    pane: (w, hh, d, x, y, z, g, lv) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), paneMats[lv || 0] || paneMats[0]); m.position.set(x, y, z); g.add(m); return m; },
    art: (w, hh, n, x, y, z, g) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), artMat(n)); m.position.set(x, y, z); g.add(m); return m; },
    glass: (w, hh, d, x, y, z, g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), glassMat); m.position.set(x, y, z); g.add(m); return m; },
    board: (w, hh, x, y, z, g) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), texFor(boardCtx(g.userData.e), 1536, 1020)); m.position.set(x, y, z); g.add(m); return m; },
    screen: (w, hh, x, y, z, g) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), texFor('#screen', 768, 480, true)); m.position.set(x, y, z); g.add(m); return m; }
  };
  // painted pictures: 0 sunset sea, 1 mountains, 2 abstract, 3 night city, 4 cat, 5 wave, 6 a film on the big TV, 7 arcade game
  const artMats = new Map();
  function artMat(n) {
    if (artMats.has(n)) return artMats.get(n);
    const c = document.createElement('canvas'), W2 = c.width = 256, H2 = c.height = n === 2 || n === 4 ? 320 : 150, t = c.getContext('2d');
    const sky2 = (...cs) => { const g = t.createLinearGradient(0, 0, 0, H2); cs.forEach((q, i) => g.addColorStop(i / (cs.length - 1), q)); t.fillStyle = g; t.fillRect(0, 0, W2, H2); };
    const poly = (col, pts) => { t.fillStyle = col; t.beginPath(); pts.forEach(([x, y]) => t.lineTo(x * W2, y * H2)); t.fill(); }, disc = (col, x, y, r) => { t.fillStyle = col; t.beginPath(); t.arc(x * W2, y * H2, r, 0, 7); t.fill(); };
    if (n === 0) { sky2('#4a4f8c', '#e0726a', '#ffc37a'); disc('#fff0c4', 0.62, 0.58, 20); t.fillStyle = '#2d5a7d'; t.fillRect(0, H2 * 0.62, W2, H2); t.fillStyle = 'rgba(255,225,170,.7)'; for (let i = 0; i < 9; i++) t.fillRect(W2 * 0.62 - 26 + i * 2.5, H2 * 0.65 + i * 6, 52 - i * 5, 2.5); poly('#23384c', [[0, 0.62], [0.16, 0.5], [0.34, 0.62]]); }
    if (n === 1) { sky2('#8cc4e8', '#e6f2f5'); poly('#7f93ab', [[0, 0.75], [0.2, 0.25], [0.42, 0.75]]); poly('#5f7690', [[0.2, 0.8], [0.52, 0.12], [0.86, 0.8]]); poly('#ffffff', [[0.44, 0.28], [0.52, 0.12], [0.61, 0.29], [0.55, 0.25], [0.5, 0.31]]); poly('#8398ae', [[0.6, 0.8], [0.85, 0.32], [1.1, 0.8]]); t.fillStyle = '#5c8a4c'; t.fillRect(0, H2 * 0.75, W2, H2); for (let i = 0; i < 14; i++) poly('#3f6b3b', [[i / 13 - 0.04, 0.88], [i / 13, 0.62 + (i % 3) * 0.05], [i / 13 + 0.04, 0.88]]); }
    if (n === 2) { t.fillStyle = '#efe6d6'; t.fillRect(0, 0, W2, H2); disc('#d9674a', 0.36, 0.3, 58); disc('#2f4858', 0.66, 0.5, 72); poly('#e9b44c', [[0.1, 0.95], [0.45, 0.45], [0.7, 0.95]]); t.strokeStyle = '#2b2b2b'; t.lineWidth = 5; t.beginPath(); t.moveTo(30, 210); t.bezierCurveTo(90, 90, 160, 280, 230, 70); t.stroke(); }
    if (n === 3) { sky2('#101632', '#3a2f66', '#b0567a'); for (let i = 0; i < 40; i++) disc('rgba(255,255,255,.7)', (i * 0.377) % 1, (i * 0.213) % 0.45, 0.9); for (let i = 0; i < 13; i++) { const h = 34 + (i * 37) % 70; t.fillStyle = i % 2 ? '#171a30' : '#20243f'; t.fillRect(i * 20 - 2, H2 - h, 21, h); t.fillStyle = '#ffd877'; for (let y = H2 - h + 6; y < H2 - 6; y += 9) for (let q = 0; q < 3; q++) if ((i * 7 + y * 3 + q * 5) % 4 < 2) t.fillRect(i * 20 + 2 + q * 6, y, 3, 4); } }
    if (n === 4) { t.fillStyle = '#7fa8a0'; t.fillRect(0, 0, W2, H2); poly('#e08a3c', [[0.2, 0.2], [0.3, 0.42], [0.45, 0.32]]); poly('#e08a3c', [[0.8, 0.2], [0.7, 0.42], [0.55, 0.32]]); disc('#e08a3c', 0.5, 0.5, 78); t.fillStyle = '#e08a3c'; t.fillRect(50, 210, 156, 120); disc('#fff3e0', 0.5, 0.6, 34); for (const x of [0.37, 0.63]) { disc('#fff', x, 0.45, 15); disc('#1c1c1c', x, 0.45, 9); } disc('#d9606a', 0.5, 0.55, 7); }
    if (n === 5) { sky2('#f3e4c4', '#e9cf9f'); disc('#d9543e', 0.76, 0.3, 24); poly('#24527a', [[0, 1], [0, 0.55], [0.18, 0.2], [0.42, 0.12], [0.58, 0.34], [0.5, 0.42], [0.4, 0.36], [0.44, 0.68], [0.7, 0.85], [1, 0.74], [1, 1]]); poly('#f4f4ee', [[0.18, 0.2], [0.42, 0.12], [0.58, 0.34], [0.5, 0.42], [0.46, 0.27], [0.32, 0.22]]); poly('#3f7ca8', [[0, 1], [0.3, 0.8], [0.62, 0.95], [1, 0.84], [1, 1]]); }
    if (n === 6) { sky2('#0f2c4a', '#1f6f8b', '#f0a96a'); disc('#ffe9b8', 0.3, 0.62, 18); poly('#132233', [[0, 1], [0, 0.7], [0.25, 0.8], [0.5, 0.62], [0.75, 0.78], [1, 0.6], [1, 1]]); t.fillStyle = 'rgba(0,0,0,.45)'; t.fillRect(12, H2 - 18, W2 - 24, 4); t.fillStyle = '#e53935'; t.fillRect(12, H2 - 18, 90, 4); }
    if (n === 7) { t.fillStyle = '#0a0a18'; t.fillRect(0, 0, W2, H2); const px = ['#39ff14', '#ff3d81', '#29d3ff']; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { t.fillStyle = px[r]; t.fillRect(26 + i * 30, 18 + r * 24, 16, 8); t.fillRect(30 + i * 30, 13 + r * 24, 8, 16); } t.fillStyle = '#fff'; t.fillRect(118, 128, 22, 7); t.fillRect(126, 121, 6, 8); t.fillStyle = '#ffd21f'; t.fillRect(128, 98, 3, 10); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const m = n >= 6 ? new THREE.MeshBasicMaterial({ map: tx }) : new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }); artMats.set(n, m); return m;
  }
  const itemsG = new THREE.Group(); homeScene.add(itemsG);
  const scaleOf = e => e.id === 'board' ? BSIZE[e.s ?? 2] || 1 : 1;
  const dims = e => { const it = ITEM[e.id], k = scaleOf(e); return e.r % 2 ? [it.d * k, it.w * k] : [it.w * k, it.d * k]; };
  function makeItem(e) {
    const it = ITEM[e.id]; if (!it) return null;
    const g = new THREE.Group(); g.userData.e = e; it.build(g, H); if (kitsLoaded()) bake(g); g.scale.setScalar(scaleOf(e)); itemsG.add(g); setPos(g, e.x, e.z); return g;
  }
  // small things (computers) stand on desks and tables
  function surfaceAt(x, z, skip) {
    let best = 0;
    for (const o of itemsG.children) {
      if (o === skip) continue; const oe = o.userData.e, oi = ITEM[oe.id]; if (!oi.surf) continue;
      const [w, d] = dims(oe); if (Math.abs(x - oe.x) <= w / 2 && Math.abs(z - oe.z) <= d / 2) best = Math.max(best, oi.surf);
    }
    return best;
  }
  const snap = v => Math.round(v * 4) / 4;
  function setPos(g, x, z) {
    const e = g.userData.e, it = ITEM[e.id];
    if (it.wall) { // hangs on the nearest wall and faces the room
      const D = [[z + RD / 2, 0], [x + RW / 2, 1], [RW / 2 - x, 3]].sort((a, b) => a[0] - b[0]); e.r = D[0][1];
      const hw = it.w / 2, q = e.r ? RD / 2 : RW / 2, t = Math.max(-q + hw, Math.min(q - hw, Math.round((e.r ? z : x) * 20) / 20));
      e.x = e.r === 0 ? t : (e.r === 1 ? -1 : 1) * (RW / 2 - it.d / 2 - 0.01); e.z = e.r === 0 ? -RD / 2 + it.d / 2 + 0.01 : t; e.y = it.wall;
    } else {
      const [w, d] = dims(e);
      e.x = Math.max(-RW / 2 + w / 2, Math.min(RW / 2 - w / 2, it.top ? Math.round(x * 20) / 20 : snap(x)));
      e.z = Math.max(-RD / 2 + d / 2, Math.min(RD / 2 - d / 2, it.top ? Math.round(z * 20) / 20 : snap(z)));
      e.y = it.top ? surfaceAt(e.x, e.z, g) : 0;
    }
    g.position.set(e.x, e.y + (it.walk ? (e.x * 7 + e.z * 3) % 1 * 0.004 : 0), e.z); g.rotation.y = e.r * Math.PI / 2;
  }
  function rebuildSolids() {
    homeW.solids = itemsG.children.filter(g => { const e = g.userData.e, it = ITEM[e.id]; return !it.walk && !(it.top && e.y > 0) && !it.wall; }).map(g => { const e = g.userData.e, [w, d] = dims(e); return [e.x - w / 2, e.z - d / 2, e.x + w / 2, e.z + d / 2]; });
    if (homeKey === 'main') homeW.solids.push(...partSolids);
  }
  const syncHome = () => { cur.home = itemsG.children.map(g => g.userData.e); };
  function loadHome(key) {
    for (const g of [...itemsG.children]) { itemsG.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    homeKey = key;
    if (key === 'main') cur = state;
    else { state.homes = state.homes || {}; cur = state.homes[key] = state.homes[key] || { home: [], wall: 0, floor: 0 }; }
    cur.home = Array.isArray(cur.home) ? cur.home : [];
    cur.home.forEach(makeItem); itemsG.children.forEach(g => { if (ITEM[g.userData.e.id].top) setPos(g, g.userData.e.x, g.userData.e.z); });
    syncHome(); rebuildSolids(); paint(); roomsG.visible = key === 'main'; openG.visible = key !== 'main';
  }
  loadHome('main');
  onKits(() => setTimeout(() => { if (!closed) { itemsG.children.forEach(g => bake(g)); for (const p of pets) bake(p.g); } }, 0));

  // pets wander around your first house: walk to a free spot, sit a while, come over to you now and then
  const pets = [];
  function addPet(id) {
    if (!ITEM[id] || pets.some(p => p.id === id)) return;
    const g = new THREE.Group(); ITEM[id].build(g, H); g.scale.setScalar(1.35); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const p = { id, g, x: -3 + pets.length * 2, z: 1, tx: 0, tz: 0, wait: 1, tail: g.getObjectByName('tail'), ph: Math.random() * 6 };
    g.position.set(p.x, 0, p.z); homeScene.add(g); pets.push(p);
  }
  (state.pets || []).forEach(addPet);
  const petFree = (x, z) => Math.abs(x) < RW / 2 - 0.6 && z > -RD / 2 + 0.6 && z < RD / 2 - 0.6 && !homeW.solids.some(([a, b, c, d]) => x > a - 0.35 && x < c + 0.35 && z > b - 0.35 && z < d + 0.35);
  function petStep(dt) {
    const show = homeKey === 'main'; for (const p of pets) p.g.visible = show; if (!show) return;
    for (const p of pets) {
      p.ph += dt; if (p.tail) p.tail.rotation.z = Math.sin(p.ph * (p.id === 'dog' ? 9 : 3)) * 0.35;
      if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) {
        if (W === homeW && Math.random() < 0.35) { const a = Math.random() * 6.28; p.tx = player.position.x + Math.sin(a) * 1.1; p.tz = player.position.z + Math.cos(a) * 1.1; }
        else { p.tx = (Math.random() - 0.5) * (RW - 2); p.tz = (Math.random() - 0.5) * (RD - 2); }
        if (!petFree(p.tx, p.tz)) p.wait = 0.3; } continue; }
      const dx = p.tx - p.x, dz = p.tz - p.z, dd = Math.hypot(dx, dz), sp = p.id === 'dog' ? 1.6 : 1.1;
      if (dd < 0.15) { p.wait = 2 + Math.random() * 5; p.g.position.y = 0; continue; }
      const nx = p.x + dx / dd * sp * dt, nz = p.z + dz / dd * sp * dt;
      if (!petFree(nx, nz)) { p.wait = 0.5; continue; }
      p.x = nx; p.z = nz; p.g.position.set(p.x, Math.abs(Math.sin(p.ph * 12)) * 0.03, p.z);
      const th = Math.atan2(dx, dz); let dr = th - p.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.g.rotation.y += dr * Math.min(1, dt * 8);
    }
  }

  // shop thumbnails: each item rendered once on a small offscreen renderer
  // shop pictures are drawn a few at a time, so opening a shop with a hundred things doesn't freeze the game
  let thumbR = null, thumbN = 0; const thumbs = new Map(), thumbQ = [];
  function thumb(it) {
    if (thumbs.has(it.id)) return `src="${thumbs.get(it.id)}"`;
    const k = 't' + ++thumbN; if (!thumbQ.length) setTimeout(runThumbs, 0); thumbQ.push([k, it]);
    return `src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-th="${k}"`;
  }
  function runThumbs() {
    const t0 = performance.now();
    while (thumbQ.length && !closed && performance.now() - t0 < 14) { const [k, it] = thumbQ.shift(), im = root.querySelector(`[data-th="${k}"]`); if (im) { im.src = thumbOf(it); im.removeAttribute('data-th'); } }
    if (thumbQ.length && !closed) setTimeout(runThumbs, 8);
  }
  function thumbOf(it) {
    if (thumbs.has(it.id)) return thumbs.get(it.id);
    try {
      if (!thumbR) { thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setPixelRatio(1); thumbR.outputColorSpace = THREE.SRGBColorSpace; }
      const TW = it.big ? 520 : 200, TH = it.big ? 300 : 160; thumbR.setSize(TW, TH, false);
      const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.5)); const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(3, 6, 5); s.add(dl);
      const g = new THREE.Group(); it.build(g, H); s.add(g);
      const bb = new THREE.Box3().setFromObject(g); if (it.focus) { bb.min.y = Math.max(bb.min.y, it.focus); bb.min.x = Math.max(bb.min.x, -0.42); bb.max.x = Math.min(bb.max.x, 0.42); }
      const c = bb.getCenter(new THREE.Vector3()), r = bb.getSize(new THREE.Vector3()).length() * 0.5;
      const cam = new THREE.PerspectiveCamera(30, TW / TH, 0.05, 60);
      cam.position.copy(c).add((it.who ? new THREE.Vector3(0.42, 0.24, 1) : new THREE.Vector3(0.6, 0.55, 0.85)).normalize().multiplyScalar(r / Math.sin(15 * Math.PI / 180) * (it.big ? 0.82 : it.who ? 0.86 : 0.95))); cam.lookAt(c);
      thumbR.render(s, cam); const url = thumbR.domElement.toDataURL('image/png');
      g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      thumbs.set(it.id, url); return url;
    } catch (err) { return ''; }
  }

  // ---------- time of day ----------
  // game clock in minutes (0..1440), runs 30 game minutes per real minute; tap the clock to skip to the next part of the day
  if (typeof state.clock !== 'number') { const d = new Date(); state.clock = d.getHours() * 60 + d.getMinutes(); }
  const RATE = 0.5;
  const KEYS_SKY = [[0, 0x131a38], [4.2, 0x18204a], [5.2, 0x5a5c94], [6.2, 0xf6bf9a], [7.6, 0xcfe6f5], [17.4, 0xd6e8f2], [19, 0xf8b07c], [20.1, 0x6a4f8a], [21.2, 0x1d2549], [24, 0x131a38]];
  const KEYS_TOP = [[0, 0x060a1c], [4.2, 0x0a1130], [5.2, 0x2b3568], [6.2, 0x6f8fc0], [7.6, 0x5aa5de], [17.4, 0x5a9fd6], [19, 0x5b6ea8], [20.1, 0x2a2a5c], [21.2, 0x0b112c], [24, 0x060a1c]];
  const cA = new THREE.Color(), cB = new THREE.Color(), skyC = new THREE.Color();
  const keyed = (keysArr, h, out) => {
    for (let i = 0; i < keysArr.length - 1; i++) { const [h0, c0] = keysArr[i], [h1, c1] = keysArr[i + 1];
      if (h >= h0 && h <= h1) return out.copy(cA.set(c0)).lerp(cB.set(c1), (h - h0) / (h1 - h0)); }
    return out.set(keysArr[0][1]);
  };
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const winMats = [M(0xbfe0f7), M(0x9fd3ff)], lampMat = world.lampHead, headMat = M(0xfff6c0), homeWin = M(0x9fd4ff);
  for (const m of [...winMats, lampMat, headMat]) m.emissive = new THREE.Color(0xffd27a);
  lampMat.emissive.set(0xfff0b0); headMat.emissive.set(0xfff6c0);
  const homeBg = new THREE.Color(), dayBg = new THREE.Color(0xcfe0ea), nightBg = new THREE.Color(0x1a2036);
  // stars and moon
  const starGeo = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 500; i++) { const u = Math.random() * Math.PI * 2, v = Math.random() * 0.45 + 0.08; sp.push(Math.cos(u) * Math.cos(v) * 180, Math.sin(v) * 180, Math.sin(u) * Math.cos(v) * 180); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat); scene.add(stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf4f1de, fog: false, transparent: true, opacity: 0 })); scene.add(moon);
  let night = 0;
  const PHASES = [[360, 'Morning'], [660, 'Day'], [1080, 'Evening'], [1320, 'Night']];
  const phaseOf = m => m >= 1320 || m < 360 ? 'Night' : m >= 1080 ? 'Evening' : m >= 660 ? 'Day' : 'Morning';
  const ICON_SUN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e8a500" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="#ffc83d"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
  const ICON_MOON = '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="#7d86d9"/></svg>';
  let clockTxt = '';
  function applyTime() {
    const h = state.clock / 60;
    keyed(KEYS_SKY, h, skyC); skyU.low.value.copy(skyC); scene.fog.color.copy(skyC); keyed(KEYS_TOP, h, skyU.top.value);
    const a = (h - 5.4) / 14.2 * Math.PI, elev = Math.sin(a);       // sun above the horizon between 5:24 and 19:36
    const day = sm(-0.08, 0.3, elev); night = 1 - sm(-0.15, 0.12, elev);
    hemi.intensity = 1.15 + 0.35 * day; hemi.color.setRGB(0.5 + 0.5 * day, 0.58 + 0.42 * day, 0.95 + 0.05 * day);
    hemi.groundColor.set(0xa39a80).multiplyScalar(0.5 + 0.5 * day);
    const up = elev > -0.05;
    sun.userData.dir = up ? [-Math.cos(a) * 40, Math.max(8, elev * 44), 24] : [Math.cos(a) * 40, Math.max(10, -elev * 40), -14];
    sun.intensity = up ? 0.3 + 2.1 * sm(0, 0.35, elev) : 0.85;
    sun.color.set(up ? 0xfff2dd : 0x9fb2ff); if (up && elev < 0.35) sun.color.lerp(cA.set(0xffa66b), 1 - elev / 0.35);
    for (const m of winMats) m.emissiveIntensity = night * 0.9;
    lampMat.emissiveIntensity = night * 1.6; headMat.emissiveIntensity = night * 1.4;
    poolMat.opacity = night * 0.55; world.pools.visible = night > 0.02; for (const m of nightMats) m.emissiveIntensity = night * 0.85;
    cloudMat.color.setRGB(0.25 + 0.75 * day, 0.27 + 0.73 * day, 0.4 + 0.6 * day);
    starMat.opacity = night; moon.material.opacity = night; moon.visible = stars.visible = night > 0.02;
    for (const m of glowMats.values()) m.emissiveIntensity = 0.7 + night * 0.8;
    homeBg.copy(dayBg).lerp(nightBg, night); homeScene.background = homeBg;
    homeHemi.intensity = 1.5 - night * 0.4; lamp.intensity = 1.7 - night * 0.5;
    homeWin.color.set(0x9fd4ff).lerp(cA.set(0x1c2550), night);
    const mm = Math.floor(state.clock), t = String(Math.floor(mm / 60)).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0');
    const txt = (phaseOf(mm) === 'Night' ? ICON_MOON : ICON_SUN) + `<span><span class="ph">${phaseOf(mm)} </span>${t}</span>`;
    if (txt !== clockTxt) { clockTxt = txt; $('.c-clock').innerHTML = txt; }
  }
  let lastPhase = phaseOf(state.clock);
  function tickTime(dt) {
    state.clock = (state.clock + dt * RATE) % 1440;
    const ph = phaseOf(state.clock); if (ph !== lastPhase) { lastPhase = ph; persist(); }
    applyTime();
  }
  function setClock(m) { state.clock = m % 1440; lastPhase = phaseOf(state.clock); applyTime(); persist(); }
  $('.c-clock').addEventListener('click', e => {
    e.stopPropagation(); const m = state.clock;
    const next = PHASES.find(([s]) => s > m + 1) || PHASES[0]; setClock(next[0]); toast(next[1]);
  });

  // ---------- input ----------
  const PITCH = 0.62;
  let gy = 0, pvx = 0, pvz = 0; // smoothed ground height under the player, and the walking speed
  let W = cityW, editing = false, shopOn = false, drive = null, nearVeh = null, lastTh = 0;
  let building = null, bsel = null, bdrag = null, btool = null, btab = 'walls', bzoom = 1, lastR = 0;
  const keys = {};
  const onKey = e => {
    if (away || e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const down = e.type === 'keydown';
    keys[e.code] = down;
    if (down && !e.repeat && e.code === 'KeyF' && modalOn && !sleeping) { // F also closes whatever is open
      if ($('.c-mapw').classList.contains('on')) closeMap(); else if (shopOn) closeShop(); else hideModal(); return; }
    if (down && !e.repeat && (e.code === 'KeyF' || e.code === 'Enter') && !modalOn && !editing) doAct();
    if (down && !e.repeat && e.code === 'KeyE' && !modalOn && !editing) { if ($('.c-act2').classList.contains('on')) doAct2(); else doAct(); }
    if (down && !e.repeat && e.code === 'KeyZ' && seated && seated.lie && !modalOn) sleep();
    if (down && !e.repeat && e.code === 'KeyM' && !modalOn) openMap();
    if (down && e.code === 'Escape' && $('.c-mapw').classList.contains('on')) { closeMap(); return; }
    if (down && !e.repeat && e.code === 'KeyP' && !modalOn && !editing && $('.c-phone').classList.contains('on')) usePhone();
    if (down && e.code === 'Space' && !drive && !modalOn && !editing) jump();
    if (down && e.code === 'KeyV' && !modalOn && !editing) setView(!fp);
    if (down && e.code === 'KeyH' && drive) sfx.horn();
    if (down && (e.code === 'KeyR') && editing && sel) rotateSel();
    if (down && building && bsel && (e.code === 'KeyR' || e.code === 'Delete' || e.code === 'Backspace')) $(e.code === 'KeyR' ? '[data-b=rot]' : '[data-b=del]').click();
    if (down && (e.code === 'Delete' || e.code === 'Backspace') && editing && sel) awaySel();
    if (down && e.code === 'Escape') {
      if (shopOn) closeShop(); else if (modalOn) hideModal(); else if (editing) setEdit(false); else if (building) setBuild(null);
      else if (performance.now() - unlockedAt > 300 && !document.pointerLockElement) close();
    }
    if (/Arrow|Space/.test(e.code)) e.preventDefault();
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  const joy = $('.c-joy'), knob = joy.querySelector('i');
  let joyId = null, jx = 0, jy = 0, jox = 0, joy0 = 0;
  const pinch = new Map(); let pinchD = 0;
  const cv = renderer.domElement;
  // first-person view: yaw/pitch of the camera; look with mouse (pointer lock or drag) or by dragging the right side on touch
  let orbitId = null, orbX = 0, orbY = 0, camYaw = 0, camPitch = 0.62;
  let fp = false, yaw = 0, pitch = -0.08, lookId = null, lookX = 0, lookY = 0, unlockedAt = 0;
  const turn = (dx, dy, k) => { yaw -= dx * k; pitch = Math.max(-1.1, Math.min(0.9, pitch - dy * k)); };
  const onLockMove = e => { if (document.pointerLockElement === cv && Math.abs(e.movementX) < 200 && Math.abs(e.movementY) < 200) turn(e.movementX, e.movementY, 0.0025); };
  const onLockChange = () => { if (document.pointerLockElement !== cv) unlockedAt = performance.now(); };
  document.addEventListener('mousemove', onLockMove);
  document.addEventListener('pointerlockchange', onLockChange);
  function setView(on) {
    fp = on; root.classList.toggle('fp', fp); player.visible = !fp; first = true;
    $('.c-view').innerHTML = fp ? '3rd<span class="vw"> person</span>' : '1st<span class="vw"> person</span>';
    if (fp) { yaw = drive ? drive.th - Math.PI / 2 : heading + Math.PI; pitch = -0.08; lastTh = drive ? drive.th : 0; }
    else if (document.pointerLockElement === cv) document.exitPointerLock();
    hint();
  }
  $('.c-view').addEventListener('click', e => { e.stopPropagation(); setView(!fp); });

  // edit mode: tap furniture to select it, drag it along the floor
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
  const aim = e => { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); };
  const floorAt = e => { aim(e); return ray.ray.intersectPlane(floorPlane, hitP) ? hitP.clone() : null; };
  const yPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const floorAtY = (e, y) => { aim(e); yPlane.constant = -y; return ray.ray.intersectPlane(yPlane, hitP) ? hitP.clone() : null; };
  let sel = null, drag = null;
  const selMark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffc300, transparent: true, opacity: 0.65, depthWrite: false }));
  selMark.rotation.x = -Math.PI / 2; selMark.position.y = 0.05;
  function select(g) {
    sel = g; selMark.removeFromParent();
    if (g) { const it = ITEM[g.userData.e.id], k = g.scale.x; selMark.scale.set(it.w + 0.3 / k, it.d + 0.3 / k, 1); selMark.position.y = 0.05 / k; g.add(selMark); $('.c-sel b').textContent = it.name; }
    $('.c-sel').classList.toggle('on', !!g);
    const isB = !!g && g.userData.e.id === 'board';
    root.querySelectorAll('.c-bopt').forEach(b => { b.style.display = isB ? '' : 'none'; });
    if (isB) { const e = g.userData.e, list = boardChoices(); $('[data-a=size]').textContent = 'Size ' + BNAME[e.s ?? 2];
      $('[data-a=show]').textContent = 'Shows: ' + ((list.find(b => b.ctx === boardCtx(e)) || list[0]).name); }
  }
  function editDown(e) {
    aim(e);
    const hit = ray.intersectObjects(itemsG.children, true).find(h => h.object !== selMark);
    if (!hit) { select(null); return; }
    let o = hit.object; while (o.parent !== itemsG) o = o.parent;
    select(o);
    const f = floorAt(e);
    if (f) {
      const oe = o.userData.e, [w, d] = dims(oe);
      const riders = ITEM[oe.id].surf ? itemsG.children.filter(r => r !== o && ITEM[r.userData.e.id].top && r.userData.e.y > 0 && Math.abs(r.userData.e.x - oe.x) <= w / 2 && Math.abs(r.userData.e.z - oe.z) <= d / 2).map(r => [r, r.userData.e.x - oe.x, r.userData.e.z - oe.z]) : [];
      drag = { id: e.pointerId, ox: o.position.x - f.x, oz: o.position.z - f.z, riders }; try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }
  function rotateSel() { if (!sel) return; const e = sel.userData.e; if (ITEM[e.id].wall) { const c = { 0: [RW / 2, 0], 3: [-RW / 2, 0], 1: [0, -RD / 2] }[e.r] || [0, -RD / 2]; setPos(sel, c[0], c[1]); } else { e.r = (e.r + 1) % 4; setPos(sel, e.x, e.z); } persist(); }
  function awaySel() {
    if (!sel) return; const g = sel; select(null);
    state.inv.push(g.userData.e.id); itemsG.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    syncHome(); renderInv(); persist();
  }
  // nearest spot to the middle of the room where the new item doesn't overlap anything solid (rugs go anywhere)
  function freeSpot(g) {
    const it = ITEM[g.userData.e.id]; if (it.walk) return [0, 0.5];
    if (it.wall) { const on = itemsG.children.filter(o => o !== g && ITEM[o.userData.e.id].wall).map(o => o.userData.e); for (let x = 0; x < RW / 2 - 1; x += 0.5) for (const sx of [x, -x]) if (!on.some(e => e.r === 0 && Math.abs(e.x - sx) < (ITEM[e.id].w + it.w) / 2)) return [sx, -RD / 2]; return [0, -RD / 2]; }
    if (it.top) { // the middle of a free desk or table
      for (const o of [...itemsG.children].sort((a, b) => ITEM[b.userData.e.id].w - ITEM[a.userData.e.id].w)) { const oe = o.userData.e; if (o === g || !ITEM[oe.id].surf) continue;
        if (!itemsG.children.some(r => r !== g && ITEM[r.userData.e.id].top && r.userData.e.y > 0 && Math.abs(r.userData.e.x - oe.x) < 0.5 && Math.abs(r.userData.e.z - oe.z) < 0.4)) return [oe.x, oe.z]; }
    }
    const boxes = itemsG.children.filter(o => o !== g && !ITEM[o.userData.e.id].walk && !ITEM[o.userData.e.id].wall).map(o => { const e = o.userData.e, [w, d] = dims(e); return [e.x - w / 2, e.z - d / 2, e.x + w / 2, e.z + d / 2]; }).concat(homeKey === 'main' ? partSolids : []);
    const cands = [];
    for (let x = -RW / 2 + it.w / 2; x <= RW / 2 - it.w / 2; x += 0.5) for (let z = -RD / 2 + it.d / 2; z <= RD / 2 - it.d / 2 - 1.6; z += 0.5) cands.push([x, z]);
    cands.sort((a, b) => Math.hypot(a[0], a[1] - 0.5) - Math.hypot(b[0], b[1] - 0.5));
    const m = 0.2;
    return cands.find(([x, z]) => !boxes.some(([a, b, c, d]) => x + it.w / 2 + m > a && x - it.w / 2 - m < c && z + it.d / 2 + m > b && z - it.d / 2 - m < d)) || [0, 0.5];
  }
  function placeFromInv(id) {
    const i = state.inv.indexOf(id); if (i < 0) return;
    state.inv.splice(i, 1);
    const g = makeItem({ u: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), id, x: 0, z: 0, r: 0 });
    const [fx, fz] = freeSpot(g); setPos(g, fx, fz); select(g); syncHome(); renderInv(); persist();
  }
  $('.c-sel').addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'rot') rotateSel(); else if (a === 'away') awaySel(); else if (a === 'ok') select(null);
    else if ((a === 'size' || a === 'show') && sel) {
      const en = sel.userData.e;
      if (a === 'size') en.s = ((en.s ?? 2) + 1) % BSIZE.length;
      else { const list = boardChoices(), i = list.findIndex(b => b.ctx === boardCtx(en)); en.ctx = list[(i + 1) % list.length].ctx; }
      const old = sel; select(null); itemsG.remove(old); old.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      const n = makeItem(en); setPos(n, en.x, en.z); select(n); syncHome(); rebuildSolids(); persist();
    } });
  const boardChoices = () => [{ ctx: 'all', name: 'Main folder' }, ...((api.boards && api.boards()) || [])];
  function renderInv() {
    const counts = {}; state.inv.forEach(id => { if (ITEM[id]) counts[id] = (counts[id] || 0) + 1; });
    const ids = Object.keys(counts), box = $('.c-inv');
    box.innerHTML = ids.length ? '' : '<div class="c-empty">No items in storage. Buy furniture in the Furniture store, electronics in Electronics, then place them here.</div>';
    ids.forEach(id => {
      const b = document.createElement('button'); b.className = 'c-it';
      b.innerHTML = `<img ${thumb(ITEM[id])} alt="">${esc(ITEM[id].name)}${counts[id] > 1 ? `<i>×${counts[id]}</i>` : ''}`;
      b.addEventListener('click', () => placeFromInv(id)); box.appendChild(b);
    });
  }
  const swatches = (el, list, key) => {
    el.innerHTML = '';
    list.forEach((c, i) => { const b = document.createElement('button'); b.style.background = '#' + c.toString(16).padStart(6, '0'); b.className = cur[key] === i ? 'on' : '';
      b.addEventListener('click', () => { cur[key] = i; paint(); persist(); swatches(el, list, key); }); el.appendChild(b); });
  };
  function setEdit(on) {
    if (on && seated) standUp();
    if (on && fp) setView(false);
    editing = on; root.classList.toggle('editing', on); select(null); drag = null; resetJoy();
    $('.c-editb').textContent = on ? 'Done' : 'Edit room';
    if (on) { renderInv(); swatches($('.c-walls'), WALLS, 'wall'); swatches($('.c-floors'), FLOORS, 'floor'); }
    else {
      rebuildSolids(); persist();
      if (blocked(player.position.x, player.position.z)) player.position.set(0, 0, RD / 2 - 1.8); // furniture landed on you
    }
    hint();
  }
  $('.c-editb').addEventListener('click', e => { e.stopPropagation(); setEdit(!editing); });

  cv.addEventListener('pointerdown', e => {
    if (editing) { editDown(e); return; }
    if (building) {
      pinch.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch.size === 2) { const [a, b] = [...pinch.values()]; pinchD = Math.hypot(a[0] - b[0], a[1] - b[1]); orbitId = null; bdrag = null; taps.clear(); return; }
      const hitP = buildDown(e); taps.set(e.pointerId, [e.clientX, e.clientY, performance.now(), hitP]);
      if (!hitP && orbitId === null) { orbitId = e.pointerId; orbX = e.clientX; orbY = e.clientY; }
      return;
    }
    taps.set(e.pointerId, [e.clientX, e.clientY, performance.now()]);
    pinch.set(e.pointerId, [e.clientX, e.clientY]);
    if (fp && e.pointerType === 'mouse') {
      if (cv.requestPointerLock && document.pointerLockElement !== cv) { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) {} }
      lookId = e.pointerId; lookX = e.clientX; lookY = e.clientY; return;
    }
    if (fp && e.pointerType !== 'mouse' && lookId === null && e.clientX >= innerWidth * 0.45) { lookId = e.pointerId; lookX = e.clientX; lookY = e.clientY; return; }
    if (!fp && pinch.size === 2) { const [a, b] = [...pinch.values()]; pinchD = Math.hypot(a[0] - b[0], a[1] - b[1]); resetJoy(); orbitId = null; return; }
    // third person: drag with the mouse anywhere, or with a finger on the right side, to turn the camera around you
    if (!fp && orbitId === null && (e.pointerType === 'mouse' || e.clientX >= innerWidth * 0.45)) { orbitId = e.pointerId; orbX = e.clientX; orbY = e.clientY; return; }
    if (e.pointerType !== 'mouse' && joyId === null && e.clientX < innerWidth * 0.45) {
      joyId = e.pointerId; jox = e.clientX; joy0 = e.clientY;
      joy.classList.remove('idle'); joy.style.display = 'block'; joy.style.left = jox + 'px'; joy.style.top = joy0 + 'px';
    }
  });
  cv.addEventListener('pointermove', e => {
    if (bdrag && e.pointerId === bdrag.id && bsel) { const f = floorAt(e), pl = PL[building]; if (f) placePiece(bsel, f.x - pl.x + bdrag.ox, f.z - pl.z + bdrag.oz); return; }
    if (drag && e.pointerId === drag.id && sel) { const f = floorAt(e); if (f) { setPos(sel, f.x + drag.ox, f.z + drag.oz); const se = sel.userData.e; for (const [r, dx, dz] of drag.riders) setPos(r, se.x + dx, se.z + dz); } return; }
    if (pinch.has(e.pointerId)) pinch.set(e.pointerId, [e.clientX, e.clientY]);
    if (e.pointerId === orbitId && pinch.size < 2) {
      camYaw -= (e.clientX - orbX) * 0.008; camPitch = Math.max(0.3, Math.min(1.4, camPitch + (e.clientY - orbY) * 0.005));
      if (W.room) camYaw = Math.max(-0.7, Math.min(0.7, camYaw));
      orbX = e.clientX; orbY = e.clientY; return;
    }
    if (e.pointerId === lookId) {
      if (document.pointerLockElement !== cv) turn(e.clientX - lookX, e.clientY - lookY, e.pointerType === 'mouse' ? 0.004 : 0.006);
      lookX = e.clientX; lookY = e.clientY; return;
    }
    if (!fp && pinch.size === 2 && pinchD) { const [a, b] = [...pinch.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomBy(pinchD / d); pinchD = d; return; }
    if (e.pointerId !== joyId) return;
    let dx = e.clientX - jox, dy = e.clientY - joy0; const l = Math.hypot(dx, dy), max = 50;
    if (l > max) { dx *= max / l; dy *= max / l; }
    jx = dx / max; jy = dy / max; knob.style.transform = `translate(${dx}px,${dy}px)`;
  });
  const resetJoy = () => { joyId = null; jx = jy = 0; knob.style.transform = ''; joy.classList.add('idle'); joy.style.left = joy.style.top = ''; };
  const taps = new Map();
  function tapUse(e) {
    if (document.pointerLockElement === cv) { ndc.set(0, 0); ray.setFromCamera(ndc, camera); } else aim(e);
    const hit = ray.intersectObjects(itemsG.children, true)[0]; if (!hit) return;
    let o = hit.object; while (o.parent && o.parent !== itemsG) o = o.parent;
    const en = o.userData.e; if (!en || !(ITEM[en.id].use || en.id === 'board')) return;
    if (Math.hypot(player.position.x - en.x, player.position.z - en.z) > 4.5) { toast('Walk up to it first'); return; }
    useItem(o);
  }
  const up = e => {
    const t = taps.get(e.pointerId); taps.delete(e.pointerId);
    if (bdrag && e.pointerId === bdrag.id) { bdrag = null; persist(); }
    if (t && building && e.type === 'pointerup' && !t[3] && !modalOn && Math.hypot(e.clientX - t[0], e.clientY - t[1]) < 8) buildTap(e);
    if (t && e.type === 'pointerup' && !editing && !modalOn && W === homeW && Math.hypot(e.clientX - t[0], e.clientY - t[1]) < 8 && performance.now() - t[2] < 450) tapUse(e);
    if (drag && e.pointerId === drag.id) { drag = null; persist(); }
    pinch.delete(e.pointerId); if (pinch.size < 2) pinchD = 0; if (e.pointerId === joyId) resetJoy(); if (e.pointerId === lookId) lookId = null; if (e.pointerId === orbitId) orbitId = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  let zoom = innerWidth < innerHeight ? 1.45 : 1.2, hzoom = 1;
  const zoomBy = k => { if (building) bzoom = Math.min(1.6, Math.max(0.4, bzoom * k)); else if (W === cityW) zoom = Math.min(2.4, Math.max(0.55, zoom * k)); else hzoom = Math.min(1.3, Math.max(0.6, hzoom * k)); };
  cv.addEventListener('wheel', e => { e.preventDefault(); if (fp) return; zoomBy(1 + Math.sign(e.deltaY) * 0.1); }, { passive: false });

  // ---------- HUD ----------
  const coinsEl = $('.c-coins span');
  const refreshHud = () => {
    coinsEl.textContent = api.balance();
    const ts = api.tasks();
    $('.c-tasks').innerHTML = '<b>ToDo</b>' + (ts.length ? ts.map(t => `<div>${esc(t)}</div>`).join('') : '<div class="c-empty">Nothing open. Nice.</div>');
    refreshBoards();
    $('.c-phone').classList.toggle('on', state.gear.some(id => ITEM[id] && ITEM[id].carry));
  };
  refreshHud(); applyTime();
  const hudTimer = setInterval(refreshHud, 2000);
  $('.c-tbtn').addEventListener('click', () => $('.c-tasks').classList.toggle('on'));
  if (!touch && innerWidth > 700) $('.c-tasks').classList.add('on');
  $('.c-close').addEventListener('click', () => close());
  if (window.openTown) $('.c-look').addEventListener('click', () => { close(); window.openTown(); }); else $('.c-look').remove();
  let near = null, modalOn = false, toastT = 0;
  const toast = msg => { const t = $('.c-toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };
  const act = $('.c-act');
  const doAct = () => { if (building) return; if (seated) standUp(); else if (drive) getOut(); else if (nearVeh) getIn(nearVeh); else if (near) enter(near); else if (nearSeat) sitOn(nearSeat); else if (nearUse) useItem(nearUse); };
  const doAct2 = () => { if (seated && seated.lie) sleep(); else if (nearUse) useItem(nearUse); };
  act.addEventListener('click', doAct);
  $('.c-act2').addEventListener('click', doAct2);
  $('.c-phone').addEventListener('click', e => { e.stopPropagation(); usePhone(); });

  // ---------- your real ToDo, opened from a computer, a phone or a board ----------
  let away = false, nearUse = null;
  // the real app opens on top of the game, framed like the thing you use (board, monitor or phone); the city stays behind it
  function useApp(where, g) {
    if (!api.openApp) { toast('This opens your ToDo app'); return; }
    if (seated && seated.lie) standUp();
    refreshBoards(); away = true; dirty = true; flush(); stopInput(); cancelAnimationFrame(raf); sfx.suspend();
    if (g && W === homeW) { // look straight at the board or the screen you walked up to
      const e = g.userData.e, k = g.scale.x, a = g.rotation.y, isB = e.id === 'board';
      const cy = isB ? 1.55 * k : (e.y || 0) + 0.45, dist = isB ? 2.7 * k : 1.5;
      camera.position.set(e.x + Math.sin(a) * dist, cy + (isB ? 0 : 0.3), e.z + Math.cos(a) * dist); camera.lookAt(e.x, cy, e.z);
      const pv = player.visible, fw = frontWall.visible; player.visible = false; frontWall.visible = true;
      renderer.render(W.scene, camera); player.visible = pv; frontWall.visible = fw;
    }
    root.classList.add('app-open');
    api.openApp(where, () => { away = false; root.classList.remove('app-open'); sfx.resume(); refreshBoards(); last = performance.now(); first = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); refreshHud(); });
  }
  function useItem(g) {
    const e = g.userData.e; sfx.click();
    if (e.id === 'board') { const c = boardCtx(e), f = c === 'all' && api.mainFolder ? api.mainFolder() : null;
      useApp(c === 'all' && !f ? { page: 'todo', frame: 'board' } : { board: f || c, frame: 'board' }, g); }
    else if (ITEM[e.id].use === 'closet') openShop('closet');
    else useApp({ page: 'todo', frame: 'pc' }, g);
  }
  const useLabel = g => { const e = g.userData.e; return e.id === 'board' ? 'Open board' : ITEM[e.id].use === 'closet' ? 'Change clothes' : 'Use · ' + ITEM[e.id].name; };
  const usePhone = () => { sfx.click(); useApp({ page: 'todo', frame: 'phone' }); };
  function findUse() {
    if (W !== homeW) return null;
    let best = null, bd = 1e9; const p = player.position;
    for (const g of itemsG.children) {
      const e = g.userData.e, it = ITEM[e.id]; if (!it.use && e.id !== 'board') continue;
      const [w, d] = dims(e), dx = Math.max(0, Math.abs(p.x - e.x) - w / 2), dz = Math.max(0, Math.abs(p.z - e.z) - d / 2), dd = Math.hypot(dx, dz);
      if (dd < (e.y > 0 ? 1.15 : 0.9) && dd < bd) { bd = dd; best = g; }
    }
    return best;
  }
  $('.c-jump').addEventListener('pointerdown', e => { e.stopPropagation(); jump(); });

  // ---------- sitting, lying, sleeping, jumping ----------
  let seated = null, nearSeat = null, jumpV = 0, jumpH = 0;
  const seatW = (e, sx, sz) => { const r = e.r * Math.PI / 2, c = Math.cos(r), s = Math.sin(r); return [e.x + sx * c + sz * s, e.z - sx * s + sz * c, r]; };
  function seatsHere() {
    if (W === cityW) return [...benchSeats, ...plotSeats()];
    if (W === casW) return casSeats;
    const out = [];
    for (const g of itemsG.children) {
      const e = g.userData.e, it = ITEM[e.id];
      if (it.seat) for (const [sx, sz, y] of it.seat) { const [x, z, r] = seatW(e, sx, sz); out.push({ x, z, y, hd: r, name: it.name }); }
      if (it.lie) { const [x, z, r] = seatW(e, 0, it.lie[0]); const [cx, cz] = seatW(e, 0, 0); out.push({ x, z, cx, cz, y: it.lie[1], hd: r, name: it.name, lie: true, reach: Math.max(it.w, it.d) / 2 + 0.7 }); }
    }
    return out;
  }
  function findSeat() {
    let best = null, bd = 1e9; const p = player.position;
    for (const st of seatsHere()) {
      const d = st.lie ? Math.hypot(p.x - st.cx, p.z - st.cz) - st.reach + 1.1 : Math.hypot(p.x - st.x, p.z - st.z);
      if (d < (!st.lie && st.reach || 1.1) && d < bd) { bd = d; best = st; }
    }
    return best;
  }
  function sitOn(st) {
    seated = { ...st, from: [player.position.x, player.position.z] }; jumpV = jumpH = 0;
    heading = st.hd; player.position.set(st.x, 0, st.z);
    if (fp) { yaw = heading + Math.PI; pitch = st.lie ? 0.7 : -0.1; }
    root.classList.add('seated'); sfx.click && sfx.click(); hint();
  }
  function standUp() {
    if (!seated) return; const st = seated; seated = null;
    const c = Math.cos(st.hd), s = Math.sin(st.hd);
    const outs = st.lie ? [[1.6, 0], [-1.6, 0], [2, 0.8], [-2, 0.8], [0, 2.2], [0, 0]].map(([sx, sz]) => [st.cx + sx * c + sz * s, st.cz - sx * s + sz * c]) : [[0, 0.85], [0, 1.2], [0.9, 0.3], [-0.9, 0.3], [1.3, 0.2], [-1.3, 0.2], [0, -1.2], [1.6, 1], [-1.6, 1]].map(([sx, sz]) => [st.x + sx * c + sz * s, st.z - sx * s + sz * c]);
    const spot = outs.find(([x, z]) => !blocked(x, z)) || st.from;
    player.position.set(spot[0], 0, spot[1]); player.rotation.x = 0;
    if (fp) pitch = -0.08;
    root.classList.remove('seated'); hint();
  }
  let sleeping = false;
  function sleep() {
    if (!seated || !seated.lie || sleeping) return;
    sleeping = true; modalOn = true; stopInput();
    const f = $('.c-fade'); f.textContent = 'Z z z'; f.classList.add('on');
    setTimeout(() => {
      setClock(7 * 60); f.textContent = '';
      setTimeout(() => { f.classList.remove('on'); sleeping = false; modalOn = false; toast('Good morning! It is 07:00'); }, 700);
    }, 1300);
  }
  function jump() {
    if (seated || drive || editing || modalOn || jumpH > 0 || jumpV > 0) return;
    jumpV = 7.2; jumpH = 0.001;
  }
  $('.c-horn').addEventListener('click', () => sfx.horn());
  const hideModal = () => { modalOn = false; $('.c-modal').classList.remove('on'); };
  function ask(title, text, btns) {
    modalOn = true; stopInput();
    $('.c-modal h3').textContent = title; $('.c-modal p').textContent = text;
    const mb = $('.c-mb'); mb.innerHTML = '';
    (btns || [['OK']]).forEach(([label, fn, sec]) => { const b = document.createElement('button'); b.textContent = label; if (sec) b.className = 'c-sec';
      b.addEventListener('click', () => { hideModal(); if (fn) fn(); }); mb.appendChild(b); });
    $('.c-modal').classList.add('on');
  }
  const stopInput = () => { resetJoy(); lookId = null; for (const k in keys) keys[k] = false; if (document.pointerLockElement === cv) document.exitPointerLock(); };

  // shops
  let shopKind = null; const shopTab = {};
  const SHOP_NAME = { furniture: 'Furniture store', tech: 'Electronics', cars: 'Car dealership', clothes: 'Clothes shop', closet: 'My clothes', realty: 'Real estate', build: 'Build It', barber: 'Barber · free', casino: 'Casino', tuning: 'Tuning garage' };
  let wearTab = 'top';
  const ownsWear = w => w.free || state.wardrobe.includes(w.id);
  const wearThumb = w => ({ id: 'w_' + w.id, who: 1, focus: ['hat', 'hair', 'acc'].includes(w.slot) ? 1.55 : 0, build: (g, h) => buildChar(g, h, { ...state.outfit, [w.slot]: w.id }, state.look) });
  function renderWear() {
    const bal = api.balance(), closet = shopKind === 'closet', grid = $('.c-grid');
    $('.c-shop-h b').textContent = SHOP_NAME[shopKind]; $('.c-shop-h span').innerHTML = COIN(18) + bal;
    grid.innerHTML = '';
    const tabs = document.createElement('div'); tabs.className = 'c-tabs';
    SLOTS.forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.className = k === wearTab ? 'on' : ''; b.addEventListener('click', () => { wearTab = k; renderWear(); }); tabs.appendChild(b); });
    grid.appendChild(tabs);
    const list = WEAR.filter(w => w.slot === wearTab && (!closet || ownsWear(w)));
    if (!list.length) { const e = document.createElement('div'); e.className = 'c-tabs'; e.style.color = '#888'; e.textContent = 'Nothing here yet. Buy clothes in the Clothes shop on the main street.'; grid.appendChild(e); }
    list.forEach(w => {
      const d = document.createElement('div'); d.className = 'c-gi';
      const own = ownsWear(w), on = state.outfit[w.slot] === w.id;
      const label = on ? (w.optional ? 'Take off' : 'Wearing') : own ? 'Wear' : w.price > bal ? 'Not enough coins' : 'Buy';
      d.innerHTML = `<img ${thumb(wearThumb(w))} alt=""><b>${esc(w.name)}</b><small>${on ? 'On you' : own ? 'Yours' : '&nbsp;'}</small>
        <div class="c-pr">${own ? '&nbsp;' : COIN(14) + w.price}</div><button ${(!own && w.price > bal) || (on && !w.optional) ? 'disabled' : ''}>${label}</button>`;
      d.querySelector('button').addEventListener('click', () => {
        if (on) { if (w.optional) wear(w.slot, null); return; }
        if (own) { wear(w.slot, w.id); return; }
        if (w.price > api.balance()) return;
        flush();
        const next = JSON.parse(JSON.stringify(state)); next.wardrobe.push(w.id); next.outfit[w.slot] = w.id;
        if (api.buy && api.buy(w.price, next) === false) { toast('Not enough coins'); return; }
        sfx.coin(); state.wardrobe.push(w.id); state.outfit[w.slot] = w.id; dress(state.outfit); thumbs.clear(); refreshHud(); renderWear(); toast(w.name + ': yours. Looking good!');
      });
      grid.appendChild(d);
    });
  }
  function wear(slot, id) { state.outfit[slot] = id; dress(state.outfit); persist(); sfx.click(); thumbs.clear(); renderWear(); }
  function renderShop() {
    if (shopKind === 'clothes' || shopKind === 'closet') { renderWear(); return; }
    if (shopKind === 'realty') { renderRealty(); return; }
    if (shopKind === 'build') { renderMats(); return; }
    if (shopKind === 'barber') { renderBarber(); return; }
    if (shopKind === 'casino') { renderCasino(); return; }
    if (shopKind === 'tuning') { renderTuning(); return; }
    const bal = api.balance(), owned = {};
    [...state.inv, ...state.home.map(e => e.id), ...Object.values(state.homes || {}).flatMap(h => (h.home || []).map(e => e.id)), ...state.cars.map(c => c.id)].forEach(id => { owned[id] = (owned[id] || 0) + 1; });
    $('.c-shop-h b').textContent = SHOP_NAME[shopKind];
    $('.c-shop-h span').innerHTML = COIN(18) + bal;
    const grid = $('.c-grid'); grid.innerHTML = '';
    const tabs = SHOP_TABS[shopKind]; if (tabs) { shopTab[shopKind] = shopTab[shopKind] || tabs[0][0]; grid.appendChild(tabsEl(tabs, shopTab[shopKind], k => { shopTab[shopKind] = k; renderShop(); grid.scrollTop = 0; })); }
    CATALOG.filter(it => it.shop === shopKind && (!tabs || it.tab === shopTab[shopKind])).forEach(it => {
      const d = document.createElement('div'); d.className = 'c-gi';
      const have = it.carry && state.gear.includes(it.id) || it.pet && (state.pets || []).includes(it.id);
      const full = it.vehicle && state.cars.length >= carSpots().length, no = it.price > bal || full || have;
      const info = it.vehicle ? `Top speed ${Math.round(it.max * 3.6)} km/h${owned[it.id] ? ' · yours' : ''}` : it.carry ? 'Opens your ToDo' : it.pet ? 'Lives in your house' : it.use ? (owned[it.id] ? 'You have ' + owned[it.id] + ' · ' : '') + 'Opens your ToDo' : it.n ? it.n + ' separate pieces' + (owned[it.gives] ? ' · you have ' + owned[it.gives] : '') : owned[it.id] ? 'You have ' + owned[it.id] : '&nbsp;';
      d.innerHTML = `<img ${thumb(it)} alt=""><b>${esc(it.name)}</b><small>${info}</small>
        <div class="c-pr">${COIN(14)}${it.price}</div><button ${no ? 'disabled' : ''}>${have ? 'Yours' : full ? 'No free parking' : it.price > bal ? 'Not enough coins' : 'Buy'}</button>`;
      d.querySelector('button').addEventListener('click', () => buy(it));
      grid.appendChild(d);
    });
  }
  function buy(it) {
    if (it.price > api.balance() || it.carry && state.gear.includes(it.id) || it.pet && (state.pets || []).includes(it.id)) return;
    flush();
    if (it.vehicle && state.cars.length >= carSpots().length) return;
    const car = it.vehicle ? { u: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), id: it.id } : null;
    const next = JSON.parse(JSON.stringify(state));
    const got = Array(it.n || 1).fill(it.gives || it.id);
    if (it.pet) next.pets = [...(next.pets || []), it.id]; else if (car) next.cars.push(car); else if (it.carry) next.gear.push(it.id); else next.inv.push(...got);
    if (api.buy && api.buy(it.price, next) === false) { toast('Not enough coins'); return; }
    sfx.coin();
    if (it.pet) { state.pets = [...(state.pets || []), it.id]; addPet(it.id); toast(it.name + ' is waiting for you at home!'); }
    else if (car) { state.cars.push(car); spawnVehicle(car, state.cars.length - 1); toast(it.name + ' bought! It is on the parking across the street from your house.'); }
    else if (it.carry) { state.gear.push(it.id); toast(it.name + ' bought. Tap Phone at the top to open your ToDo.'); }
    else { state.inv.push(...got); toast(it.name + ' bought. Go home and tap Edit room to place ' + (got.length > 1 ? 'each one where you like.' : 'it' + (it.top ? ' on a table or desk.' : it.wall ? ' on a wall.' : '.'))); }
    refreshHud(); renderShop();
  }
  function openShop(kind) { sfx.door(); shopKind = kind; shopOn = modalOn = true; stopInput(); renderShop(); $('.c-shop').classList.add('on'); $('.c-grid').scrollTop = 0; }
  function closeShop() { shopOn = modalOn = false; $('.c-shop').classList.remove('on'); }
  $('.c-shop-x').addEventListener('click', closeShop);

  // moving between the street and the house
  function goTo(world, x, z, hd) {
    if (editing) setEdit(false);
    if (seated) standUp();
    sfx.door(); W = world; world.scene.add(player); player.position.set(x, 0, z); heading = hd; camYaw = 0; camPitch = world.room ? 0.85 : PITCH; pvx = pvz = 0; anim.reset(); if (fp) yaw = heading + Math.PI; first = true;
    root.classList.toggle('inside', W === homeW); hint();
  }
  function enter(door) {
    const id = door.b.id;
    if (id === 'house') { if (homeKey !== 'main') loadHome('main'); goTo(homeW, 0, RD / 2 - 1.8, Math.PI); return; }
    if (id === 'phouse') { if (homeKey !== door.b.pid) loadHome(door.b.pid); goTo(homeW, 0, RD / 2 - 1.8, Math.PI); return; }
    if (id === 'exit' && W === casW) { const cd = cityW.doors.find(x => x.b.id === 'casino'); goTo(cityW, cd.x, cd.z - 1.2, Math.PI); return; }
    if (id === 'casino') { goTo(casW, 0, CD / 2 - 1.8, Math.PI); return; }
    if (id === 'cslots' || id === 'cwheel') { casMode = id === 'cslots' ? 'slots' : 'wheel'; openShop('casino'); return; }
    if (id === 'exit') { const pd = homeKey !== 'main' && houseDoor(homeKey); if (pd) goTo(cityW, pd.x, pd.z + 1.2, 0); else goTo(cityW, hbX, hbZ, 0); return; }
    if (id === 'plot') { plotAct(door.b.pid); return; }
    if (id === 'realty' || id === 'build') { openShop(id); return; }
    if (SHOPS.includes(id)) { openShop(id); return; }
    ask(door.b.name, SOON[id] || '');
  }
  function hint() {
    const h = $('.c-hint');
    h.textContent = building ? (touch ? 'Pick a material, tap your plot to place it · drag pieces · two fingers to zoom' : 'Pick a material, click your plot to place it · drag pieces · R rotate · Del remove · drag empty space to turn')
      : seated ? (seated.lie ? (touch ? 'Sleep skips to the morning · Get up to stand' : 'Z to sleep until morning · F to get up') : (touch ? 'Stand up to walk again' : 'F or any move key to stand up'))
      : drive ? (touch ? 'Joystick: up gas · down brake / reverse · sideways steer' : 'W / S gas and brake · A / D steer · Space handbrake · E get out · V view')
      : editing ? (touch ? 'Tap an item to select · drag to move' : 'Click an item to select · drag to move · R rotate · Del put away')
      : fp ? (touch ? 'Left side: walk · right side: drag to look around' : 'Click to look with the mouse · WASD to walk · V to switch view')
      : W === casW ? (touch ? 'Walk up to a slot machine or the wheel table and tap the button · the door takes you outside' : 'Walk up to a slot machine or the wheel table and press F to play · the door takes you outside')
      : W === homeW ? (touch ? 'Edit room to place furniture · drag on the right to turn the camera' : 'Edit room to place furniture · drag the mouse to turn the camera')
      : (touch ? 'Left side: walk · right side: turn the camera · pinch to zoom' : 'WASD to walk · Space to jump · F to enter · drag the mouse to turn the camera · wheel to zoom · V for first person');
    h.style.opacity = '1'; clearTimeout(hintT); hintT = setTimeout(() => { h.style.opacity = '0'; }, 6000);
  }
  hint();

  // ---------- garage & driving ----------
  state.cars = Array.isArray(state.cars) ? state.cars : [];
  const fleet = []; player.rotation.order = 'YXZ';
  // where cars stand: garages you built on your plots first, then the public parking
  function carSpots() {
    const out = [];
    for (const pl of PLOTS) for (const e of ((state.plots || {})[pl.id] && state.plots[pl.id].build) || []) if (e.id === 'garage') {
      const r = e.r * Math.PI / 2; out.push({ x: pl.x + e.x, z: pl.z + e.z, th: r - Math.PI / 2 }); }
    return out.concat(GARAGE);
  }
  const fwd = th => [Math.cos(th), -Math.sin(th)];
  function spawnVehicle(c, i) {
    const SP = carSpots(); const spec = ITEM[c.id]; if (!spec || !spec.vehicle || i >= SP.length) return;
    const g = new THREE.Group(); g.rotation.order = 'YXZ'; spec.build(g, H, c.tune || {}); scene.add(g);
    const v = { u: c.u, c, spec, g, x: SP[i].x, z: SP[i].z, th: SP[i].th ?? Math.PI / 2, v: 0 };
    v.gy = groundAt(v.x, v.z); g.position.set(v.x, v.gy, v.z); g.rotation.y = v.th; fleet.push(v);
  }
  state.cars.forEach(spawnVehicle);
  cityW.dyn = fleet;
  const halfL = v => (v.g.userData.L || (v.spec.kind === 'car' ? 4.2 : 1.8)) / 2;
  const vehCircles = (v, x = v.x, z = v.z, th = v.th) => {
    if (v.spec.kind !== 'car') return [[x, z, 0.7]];
    const [fx, fz] = fwd(th), a = halfL(v) - 0.95, out = [[x + fx * a, z + fz * a, 0.95], [x - fx * a, z - fz * a, 0.95]]; if (a > 1.5) out.push([x, z, 1.05]); return out;
  };
  const vehFree = (v, x, z, th) => vehCircles(v, x, z, th).every(([cx, cz, r]) => !blocked(cx, cz, r, v) && !world.hitTraffic(cx, cz, r));
  function getIn(v) {
    sfx.door(true); drive = v; v.v = 0; v.st = 0; v.slip = 0; lastTh = v.th; camPitch = 0.42;
    if (fp) { yaw = v.th - Math.PI / 2; pitch = -0.05; }
    root.classList.add('driving'); hint();
  }
  function getOut() {
    const v = drive; if (!v) return;
    if (Math.abs(v.v) > 2.5) { toast('Stop first'); return; }
    const [fx, fz] = fwd(v.th), side = v.spec.kind === 'car' ? 1.75 : 1.1, L = halfL(v) + 0.8;
    const spots = [[fz * side, -fx * side], [-fz * side, fx * side], [fz * side - fx * 1.4, -fx * side - fz * 1.4], [-fz * side - fx * 1.4, fx * side - fz * 1.4], [-fx * L, -fz * L], [fx * L, fz * L]].map(([a, b]) => [v.x + a, v.z + b]);
    drive = null; v.v = 0; sfx.door(true);
    const s = spots.find(([x, z]) => !blocked(x, z)) || spots[0];
    player.position.set(s[0], v.gy, s[1]); gy = v.gy; player.rotation.set(0, 0, 0); heading = v.th + Math.PI / 2; pvx = pvz = 0; anim.reset(); if (fp) yaw = heading + Math.PI;
    root.classList.remove('driving'); hint();
  }
  function driveStep(dt) {
    const v = drive, s = v.spec, car = s.kind === 'car', hand = !!keys.Space && !modalOn;
    let thr = 0, st = 0;
    if (!modalOn) {
      if (keys.KeyW || keys.ArrowUp) thr += 1; if (keys.KeyS || keys.ArrowDown) thr -= 1;
      if (keys.KeyA || keys.ArrowLeft) st += 1; if (keys.KeyD || keys.ArrowRight) st -= 1;
      thr -= jy; st -= jx;
    }
    thr = Math.max(-1, Math.min(1, thr)); st = Math.max(-1, Math.min(1, st)); v.thr = thr;
    const stg = (v.c && v.c.tune && v.c.tune.stage) || 0, sAcc = s.acc * (1 + 0.18 * stg), sMax = s.max * (1 + 0.12 * stg), v0 = v.v;
    // the engine pulls hard at first and fades towards top speed; braking is stronger than the engine
    if (Math.abs(thr) > 0.1) v.v += v.v * thr < -0.01 ? thr * 17 * dt : thr * sAcc * 1.25 * Math.max(0, 1 - Math.abs(v.v) / (thr > 0 ? sMax : sMax * 0.32)) * dt;
    else v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), (0.8 + Math.abs(v.v) * 0.28) * dt);
    if (hand) v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), 9 * dt);
    if (Math.abs(v.v) < 0.05 && Math.abs(thr) <= 0.1) v.v = 0;
    // steering eases in and gets calmer with speed; the handbrake lets the tail slide out
    v.st = (v.st || 0) + (st - (v.st || 0)) * Math.min(1, dt * (Math.abs(st) > 0.05 ? 6 : 9));
    const spd = Math.abs(v.v), dth = v.st * s.turn * (hand && spd > 5 ? 1.45 : 1) / (1 + spd / 26) * Math.max(-1, Math.min(1, v.v / 4.5)) * dt;
    v.slip = Math.max(-0.7, Math.min(0.7, ((v.slip || 0) + dth) * Math.exp(-(hand ? 1.7 : car ? 7 : 11) * dt)));
    const th = v.th + dth, dir = th - v.slip, vx = Math.cos(dir) * v.v * dt, vz = -Math.sin(dir) * v.v * dt;
    const canGo = (x, z, t) => vehFree(v, x, z, t) && !tooSteep(v.x, v.z, x, z, 0.62, 1.4);
    if (canGo(v.x + vx, v.z + vz, th)) { v.x += vx; v.z += vz; v.th = th; }
    else if (!vehFree(v, v.x, v.z, v.th)) { if (!blocked(v.x + vx, v.z + vz, 0.3, v)) { v.x += vx; v.z += vz; v.th = th; v.v = Math.max(-3, Math.min(3, v.v)); } else v.v = 0; }   // stuck in something: always let it creep out
    else { // scrape along the wall when it is a glancing hit, stop on a square one
      const okX = canGo(v.x + vx, v.z, v.th), okZ = canGo(v.x, v.z + vz, v.th), keep = okX && Math.abs(vx) > Math.abs(vz) ? 'x' : okZ && Math.abs(vz) >= Math.abs(vx) ? 'z' : null;
      if (keep) { if (keep === 'x') v.x += vx; else v.z += vz; v.v *= Math.max(0, 1 - 2.2 * dt); const [fx, fz] = fwd(v.th), al = keep === 'x' ? Math.atan2(0, Math.sign(fx || 1)) : Math.atan2(-Math.sign(fz || 1), 0); let q = al - v.th; q = Math.atan2(Math.sin(q), Math.cos(q)); const t2 = v.th + q * Math.min(1, dt * 2.5); if (vehFree(v, v.x, v.z, t2)) v.th = t2; }
      else { if (spd > 7) toast('Bump!'); if (spd > 2) sfx.bump(); v.v *= -0.25; v.slip = 0; if (Math.abs(v.v) < 0.6) v.v = 0; if (vehFree(v, v.x, v.z, th)) v.th = th; }
    }
    // stand on the slope, lean out of the turn, dip when braking
    const [fx, fz] = fwd(v.th), a = halfL(v) * 0.7, hf = groundAt(v.x + fx * a, v.z + fz * a), hr = groundAt(v.x - fx * a, v.z - fz * a), kk = Math.min(1, dt * 11);
    v.gy += ((hf + hr) / 2 - v.gy) * kk; v.ptc = (v.ptc || 0) + (Math.atan2(hf - hr, 2 * a) - (v.ptc || 0)) * kk;
    const acc = dt > 0 ? (v.v - v0) / dt : 0; v.nod = (v.nod || 0) + (Math.max(-0.05, Math.min(0.04, acc * 0.0035)) - (v.nod || 0)) * Math.min(1, dt * 6);
    const roll = car ? v.st * Math.min(1, spd / 14) * 0.055 : -v.st * Math.min(1, spd / 10) * 0.36;
    v.roll = (v.roll || 0) + (roll - (v.roll || 0)) * Math.min(1, dt * 6);
    v.g.position.set(v.x, v.gy, v.z); v.g.rotation.set(v.roll, v.th, v.ptc + v.nod);
    const ud = v.g.userData; for (const w of ud.wheels || []) { w.rotation.y -= v.v * dt / (ud.r || 0.42); if (w.userData.steer) w.userData.steer.rotation.y = v.st * 0.42; }
    if (car) player.position.set(v.x, v.gy, v.z);
    else { player.position.set(v.x - fx * 0.3, v.gy + 0.42, v.z - fz * 0.3); }
    heading = v.th + Math.PI / 2;
    anim.step(rig, { mode: car ? 'drive' : 'ride', speed: spd, run: 0, hd: heading, steer: v.st }, dt);
    if (!car) player.rotation.set(-v.ptc, heading, v.roll);
    const km = Math.round(spd * 3.6); if (km !== v.km) { v.km = km; $('.c-speed span').textContent = km; }
  }

  // ---------- Plot Avenue: land, ready houses, building your own ----------
  state.plots = state.plots && typeof state.plots === 'object' ? state.plots : {};
  state.mats = state.mats && typeof state.mats === 'object' ? state.mats : {};
  const PL = Object.fromEntries(PLOTS.map(p => [p.id, p]));
  const plotView = {};
  const rotRect = ([a, b, c, d], r) => {
    const t = r * Math.PI / 2, co = Math.round(Math.cos(t)), si = Math.round(Math.sin(t));
    const xs = [], zs = []; for (const [x, z] of [[a, b], [c, b], [a, d], [c, d]]) { xs.push(x * co + z * si); zs.push(-x * si + z * co); }
    return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
  };
  function plotSign(pl) {
    const v = plotView[pl.id], own = !!state.plots[pl.id];
    if (v.signM) { v.g.remove(v.signM); v.signM.material.map.dispose(); v.signM.material.dispose(); v.signM.geometry.dispose(); }
    v.signM = sign(own ? 'MY PLOT ' + pl.n : 'FOR SALE ' + pl.price, own ? '#7a4a2e' : '#b8433a', '#fff', 2.6, 0.7, Math.min(4.2, pl.w / 2 - 1.6), 1.55, pl.d / 2 + 0.16, v.g);
  }
  PLOTS.forEach(pl => {
    const g = new THREE.Group(); g.position.set(pl.x, pl.y, pl.z); scene.add(g);
    const PLOT_W = pl.w, PLOT_D = pl.d;
    const v = plotView[pl.id] = { g, pieces: new THREE.Group(), roofs: new THREE.Group(), house: null, door: null };
    g.add(v.pieces, v.roofs);
    if (pl.y) box(PLOT_W + 0.6, 1.6, PLOT_D + 0.6, 0x9a917f, 0, -0.87, 0, g, false);
    v.lawn = box(PLOT_W - 0.4, 0.14, PLOT_D - 0.4, 0xa3b276, 0, 0.07, 0, g, false); world.grass(v.lawn, pl.x, pl.z); box(3.2, 0.17, 0.3, 0xc9bda6, 0, 0.085, PLOT_D / 2 - 0.05, g, false); flat(PLOT_W - 0.4, PLOT_D - 0.4, pl.x, pl.z, pl.y + 0.14);
    for (const [w, d, x, z] of [[PLOT_W, 0.25, 0, -PLOT_D / 2], [0.25, PLOT_D, -PLOT_W / 2, 0], [0.25, PLOT_D, PLOT_W / 2, 0], [PLOT_W / 2 - 1.6, 0.25, -PLOT_W / 4 - 0.8, PLOT_D / 2], [PLOT_W / 2 - 1.6, 0.25, PLOT_W / 4 + 0.8, PLOT_D / 2]])
      box(w, 0.22, d, 0xcfc8bb, x, 0.11, z, g, false);
    if (!pl.y) for (const e of [-52, -6, 56]) { const gap = e - pl.z - PLOT_D / 2; if (gap > 0.05 && gap < 2.5) box(3.2, 0.12, gap, 0xc9bda6, 0, 0.06, PLOT_D / 2 + gap / 2, g, false); }   // from the gate to the pavement
    cyl(0.06, 0.06, 1.6, 0x666666, Math.min(4.2, PLOT_W / 2 - 1.6), 0.8, PLOT_D / 2 + 0.1, 6, g);
    plotSign(pl);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 28), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(pl.x, pl.y + 0.2, pl.z + PLOT_D / 2 - 1.2); scene.add(ring);
    doors.push({ b: { id: 'plot', pid: pl.id, name: 'Plot ' + pl.n }, x: pl.x, z: pl.z + PLOT_D / 2 - 1.2, ring });
  });
  function houseDoor(pid) { const v = plotView[pid]; return v && v.door; }
  function renderHouse(pid) {
    const v = plotView[pid], pl = PL[pid], d = state.plots[pid], hid = d ? d.house : pl.ready, hs = hid && HOUSE[hid];
    if (v.house) { v.g.remove(v.house); v.house.traverse(o => { if (o.geometry) o.geometry.dispose(); }); v.house = null; }
    if (v.door) { scene.remove(v.door.ring); v.door.ring.geometry.dispose(); doors.splice(doors.indexOf(v.door), 1); v.door = null; }
    if (!hs) return;
    const hg = new THREE.Group(); hg.position.set(0, 0, HOUSE_Z); hs.build(hg, H); v.g.add(hg); v.house = hg;
    { const x0 = hs.dx || 0, a = hs.d / 2, e = pl.d / 2 - HOUSE_Z - 0.2, t = Math.abs(x0) < 0.9 ? e : Math.max(a + 0.7, e - 2.2);   // the path from the gate to the front door
      box(1.4, 0.03, t - a, 0xc9bda6, x0, 0.15, (a + t) / 2, hg, false); if (t < e) { box(Math.abs(x0) + 1.4, 0.03, 1.4, 0xc9bda6, x0 / 2, 0.151, t, hg, false); box(1.4, 0.03, e - t, 0xc9bda6, 0, 0.15, (t + e) / 2, hg, false); } } onKits(() => { if (v.house === hg) bake(hg); });
    if (!d) return; // for sale with the house: no way in yet
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 28), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85 }));
    const dx = pl.x + (hs.dx || 0), dz = pl.z + HOUSE_Z + hs.d / 2 + 1.5;
    ring.rotation.x = -Math.PI / 2; ring.position.set(dx, pl.y + 0.2, dz); scene.add(ring);
    v.door = { b: { id: 'phouse', pid, name: hs.name }, x: dx, z: dz, ring }; doors.push(v.door);
  }
  function renderPieces(pid) {
    const v = plotView[pid], d = state.plots[pid];
    for (const grp of [v.pieces, v.roofs]) for (const g of [...grp.children]) { grp.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    if (d) (d.build || []).forEach(e => makePiece(pid, e));
  }
  function makePiece(pid, e) {
    const it = MAT[e.id]; if (!it) return null;
    const g = new THREE.Group(); g.userData.e = e; g.userData.pid = pid; it.build(g, H); onKits(() => bake(g));
    g.position.set(e.x, 0, e.z); g.rotation.y = e.r * Math.PI / 2;
    (it.roof ? plotView[pid].roofs : plotView[pid].pieces).add(g); return g;
  }
  let ptall = [];
  function plotSolids() {
    const out = []; ptall = [];
    for (const pl of PLOTS) {
      const v = plotView[pl.id], d = state.plots[pl.id]; if (!d && !v.house) continue;
      const hs = v.house && HOUSE[d ? d.house : pl.ready];
      if (hs) { const cx = pl.x, cz = pl.z + HOUSE_Z, R2 = hs.solids || [[-hs.w / 2, -hs.d / 2, hs.w / 2, hs.d / 2]]; for (const [a, b, c, e2] of R2) out.push([cx + a, cz + b, cx + c, cz + e2]); const [a, b, c, e2] = R2[0]; ptall.push([cx + a, cz + b, cx + c, cz + e2, pl.y + 7]); }
      for (const e of (d && d.build) || []) for (const r of MAT[e.id] && MAT[e.id].solid || []) { const [a, b, c, dd] = rotRect(r, e.r); out.push([pl.x + e.x + a, pl.z + e.z + b, pl.x + e.x + c, pl.z + e.z + dd]); }
    }
    cityW.bsolids = out;
  }
  function plotSeats() {
    const out = [];
    for (const pl of PLOTS) { const hs = state.plots[pl.id] && HOUSE[state.plots[pl.id].house]; for (const [x, z, y] of (hs && hs.loungers) || []) { const X = pl.x + x, Z = pl.z + HOUSE_Z + z; out.push({ x: X, z: Z + 0.9, cx: X, cz: Z, y: pl.y + y, hd: 0, name: 'Sun lounger', lie: true, sun: true, reach: 1.7 }); } }
    for (const pl of PLOTS) for (const e of (state.plots[pl.id] && state.plots[pl.id].build) || []) {
      const it = MAT[e.id]; if (!it || !it.seat) continue;
      const r = e.r * Math.PI / 2, c = Math.cos(r), s = Math.sin(r);
      for (const [sx, sz, y] of it.seat) out.push({ x: pl.x + e.x + sx * c + sz * s, z: pl.z + e.z - sx * s + sz * c, y: y + pl.y, hd: r, name: it.name, reach: 1.6 });
    }
    return out;
  }
  PLOTS.forEach(pl => { renderHouse(pl.id); renderPieces(pl.id); }); plotSolids();
  const plotLabel = pid => state.plots[pid] ? 'Build · Plot ' + PL[pid].n : 'Buy · Plot ' + PL[pid].n + ' · ' + PL[pid].price;
  function plotAct(pid) {
    const pl = PL[pid];
    if (state.plots[pid]) { setBuild(pid); return; }
    const bal = api.balance();
    ask('Plot ' + pl.n, pl.ready ? HOUSE[pl.ready].name + ' in ' + pl.area + ', ready to move in. Land ' + pl.land + ' + house ' + HOUSE[pl.ready].price + '.' : (pl.elite ? 'Elite land on the ' + pl.area.toLowerCase() + ', ' : 'Land in ' + pl.area + ', ') + pl.w + ' × ' + pl.d + ' m. Build your own house from materials sold at Build It, or buy a ready house at Real estate.' + (pl.price > bal ? ' You need ' + (pl.price - bal) + ' more coins.' : ''),
      pl.price > bal ? [['OK']] : [['Buy for ' + pl.price, () => buyPlot(pid)], ['Not now', null, true]]);
  }
  function buyPlot(pid) {
    const pl = PL[pid]; if (state.plots[pid] || pl.price > api.balance()) return;
    flush();
    const nd = () => ({ house: pl.ready || null, build: [] }), next = JSON.parse(JSON.stringify(state)); next.plots[pid] = nd();
    if (api.buy && api.buy(pl.price, next) === false) { toast('Not enough coins'); return; }
    state.plots[pid] = nd(); sfx.coin(); plotSign(pl); renderHouse(pid); plotSolids(); refreshHud();
    toast(pl.ready ? HOUSE[pl.ready].name + ' is yours! Walk in through the front door.' : 'Plot ' + pl.n + ' is yours! Buy materials at Build It or a house at Real estate.');
    if (shopOn) renderShop();
  }
  function buyHouse(hs, pid) {
    if (hs.price > api.balance() || !state.plots[pid] || state.plots[pid].house) return;
    flush();
    const next = JSON.parse(JSON.stringify(state)); next.plots[pid].house = hs.id;
    if (api.buy && api.buy(hs.price, next) === false) { toast('Not enough coins'); return; }
    state.plots[pid].house = hs.id; sfx.coin(); renderHouse(pid); plotSolids(); refreshHud(); renderShop();
    toast(hs.name + ' is ready on Plot ' + PL[pid].n + '. Walk in through the front door.');
  }
  function buyMat(it, n) {
    if (it.price * n > api.balance()) return;
    flush();
    const next = JSON.parse(JSON.stringify(state)); next.mats[it.id] = (next.mats[it.id] || 0) + n;
    if (api.buy && api.buy(it.price * n, next) === false) { toast('Not enough coins'); return; }
    state.mats[it.id] = (state.mats[it.id] || 0) + n; sfx.coin(); refreshHud(); renderShop();
  }
  const goToPlot = pid => { const pl = PL[pid]; if (drive) return; closeShop(); if (W !== cityW) goTo(cityW, pl.x, pl.z + pl.d / 2 + 1.6, Math.PI); player.position.set(pl.x, pl.y, pl.z + pl.d / 2 + 1.6); gy = pl.y; heading = Math.PI; camYaw = 0; first = true; };
  let realtyTab = 'land', matTab = 'walls';
  const plotThumb = { id: '#plot', build: (g, h) => { h.box(4, 0.2, 4.6, 0x93ad63, 0, 0.1, 0, g); h.box(0.08, 1.2, 0.08, 0x666666, 1.2, 0.6, 2.3, g); h.box(1.2, 0.4, 0.05, 0xc0392b, 1.2, 1.2, 2.33, g); h.box(4.1, 0.25, 0.15, 0xcfc8bb, 0, 0.12, -2.3, g); } };
  function tabsEl(list, curTab, set) {
    const tabs = document.createElement('div'); tabs.className = 'c-tabs';
    list.forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.className = k === curTab ? 'on' : ''; b.addEventListener('click', () => set(k)); tabs.appendChild(b); });
    return tabs;
  }
  function renderRealty() {
    const bal = api.balance(), grid = $('.c-grid');
    $('.c-shop-h b').textContent = 'Real estate'; $('.c-shop-h span').innerHTML = COIN(18) + bal; grid.innerHTML = '';
    grid.appendChild(tabsEl([['land', 'Land'], ['houses', 'Houses']], realtyTab, k => { realtyTab = k; renderShop(); }));
    if (realtyTab === 'land') PLOTS.forEach(pl => {
      const own = !!state.plots[pl.id], d = document.createElement('div'); d.className = 'c-gi';
      d.innerHTML = `<img ${thumb(pl.ready ? HOUSE[pl.ready] : plotThumb)} alt=""><b>Plot ${pl.n}</b><small>${own ? 'Yours' + (state.plots[pl.id].house ? ' · ' + HOUSE[state.plots[pl.id].house].name : '') : (pl.ready ? HOUSE[pl.ready].name + ' · ' : pl.w + ' × ' + pl.d + ' m · ') + pl.area}</small>
        <div class="c-pr">${own ? '&nbsp;' : COIN(14) + pl.price}</div><div class="c-two"><button class="c-go">Go there</button><button ${own || pl.price > bal ? 'disabled' : ''}>${own ? 'Yours' : pl.price > bal ? 'Need more' : 'Buy'}</button></div>`;
      d.querySelector('.c-go').addEventListener('click', () => goToPlot(pl.id));
      d.querySelector('.c-two button:last-child').addEventListener('click', () => buyPlot(pl.id));
      grid.appendChild(d);
    });
    else HOUSES.forEach(hs => {
      const owned = PLOTS.filter(pl => state.plots[pl.id]), empty = owned.filter(pl => !state.plots[pl.id].house), free = empty.find(pl => pl.w >= (hs.need || 0));
      const d = document.createElement('div'); d.className = 'c-gi';
      const why = !owned.length ? 'Buy land first' : !empty.length ? 'No free plot' : !free ? 'Needs a ' + hs.need + ' m wide plot' : hs.price > bal ? 'Not enough coins' : 'Buy for Plot ' + free.n;
      d.innerHTML = `<img ${thumb(hs)} alt=""><b>${esc(hs.name)}</b><small>${hs.loungers ? 'Pool and sun deck · ' : ''}for plots from ${hs.need} m wide</small>
        <div class="c-pr">${COIN(14)}${hs.price}</div><button ${!free || hs.price > bal ? 'disabled' : ''}>${why}</button>`;
      d.querySelector('button').addEventListener('click', () => free && buyHouse(hs, free.id));
      grid.appendChild(d);
    });
  }
  // ---------- barber: your look, free ----------
  let barbTab = 'hair';
  function setLook(k, v) { state.look = { ...state.look, [k]: v }; dress(state.outfit); persist(); sfx.click(); thumbs.clear(); renderBarber(); }
  const hexc = c => '#' + c.toString(16).padStart(6, '0');
  function renderBarber() {
    const grid = $('.c-grid'), L = state.look;
    $('.c-shop-h b').textContent = SHOP_NAME.barber; $('.c-shop-h span').innerHTML = COIN(18) + api.balance(); grid.innerHTML = '';
    grid.appendChild(tabsEl([['hair', 'Hairstyle'], ['hairc', 'Hair colour'], ['beard', 'Beard'], ['eyes', 'Eyes'], ['eyec', 'Eye colour'], ['skin', 'Skin']], barbTab, k => { barbTab = k; renderBarber(); }));
    const lists = { hair: HAIRS, beard: BEARDS, eyes: EYES };
    if (lists[barbTab]) lists[barbTab].forEach(([id, name]) => {
      const on = L[barbTab] === id, d = document.createElement('div'); d.className = 'c-gi';
      const th = { id: 'lk_' + barbTab + '_' + id, who: 1, focus: 1.55, build: (g, h) => buildChar(g, h, state.outfit, { ...L, [barbTab]: id }) };
      d.innerHTML = `<img ${thumb(th)} alt=""><b>${esc(name)}</b><small>${on ? 'On you' : 'Free'}</small><button ${on ? 'disabled' : ''}>${on ? 'Yours' : 'Choose'}</button>`;
      d.querySelector('button').addEventListener('click', () => setLook(barbTab, id)); grid.appendChild(d);
    });
    else {
      const cols = { hairc: HAIR_COLORS, eyec: EYE_COLORS, skin: SKINS }[barbTab];
      const pv = document.createElement('div'); pv.className = 'c-gi c-lookpv';
      pv.innerHTML = `<img ${thumb({ id: 'lk_now', who: 1, focus: 1.2, build: (g, h) => buildChar(g, h, state.outfit, L) })} alt=""><div class="c-sw"></div>`;
      cols.forEach(c => { const b = document.createElement('button'); b.style.background = hexc(c); b.className = L[barbTab] === c ? 'on' : ''; b.addEventListener('click', () => setLook(barbTab, c)); pv.querySelector('.c-sw').appendChild(b); });
      grid.appendChild(pv);
    }
  }

  // ---------- casino: slots and a red / black / green wheel ----------
  const SYM = [['7', '#e53935'], ['BAR', '#222'], ['★', '#f2b705'], ['♦', '#2f6fd6'], ['●', '#3a9a5b'], ['♣', '#7b4fc9']], SW = [1, 2, 3, 4, 5, 6], PAY3 = [60, 25, 14, 9, 6, 4];
  let bet = 10, reels = [0, 2, 4], spinning = false, wheelA = 0, lastWin = '';
  const pickSym = () => { let r = Math.random() * 21; for (let i = 0; i < 6; i++) { r -= SW[i]; if (r < 0) return i; } return 5; };
  function pay(n) { if (!(n > 0)) return; if (api.win) api.win(n); }
  function stake() { if (bet > api.balance()) { toast('Not enough coins'); return false; } flush(); if (api.buy && api.buy(bet, JSON.parse(JSON.stringify(state))) === false) { toast('Not enough coins'); return false; } refreshHud(); return true; }
  function drawWheel(cvw, a) {
    const c = cvw.getContext('2d'), R0 = cvw.width / 2, n = WHEEL.length; c.clearRect(0, 0, cvw.width, cvw.height);
    for (let i = 0; i < n; i++) { const a0 = a + i / n * Math.PI * 2 - Math.PI / 2 - Math.PI / n;
      c.beginPath(); c.moveTo(R0, R0); c.arc(R0, R0, R0 - 6, a0, a0 + Math.PI * 2 / n); c.closePath(); c.fillStyle = { r: '#d32f2f', b: '#1d1f24', g: '#2e9e4f' }[WHEEL[i]]; c.fill(); c.strokeStyle = '#c9a227'; c.lineWidth = 2; c.stroke(); }
    c.beginPath(); c.arc(R0, R0, R0 * 0.32, 0, 7); c.fillStyle = '#c9a227'; c.fill();
    c.beginPath(); c.moveTo(R0 - 10, 2); c.lineTo(R0 + 10, 2); c.lineTo(R0, 22); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#222'; c.stroke();
  }
  function renderCasino() {
    const grid = $('.c-grid'), bal = api.balance();
    $('.c-shop-h b').textContent = 'Casino'; $('.c-shop-h span').innerHTML = COIN(18) + bal; grid.innerHTML = '';
    const w = document.createElement('div'); w.className = 'c-casino';
    w.innerHTML = `<div class="c-bets">Bet ${[10, 50, 100, 500].map(v => `<button data-v="${v}" class="${v === bet ? 'on' : ''}">${v}</button>`).join('')}</div>
      <div class="c-games">${casMode === 'wheel' ? '' : `<div class="c-game"><b>Slots</b><div class="c-reels">${reels.map(i => `<span style="color:${SYM[i][1]}">${SYM[i][0]}</span>`).join('')}</div>
        <button class="c-spin">Spin · ${bet}</button><small>3 of a kind: 7 ×60, BAR ×25, ★ ×14, ♦ ×9, ● ×6, ♣ ×4 · any 2 alike ×1.3</small></div>`}
      ${casMode === 'slots' ? '' : `<div class="c-game"><b>Wheel</b><canvas width="220" height="220"></canvas>
        <div class="c-wb"><button data-c="r" class="r">Red ×2</button><button data-c="g" class="g">Green ×14</button><button data-c="b" class="b">Black ×2</button></div></div>`}</div>
      <div class="c-res">${lastWin}</div>`;
    grid.appendChild(w);
    const cvw = w.querySelector('canvas'); if (cvw) drawWheel(cvw, wheelA);
    w.querySelectorAll('.c-bets button').forEach(b => b.addEventListener('click', () => { if (spinning) return; bet = +b.dataset.v; renderCasino(); }));
    const res = t => { lastWin = t; w.querySelector('.c-res').innerHTML = t; $('.c-shop-h span').innerHTML = COIN(18) + api.balance(); };
    w.querySelector('.c-spin')?.addEventListener('click', () => {
      if (spinning || !stake()) return; spinning = true; sfx.click(); res('');
      const out = [pickSym(), pickSym(), pickSym()], els = w.querySelectorAll('.c-reels span'); let t = 0;
      const iv = setInterval(() => { t++;
        els.forEach((el, k) => { const i = t < 8 + k * 5 ? Math.floor(Math.random() * 6) : out[k]; el.textContent = SYM[i][0]; el.style.color = SYM[i][1]; });
        if (t >= 18) { clearInterval(iv); spinning = false; reels = out;
          const same = out[0] === out[1] && out[1] === out[2], pair = !same && (out[0] === out[1] || out[1] === out[2] || out[0] === out[2]);
          const win = same ? bet * PAY3[out[0]] : pair ? Math.round(bet * 1.3) : 0;
          pay(win); if (win) sfx.coin(); res(win ? `You win <b>${win}</b>` + (same ? '!' : '') : 'No luck. Try again'); refreshHud(); } }, 70);
    });
    w.querySelectorAll('.c-wb button').forEach(b => b.addEventListener('click', () => {
      if (spinning || !stake()) return; spinning = true; sfx.click(); res('');
      const k = Math.floor(Math.random() * WHEEL.length), from = wheelA, TAU = Math.PI * 2, tgt = -k / WHEEL.length * TAU, to = tgt + Math.floor(from / TAU) * TAU - TAU * 5;
      const t0 = performance.now(), T = 3200;
      const step = now => { const u = Math.min(1, (now - t0) / T), e = 1 - Math.pow(1 - u, 3); wheelA = from + (to - from) * e; drawWheel(cvw, wheelA);
        if (u < 1) { requestAnimationFrame(step); return; }
        wheelA = -k / WHEEL.length * Math.PI * 2; spinning = false;
        const c = WHEEL[k], win = c === b.dataset.c ? bet * (c === 'g' ? 14 : 2) : 0; pay(win); if (win) sfx.coin();
        res(({ r: 'Red', b: 'Black', g: 'Green' })[c] + (win ? ` · you win <b>${win}</b>` : ' · no luck')); refreshHud(); };
      requestAnimationFrame(step);
    }));
  }

  // ---------- tuning garage ----------
  const TUNE = [
    ['paint', 'Paint', 300, [[0xe53935, 'Red'], [0xff8f00, 'Orange'], [0xffd21f, 'Yellow'], [0x43a047, 'Green'], [0x00acc1, 'Teal'], [0x1e63d6, 'Blue'], [0x5e35b1, 'Purple'], [0xec407a, 'Pink'], [0xf4f4f2, 'White'], [0x9aa3ab, 'Silver'], [0x3a3d44, 'Graphite'], [0x111214, 'Black']]],
    ['rims', 'Rims', 0, [['std', 'Standard', 0], ['sport', 'Sport', 400], ['black', 'Black', 400], ['red', 'Red', 400], ['gold', 'Gold', 800]]],
    ['spoiler', 'Spoiler', 0, [[0, 'None', 0], [1, 'Small', 350], [2, 'Big wing', 600]], 'car'],
    ['tint', 'Window tint', 0, [[0, 'Clear', 0], [1, 'Light', 200], [2, 'Dark', 350], [3, 'Limo', 500]], 'car'],
    ['int', 'Interior', 0, [[0x2a2b30, 'Black', 0], [0xd8c3a0, 'Beige', 300], [0xb3261e, 'Red', 400], [0xf2f0ea, 'White', 400], [0x2f4f8f, 'Blue', 400]], 'car'],
    ['neon', 'Neon underglow', 0, [[0, 'Off', 0], [0x00e5ff, 'Blue', 500], [0xff2bd6, 'Pink', 500], [0x39ff14, 'Green', 500], [0xff3b30, 'Red', 500]]],
    ['stage', 'Engine', 0, [[0, 'Stock', 0], [1, 'Stage 1 · +12% speed', 800], [2, 'Stage 2 · +24% speed', 1600], [3, 'Stage 3 · +36% speed', 2800]]]
  ];
  let tuneCar = 0;
  function renderTuning() {
    const grid = $('.c-grid'), bal = api.balance();
    $('.c-shop-h b').textContent = SHOP_NAME.tuning; $('.c-shop-h span').innerHTML = COIN(18) + bal; grid.innerHTML = '';
    if (!state.cars.length) { const e = document.createElement('div'); e.className = 'c-tabs'; e.style.color = '#888'; e.textContent = 'You have no car yet. Buy one at the Car dealership, then tune it here.'; grid.appendChild(e); return; }
    tuneCar = Math.min(tuneCar, state.cars.length - 1);
    grid.appendChild(tabsEl(state.cars.map((c, i) => [i, (ITEM[c.id] || {}).name || c.id]), tuneCar, k => { tuneCar = +k; renderTuning(); }));
    const c = state.cars[tuneCar], spec = ITEM[c.id], t = c.tune || {};
    const pv = document.createElement('div'); pv.className = 'c-gi c-lookpv';
    pv.classList.add('c-tunepv'); pv.innerHTML = `<img ${thumb({ id: 'tn_' + c.u + JSON.stringify(t), big: 1, build: (g, h) => spec.build(g, h, t) })} alt="">`; grid.appendChild(pv);
    for (const [k, title, base, opts, only] of TUNE) {
      if (only && spec.kind !== only) continue;
      const row = document.createElement('div'); row.className = 'c-trow'; row.innerHTML = `<b>${title}</b><div></div>`;
      const cur = t[k] ?? (k === 'rims' ? 'std' : k === 'int' ? 0x2a2b30 : k === 'paint' ? null : 0);
      for (const [val, name, pr] of opts) {
        const price = pr ?? base, on = cur === val, b = document.createElement('button');
        if (k === 'paint') { b.className = 'c-swb' + (on ? ' on' : ''); b.style.background = hexc(val); b.title = name + ' · ' + price; }
        else { b.className = on ? 'on' : ''; b.innerHTML = esc(name) + (price && !on ? ` <i>${price}</i>` : ''); }
        b.disabled = on || price > bal;
        b.addEventListener('click', () => tuneBuy(c, k, val, price, name));
        row.lastChild.appendChild(b);
      }
      grid.appendChild(row);
    }
  }
  function tuneBuy(c, k, val, price, name) {
    if (price > api.balance()) return;
    flush();
    const next = JSON.parse(JSON.stringify(state)), nc = next.cars.find(x => x.u === c.u); nc.tune = { ...(nc.tune || {}), [k]: val };
    if (price && api.buy && api.buy(price, next) === false) { toast('Not enough coins'); return; }
    c.tune = { ...(c.tune || {}), [k]: val }; if (!price) persist();
    const v = fleet.find(f => f.u === c.u);
    if (v) { v.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); v.g.clear(); v.g.userData = {}; v.spec.build(v.g, H, c.tune); }
    sfx.coin(); toast(name + ' done'); refreshHud(); renderTuning();
  }

  function renderMats() {
    const bal = api.balance(), grid = $('.c-grid');
    $('.c-shop-h b').textContent = 'Build It · materials'; $('.c-shop-h span').innerHTML = COIN(18) + bal; grid.innerHTML = '';
    grid.appendChild(tabsEl(MAT_TABS, matTab, k => { matTab = k; renderShop(); }));
    MATS.filter(it => it.tab === matTab).forEach(it => {
      const have = state.mats[it.id] || 0, d = document.createElement('div'); d.className = 'c-gi';
      d.innerHTML = `<img ${thumb(it)} alt=""><b>${esc(it.name)}</b><small>${have ? 'You have ' + have : '&nbsp;'}</small>
        <div class="c-pr">${COIN(14)}${it.price}</div><div class="c-two"><button ${it.price > bal ? 'disabled' : ''}>Buy 1</button><button ${it.price * 5 > bal ? 'disabled' : ''}>Buy 5</button></div>`;
      const [b1, b5] = d.querySelectorAll('.c-two button'); b1.addEventListener('click', () => buyMat(it, 1)); b5.addEventListener('click', () => buyMat(it, 5));
      grid.appendChild(d);
    });
  }

  // build mode: pick a material, tap your plot to place it, drag pieces around, rotate or remove them
  const bselMark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffc300, transparent: true, opacity: 0.6, depthWrite: false }));
  bselMark.rotation.x = -Math.PI / 2; bselMark.position.y = 0.2;
  const pieceDims = e => { const it = MAT[e.id]; return e.r % 2 ? [it.d, it.w] : [it.w, it.d]; };
  function placePiece(g, x, z) {
    const pl = PL[g.userData.pid], e = g.userData.e, [w, d] = pieceDims(e), hx = pl.w / 2 - 0.2 - w / 2, hz = pl.d / 2 - 0.2 - d / 2;
    e.x = Math.max(-hx, Math.min(hx, Math.round(x * 2) / 2)); e.z = Math.max(-hz, Math.min(hz, Math.round(z * 2) / 2));
    g.position.set(e.x, 0, e.z);
  }
  function bselect(g) {
    bsel = g; bselMark.removeFromParent();
    if (g) { const it = MAT[g.userData.e.id]; bselMark.scale.set(it.w + 0.3, it.d + 0.3, 1); bselMark.position.y = it.roof ? 3.4 : 0.2; g.add(bselMark); $('.c-bsel b').textContent = it.name; }
    $('.c-bsel').classList.toggle('on', !!g);
  }
  function renderPalette() {
    $('.c-btabs').innerHTML = ''; $('.c-btabs').appendChild(tabsEl(MAT_TABS, btab, k => { btab = k; renderPalette(); }));
    const pal = $('.c-pal'); pal.innerHTML = '';
    MATS.filter(it => it.tab === btab).forEach(it => {
      const n = state.mats[it.id] || 0, b = document.createElement('button'); b.className = 'c-it' + (btool === it.id ? ' on' : '') + (n ? '' : ' none');
      b.innerHTML = `<img ${thumb(it)} alt="">${esc(it.name)}<i>${n}</i>`;
      b.addEventListener('click', () => { if (!n) { toast('Buy ' + it.name.toLowerCase() + ' at Build It on the main street'); return; } btool = btool === it.id ? null : it.id; renderPalette(); hint(); });
      pal.appendChild(b);
    });
  }
  function setBuild(pid) {
    if (pid && fp) setView(false);
    if (seated) standUp();
    building = pid; bselect(null); bdrag = null; btool = null; stopInput();
    root.classList.toggle('building', !!pid);
    if (pid) { camYaw = 0; camPitch = 0.95; renderPalette(); }
    else {
      plotSolids(); persist();
      if (blocked(player.position.x, player.position.z)) { const pl = PL[plotOf(player.position) || 'p1']; player.position.set(pl.x, 0, pl.z + pl.d / 2 + 1.6); }
    }
    hint();
  }
  const plotOf = p => { for (const pl of PLOTS) if (Math.abs(p.x - pl.x) < pl.w / 2 && Math.abs(p.z - pl.z) < pl.d / 2) return pl.id; return null; };
  $('.c-bdone').addEventListener('click', () => setBuild(null));
  $('.c-bsel').addEventListener('click', ev => {
    const a = ev.target.dataset.b; if (!a || !bsel) return;
    const e = bsel.userData.e;
    if (a === 'rot') { e.r = (e.r + 1) % 4; lastR = e.r; bsel.rotation.y = e.r * Math.PI / 2; placePiece(bsel, e.x, e.z); persist(); }
    else if (a === 'del') {
      const g = bsel, d = state.plots[building]; bselect(null); g.parent.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      d.build.splice(d.build.indexOf(e), 1); state.mats[e.id] = (state.mats[e.id] || 0) + 1; renderPalette(); persist();
    } else if (a === 'ok') bselect(null);
  });
  const piecesOf = pid => [...plotView[pid].pieces.children, ...plotView[pid].roofs.children];
  function buildDown(e) {
    aim(e);
    const hit = ray.intersectObjects(piecesOf(building), true).find(h => h.object !== bselMark);
    if (hit) {
      let o = hit.object; while (o.parent && !o.userData.e) o = o.parent;
      bselect(o); const pl = PL[building], f = floorAtY(e, pl.y);
      if (f) { bdrag = { id: e.pointerId, ox: o.position.x - (f.x - pl.x), oz: o.position.z - (f.z - pl.z) }; try { cv.setPointerCapture(e.pointerId); } catch (err) {} }
      return true;
    }
    return false;
  }
  function buildTap(e) {
    const pl = PL[building], f = floorAtY(e, pl.y); if (!f) return;
    const lx = f.x - pl.x, lz = f.z - pl.z;
    if (Math.abs(lx) > pl.w / 2 || Math.abs(lz) > pl.d / 2) { bselect(null); return; }
    if (!btool) { bselect(null); toast('Pick a material below first'); return; }
    if (!(state.mats[btool] > 0)) { btool = null; renderPalette(); return; }
    const en = { u: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), id: btool, x: lx, z: lz, r: lastR };
    state.plots[building].build.push(en); state.mats[btool]--;
    const g = makePiece(building, en); placePiece(g, lx, lz); bselect(g); sfx.click();
    if (!state.mats[btool]) btool = null;
    renderPalette(); persist();
  }

  // ---------- map with quick travel ----------
  const MX0 = -XMAX, MX1 = XMAX, MZ0 = -238, MZ1 = 68;
  let mapSpots = [];
  function drawMap() {
    const cvm = $('.c-mapc canvas'), Wd = 960, Ht = Math.round(Wd * (MZ1 - MZ0) / (MX1 - MX0));
    cvm.width = Wd; cvm.height = Ht; const c = cvm.getContext('2d'), k = Wd / (MX1 - MX0);
    const X = x => (x - MX0) * k, Z = z => (z - MZ0) * k;
    world.mapBase(c, X, Z, k);
    const rect = (x0, z0, x1, z1, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k, 4); c.fill(); };
    mapSpots = [];
    c.font = '700 15px -apple-system,Segoe UI,Roboto,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const b of BUILDINGS) {
      rect(b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2, '#' + b.accent.toString(16).padStart(6, '0'));
      c.fillStyle = '#fff'; c.fillText(b.name.replace('Car dealership', 'Cars'), X(b.x), Z(b.z));
      const d = doors.find(o => o.b === b); if (d) mapSpots.push({ x: X(b.x), z: Z(b.z), r: b.w * k / 2, go: [d.x, d.z + (b.face || 1)] });
    }
    c.fillStyle = '#fff'; c.font = '600 12px -apple-system,Segoe UI,Roboto,sans-serif'; c.fillText('Parking', X(-29.45), Z(9)); c.fillText('Car park', X(23), Z(18));
    mapSpots.push({ x: X(-29.45), z: Z(9), r: 40, go: [-29.45, 5.4] }, { x: X(23), z: Z(18), r: 50, go: [23, 18] });
    for (const pl of PLOTS) {
      const own = state.plots[pl.id]; rect(pl.x - pl.w / 2 + 0.4, pl.z - pl.d / 2 + 0.4, pl.x + pl.w / 2 - 0.4, pl.z + pl.d / 2 - 0.4, own ? '#7a4a2e' : pl.elite ? '#f0deb0' : '#e6e3c4');
      c.fillStyle = own ? '#fff' : '#6b5a2a'; c.font = '700 13px -apple-system,Segoe UI,Roboto,sans-serif';
      c.fillText(own ? (own.house ? HOUSE[own.house].name.split(' ')[0] : 'My plot') : 'Plot ' + pl.n, X(pl.x), Z(pl.z));
      if (!own) { c.font = '600 11px -apple-system,Segoe UI,Roboto,sans-serif'; c.fillText(pl.price, X(pl.x), Z(pl.z) + 15); }
      mapSpots.push({ x: X(pl.x), z: Z(pl.z), r: Math.min(pl.w, 18) * k / 2, go: [pl.x, pl.z + pl.d / 2 + 1.6] });
    }
    c.fillStyle = '#fff'; c.font = '700 12px -apple-system,Segoe UI,Roboto,sans-serif'; c.fillText('PLOT AVENUE', X(-50), Z(-46)); c.fillText('MAIN STREET', X(-75), Z(0)); c.fillText('Park', X(-24), Z(24)); c.fillText('East park', X(80), Z(29)); c.fillText('SUNSET ROW', X(0), Z(62)); c.fillStyle = '#6b5a2a'; c.fillText('MOUNTAIN', X(0), Z(-232));
    const p = drive ? { x: drive.x, z: drive.z } : player.position;
    c.fillStyle = '#e53935'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(X(p.x), Z(p.z), 8, 0, 7); c.fill(); c.stroke();
  }
  function openMap() { if (building || editing) return; modalOn = true; stopInput(); drawMap(); $('.c-mapw').classList.add('on');
    // the whole map if the window is tall enough for it, else it scrolls and opens where you are
    const box = $('.c-maps'), cvm = $('.c-mapc canvas'), room = $('.c-mapw').clientHeight - 28 - $('.c-mapc .c-shop-h').offsetHeight;
    $('.c-mapc').style.maxWidth = Math.max(480, Math.min(900, Math.floor(room * cvm.width / cvm.height))) + 'px';
    box.scrollTop = ((drive ? drive.z : player.position.z) - MZ0) / (MZ1 - MZ0) * cvm.offsetHeight - box.clientHeight / 2; }
  const closeMap = () => { modalOn = false; $('.c-mapw').classList.remove('on'); };
  $('.c-mapb').addEventListener('click', e => { e.stopPropagation(); openMap(); });
  $('.c-mapx').addEventListener('click', closeMap);
  $('.c-mapw').addEventListener('click', e => { if (e.target === $('.c-mapw')) closeMap(); });
  $('.c-mapc canvas').addEventListener('click', e => {
    const cvm = e.currentTarget, r = cvm.getBoundingClientRect(), x = (e.clientX - r.left) * cvm.width / r.width, z = (e.clientY - r.top) * cvm.height / r.height;
    const s2 = mapSpots.find(o => Math.abs(o.x - x) < o.r && Math.abs(o.z - z) < o.r * 0.8); if (!s2) return;
    closeMap();
    if (drive) { toast('Get out of the car first'); return; }
    if (seated) standUp();
    if (W !== cityW) goTo(cityW, s2.go[0], s2.go[1], 0); else { player.position.set(s2.go[0], 0, s2.go[1]); first = true; }
    gy = groundAt(s2.go[0], s2.go[1]);
    heading = 0; camYaw = 0; sfx.door();
  });

  // ---------- loop ----------
  function resize() { const w = root.clientWidth || 1, h = root.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (away) renderer.render(W.scene, camera); }
  addEventListener('resize', resize); resize();
  const camPos = new THREE.Vector3(), look = new THREE.Vector3();
  const R = 0.45;
  function groundAt(x, z) {
    let h = 0; for (const [a, b, c, d, t] of floors) if (t > h && x >= a && x <= c && z >= b && z <= d) h = t;
    return Math.max(h, mountH(x, z));
  }
  // is the way from (x, z) towards (x2, z2) a bank too steep to go up? k: the steepest slope, d: how far ahead to look. Going down is always free
  function tooSteep(x, z, x2, z2, k, d) {
    if (W !== cityW || z > -70) return false; const l = Math.hypot(x2 - x, z2 - z); if (l < 1e-6) return false;
    return groundAt(x + (x2 - x) / l * d, z + (z2 - z) / l * d) - groundAt(x, z) > k * d;
  }
  function blocked(x, z, rr = R, skip = null) {
    if (W.out(x, z)) return true;
    for (const [a, b, c, d] of W.solids) if (x > a - rr && x < c + rr && z > b - rr && z < d + rr) return true;
    if (W.bsolids) for (const [a, b, c, d] of W.bsolids) if (x > a - rr && x < c + rr && z > b - rr && z < d + rr) return true;
    for (const [cx, cz, r] of W.circles) if ((x - cx) ** 2 + (z - cz) ** 2 < (r + rr) ** 2) return true;
    if (W === cityW && !drive && world.hitTraffic(x, z, rr)) return true;
    if (W.dyn) for (const v of W.dyn) if (v !== skip && v !== drive) for (const [cx, cz, r] of vehCircles(v)) if ((x - cx) ** 2 + (z - cz) ** 2 < (r + rr) ** 2) return true;
    return false;
  }
  // the whole room fits on screen, camera from the open front side; on a narrow screen it comes closer and follows you sideways
  function roomCam() {
    const panel = editing ? $('.c-edit').offsetHeight / root.clientHeight : 0;
    const vf = camera.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect), a = Math.max(0.55, Math.min(1.4, camPitch + 0.1));
    const rw = W.rw || RW, rd = W.rd || RD, need = (rw + 1.2) / 2 / Math.tan(hf / 2), deep = (rd + 1.6) / 2 / Math.tan(vf / 2) * (1 + panel);
    const dist = (editing ? Math.max(need, deep) : Math.max(deep, Math.min(need, Math.max(deep * 1.15, 21)))) * hzoom, half = Math.tan(hf / 2) * dist, room = Math.max(0, (rw + 1.2) / 2 - half);
    look.set(Math.max(-room, Math.min(room, player.position.x)), 0, 0.6 + panel * 6);
    const hz = Math.cos(a) * dist; camPos.set(look.x + Math.sin(camYaw) * hz, Math.sin(a) * dist, look.z + Math.cos(camYaw) * hz);
  }
  // how steep the camera must look down so that no house stands between it and you
  function clearPitch(px, py, pz, yw, pt, dist) {
    const sx = Math.sin(yw), sz = Math.cos(yw), reach = Math.cos(pt) * dist + 1; let best = pt;
    for (const list of [world.tall, ptall]) for (const [a, b, c, d, h] of list) {
      if (h < py + 1.5) continue; let t0 = 0, t1 = reach;
      for (const [o, v, lo, hi] of [[px, sx, a - 0.4, c + 0.4], [pz, sz, b - 0.4, d + 0.4]]) { if (Math.abs(v) < 1e-5) { if (o < lo || o > hi) { t1 = -1; break; } continue; } const q0 = (lo - o) / v, q1 = (hi - o) / v; t0 = Math.max(t0, Math.min(q0, q1)); t1 = Math.min(t1, Math.max(q0, q1)); }
      if (t1 < t0 || t1 < 0.01) continue; best = Math.max(best, Math.min(1.42, Math.atan2(h - py - 0.6, Math.max(0.5, t0))));
    }
    if (pz < -60) for (let t = 2; t < reach; t += 2) { const h = groundAt(px + sx * t, pz + sz * t) - py; if (h > 0.6) best = Math.max(best, Math.min(1.22, Math.atan2(h, t) + 0.06)); }   // the mountain itself
    return best;
  }
  let camP = PITCH, camSpd = 0;
  // slow phone? draw fewer pixels and a smaller shadow picture
  let qT = 0, qN = 0;
  function watchSpeed(raw) {
    if (api.quality != null || raw > 0.25 || modalOn) { qT = qN = 0; return; }
    qT += raw; if (++qN < 70) return; const avg = qT / qN; qT = qN = 0;
    if (avg < 0.0265 || quality >= QUAL.length - 1) return;
    quality++; try { localStorage.setItem('tgr_city_q', quality); } catch (e) {}
    renderer.setPixelRatio(basePR * QUAL[quality][0]); resize();
    if (sun.shadow.mapSize.x !== QUAL[quality][1]) for (const l of [sun, lamp]) { l.shadow.mapSize.setScalar(QUAL[quality][1]); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } }
  }
  let last = performance.now(), raf = 0, first = true;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000, dt = Math.max(0, Math.min(0.05, raw)); last = now; watchSpeed(raw);
    // move
    let mx = 0, mz = 0, len = 0;
    tickTime(dt);
    if (drive) driveStep(dt);
    else if (seated) {
      const mv = !modalOn && (keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD || keys.ArrowUp || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight || Math.hypot(jx, jy) > 0.5);
      heading = seated.hd;
      if (seated.lie) { player.position.set(seated.x, seated.y, seated.z); player.rotation.x = seated.sun ? -1.2 : -Math.PI / 2; }
      else { player.position.set(seated.x, seated.y - 0.77, seated.z); player.rotation.x = 0; }
      anim.step(rig, { mode: seated.lie ? 'lie' : 'sit', speed: 0, run: 0, hd: heading }, dt);
      if (mv && !seated.lie) standUp();
    } else {
    if (!modalOn && !editing && !building) {
      if (keys.KeyW || keys.ArrowUp) mz -= 1; if (keys.KeyS || keys.ArrowDown) mz += 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
      mx += jx; mz += jy;
    }
    len = Math.hypot(mx, mz);
    {
      const on = len > 0.08, k = Math.min(1, len), fast = keys.ShiftLeft || keys.ShiftRight || k > 0.95 && joyId !== null, speed = on ? (fast ? 9 : 5) * k * (W.room ? 0.68 : 1) : 0;
      let dx = on ? mx / len : 0, dz = on ? mz / len : 0;
      { const ry = fp ? yaw : camYaw, s = Math.sin(ry), c = Math.cos(ry); [dx, dz] = [dx * c + dz * s, -dx * s + dz * c]; } // relative to where the camera looks
      // speed builds up and dies down over a few steps
      const e = 1 - Math.exp(-(on ? 11 : 15) * (jumpH > 0 ? 0.35 : 1) * dt); pvx += (dx * speed - pvx) * e; pvz += (dz * speed - pvz) * e; if (!on && Math.hypot(pvx, pvz) < 0.05) pvx = pvz = 0;
      const p = player.position, stuck = blocked(p.x, p.z), nx = p.x + pvx * dt, nz = p.z + pvz * dt;
      if (stuck ? !W.out(nx, nz) : !blocked(nx, p.z) && !tooSteep(p.x, p.z, nx, p.z, 1.3, 0.5)) p.x = nx; else pvx = 0;
      if (stuck ? !W.out(p.x, nz) : !blocked(p.x, nz) && !tooSteep(p.x, p.z, p.x, nz, 1.3, 0.5)) p.z = nz; else pvz = 0;
      if (on || fp) { const target = fp ? yaw + Math.PI : Math.atan2(dx, dz); let diff = target - heading; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); heading += diff * (fp ? 1 : 1 - Math.exp(-13 * dt)); }
      const v = Math.hypot(pvx, pvz); walk += dt * v * 1.8;
      if (jumpV || jumpH > 0) { jumpV -= 22 * dt; jumpH += jumpV * dt; if (jumpH <= 0) { jumpH = 0; jumpV = 0; sfx.step(!!W.room); } }
      if (anim.step(rig, { mode: 'walk', speed: W.room ? v * 1.2 : v, run: Math.max(0, Math.min(1, (v - 5) / 3.6)), air: jumpH > 0, vy: jumpV, hd: heading }, dt) && jumpH <= 0) sfx.step(!!W.room);
      len = v > 0.3 ? Math.min(1, v / 5) : 0;
    }
    { const gt = W === cityW ? groundAt(player.position.x, player.position.z) : 0; gy += (gt - gy) * Math.min(1, dt * 16); if (Math.abs(gt - gy) < 0.005 || Math.abs(gt - gy) > 0.5) gy = gt; }
    player.position.y = gy + jumpH; player.rotation.set(0, heading, 0);
    }
    player.rotation.y = heading;
    player.visible = !fp && !(drive && drive.spec.kind === 'car');
    // doors and vehicles you can get into
    near = null; nearVeh = null;
    if (!drive && W === cityW) {
      let best = 1e9;
      for (const v of fleet) { const dd = Math.hypot(player.position.x - v.x, player.position.z - v.z); if (dd < (v.spec.kind === 'car' ? halfL(v) + 1.3 : 2) && dd < best) { best = dd; nearVeh = v; } }
    }
    for (const d of W.doors) {
      const dist = Math.hypot(player.position.x - d.x, player.position.z - d.z);
      d.ring.material.opacity = 0.55 + Math.sin(now / 300) * 0.3;
      if (dist < (W.room ? 1.1 : 2.2) && !drive) near = d;
    }
    if (nearVeh || seated) near = null;
    nearSeat = !drive && !seated && !near && !nearVeh && !editing ? findSeat() : null;
    nearUse = !drive && !near && !editing && !(seated && seated.lie) ? findUse() : null;
    const useMain = !!nearUse && !seated && !nearSeat;
    act.classList.toggle('on', (!!near || !!nearVeh || !!drive || !!seated || !!nearSeat || useMain) && !modalOn && !editing);
    let label = '';
    if (seated) label = seated.lie ? 'Get up' : 'Stand up';
    else if (drive) label = 'Get out';
    else if (nearVeh) label = (nearVeh.spec.kind === 'car' ? 'Drive · ' : 'Ride · ') + nearVeh.spec.name;
    else if (near) label = near.b.id === 'exit' ? 'Go outside' : near.b.play ? near.b.name : near.b.id === 'house' ? 'Go home' : near.b.id === 'phouse' ? 'Go in · ' + near.b.name : near.b.id === 'plot' ? plotLabel(near.b.pid)
      : (SHOPS.includes(near.b.id) ? (near.b.id === 'casino' ? 'Enter · ' : near.b.id === 'barber' ? 'Haircut · ' : 'Shop · ') : 'Enter · ') + near.b.name;
    else if (nearSeat) label = (nearSeat.lie ? 'Lie down · ' : 'Sit · ') + nearSeat.name;
    else if (useMain) label = useLabel(nearUse);
    const html = esc(label) + (touch ? '' : '<small>F</small>');
    if (act.dataset.h !== html) { act.dataset.h = html; act.innerHTML = html; }
    const lying = !!(seated && seated.lie), a2 = (lying || (!!nearUse && !useMain)) && !modalOn && !editing; $('.c-act2').classList.toggle('on', a2);
    if (a2) { const h2 = lying ? 'Sleep' + (touch ? '' : ' <small style="opacity:.7">Z</small>') : esc(useLabel(nearUse)) + (touch ? '' : ' <small style="opacity:.7">E</small>');
      if ($('.c-act2').dataset.h !== h2) { $('.c-act2').dataset.h = h2; $('.c-act2').innerHTML = h2; } }
    if (W === cityW) {
      const ob = []; if (!drive) ob.push([player.position.x, player.position.z, 0.5]);
      for (const v of fleet) if (Math.abs(v.z) < 70) for (const q of vehCircles(v)) ob.push(q);
      world.trafficStep(dt, ob);
      if (kitsLoaded()) { folk = folk || makeFolk({ scene, helpers: PH, blocked, groundAt, say: t => toast(t), touch }); const f = drive && fwd(drive.th); folk.step(dt, camera, player.position, drive ? { x: drive.x, z: drive.z, v: drive.v, fx: f[0], fz: f[1] } : null, night, !drive && !seated); }
      if (!drive && !seated) { const p = player.position, c = world.hitTraffic(p.x, p.z, R * 0.8); // never end up inside a car
        if (c) { const nx = Math.sin(c.th), nz = Math.cos(c.th), side = Math.sign((p.x - c.x) * nx + (p.z - c.z) * nz) || 1; p.x += nx * side * dt * 6; p.z += nz * side * dt * 6; } }
      for (const c of clouds) { c.position.x += dt * 1.2; if (c.position.x > 110) c.position.x = -110; }
      const myPlot = !building && !fp ? plotOf(player.position) : null;
      for (const pl of PLOTS) { const v = plotView[pl.id]; if (!v.roofs.children.length) continue;
        let under = false;
        if (pl.id === myPlot) { const lx = player.position.x - pl.x, lz = player.position.z - pl.z; under = v.roofs.children.some(g => Math.abs(g.position.x - lx) < 1.3 && Math.abs(g.position.z - lz) < 1.3); }
        v.roofs.visible = !under; }
    }
    frontWall.visible = fp; casFront.visible = fp; wallsFull.visible = fp; wallsLow.visible = !fp;
    if (W === casW && casWheel) casWheel.rotation.y = -wheelA;
    if (W === homeW) petStep(dt);
    if (fp && drive) {
      yaw += drive.th - lastTh; lastTh = drive.th;
      const [fx, fz] = fwd(drive.th), off = drive.g.userData.camX || 0, sd = drive.g.userData.camZ || 0;
      camera.position.set(drive.x + fx * off + Math.sin(drive.th) * sd, drive.gy + drive.g.userData.seat, drive.z + fz * off + Math.cos(drive.th) * sd);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    } else if (fp && seated) {
      if (seated.lie) { const c = Math.cos(seated.hd), s = Math.sin(seated.hd); camera.position.set(player.position.x - s * 2.1, seated.y + 0.3, player.position.z - c * 2.1); }
      else camera.position.set(player.position.x, player.position.y + 2.05, player.position.z);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    } else if (fp) {
      heading = yaw + Math.PI;
      camera.position.set(player.position.x, gy + 2.1 + jumpH + Math.sin(walk * 2) * 0.05 * Math.min(1, len), player.position.z);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    } else {
      if (building) {
        const pl = PL[building], dist = (innerWidth < innerHeight ? 46 : 32) * bzoom, hz = Math.cos(camPitch) * dist;
        look.set(pl.x, pl.y, pl.z + 3); camPos.set(pl.x + Math.sin(camYaw) * hz, pl.y + Math.sin(camPitch) * dist, pl.z + 3 + Math.cos(camYaw) * hz);
      } else if (W.room) roomCam();
      else {
        if (drive) {
          lastTh = drive.th;
          if (orbitId === null) { const back = drive.v < -1.5 ? 0 : 1; let d = drive.th - (drive.slip || 0) * 0.5 - Math.PI / 2 - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); camYaw += d * Math.min(1, dt * 2.8) * back; camPitch += (0.36 - camPitch) * Math.min(1, dt * 2); }
        }
        camSpd += ((drive ? Math.abs(drive.v) : 0) - camSpd) * Math.min(1, dt * 3);
        const dist = (drive ? 11.5 + halfL(drive) + camSpd * 0.1 : 17.5) * zoom;
        const py = drive ? drive.gy : gy + jumpH * 0.35; // up on the mountain the camera rises with you
        const want = clearPitch(player.position.x, py, player.position.z, camYaw, camPitch, dist); camP = first ? want : camP + (want - camP) * Math.min(1, dt * 4);
        const hz = Math.cos(camP) * dist, lead = drive ? 0.12 * drive.v : 0, [lx, lz] = drive ? fwd(drive.th) : [0, 0];
        look.set(player.position.x + lx * lead, 1.4 + py, player.position.z + lz * lead);
        camPos.set(look.x + Math.sin(camYaw) * hz, Math.sin(camP) * dist + 1.2 + py, look.z + Math.cos(camYaw) * hz);
        camPos.x = Math.max(-114, Math.min(114, camPos.x)); camPos.z = Math.min(94, camPos.z);
        camPos.y = Math.max(camPos.y, groundAt(camPos.x, camPos.z) + 2);
      }
      if (first) { camera.position.copy(camPos); first = false; } else camera.position.lerp(camPos, 1 - Math.exp(-(drive ? 9 : 7) * dt));
      camera.lookAt(look);
    }
    { const f = fp ? 62 : 45 + (drive ? Math.min(9, camSpd * 0.3) : 0); if (Math.abs(f - camera.fov) > 0.05) { camera.fov += (f - camera.fov) * (first ? 1 : Math.min(1, dt * 6)); camera.updateProjectionMatrix(); } }
    if (W === cityW) {
      const [sx, sy, sz] = sun.userData.dir; // the shadow picture moves in whole texels, so edges don't crawl while you walk
      const tx = 76 / sun.shadow.mapSize.x * 4, px = Math.round((player.position.x - Math.sin(camYaw) * 8) / tx) * tx, pz = Math.round((player.position.z - Math.cos(camYaw) * 8) / tx) * tx, by = Math.round(gy);
      sun.position.set(px + sx, sy + by, pz + sz); sun.target.position.set(px, by, pz); sky.position.copy(camera.position);
      const ma = (state.clock / 60 - 19.6) / 9.8 * Math.PI; moon.position.set(player.position.x - Math.cos(ma) * 150, 20 + Math.sin(ma) * 90, player.position.z - 120);
      stars.position.set(player.position.x, 0, player.position.z);
    }
    let td = 1e9; if (W === cityW) for (const c of traffic) td = Math.min(td, Math.hypot(c.x - player.position.x, c.z - player.position.z));
    sfx.update({ inside: !!W.room, traffic: td, fountain: Math.hypot(player.position.x + 14, player.position.z - 18),
      drive: drive ? { speed: drive.v, max: drive.spec.max, thr: drive.thr || 0, kind: drive.spec.kind } : null });
    if (!shopOn || first) renderer.render(W.scene, camera);   // behind an open shop the picture stands still: the shop pictures get the time
  }
  $('.c-load').remove();
  raf = requestAnimationFrame(frame);
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); flush(); sfx.suspend(); } else if (!away) { sfx.resume(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', onVis);

  // come back where you left: on the street or inside one of your houses
  { const ps = state.pos;
    if (ps && isFinite(ps.x) && isFinite(ps.z)) {
      if (ps.home && (ps.home === 'main' || (state.homes || {})[ps.home])) { if (ps.home !== homeKey) loadHome(ps.home); goTo(homeW, ps.x, ps.z, ps.hd || 0); }
      else if (!ps.home && !blocked(ps.x, ps.z)) { player.position.set(ps.x, 0, ps.z); heading = ps.hd || 0; }
    } }
  // opened from the app at a shop (e.g. Profile > Clothes shop): stand at its door and open it
  if (api.start) { const d = cityW.doors.find(x => x.b.id === api.start); api.start = null;
    if (d) { if (W !== cityW) goTo(cityW, d.x, d.z + (d.b.face || 1), 0); else { player.position.set(d.x, 0, d.z + (d.b.face || 1)); heading = 0; } enter(d); } }
  function close() {
    if (closed) return; closed = true;
    { const p = drive ? { x: drive.x, z: drive.z } : player.position;
      let x = p.x, z = p.z; if (drive) { const [fx, fz] = fwd(drive.th); x -= fz * 2; z += fx * 2; } // next to the car
      if (W === casW) { const cd = cityW.doors.find(d => d.b.id === 'casino'); x = cd.x; z = cd.z - 1.2; }
      state.pos = { home: W === homeW ? homeKey : null, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, hd: heading }; }
    dirty = true; flush();
    cancelAnimationFrame(raf); clearInterval(hudTimer); clearTimeout(toastT);
    if (document.pointerLockElement === cv) document.exitPointerLock();
    document.removeEventListener('mousemove', onLockMove); document.removeEventListener('pointerlockchange', onLockChange); clearTimeout(hintT);
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVis);
    for (const s of [scene, homeScene, casScene]) s.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (m.map && m.map.isTexture) m.map.dispose(); });
    [...mats.values(), ...glowMats.values(), GLOW_EARLY, ceilMat, wallMat, floorMat, plankTex, sky.material, selMark.material, ...artMats.values()].forEach(m => m.dispose());
    for (const o of boardTexs.values()) { o.mat.dispose(); o.tex.dispose(); }
    renderer.dispose(); renderer.forceContextLoss(); if (thumbR) { thumbR.dispose(); thumbR.forceContextLoss(); } sfx.dispose(); removeEventListener('keydown', wake);
    root.remove();
    if (api.onClose) api.onClose();
  }
  return { close, folk: () => folk, player, world, scene, homeScene, renderer, camera, state, fleet, PL, setClock, setView, getIn, getOut, openMap, sitOn, seats: () => seatsHere(), drv: dt => driveStep(dt), blocked: (x, z, r) => blocked(x, z, r), dress: o => dress(o), spots: () => carSpots(), setBuild, buyHouse, buyPlot, openShop, closeShop, keys, get drive() { return drive; }, get items() { return itemsG.children; }, zoom: k => zoomBy(k), cam: (y, p) => { camYaw = y; if (p) camPitch = p; first = true; }, at: (x, z, hd) => { if (W !== cityW) goTo(cityW, x, z, hd || 0); player.position.set(x, 0, z); heading = hd || 0; gy = groundAt(x, z); first = true; },
     go: id => enter({ b: BUILDINGS.find(b => b.id === id) || { id, name: id } }), edit: setEdit, pick: id => select(itemsG.children.find(g => g.userData.e.id === id) || null) };
}
