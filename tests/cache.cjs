const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const scope='https://example.org/meu-repertorio-musical/',events={}
const self={registration:{scope},addEventListener(k,cb){events[k]=cb},skipWaiting(){self.ready=true},clients:{claim(){self.claimed=true}}}
let broken=true,assets,deleted=[]
const cache={async addAll(requests){
 if(broken)throw Error('falha de rede')
 assets=requests.map(r=>r.url)
},async match(req){if(assets.includes(req.url.split('?')[0]))return 'offline'}}
const prefix='meu-repertorio-musical-'+scope
const caches={async open(key){assert.equal(key,prefix+'-v19.1');return cache},async keys(){return [prefix+'-v19.0.1',prefix+'-v19.1','outra-aplicacao']},async delete(key){deleted.push(key)}}
function fire(k,request){let result;events[k]({request,respondWith:p=>result=p,waitUntil:p=>result=p});return result}
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,caches,Request:class{constructor(url){this.url=new URL(url,scope).href}},fetch(){throw Error('offline')}})
;(async()=>{
 await assert.rejects(fire('install'));assert.equal(self.ready,undefined);assert.equal(deleted.length,0)
 broken=false;await fire('install');await fire('activate')
 assert.deepEqual(deleted,[prefix+'-v19.0.1']);assert.ok(self.claimed)
 const html=fs.readFileSync('index.html','utf8')
 for(const asset of ['./','index.html','acoustics.js',...Array.from(html.matchAll(/(?:href|src)="([^"]+)"/g),m=>m[1]),...[1,2,3,4,5].map(n=>'catalogo/'+n+'.json')]){
  assert.equal(await fire('fetch',{method:'GET',url:new URL(asset+'?abc',scope).href}),'offline',asset)
 }
 assert.equal(fire('fetch',{method:'GET',url:'https://example.org/other'}),undefined)
 assert.equal(fire('fetch',{method:'POST',url:scope}),undefined)
 console.log('OK · instalação interrompida, atualização v19.0.1-v19.1, escopo, cache offline e 5 catálogos')
})()
