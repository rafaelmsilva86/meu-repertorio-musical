// Execute com node tests/afinacao.cjs. Teste local do player com entrada de áudio simulada.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
let pending,now=0,code='',freq=440,calls=0,stops=0,next=0,mode='ok';
const frames=new Map(),events={},nodes={},track={stop(){stops++}},stream={getTracks:()=>[track],getAudioTracks:()=>[track]};
function node(key){
 return nodes[key]??={style:{},textContent:'',querySelector:node,querySelectorAll:()=>[],setAttribute(k,v){this[k]=v},contains:()=>true,classList:{add(){},remove(){}}};
}
const host=node('host');
class AudioContext{
 constructor(){this.sampleRate=48000}
 get currentTime(){return now/1000}
 async resume(){}async close(){}
 createAnalyser(){return{getFloatTimeDomainData(a){for(let i=0;i<a.length;i++)a[i]=.1*Math.sin(2*Math.PI*i*freq/48000)}}}
 createMediaStreamSource(){return {connect(){},disconnect(){}}}
 createDynamicsCompressor(){return {connect(){}}}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect:n=>n}}
 createOscillator(){return {frequency:{},connect:n=>n,start(){},stop(){}}}
 createBuffer(a,n){return {getChannelData:()=>new Float32Array(n)}}
 createBufferSource(){return {connect(){},start(){}}}
}
const window={isSecureContext:true,addEventListener(){},scrollTo(){}};
const document={addEventListener:(n,f)=>events[n]=f};
const navigator={mediaDevices:{getUserMedia(){calls++;if(mode==='pending')return new Promise(resolve=>pending=resolve);if(mode==='reject')return Promise.reject({name:'NotAllowedError'});return Promise.resolve(stream)}}};
const sandbox={Math,Float32Array,window,document,AudioContext,navigator,URL,URLSearchParams,location:{search:''},setTimeout,clearTimeout,requestAnimationFrame:f=>(frames.set(++next,f),next),cancelAnimationFrame:id=>frames.delete(id)};
vm.runInNewContext(fs.readFileSync('pitch.js','utf8')+fs.readFileSync('analysis.js','utf8'),sandbox);
const app=window.AnalysisMusic;
const click=async am=>{events.click({target:{closest:()=>({dataset:{am}})}});await new Promise(r=>setImmediate(r))};
function advance(ms){for(let i=0;i<ms;i+=25){now+=25;const copy=[...frames.values()];frames.clear();copy.forEach(f=>f(now))}}
const read=()=>node('[data-read]').textContent;
(async()=>{
 app.shortcut('#piano?v=6CI8FE15AlU');app.render(host,{},null,()=>true);
 assert.ok(!/Treinar a escala em VU/.test(host.innerHTML));
 await click('tune');advance(200);assert.match(read(),/Lá4.*440 Hz.*No alvo/);assert.equal(calls,1);
 await click('key:69');freq=415.3;advance(320);assert.match(read(),/Abaixo/);
 freq=466.16;advance(320);assert.match(read(),/Acima/);
 freq=0;advance(150);assert.match(read(),/cante/);
 await click('tune');assert.equal(stops,1);
 await click('play');advance(350);await click('tune');freq=246.94;advance(2000);
 assert.match(read(),/No alvo de Si3/);await click('play');assert.equal(stops,2);assert.equal(frames.size,0);
 mode='reject';await click('tune');assert.match(read(),/bloqueado/);
 mode='pending';await click('tune');await click('tune');pending(stream);await new Promise(r=>setImmediate(r));assert.equal(stops,3);
 mode='ok';await click('tune');document.hidden=true;events.visibilitychange();assert.equal(stops,4);assert.equal(frames.size,0);
 document.hidden=false;
 let round=-1,done=0,exits=0;
 const start=(echo,resume=0)=>app.lesson(host,{low:'C3',high:'E3'},{center:50,label:'Teste',id:'soft',reps:3,echo,round:resume,checkpoint:r=>round=r,complete(){done++},exit(){exits++}});
 start(false);await new Promise(r=>setImmediate(r));advance(7900);
 assert.equal(round,1);assert.equal(done,0);assert.match(host.innerHTML,/Três degraus/);
 await click('exit');assert.equal(exits,1);assert.equal(frames.size,0);
 start(false,round);await new Promise(r=>setImmediate(r));advance(600);assert.equal(round,1);
 advance(15000);assert.equal(done,1);assert.equal(frames.size,0);
 start(true);await new Promise(r=>setImmediate(r));advance(9000);assert.equal(round,0);
 advance(37000);assert.equal(done,2);assert.equal(round,2);assert.equal(frames.size,0);
 console.log('OK · reprodução diária, saída, retomada, eco e conclusão');
 let notes=[];
 freq=130.813;
 app.lesson(host,{low:'C3',high:'E3'},{center:50,label:'Teste',id:'soft',reps:1,echo:false,round:0,checkpoint(){},complete(h,g,rows){notes=rows;console.log('C3 constante:',h,g,JSON.stringify(rows))},exit(){}});
 await new Promise(r=>setImmediate(r));await click('tune');advance(8000);
 assert.equal(notes.length,5);assert.equal(notes.filter(r=>r.hit).length,2);
 console.log('OK · livre, alvo, acima, abaixo, silêncio, durante Play, pausa, bloqueio, cancelamento e segundo plano');
})().catch(e=>{console.error(e);process.exit(1)});
