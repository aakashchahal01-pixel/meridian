// Offline copy of the app. A new version waits until the person taps Update or closes the app.
// Other apps share this web address, so only caches named meridian- are ever touched.
const V='meridian-1.1.0';
const SHELL=['./','index.html','app.css','plan.js','plan.json','lock.js','core.js','store.js','calm.js','charts.js','app.js','manifest.webmanifest','icons/180.png','icons/192.png','icons/512.png','voice/lines.json','voice/sounds.json','voice/sounds.mp3','voice/piano.mp3','voice/pads.mp3','voice/flute.mp3','voice/stream.mp3','voice/ocean.mp3','voice/warm.json','voice/warm.mp3','voice/whisper.json','voice/whisper.mp3','voice/deep.json','voice/deep.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('meridian-')&&x!==V&&x!=='meridian-session').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(u.pathname.endsWith('/session.mp3')?'meridian-session':V).then(async c=>{
    const r=await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true});if(!r)return fetch(e.request);
    // Safari asks for sound in pieces, so a piece has to be answered with a piece.
    const m=/^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range')||'');if(!m)return r;
    const b=await r.arrayBuffer(),a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});
  }))});
