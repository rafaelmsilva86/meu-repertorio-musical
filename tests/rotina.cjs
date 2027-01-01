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
const scan=r.capture()
for(now=0;now<25000;now+=140){
 const n=now<15000?[50,52,55,52][Math.floor(now/1000)%4]:now<20000?45:60
 scan(440*2**((n-69)/12))
}
assert.ok(scan(0));assert.match(box.innerHTML,/Confirme seu mapa/)
assert.match(box.innerHTML,/Barítono/)
assert.equal(r.summary([[],[],[]]),null)
assert.equal(r.summary([Array(30).fill(54),Array(10).fill(45),Array(10).fill(60)]),null)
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
