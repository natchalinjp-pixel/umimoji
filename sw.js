// りあと ことばのうみ: オフライン。V は build_sw.py が APP_VER に そろえる（てで かえない）
const V='2027.01.01-1',CORE='umi-core-'+V,AST='umi-asset',FNT='umi-font',IDX='./__idx';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','assets.json'];
// あたらしい バージョン は まつ（skipWaiting は おや が おした とき だけ）
self.addEventListener('install',e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
// こえ などの json が かわって いたら、ひらく まえに とりかえる（ふるい こえファイルだと ロボットごえに なる）。とれない ときは ふるい まま
const fresh=async()=>{const c=await caches.open(AST),L=await(await(await caches.open(CORE)).match('assets.json')).json(),r=await c.match(IDX);if(!r)return;const h=await r.json();
 for(const p in h)if(p.endsWith('.json')&&L[p]&&h[p]!==L[p])try{const q=await fetch(p,{cache:'no-cache'});if(q.ok){await c.put(p,q);h[p]=L[p]}}catch(x){}
 await c.put(IDX,new Response(JSON.stringify(h)))};
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('umi-core-')&&x!==CORE).map(x=>caches.delete(x)))).then(()=>fresh().catch(()=>{})).then(()=>self.clients.claim())));
// え・こえ: assets.json {ファイル:ハッシュ} と くらべて、ない もの・かわった もの だけ とる。とちゅう で きれて も つぎ に つづき から
let run=null;
async function sync(){const c=await caches.open(AST),L=await(await(await caches.open(CORE)).match('assets.json')).json(),r=await c.match(IDX),h=r?await r.json():{};
 for(const p in h)if(h[p]!==L[p]){await c.delete(p);delete h[p]}
 const Q=Object.keys(L).filter(p=>!h[p]),t=Object.keys(L).length;let n=t-Q.length,w=0;
 const put=()=>c.put(IDX,new Response(JSON.stringify(h))),tell=async()=>{for(const x of await self.clients.matchAll())x.postMessage({n,t})};
 await tell();
 await Promise.all([1,2,3,4].map(async()=>{for(let p;p=Q.shift();){try{const q=await fetch(p,{cache:'no-cache'});if(!q.ok)continue;await c.put(p,q);h[p]=L[p];n++;if(++w%25===0){await put();await tell()}}catch(x){}}}));
 await put();await tell()}
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting();if(e.data==='sync')e.waitUntil(run??=sync().catch(()=>{}).finally(()=>run=null))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),B=new URL('./',self.location);if(q.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.open(FNT).then(async c=>{const m=await c.match(q);if(m)return m;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}));
 if(u.origin!==B.origin||!u.pathname.startsWith(B.pathname))return;// YouTube など は ネット から
 const f=u.pathname.slice(B.pathname.length),core=f===''||f==='index.html';
 e.respondWith((async()=>(await(await caches.open(CORE)).match(core?'./':q,{ignoreSearch:true}))||(await(await caches.open(AST)).match(q,{ignoreSearch:true}))||fetch(q))())});
