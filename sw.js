const C='lg-mxmeoee2';
// cache:'reload' matters: Pages serves this HTML with max-age=600, so a plain addAll
// happily precaches the copy the browser already had and a deploy takes ten minutes
// to show up -- or never, since the fetch handler below is cache-first.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll([new Request('./',{cache:'reload'})])).then(()=>self.skipWaiting()))});
// Every app on adervec.github.io shares one Cache Storage: delete only this app's own old copies (lg-),
// never a sibling's. Pictures keep their names across deploys, so they live in caches of their own that a
// deploy keeps (lg-pics for thumbs, portraits and the like; lg-hd, smaller, for the big zoom files).
const P={'lg-pics':3000,'lg-hd':80};
const trim=async(n,max)=>{const c=await caches.open(n),ks=await c.keys();for(const k of ks.slice(0,Math.max(0,ks.length-max)))await c.delete(k)};
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lg-')&&k!==C&&!(k in P)).map(k=>caches.delete(k))))
  .then(()=>Promise.all(Object.keys(P).map(n=>trim(n,P[n])))).catch(()=>{}).then(()=>self.clients.claim()))});
const puts={};   // writes per picture cache since the worker started: each cache is trimmed on its own count
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const d=u.pathname.split('/').slice(-2)[0], pic=['thumbs','tiny','portraits'].includes(d)?'lg-pics':d==='hd'?'lg-hd':null;
  e.respondWith(caches.open(pic||C).then(async c=>{
    const hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r.ok){c.put(e.request,r.clone());if(pic&&(puts[pic]=(puts[pic]||0)+1)%25===0)trim(pic,P[pic]).catch(()=>{})}return r})
      .catch(()=>hit||(e.request.mode==='navigate'?caches.open(C).then(x=>x.match('./')):Response.error()));
    return hit||net;
  }));
});
