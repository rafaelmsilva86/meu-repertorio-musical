// Execute na raiz com node tests/vocalizes.cjs. Sem acesso à rede ou ao microfone.
// Mede as amostras da guia sintetizada. O relógio e os osciladores do piano são simulados.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const host={contains:()=>true,querySelector:()=>null};
const window={addEventListener(){},scrollTo(){}},events={};
const sandbox={Math,Float32Array,window,document:{addEventListener:(k,f)=>events[k]=f},URL,URLSearchParams,location:{search:''},cancelAnimationFrame(){},setTimeout};
vm.runInNewContext(fs.readFileSync('biblioteca.js','utf8')+fs.readFileSync('pitch.js','utf8')+fs.readFileSync('analysis.js','utf8').replace('startFor,exercises,refData','startFor,exercises,refData,soundEvent,hz,settings'),sandbox);
const app=window.AnalysisMusic, {settings,startFor,exercises,refData:a,plan,score,soundEvent,hz}=app._test;
const go=(id,v={})=>{assert.ok(app.shortcut('#'+id+'?v=6CI8FE15AlU'));app.render(host,v,{},()=>true)};
go('vu');assert.match(host.innerHTML,/Escada em VU/);assert.equal((host.innerHTML.match(/data-unit=/g)||[]).length,7);assert.match(host.innerHTML,/data-setting="voice" checked/);
let tones=[],buffers=[],maxCents=0,peak=0,count=0;
const ctx={createBuffer:(channels,n,rate)=>{let x=new Float32Array(n);return{getChannelData:()=>x,rate}},createBufferSource:()=>({connect(){},start(t){buffers.push([t,this.buffer])}}),createOscillator:()=>({frequency:{},connect:n=>n,start(t){tones.push([t,this.frequency.value])},stop(){}}),createGain:()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}},connect:n=>n})};
const studies=app.choices();assert.equal(new Set(studies.map(it=>it.id)).size,55);
for(const it of studies){
 const seq=score(it,a);assert.equal(seq.events.length,(it.offsets.length+2)*6);
 assert.equal(it.offsets.length,it.syllables.length);
 if(exercises.includes(it))assert.equal(seq.cycle,it.id==='vu'?11:9);
 else for(const k of ['why','how','category','skill','listen','error','test','apply','need','advance'])assert.ok(it[k],it.id+' '+k);
 if(it.id==='vu')assert.equal(seq.events.filter(e=>e.r===0&&e.index>=0).map(e=>e.pitches[0]-e.root).join(','),'0,2,4,7,4,2,0');
 let prev;
 for(const ev of seq.events){
  if(prev&&prev.index!==-1)assert.ok(Math.abs(ev.at-prev.at-prev.duration)<1e-7);
  prev=ev;tones=[];buffers=[];soundEvent(ctx,{},it,ev,ev.at,true);
  assert.equal(tones.length,ev.pitches.length*6);
  if(ev.index<0){assert.equal(buffers.length,0);continue}
  count++;assert.equal(buffers.length,1);
  const [t,buffer]=buffers[0],data=buffer.getChannelData(0);
  assert.equal(t,ev.at);assert.equal(t,tones[0][0]);assert.equal(tones[0][1],hz(ev.pitches[0]));
  let mid=Math.floor(data.length*.56),f=sandbox.frequency(data.slice(mid-2048,mid+2048),buffer.rate);
  let c=1200*Math.log2(f/tones[0][1]);maxCents=Math.max(maxCents,Math.abs(c));assert.ok(Math.abs(c)<1,[it.id,ev.index,f,c]);
  for(const n of data)peak=Math.max(peak,Math.abs(n));
  if(it.id==='vu'&&ev.r===0){console.log(it.syllables[ev.index],ev.pitches[0],t.toFixed(3),f.toFixed(2));}
 }
}
console.log({count,peak,maxCents});
assert.ok(peak<.9);
go('vu',{low:'C3',high:'E4'});for(const it of studies)assert.ok(score(it,a).events.flatMap(e=>e.pitches).every(n=>n<=64&&n>=48));
for(const dir of [0,1,2,3])for(const zone of [0,1,2,3]){
 Object.assign(settings,{direction:dir,zone,tempo:108});
 for(const it of studies){
  const seq=score(it,a,6);
  const notes=seq.events.flatMap(ev=>ev.pitches);
  assert.ok(notes.every(n=>n<=64&&n>=48));
  const roots=seq.events.filter(ev=>ev.index===-1).map(ev=>ev.root);
  if(dir)assert.ok(roots.slice(1).every((n,i)=>dir===3?n===roots[i]:dir===2?n<=roots[i]:n>=roots[i]));
  assert.ok(Math.abs(seq.duration-6*seq.cycle*60/108)<1e-6);
 }
}
Object.assign(settings,{direction:0,zone:0,tempo:0});
go('resumo');assert.match(host.innerHTML,/Lá4/);go('preparacao');assert.doesNotMatch(host.innerHTML,/Treinar a escala em VU/);assert.equal((host.innerHTML.match(/v-ex priority/g)||[]).length,5);go('piano');assert.match(host.innerHTML,/Quinta em balanço/);console.log('OK');
