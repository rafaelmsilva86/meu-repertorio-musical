const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const box={crypto,TextEncoder,URLSearchParams,Request,Response,Headers,AbortSignal}
let enriched=false,attrs={},calls=0,layout='alternating'
const bad={key:'A# major',low:'F3',high:'C5',distribution:[{pitch:'C5',weight:5}]}
const sections=[{start:2,end:5,source:'other',cue:'range'},{start:6,end:9,source:'lead',cue:'sustain'},{start:13,end:12,source:'lead',cue:'projection'}]
box.fetch=async(url,opts)=>{
 if(url.includes('oembed'))return Response.json({title:'Teste de metadados'})
 assert.ok(url.endsWith('/interactions'))
 const r=JSON.parse(opts.body)
 assert.equal(r.store,false);assert.equal(r.input[1].type,'video')
 assert.equal(r.input[1].uri,'https://www.youtube.com/watch?v=JV_et_kRpLU')
 assert.equal(!!r.response_format.schema.properties.harmony,enriched)
 if(enriched)assert.ok(!r.input[0].text.includes('ou estime notas'))
 calls++
 return Response.json({output_text:JSON.stringify({...bad,layout,sections,...attrs})})
}
vm.runInNewContext(fs.readFileSync('integrations/gemini-worker.js','utf8').replace('export default','globalThis.worker=')+';globalThis.session=issue;globalThis.origin=ORIGIN',box)
const env={SESSION_KEY:crypto.randomUUID(),FREE_TIER_ONLY:'true',GEMINI_API_KEY:'test',GITHUB_CLIENT_SECRET:'test'}
;(async()=>{
 const {session}=await (await box.session(env)).json()
 const send=()=>box.worker.fetch(new Request('https://example.org',{method:'POST',headers:{Origin:box.origin,Authorization:'Bearer '+session,'Content-Type':'application/json'},body:JSON.stringify({videoId:'JV_et_kRpLU',authorized:true,protocol:enriched?"19.1":undefined})}),env)
 const response=await (await send()).json()
 assert.equal(response.title,'Teste de metadados')
 const a=response.analysis;assert.deepEqual(a.demands,['sustain']);assert.equal(a.sections.length,1)
 for(const k in bad)assert.ok(!(k in a))
 assert.deepEqual((await (await send()).json()).analysis,a)
 layout='unavailable';assert.deepEqual((await (await send()).json()).analysis.demands,[])
 enriched=true
 const read=async()=> (await (await send()).json()).analysis
 const low={note:'E3',second:8,source:'lead'},high={note:'C#5',second:60,source:'lead'}
 attrs={harmony:{tonic:'F#',mode:'minor'},low,high}
 assert.deepEqual((await read()).estimate,{})
 layout='solo'
 const ok=await read()
 assert.equal(ok.engine,'19.1');assert.equal(ok.sections.length,1)
 assert.deepEqual(ok.estimate,{key:'F# minor',low:'E3',lowAt:8,high:'C#5',highAt:60})
 for(const variant of [{...low,note:'E'},{...low,note:'F5'},{...low,second:-1},{...low,source:'other'},{...low,second:60},null]){
  attrs.low=variant;assert.deepEqual((await read()).estimate,{key:'F# minor'})
 }
 attrs.low=low;layout='overlap';assert.deepEqual((await read()).estimate,{key:'F# minor'})
 attrs.harmony.mode='changing';assert.deepEqual((await read()).estimate,{changing:true})
 attrs.harmony.mode='major';attrs.harmony.tonic='Bb';assert.deepEqual((await read()).estimate,{key:'Bb major'})
 attrs.sections=[];assert.deepEqual((await read()).estimate,{})
 const before=calls
 env.FREE_TIER_ONLY='false';assert.equal((await send()).status,503);assert.equal(calls,before)
 console.log('OK · requisições simuladas, separação de metadados, filtro vocal, ausência de áudio e trava gratuita')
})()
