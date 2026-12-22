// Keeps the whole game on the phone. Change VERSION whenever any file changes.
const VERSION='airline-fa5ce31d',FILES=["./", "index.html", "sim.js", "land.js", "starts.js", "geist.woff2", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(async k=>{const old=k.filter(x=>x.startsWith('airline-')&&x!==VERSION);await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();
 // an update replaced an older version: reload open copies, or they keep running the old code until the app is closed twice
 if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate?.(c.url).catch(()=>{})})));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
