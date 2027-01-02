const prefix='meu-repertorio-musical-'+self.registration.scope,version=prefix+'-v19.0.1'
const assets=['./','index.html','style.css','rotina.js','app.js','cadastro.js','device.js','pitch.js','biblioteca.js','ornaments.js','diary.js','analysis.js','acoustics.js','manifest.webmanifest','192.png','512.png',...[1,2,3,4,5].map(i=>'catalogo/'+i+'.json')]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix+'-v')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(version).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
})


