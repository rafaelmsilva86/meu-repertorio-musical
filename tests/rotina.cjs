// node tests/rotina.cjs · sem rede, datas locais e sinais de teste.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const load=file=>fs.readFileSync(file+'.js','utf8')
const box={addEventListener(){},querySelector(){return box},close(){},dataset:{},focus(){},showModal(){}}
let now=0
const env={history:{},document:box,window:{addEventListener(){}},matchMedia:()=>box,structuredClone,crypto,location:{search:''},URL,URLSearchParams,AbortController,setTimeout,clearTimeout,performance:{now:()=>now},localStorage:{getItem(){},setItem(k,v){env.persisted=v}}}
vm.createContext(env)
for(const file of ['pitch','analysis','cadastro','rotina'])vm.runInContext(load(file).replace('return {capture,action','return {make,dates,status,summary,focuses,day,date,suggest,capture,action'),env)
Object.assign(env,env.window)
vm.runInContext(load('app').replace(/boot\(\)\s*$/,'')+'\nthis.test={voice,validate,localDate,state,setup(){go=()=>voice();toast=()=>{}}}',env)
const {test:t,Rotina:r,AnalysisMusic:a}=env
t.setup()
const run=s=>vm.runInContext(s,env)
t.voice();assert.match(box.innerHTML,/Mapear minha região/)
const hz=n=>440*2**((n-69)/12)
const synth=(n,volume,rate=48000,ratio=0)=>Float32Array.from({length:4096},(_,i)=>{
 const angle=hz(n)*2*Math.PI*i/rate
 return volume*(Math.sin(angle)+ratio*Math.sin(2*angle))
})
for(const rate of [44100,48000]){
 for(const n of [40,45,52,60,67,73,84]){
  const tone=synth(n,.008,rate)
  assert.equal(env.frequency(tone,rate),0)
  assert.ok(Math.abs(env.frequency(tone,rate,undefined,true)-hz(n))<.3)
  assert.ok(Math.abs(env.frequency(synth(n,.04,rate,4),rate,undefined,true)-hz(n))<.3)
 }
 let seed=41
 const noise=Float32Array.from({length:4096},()=>((seed=seed*16807%2147483647)/2147483647-.5)*.2)
 assert.equal(env.frequency(noise,rate,undefined,true),0)
}
const hold=(n,drift=0)=>{
 const scan=r.capture()
 for(let i=0;i<28;i++){
  now+=80
  const samples=synth(n+drift*Math.sin(i*2.7),.008)
  if(scan(env.frequency(samples,48000,undefined,true),env.signalLevel(samples)))return i
 }
 assert.fail('Nota não confirmada')
}
r.action('measure')
let scan=r.capture()
now+=19000
assert.equal(scan(0),false)
assert.equal(box.value,0)
now+=1100;assert.ok(scan(0));assert.match(box.innerHTML,/Sinal muito baixo/)
assert.ok(hold(52,.35)>=18);assert.match(box.innerHTML,/Á grave/)
hold(57);assert.match(box.innerHTML,/abaixo/);assert.match(box.innerHTML,/Mi3/)
scan=r.capture()
for(let i=0;i<13;i++){now+=80;assert.equal(scan(hz(45)),false)}
now+=700;assert.equal(scan(0),false)
for(let i=0;i<11;i++){now+=80;assert.equal(scan(hz(45)),false)}
hold(45);assert.match(box.innerHTML,/Á agudo/)
hold(48);assert.match(box.innerHTML,/acima/);assert.match(box.innerHTML,/Lá2/)
scan=r.capture()
for(let i=0;i<40;i++){
 now+=80
 if(scan(i===9?0:i===13?hz(72):hz(60)))break
}
assert.match(box.innerHTML,/Três notas captadas/)
r.action('again1');hold(46);assert.match(box.innerHTML,/Lá♯2/);assert.match(box.innerHTML,/Dó4/)
r.action('finish')
assert.match(box.innerHTML,/Notas sustentadas/)
assert.doesNotMatch(box.innerHTML,/Região mais usada|Referência possível/)
r.submit('profile',{person:'Teste',type:'Barítono',low:'A#2',high:'C4'})
assert.match(r.dashboard(),/Nota natural do teste/)
assert.doesNotMatch(r.dashboard(),/undefined|NaN|Região mais usada/)
run('validate(JSON.parse(persisted))')
r.action('measure');hold(52);hold(45);hold(60);r.action('phrase')
scan=r.capture()
for(let i=0;i<80;i++){
 now+=80
 if(scan(hz(52)))break
}
assert.match(box.innerHTML,/notas variadas/)
scan=r.capture()
for(let i=0;i<80;i++){
 now+=80
 if(scan(hz([50,52,55,52][Math.floor(i/8)%4])))break
}
assert.match(box.innerHTML,/Confirme seu mapa/)
assert.match(box.innerHTML,/Região mais usada/)
assert.match(box.innerHTML,/Barítono/)
assert.equal(r.summary([52,55,60]),null)
assert.equal(r.summary([52,45,60],Array(30).fill(54)),null)
console.log('OK · sinais fracos, harmônicos, ruído, silêncio, falhas breves, pausas, direção, repetição isolada e frase opcional')
r.submit('profile',{person:'<teste>',type:'Barítono',low:'A2',high:'C4'})
assert.match(box.innerHTML,/Quantos dias/)
r.submit('plan',{days:'3',minutes:'5',focus:'Automático'})
assert.match(box.innerHTML,/&lt;teste&gt;/)
assert.match(r.reminder(),/Ver treino/)
let opts
a.lesson=(host,v,o)=>{opts=o;return true}
r.action('play');opts.checkpoint(2);opts.exit()
assert.match(r.reminder(),/Continuar/)
run('state=validate(JSON.parse(persisted))')
r.action('play');assert.equal(opts.round,2)
opts.complete(10,5,Array.from({length:10},(_,i)=>({pitch:54,hit:i<5})));r.action('play');assert.ok(opts.echo)
opts.complete(0,0);r.action('play');opts.complete(0,0)
assert.match(r.dashboard(),/Treino de hoje concluído/)
assert.equal(r.reminder(),'')
run('validate(JSON.parse(persisted))')
assert.throws(()=>run('validate(JSON.parse(persisted.replace(/"id":"soft"/,\'"id":"bad"\')))'))
assert.match(r.dashboard(),/Afinação por nota/)
const p=run('state.vocalPlan'),v=run('state.voice')
assert.equal(r.make(p,v,r.dates(p)[1]).focus,'Ouvido e afinação')
assert.equal(r.make(p,v,r.dates(p)[1]).center,54)
let total=0
for(let days=1;days<=7;days++)for(const minutes of [5,10,15])for(const focus of r.focuses){
 const plan={days,minutes,focus,start:'2028-02-18',history:[],log:{}}
 const ds=r.dates(plan)
 assert.equal(ds.filter(d=>r.day(d)-r.day(plan.start)<7).length,days)
 assert.equal(ds[0],plan.start);assert.ok(r.day(ds.at(-1))-r.day(plan.start)<30)
 for(const d of ds){
  for(const [high,span] of [['C#3',4],['D3',5],['E3',7],['C4',15]]){
   const x=r.make(plan,{...v,high},d)
   assert.equal(x.items.length,minutes===5?3:4)
   assert.ok(['soft','warm'].includes(x.items[0].id))
   assert.ok(['transfer','articulation'].includes(x.items.at(-1).id))
   assert.equal(new Set(x.items.map(i=>i.id)).size,x.items.length)
   let seconds=15*(x.items.length-1)
   for(const it of x.items){
    const drill=a.drill(it.id);assert.ok(drill.span<=span)
    seconds+=drill.duration*it.reps*(it.echo?2:1)
   }
   assert.ok(seconds<=minutes*60+.001&&seconds>=minutes*60-50)
   total++
   if(span===15)plan.log[d]={...x,index:x.items.length,completed:d}
  }
 }
}
const interrupted={...p,log:{[p.start]:{index:1}}}
assert.equal(r.status(interrupted,r.dates(p)[1]).due,p.start)
interrupted.log[p.start].completed=r.dates(p)[1]
assert.ok(!r.status(interrupted,r.dates(p)[1]).due)
run("state.checks.unshift({date:localDate(),text:conditions[2]})")
assert.match(r.dashboard(),/Descanse/)
console.log('OK · mapa, silêncio, perfil, progresso, retomada, pausa e '+total+' combinações de sessões')

// Exercita a integração real de listen() com microfone e relógio simulados.
;(async()=>{
 run('state.checks=[]')
 let next,stops=0,signal,denied=false
 const nodes={}
 const get=k=>nodes[k]??={textContent:'',value:0,focus(){}}
 box.querySelector=get
 env.setTimeout=fn=>(next=fn,1)
 env.clearTimeout=()=>{next=null}
 env.AudioContext=class {
  sampleRate=48000
  async resume(){}
  async close(){}
  createAnalyser(){return {getFloatTimeDomainData:a=>a.set(signal)}}
  createMediaStreamSource(){return {connect(){}}}
 }
 env.navigator={mediaDevices:{async getUserMedia(options){
  assert.equal(options.audio.echoCancellation.ideal,false)
  if(denied)throw {name:'NotAllowedError'}
  return {getTracks:()=>[{stop(){stops++}}]}
 }}}
 r.action('measure')
 denied=true
 await r.action('record')
 assert.match(get('#readout').textContent,/Permissão negada/)
 denied=false
 r.action('pause')
 for(const n of [52,45,60]){
  signal=synth(n,.008)
  await r.action('record')
  for(let k=0;k<26&&next;k++){now+=80;next()}
  assert.ok(get('#vp-level').value>0)
  assert.equal(next,null)
 }
 assert.equal(stops,3)
 assert.match(box.innerHTML,/Três notas captadas/)
 r.action('finish')
 assert.match(box.innerHTML,/Notas sustentadas/)
 console.log('OK · permissão negada, nova tentativa e liberação do microfone nas três etapas')
})().catch(e=>{console.error(e);process.exitCode=1})
