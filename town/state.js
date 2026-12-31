// What the player has. Kept in this browser; if the browser refuses, the game just starts anew.
import { START } from './wear.js';
import { APP } from './app.js';
const KEY = 'gorod_proto_1';
export const S = { coins: 10000, inv: {}, placed: null, wear: Object.values(START).filter(Boolean), outfit: { ...START }, look: { skin: 1, eyes: 0, hair: 'short', hairc: 0, beard: 'stubble' }, reno: {}, own: [], food: [], cars: [], homes: {},
  tasks: [['Помыть посуду', 1, 16, 16], ['Вынести коробки', 1, 252, 16], ['Тренировка', 2, 16, 124], ['Лечь до двух', 3, 252, 124]].map(([t, d, x, y], i) => ({ id: 's' + i, t, d, done: false, x, y })) };
// inside TGRAPP the coins are the real ones and the state is kept with the app's own data
if (APP) { const s = APP.load(); if (s) { delete s.coins; Object.assign(S, s); } delete S.coins; Object.defineProperty(S, 'coins', { get: () => APP.balance(), set(v) { const d = Math.round(v - APP.balance()); if (d < 0) APP.spend(-d); else if (d > 0) APP.earn(d); } }); }
else try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s.coins === 'number') Object.assign(S, s); } catch (e) {}
let t = 0; if (!APP && !S.gift4) { S.gift4 = true; S.coins += 40000; }
export const flush = () => { clearTimeout(t); try { if (APP) APP.save(JSON.parse(JSON.stringify(S))); else localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.error(e); } };
export const save = () => { clearTimeout(t); t = setTimeout(flush, APP ? 900 : 200); };
export const wipe = () => { clearTimeout(t); try { localStorage.removeItem(KEY); } catch (e) {} };
