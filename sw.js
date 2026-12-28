// Awaaz Studio: offline files, automatic updates and the headers needed for the fast engine
const V='awaaz-app-1.0.0';
const BIG=/\.(wasm|bin|woff2|png)$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('awaaz-app-')&&k!=V)await caches.delete(k);await self.clients.claim()})()));
const head=r=>{if(!r||r.type=='opaque'||r.status==0)return r;const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','same-origin');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||e.request.headers.has('range'))return;
 e.respondWith((async()=>{const c=await caches.open(V),key=u.origin+u.pathname;
  if(BIG.test(u.pathname)){const m=await c.match(key);if(m)return head(m)}
  try{const r=await fetch(e.request,BIG.test(u.pathname)?{}:{cache:'no-cache'});if(r.ok)e.waitUntil(c.put(key,r.clone()).catch(()=>{}));return head(r)}
  catch(x){const m=await c.match(key);if(m)return head(m);throw x}})())});
