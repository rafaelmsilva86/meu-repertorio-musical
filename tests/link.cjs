const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const box={crypto,TextEncoder,URLSearchParams,Request,Response,Headers,AbortSignal}
let calls=0,layout='alternating'
const bad={key:'A# major',low:'F3',high:'C5',distribution:[{pitch:'C5',weight:5}]}
const sections=[{start:2,end:5,source:'other',cue:'range'},{start:6,end:9,source:'lead',cue:'sustain'},{start:13,end:12,source:'lead',cue:'projection'}]
box.fetch=async(url,opts)=>{
 if(url.includes('oembed'))return Response.json({title:'Teste de metadados'})
 assert.ok(url.endsWith('/interactions'))
 const r=JSON.parse(opts.body)
 assert.equal(r.store,false);assert.equal(r.input[1].type,'video')
 assert.equal(r.input[1].uri,'https://www.youtube.com/watch?v=JV_et_kRpLU')
 assert.ok(!r.response_format.schema.properties.key)
 calls++
 return Response.json({output_text:JSON.stringify({...bad,layout,sections})})
}
vm.runInNewContext(fs.readFileSync('integrations/gemini-worker.js','utf8').replace('export default','globalThis.worker=')+';globalThis.session=issue;globalThis.origin=ORIGIN',box)
const env={SESSION_KEY:crypto.randomUUID(),FREE_TIER_ONLY:'true',GEMINI_API_KEY:'test',GITHUB_CLIENT_SECRET:'test'}
;(async()=>{
 const {session}=await (await box.session(env)).json()
 const send=()=>box.worker.fetch(new Request('https://example.org',{method:'POST',headers:{Origin:box.origin,Authorization:'Bearer '+session,'Content-Type':'application/json'},body:JSON.stringify({videoId:'JV_et_kRpLU',authorized:true})}),env)
 const response=await (await send()).json()
 assert.equal(response.title,'Teste de metadados')
 const a=response.analysis;assert.deepEqual(a.demands,['sustain']);assert.equal(a.sections.length,1)
 for(const k in bad)assert.ok(!(k in a))
 assert.deepEqual((await (await send()).json()).analysis,a)
 layout='unavailable';assert.deepEqual((await (await send()).json()).analysis.demands,[])
 env.FREE_TIER_ONLY='false';assert.equal((await send()).status,503);assert.equal(calls,3)
 console.log('OK · requisições simuladas, separação de metadados, filtro vocal, ausência de áudio e trava gratuita')
})()
