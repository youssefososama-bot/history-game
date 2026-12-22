const prefix='history-game:'+self.registration.scope+':';
const cacheName=prefix+'v12';
const home=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(cacheName);await cache.add(home);await self.skipWaiting()})());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url),scope=new URL(self.registration.scope);
 if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(request.mode==='navigate')event.respondWith((async()=>{
  try{
   const response=await fetch(request);
   if(response.ok&&(url.pathname===scope.pathname||url.pathname===new URL(home).pathname)){
    const cache=await caches.open(cacheName);await cache.put(home,response.clone());
   }
   return response;
  }catch(error){const cache=await caches.open(cacheName);return (await cache.match(home))||Response.error()}
 })());
});
