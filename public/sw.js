
const BUILD='__BUILD_ID__';
const SCOPE=self.registration.scope;
const PREFIX='pulso-shell:'+SCOPE+':';
const CACHE=PREFIX+BUILD;
const ASSETS=[
  './','./index.html','./styles.css','./app.js','./catalog.js','./games.js',
  './visuals.js','./iq-bank.js','./iq-game.js','./pwa.js','./runtime-config.js',
  './manifest.webmanifest','./favicon.svg','./icons/icon-192.png',
  './icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'
].map(path=>new URL(path,SCOPE).href);
const ASSET_SET=new Set(ASSETS);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()) if(name.startsWith(PREFIX)&&name!==CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('message',event=>{
  if(event.data==='ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(SCOPE)) return;
  if(request.mode==='navigate') {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      if(BUILD.startsWith('__')) {
        try { return await fetch(request); } catch { }
      }
      return await cache.match(new URL('./index.html',SCOPE).href) || fetch(request);
    })());
    return;
  }
  if(!ASSET_SET.has(request.url)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(BUILD.startsWith('__')) {
      try {
        const response=await fetch(request);
        if(response.ok) await cache.put(request,response.clone());
        return response;
      } catch { }
    }
    return await cache.match(request) || fetch(request);
  })());
});
