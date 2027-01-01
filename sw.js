// Offline cache. Bump VERSION after changing app files so devices pick up the update.
const VERSION = 'tgrapp-v109';
const FILES = ['./', './index.html', './sync-db.js', './rpg.js', './extras.js', './stats.js', './motivation.js', './board.js', './snow.js', './xlsx.full.min.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

const OPTIONAL = ['./tgr-widget.js', './assets/city/look-new.jpg', './assets/city/look-old.jpg', './town/app.js', './town/avatar.js', './town/folk.js', './town/board.js', './town/car.js', './town/drive.js', './town/env.js', './town/flat.js', './town/game.js', './town/goods.js', './town/head.js', './town/hero.js', './town/home.js', './town/house.js', './town/index.html', './town/kit.js', './town/map.js', './town/more.js', './town/mount.js', './town/pane.js', './town/room.js', './town/stairs.js', './town/state.js', './town/store.js', './town/tex.js', './town/ui.js', './town/wear.js', './town/yard.js', './city.js', './city-items.js', './city-audio.js', './city-board.js', './city-wear.js', './city-hair.js', './city-build.js','./city-avatar.js', './city-kits.js', './city-world.js', './city-anim.js', './city-folk.js', './vendor/meshopt_decoder.js', './assets/city/kits/home.glb', './assets/city/kits/town.glb', './city-body.js', './assets/city/kits/building.glb', './assets/city/kits/furniture.glb', './assets/city/kits/pets.glb', './assets/city/cloth/flannel.jpg', './assets/city/cloth/tiedye.jpg', './assets/city/cloth/camo.jpg', './assets/city/cloth/puffer.jpg', './assets/city/cloth/hoodie.jpg', './assets/city/cloth/cargo.jpg', './assets/city/cloth/denim.jpg', './assets/city/cloth/khaki.jpg', './assets/city/cloth/boots.jpg', './assets/city/cloth/skate.jpg', './vendor/three.module.min.js', './vendor/GLTFLoader.js', './vendor/BufferGeometryUtils.js', './assets/city/kits/commercial.glb', './assets/city/kits/suburban.glb', './assets/city/kits/roads.glb', './assets/city/kits/industrial.glb', './assets/city/kits/nature.glb', './assets/city/kits/cars.glb'];   // nice to have offline, but a missing one must not block the update

// Skip the browser's HTTP cache on install, otherwise a new VERSION can still pick up stale files.
const fresh = f => new Request(f, { cache: 'reload' });

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(fresh)).then(() => Promise.all(OPTIONAL.map(f => c.add(fresh(f)).catch(() => {})))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// App code (page, .js, .html, manifest): network first so updates show up on the next open; cache only when offline or slow.
// Everything else (icons, the big xlsx lib): cache first, refreshed in the background.
const isCode = u => !u.pathname.includes('/vendor/') && (u.pathname.endsWith('/') || /\.(html|js|webmanifest)$/.test(u.pathname));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req, isCode(url) && !url.pathname.endsWith('xlsx.full.min.js') ? { cache: 'no-cache' } : undefined)
      .then(res => { if (res.ok) cache.put(req, res.clone()); return res; });
    if (isCode(url) && !url.pathname.endsWith('xlsx.full.min.js')) {
      if (!cached) return net.catch(() => Response.error());
      const slow = new Promise(r => setTimeout(() => r(cached), 3000));
      return Promise.race([net.catch(() => cached), slow]);
    }
    net.catch(() => {});
    return cached || net;
  }));
});
