/* SPACE EYE service worker.
   Pages: from the network first (so a new version is never hidden), from the device when the network is slow or gone.
   Versioned files (a/, fonts/): from the device. Pictures: from the device, up to a limit. Video and other sites: untouched. */
const VER='__VER__',PAGES='pages-'+VER,FILES='files-'+VER,PICS='pics-__IMG__',FONTS='fonts-1';
const LANG=__PAGES__,SHELL=__SHELL__,FONT=__FONTS__;
const at=p=>new URL(p,self.registration.scope).href;

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(FILES);await c.addAll(SHELL.map(at));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(![PAGES,FILES,PICS,FONTS].includes(k))await caches.delete(k);
  await self.clients.claim();
})()));
/* the page asks, once it is idle, for the rest of its language to be kept */
self.addEventListener('message',e=>{
  const l=e.data&&e.data.keep;if(!Object.prototype.hasOwnProperty.call(LANG,l))return;
  e.waitUntil((async()=>{
    const p=await caches.open(PAGES),f=await caches.open(FONTS);
    for(const u of LANG[l])if(!await p.match(at(u)))try{const r=await fetch(at(u),{cache:'no-cache'});if(good(r))await p.put(at(u),r);}catch(_){return;}
    for(const u of FONT)if(!await f.match(at(u)))try{const r=await fetch(at(u));if(good(r))await f.put(at(u),r);}catch(_){return;}
  })());
});
const good=r=>r&&r.status===200&&r.type==='basic';
const page=async(req,e)=>{
  const u=new URL(req.url),key=u.origin+u.pathname,c=await caches.open(PAGES),kept=await c.match(key);
  const net=fetch(req).then(r=>{if(good(r)&&!r.redirected)e.waitUntil(c.put(key,r.clone()));return r;});
  if(!kept)return net.catch(async()=>await caches.match(at('offline.html'))||Response.error());
  const slow=new Promise(ok=>setTimeout(ok,2500,null));
  return(await Promise.race([net.catch(()=>null),slow]))||kept;
};
const first=async(req,name,e,max)=>{
  const c=await caches.open(name),hit=await c.match(req);if(hit)return hit;
  const r=await fetch(req);
  if(good(r))e.waitUntil(c.put(req,r.clone()).then(async()=>{if(!max)return;const k=await c.keys();for(let i=0;i<k.length-max;i++)await c.delete(k[i]);}).catch(()=>{}));
  return r;
};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin||r.headers.has('range'))return;
  if(r.mode==='navigate'){e.respondWith(page(r,e));return;}
  const p=u.href.slice(self.registration.scope.length);
  if(p.startsWith('a/')||p==='data/sky.json')e.respondWith(first(r,FILES,e));
  else if(p.startsWith('fonts/')&&p.endsWith('.woff2'))e.respondWith(first(r,FONTS,e));
  else if(p.startsWith('img/'))e.respondWith(first(r,PICS,e,160));
});
