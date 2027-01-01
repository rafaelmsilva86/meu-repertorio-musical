'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('integrations/gemini-worker.js','utf8')
let now=Date.now(),calls=0
const box={crypto,URLSearchParams,TextEncoder,Request,Response,Headers,Date:{now:()=>now},
 fetch:async url=>{calls++;assert.match(url,/github\.com/);return Response.json(calls===1?{access_token:'test',scope:''}:{id:box.owner})}}
vm.runInNewContext(src.replace('export default','globalThis.worker=' )+';globalThis.owner=OWNER;globalThis.origin=ORIGIN',box)
const env={SESSION_KEY:crypto.randomUUID(),GEMINI_API_KEY:'test',GITHUB_CLIENT_SECRET:'test',FREE_TIER_ONLY:'true'}
async function call(body,token='',code=200){
 const req=new Request('https://example.org/',{method:'POST',body:JSON.stringify(body),headers:{Origin:box.origin,'Content-Type':'application/json',Authorization:'Bearer '+token}})
 const res=await box.worker.fetch(req,env);assert.equal(res.status,code);return res.json()
}
const store=new Map()
let device
const indexedDB={open(){const r={result:{close(){},transaction(){
 const tx={objectStore(){return {get:()=>({result:device}),put:v=>device=structuredClone(v),delete:()=>{device=null;return {}}}}}
 queueMicrotask(()=>tx.oncomplete());return tx
}}};queueMicrotask(()=>r.onsuccess());return r}}
const window={indexedDB}
vm.runInNewContext(fs.readFileSync('device.js','utf8'),{crypto,window,indexedDB,TextEncoder,Date:box.Date,localStorage:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k),removeItem:k=>store.delete(k)}})
;(async()=>{
 const {remember,known,renew,forget}=window.AccessDevice
 const {session}=await call({action:'login',code:'abcdefghijk',verifier:'x'.repeat(43)})
 await call({action:'remember'},'',401);await call({check:true},session)
 await remember(call,session);assert.ok(known());assert.equal(device.privateKey.extractable,false)
 now+=365*86400000;await call({check:true},session,401)
 let data
 const token=await renew(body=>{data=body;return call(body)})
 await call({check:true},token)
 await call({...data,proof:'a'.repeat(128)},'',401)
 await call({...data,cert:'a'.repeat(64)},'',401)
 now+=100000;await call(data,'',401)
 await forget();assert.equal(known(),false);assert.equal(device,null);assert.equal(await renew(call),'')
 assert.equal(calls,2)
 console.log('OK · OAuth simulado, consulta protegida, aparelho, renovação após 365 dias, rejeições e saída')
})()
