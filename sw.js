const C='dawn-v1',F=['./','index.html','style.css','manifest.json','icon.svg','js/main.js','js/world.js','js/combat.js','js/data.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
