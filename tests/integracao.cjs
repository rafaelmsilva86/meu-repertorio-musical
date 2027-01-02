// Execute na raiz com node tests/integracao.cjs. Usa o catálogo original e dados fictícios.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const list=[1,2,3,4,5].flatMap(i=>JSON.parse(read('catalogo/'+i+'.json')));
const mem=new Map(),nodes={},events={},frames=new Map();
let clock=0,num=0,ramps=0;
const stub=()=>{};
function node(q){
 return nodes[q]??={addEventListener:stub,style:{},value:'',dataset:{},focus:stub,close:stub,showModal:stub,setAttribute:stub,
  querySelector:node,querySelectorAll:()=>[],classList:{add:stub,toggle:stub},scrollIntoView:stub,contains:()=>true,
  animate:()=>({effect:{target:node(q)},play:stub,pause:stub,cancel:stub})};
}
const param=()=>({setValueAtTime:stub,exponentialRampToValueAtTime(){ramps++},linearRampToValueAtTime:stub});
class AudioContext{
 get currentTime(){return clock}
 async resume(){} async close(){}
 createDynamicsCompressor(){return {connect(){}}}
 createGain(){return {gain:param(),connect:n=>n}}
 createOscillator(){return {frequency:param(),connect:n=>n,start:stub,stop:stub}}
 createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
 createBufferSource(){return {connect:n=>n,start:stub,stop:stub}}
}
const doc={documentElement:node('html'),querySelector:node,querySelectorAll:()=>[],addEventListener(k,f){(events[k]??=[]).push(f)}};
const stack=[];
const env={document:doc,list,URL,URLSearchParams,crypto,AudioContext,AbortController,TextEncoder,location:{hash:'',search:''},navigator:{onLine:false},
 history:{state:null,replaceState(r){this.state=r},pushState(r){stack.push(this.state);this.state=r},back(){this.state=stack.pop();env.popstate({state:this.state})}},
 getComputedStyle:()=>({getPropertyValue:()=>''}),matchMedia:()=>node('media'),scrollY:0,scrollTo:stub,alert:m=>{throw Error(m)},
 localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},
 setTimeout,clearTimeout,structuredClone,requestAnimationFrame:f=>{frames.set(++num,f);return num},cancelAnimationFrame:k=>frames.delete(k),
 addEventListener(k,f){env[k]=f},FormData:class{constructor(el){return new Map(Object.entries(el.data))}}};
env.window=env;vm.createContext(env);
const run=src=>vm.runInContext(src,env);
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
 run(read(file).replace(/boot\(\)\s*$/,'').replace('startFor,exercises,refData','startFor,exercises,refData,click,submit,soundEvent,settings,player:()=>player'));
}
const later=()=>new Promise(r=>setImmediate(r));
const html=()=>node('main').innerHTML;
const press=async c=>{env.AnalysisMusic._test.click(c);await later()};
const click=cmd=>events.click.forEach(f=>f({target:{closest:q=>q==='[data-do]'?{dataset:{do:cmd}}:null}}));
const tick=async t=>{clock+=t;const fs=[...frames.values()];frames.clear();fs.forEach(f=>f(clock));await later()};
const data=()=>JSON.parse(mem.get('repertorio.pro.v1'));
(async()=>{
 run('base=list;render()');
 assert.equal(node('nav').innerHTML.match(/data-do="go:/g).length,5);assert.match(html(),/turntable/);
 click('go:5');assert.match(html(),/Ainda faltam/);
 run("state.theme='escuro';state.meta[list[0].id]={fav:true};state.voice={low:'C3',high:'E4',type:'Barítono'};state.logs=[{date:'2020-02-12',title:'Teste',artist:'Teste',id:list[0].id,g:'Teste'}];state.checks=[{date:'2020-02-12',text:conditions[0]}];state.analysis={items:[{id:'abcdefgh123',title:'Teste antigo',date:'2020-01-01',songId:list[0].id,analysis:{source:'manual',low:'C3',high:'G4',demands:['range']},done:['warm'],practice:[{date:'2020-02-13',comfort:'Confortável'}]}]};state=validate(JSON.parse(JSON.stringify(state)));save()");
 const before=data();click('go:2');assert.match(html(),/Meus Favoritos/);
 assert.equal(node('#favCount').textContent,1);
 node('#stars').open=true;run('favorites()');assert.ok(node('#favList').innerHTML.includes(list[0].id));
 node('#favQuery').value='___xyzabc';run('favorites()');assert.match(node('#favList').innerHTML,/Sem favoritos/);
 click('analyzeFav:'+list[0].id);assert.match(html(),/Teste antigo/);
 await press('tab:analysis');assert.match(html(),/Compatibilidade/);await press('tab:train');assert.match(html(),/1 de 5/);
 click('back');assert.match(html(),/Meus Favoritos/);assert.equal(node('#favQuery').value,'___xyzabc');
 click('go:4');assert.match(html(),/Barítono/);click('go:7');assert.match(html(),/Percepção auditiva/);
 const t=env.AnalysisMusic._test;
 await press('lab:technique');assert.equal(html().match(/data-am="exercise:/g).length,31);
 t.settings.reps=1;
 for(const it of env.AnalysisMusic.choices().slice(15)){
  assert.equal(it.beats.length,it.syllables.length);
  await press('exercise:'+it.id);assert.equal(data().activities[0].stage,'Iniciado');assert.ok(t.player().running);
  await tick(2);await tick(18);
  assert.equal(data().activities[0].stage,'Guia concluída');assert.equal(data().activities[0].confirmed,false);
  await press('practiced');await press('practiced');await press('exit');
 }
 assert.equal(data().activities.length,16);assert.ok(ramps>0);
 await press('lab:focus');await press('exercise:pitch');await press('play');await press('exit');
 assert.equal(data().activities[0].origin,'Treino direcionado');assert.equal(data().activities[0].confirmed,false);
 await press('lab:ear');await press('hear');await press('guess:2');await press('guess:0');
 assert.equal(data().activities[0].heard,1);await press('pair');await press('guess:0');assert.equal(data().activities[0].heard,2);
 await press('lab:echo');await press('exercise:soft');await tick(35);assert.equal(data().activities[0].mode,'Melodia e afinação');
 click('go:5');assert.match(html(),/17 sessões/);assert.match(html(),/Teste antigo/);
 for(const k of ['logs','meta','theme','voice','checks','analysis'])assert.deepEqual(data()[k],before[k],k);
 run("Diary.action('edit:0');Diary.submit({status:'Pratiquei',rating:'Difícil',date:localDate(),origin:'Treino livre',note:'teste'});validate(JSON.parse(JSON.stringify(state)))");
 assert.match(html(),/18 sessões/);
 run("Diary.action('edit:0');Diary.submit({status:'Não pratiquei',rating:'Não avaliado',date:localDate(),origin:'Treino livre',note:''})");
 assert.match(html(),/17 sessões/);
 click('analysis');await t.submit({dataset:{amForm:'add'},data:{link:'https://m.youtube.com/watch?v=1234abcdefg'}});assert.match(html(),/Sem internet/);
 run("state=validate(JSON.parse(JSON.stringify(state)))");assert.ok(data().analysis.items.some(x=>x.id==='abcdefgh123'));
 const many=env.AnalysisMusic.validate({items:Array.from({length:160},(_,i)=>({...before.analysis.items[0],id:String(i).padStart(11,'0')}))});
 assert.equal(many.items.length,160);
 click('go:2');click('song:'+list[0].id);assert.match(node('dialog').innerHTML,/Preparar esta música/);
 click('prepSong:abcdefgh123');assert.match(html(),/Prepare sua música/);
 t.settings.reps=1;await press('start');for(let i=0;i<4;i++){await press('practiced');await tick(25)}
 await press('applied');
 const group=data().activities[0].group;
 assert.equal(data().activities.filter(a=>a.group===group).length,5);
 await press('tab:analysis');
 const form={dataset:{amForm:'manual'},data:{key:'C',low:'C3',high:'D4'}};
 env.FormData=class extends Map{constructor(f){super(Object.entries(f.data))}getAll(){return []}};
 await t.submit(form);
 const edited=data().analysis.items.find(x=>x.id==='abcdefgh123');assert.equal(edited.versions[0].analysis.high,'G4');
 assert.equal(edited.analysis.high,'D4');assert.equal(edited.versions[0].done.length,5);
 run("state=validate(JSON.parse(JSON.stringify(state)));save()");
 assert.equal(data().analysis.items.find(x=>x.id==='abcdefgh123').versions.length,1);
 await press('catalog');assert.match(html(),/Meus Favoritos/);
 click('theme');assert.equal(data().theme,'claro');click('theme');assert.equal(data().theme,'escuro');

 const ctx={Float32Array,Float64Array,self:{},Math};
 vm.runInNewContext(read('acoustics.js'),ctx);
 Object.assign(env,{setInterval,clearInterval});
 env.OfflineAudioContext=class{async decodeAudioData(bytes){const a=new Float32Array(bytes);return {duration:a.length/12000,sampleRate:12000,numberOfChannels:1,length:a.length,getChannelData:()=>a}}};
 env.Worker=class{terminate(){}postMessage(data){ctx.self.postMessage=result=>this.onmessage({data:result});ctx.self.onmessage({data:{...data,pcm:new Float32Array(data.pcm)}})}};
 const samples=Float32Array.from({length:12000*6},(_,i)=>.2*Math.sin(2*Math.PI*[130.8128,164.81,196,261.626][Math.floor(i/18000)]*i/12000));
 const solo={name:'A.wav',size:samples.byteLength,arrayBuffer:async()=>samples.buffer};
 click('analysis');await t.submit({dataset:{amForm:'audio'},data:{solo}});
 const file=()=>data().analysis.items.find(x=>x.id.startsWith('local-'));
 assert.ok(file(),html().slice(0,450));assert.equal(file().analysis.engine,'18.1');
 assert.equal(file().analysis.stats.span,12);assert.equal(file().analysis.low,'C3');assert.equal(file().analysis.high,'C4');
 assert.ok(env.AnalysisMusic.eligible(file()));assert.ok(env.AnalysisMusic.recommended(file()).length);
 await press('tab:analysis');assert.match(html(),/12 semitons/);assert.doesNotMatch(html(),/youtu.be|youtube.com/);
 await t.submit({dataset:{amForm:'audio'},data:{solo}});
 run("state=validate(JSON.parse(JSON.stringify(state)));save()");
 assert.equal(file().versions.length,1);assert.deepEqual(file().analysis,file().versions[0].analysis);
 await t.submit({dataset:{amForm:'audio'},data:{solo:{...solo,arrayBuffer:async()=>new Float32Array(samples.length).buffer}}});
 assert.equal(file().versions.length,1);
 click('go:5');assert.match(html(),/A.wav/);
 console.log('OK · '+list.length+' músicas, navegação, favoritos, dados antigos, 31 exercícios, 16 novas guias, correção, interrupção, percepção, offline');
})().catch(e=>{console.error(e.stack.slice(0,680));process.exitCode=1})
