// Awaaz Studio: offline files, forced updates and the headers needed for the fast engine
const V='awaaz-app-1.1.0',BIG=/\.(bin|woff2|png)$/,PLAIN=/\/signin\.html$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('awaaz-app-')&&k!=V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data=='skip')self.skipWaiting()});
const head=(r,plain)=>{if(!r||r.type=='opaque'||r.type=='opaqueredirect'||r.status==0||plain)return r;const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','same-origin');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||e.request.headers.has('range')||u.pathname.endsWith('/version.json'))return;
 e.respondWith((async()=>{const c=await caches.open(V),key=u.origin+u.pathname,pl=PLAIN.test(u.pathname);
  if(BIG.test(u.pathname)){const m=await c.match(key);if(m)return head(m)}
  try{const r=await fetch(e.request,BIG.test(u.pathname)?{}:{cache:'no-cache'});if(r.ok)e.waitUntil(c.put(key,r.clone()).catch(()=>{}));return head(r,pl)}
  catch(x){const m=await c.match(key);if(m)return head(m,pl);throw x}})())});
