// Teste simulado do contrato cliente + Worker. Apenas dados de exemplo, sem baixar vídeos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
const id='abcdefgh123',host={querySelector(s){return s==='.am'?{}:null},contains(){return true}};
const memory=new Map(),window={addEventListener(){},scrollTo(){}};
const fixture={audio:'heard',line:'single',layout:'solo',sections:[{start:4,end:15,source:'lead',cue:'sustain'}],
 harmony:{tonic:'F#',mode:'minor'},low:{note:'E3',second:8,source:'lead'},high:{note:'C#5',second:67,source:'lead'}};
const server={Response,Request,crypto,TextEncoder,Headers,AbortSignal,URLSearchParams,
 fetch:async url=>url.includes('oembed')?Response.json({title:'Teste'}):Response.json({output_text:JSON.stringify(fixture)})};
vm.runInNewContext(read('integrations/gemini-worker.js').replace('export default','globalThis.worker=')+';globalThis.session=issue;globalThis.origin=ORIGIN',server);
const secrets={GEMINI_API_KEY:'test',GITHUB_CLIENT_SECRET:'test',FREE_TIER_ONLY:'true',SESSION_KEY:crypto.randomUUID()};
let calls=0,saved;
const env={URL,URLSearchParams,window,document:{addEventListener(){}},location:{search:''},cancelAnimationFrame(){},
 setTimeout,clearTimeout,setInterval,clearInterval,AbortController,structuredClone,FormData:class extends Map{constructor(f){super(Object.entries(f.data||{}))}},
 localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},
 fetch:async(url,opts)=>{
  calls++;assert.equal(JSON.parse(opts.body).protocol,'19.2');
  return server.worker.fetch(new Request(url,{...opts,headers:{...opts.headers,Origin:server.origin}}),secrets);
 }};
vm.runInNewContext(read('analysis.js').replace('startFor,exercises,refData','startFor,exercises,refData,click,submit,current,sessionKey'),env);
const app=window.AnalysisMusic,t=app._test,profile={low:'C3',high:'F4'};
const open=data=>{app.shortcut('#analise');app.render(host,profile,data,d=>{saved=structuredClone(d);return true});t.click('open:'+id)};
const add=()=>t.submit({dataset:{amForm:'add'},data:{link:'https://m.youtube.com/watch?v='+id}});
(async()=>{
 memory.set(t.sessionKey,(await (await server.session(secrets)).json()).session);
 open({items:[{id,analysis:{source:'gemini',engine:'18.2',layout:'solo',sections:[{start:4,end:15,focus:'Vogal sustentada',verified:true,cue:'sustain'}]},done:['warm'],practice:[{notes:'teste'}]}]});
 assert.match(host.innerHTML,/Atualizar tom e notas pelo link/);
 await add();assert.equal(calls,1);
 assert.match(host.innerHTML,/Fá♯ menor/);assert.match(host.innerHTML,/Mi3/);assert.match(host.innerHTML,/Dó♯5/);
 assert.match(host.innerHTML,/21 semitons/);assert.match(host.innerHTML,/Conferir em 1:07/);
 assert.equal(saved.items[0].versions[0].analysis.engine,'18.2');assert.equal(saved.items[0].done[0],'warm');
 open(saved);await add();assert.equal(calls,1);
 t.click('tab:analysis');assert.match(host.innerHTML,/Dó♯5/);assert.match(host.innerHTML,/0:04 a 0:15/);
 assert.match(host.innerHTML,/data-pitch="73"/);assert.doesNotMatch(host.innerHTML,/Baixe |Suba /);
 assert.equal(t.compatibility(t.current().analysis,profile),null);
 assert.equal(t.current().analysis.sections[0].verified,true);
 fixture.layout='overlap';await t.submit({dataset:{amForm:'ai'}});
 assert.equal(t.current().analysis.estimate.low,'E3');
 await t.submit({dataset:{amForm:'duration'},data:{duration:'0:30'}});
 assert.doesNotMatch(host.innerHTML,/Conferir em 1:07/);
 assert.equal(t.current().practice[0].notes,'teste');
 assert.match(host.innerHTML,/Conferir em 0:08/);
 // Versão 19.1 guardava trechos e impedia nova consulta apesar de não ter nenhuma nota.
 const stale={items:[{id,analysis:{source:'gemini',engine:'19.1',layout:'solo',estimate:{},sections:[{start:4,end:15,focus:'Vogal sustentada',verified:true,cue:'sustain'}]},done:['warm']}]};
 open(stale);assert.match(host.innerHTML,/Atualizar tom e notas/);
 const before=calls;
 fixture.sections=[];fixture.layout='solo';fixture.high.source='unclear';
 await add();assert.equal(calls,before+1);assert.match(host.innerHTML,/Mi3/);
 assert.match(host.innerHTML,/Fá♯ menor/);assert.doesNotMatch(host.innerHTML,/Dó♯5|21 semitons/);
 assert.match(host.innerHTML,/trechos de treino são da consulta anterior/);
 open(saved);assert.equal(t.current().analysis.sections[0].verified,true);
 assert.equal(t.current().done[0],'warm');t.click('tab:analysis');
 assert.match(host.innerHTML,/data-pitch="52"/);
 fixture.high.source='lead';fixture.layout='overlap';fixture.line='lead_with_backing';
 await add();assert.equal(calls,before+2);assert.match(host.innerHTML,/21 semitons/);
 open(saved);assert.match(host.innerHTML,/21 semitons/);
 open({items:[{id,analysis:null,done:[]}]});fixture.line='multiple';fixture.layout='alternating';
 await add();assert.match(host.innerHTML,/Fá♯ menor/);assert.doesNotMatch(host.innerHTML,/Mi3|Dó♯5/);
 open({items:[{id,analysis:null,done:[]}]});fixture.audio='unavailable';
 await add();assert.match(host.innerHTML,/não confirmou acesso ao áudio/);assert.doesNotMatch(host.innerHTML,/Fá♯ menor|Mi3|Dó♯5/);
 fixture.audio='heard';fixture.line='single';fixture.layout='solo';fixture.low.source='unclear';
 fixture.harmony.mode='unknown';fixture.high.note='D♭5';
 await add();assert.match(host.innerHTML,/Dó♯5/);assert.doesNotMatch(host.innerHTML,/Fá♯ menor|Mi3/);
 console.log('OK · atualização de análise antiga, tom, notas, horários, teclado, histórico, cota, recusa de piora e proteção de transposição');
})().catch(err=>{console.error(err.stack.slice(0,480));process.exitCode=1});
