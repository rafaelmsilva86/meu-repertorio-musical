// Run with node tests/plano.cjs. Exercise the actual handlers with an audio clock.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const saved=new Map(),frames=new Map(),nodes={};
let now=0,id=0,tones=0;
function node(k){
 return nodes[k]??={querySelector:node,querySelectorAll:()=>[],setAttribute(){},contains:()=>true};
}
class AudioContext{
 get currentTime(){return now}
 async resume(){} async close(){}
 createDynamicsCompressor(){return {connect(){}}}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect:n=>n}}
 createOscillator(){return {frequency:{},connect:n=>n,start(){tones++},stop(){}}}
}
const window={addEventListener(){},scrollTo(){}},host=node('host');
const env={window,document:{addEventListener(){}},AudioContext,location:{search:''},URL,URLSearchParams,
 localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
 requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:k=>frames.delete(k)};
const src=fs.readFileSync('analysis.js','utf8').replace('startFor,exercises,refData','startFor,exercises,refData,route,settings,quizNow:()=>quiz,current,click,following,phases,demands,soundEvent,playerNow:()=>player,targetNow:()=>target');
vm.runInNewContext(src,env);
const app=window.AnalysisMusic,t=app._test;
const ids=x=>Array.from(t.route(x),it=>it.id).join(',');
const go=hash=>{assert.ok(app.shortcut(hash));app.render(host,{},null,()=>true)};
const click=async cmd=>{t.click(cmd);await new Promise(r=>setImmediate(r))};
async function tick(seconds){
 now+=seconds;const tasks=[...frames.values()];frames.clear();tasks.forEach(f=>f(now));await new Promise(r=>setImmediate(r));
}
(async()=>{
 const tags=Object.keys(t.demands);
 for(let mask=0;mask<2**tags.length;mask++){
  const demands=tags.filter((k,i)=>mask&(1<<i));
  for(const v of [{},{low:'C3',high:'E3'}]){
   const p=t.plan({demands,low:'A3',high:'A4'},v);
   assert.equal(p.length,5);assert.equal(p.map(x=>x.phase).join(),t.phases.join());
   if(v.low)assert.ok(p.every(it=>Math.max(...it.offsets)<=4));
  }
 }
 // Metadados divergentes, filtro por duração e etapa específica do trecho.
 const video='JV_et_kRpLU';
 assert.equal(t.videoId('https://m.youtube.com/watch?v='+video),video);
 const stored={id:video,title:'Artista A e Artista B - teste',analysis:{source:'gemini',artist:'Artista A e Outro',
  demands:['projection','agility','dynamics','transition'],low:'F3',high:'C5',
  sections:[{start:36,end:39,focus:'agilidade em melismas'},{start:139,end:142,focus:'projeção'},{start:213,end:216,focus:'dinâmica'}]
 },segment:2};
 const restore=x=>{app.shortcut('#preparacao?v='+x.id);app.render(host,{low:'C3',high:'E4'},{items:[x]},()=>true)};
 restore(stored);
 assert.match(host.innerHTML,/antiga sem validação/);assert.match(host.innerHTML,/F3 · C5/);
 assert.equal(app.eligible(t.current()),false);
 await click('tab:analysis');assert.doesNotMatch(host.innerHTML,/Suba |Baixe |t=36s/);
 await click('tab:train');assert.match(host.innerHTML,/Sem dados de canto suficientes/);
 Object.assign(stored.analysis,{engine:'18.0',layout:'alternating'});
 stored.analysis.sections.forEach((s,i)=>s.cue=['agility','projection','dynamics'][i]);
 restore(stored);
 assert.equal(t.current().analysis.low,'');assert.equal(t.current().analysis.high,'');
 assert.equal(app.evidence(t.current()),null);assert.equal(app.recommended(t.current(),{}).length,0);
 assert.match(host.innerHTML,/Conferir trechos/);
 await click('tab:analysis');await click('verify:2');assert.equal(app.eligible(t.current()),false);
 await click('verify:0');assert.equal(app.evidence(t.current()).demands.join(),'agility');
 await click('verify:0');assert.equal(app.eligible(t.current()),false);
 await click('verify:0');await click('verify:1');
 assert.equal(app.evidence(t.current()).demands.join(),'agility,projection');
 stored.analysis.sections.forEach(s=>s.verified=true);
 restore(stored);
 assert.match(host.innerHTML,/t=36s/);
 assert.doesNotMatch(host.innerHTML,/3:33|t=213s|Outro/);
 assert.equal(ids(t.current()),'soft,flow,rhythm,turn,transfer');
 await click('section:1');assert.match(host.innerHTML,/t=139s/);
 assert.equal(ids(t.current()),'soft,flow,agility,projection,transfer');
 await click('tab:analysis');assert.doesNotMatch(host.innerHTML,/3:33|t=213s|semitons/);
 await click('tab:overview');assert.doesNotMatch(host.innerHTML,/Outro/);
 restore({...stored,id:'abc12345678',duration:38});assert.doesNotMatch(host.innerHTML,/&amp;t=|3:33/);
 restore({...stored,id:'abc12345678',duration:39});assert.match(host.innerHTML,/t=36s/);
 assert.doesNotMatch(host.innerHTML,/2:19|3:33/);
 restore({...stored,id:'abc12345678',duration:0});assert.match(host.innerHTML,/não foi confirmada/);
 const ref='#preparacao?v=6CI8FE15AlU';
 go(ref);assert.equal(ids(t.current()),'warm,sustain,pitch,range,transfer');
 assert.equal(t.following('transfer'),undefined);
 assert.match(host.innerHTML,/t=217s/);
 t.settings.voice=false;t.settings.reps=1;
 await click('start');
 for(const k of ['warm','sustain','pitch','range','transfer']){
  assert.equal(t.playerNow().id,k);await tick(16);
 }
 assert.equal(t.playerNow(),null);assert.match(host.innerHTML,/Agora cante a frase/);
 assert.equal(t.current().done.length,5);assert.equal(t.current().applied,false);
 await click('applied');go(ref);assert.ok(t.current().applied);
 await click('section:1');assert.match(host.innerHTML,/t=43s/);assert.equal(t.current().done.length,3);
 assert.equal(t.current().applied,false);assert.match(ids(t.current()),/projection,transfer/);
 await click('swap:soft');go(ref);assert.match(ids(t.current()),/^soft,/);
 await click('reset');await click('start');await click('advance');assert.equal(t.playerNow().id,'sustain');
 await click('play');for(let j=0;j<4;j++)await tick(18);
 assert.equal(t.playerNow(),null);assert.equal(t.current().done.length,4);assert.ok(!t.current().done.includes('soft'));
 await click('tab:train');await click('lab:hub');await click('lab:technique');
 assert.equal((host.innerHTML.match(/data-am="exercise:/g)||[]).length,15);
 await click('exercise:soft');await tick(15);await click('exit');
 assert.equal(t.current().done.length,4);
 await click('lab:focus');assert.match(host.innerHTML,/Prioridades da música/);
 go('#treinos');for(const name of ['Técnica vocal','Melodia e afinação','Treino direcionado','Percepção auditiva'])assert.ok(host.innerHTML.includes(name));
 await click('lab:ear');tones=0;await click('hear');assert.ok(tones>0);
 const q=t.quizNow();await click('guess:'+(1+Math.sign(q.second-q.first)));assert.equal(q.good,1);
 await click('guess:0');assert.equal(q.count,1);await click('pair');assert.equal(t.quizNow().good,1);
 await click('lab:echo');await click('exercise:soft');await tick(2);
 assert.match(node('[data-round]').textContent,/Ouça/);assert.equal(t.targetNow(),null);
 const cycle=t.score(t.exercises.find(e=>e.id==='soft'),null,1).duration;
 await tick(cycle);assert.match(node('[data-round]').textContent,/Sua vez/);assert.ok(t.targetNow());
 const prev=tones;await tick(1);assert.equal(tones,prev);await tick(cycle);assert.equal(frames.size,0);
 assert.equal(t.current().done.length,0);
 console.log('OK · 512 planos, reprodução, saltos, aplicação real separada, troca, persistência, quatro modos e resposta sem guia');
})().catch(e=>{console.error(e);process.exitCode=1});
