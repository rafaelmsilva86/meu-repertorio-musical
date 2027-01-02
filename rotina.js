'use strict';
// Perfil local. O áudio não é gravado. As notas frequentes descrevem só a frase cantada.
window.Rotina=(()=>{
 const types=['A definir','Baixo','Barítono','Tenor','Contralto','Mezzo-soprano','Soprano']
 const focuses=['Automático','Ouvido e afinação','Sustentação','Mudança de região','Ritmo e dicção']
 const phases=['Base e escuta','Controle do ar','Mudanças de região','Fraseado e dicção','Revisão']
 const keys='C C# D D# E F F# G G# A A# B'.split(' ')
 const pt='Dó Dó♯ Ré Ré♯ Mi Fá Fá♯ Sol Sol♯ Lá Lá♯ Si'.split(' ')
 const noteAt=(n,list=pt)=>list[n%12]+(Math.floor(n/12)-1)
 const range=(a,b)=>noteAt(a)+' a '+noteAt(b)
 const btn=(id,s,cls='full')=>button('vp:'+id,s,cls)
 const mainBtn=(id,s)=>btn(id,s,'primary full')
 const small=s=>'<p class="note">'+s+'</p>'
 const valid=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
 const day=s=>Date.parse(s+'T00:00:00Z')/86400000
 const date=n=>new Date(n*86400000).toISOString().slice(0,10)
 function dates(p){
  const weekdays=Array.from({length:p.days},(_,i)=>Math.floor(i*7/p.days))
  return Array.from({length:30},(_,i)=>i).filter(i=>weekdays.includes(i%7)).map(i=>date(day(p.start)+i))
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 const blockedToday=()=>state.checks[0]?.date===localDate()&&state.checks[0].text!==conditions[0]
 let pending=null,later=false
 function limits(v){
  const lo=numberNote(v.low),hi=numberNote(v.high)
  return valid(lo,12,119)&&valid(hi,lo+4,119)?{lo,hi}:null
 }
 function suggest(lo,hi,center){
  // Aproximação por região central. As referências se sobrepõem.
  const mid=(lo+hi+center*2)/4
  const choices=[46,52,57,58,63,68].map((m,i)=>[Math.abs(mid-m),types[i+1]]).sort((a,b)=>a[0]-b[0])
  if(hi-lo<7||choices[0][0]>5)return []
  return choices.filter(c=>c[0]<=choices[0][0]+2).map(c=>c[1])
 }
 // A etapa só avança com uma emissão estável. O tempo de espera não conta.
 const labels=['Á natural','Á grave','Á agudo','Frase opcional']
 const cues=['Cante “á” em uma nota do meio da sua voz, bem fácil.','Cante “á” numa nota mais grave que a natural, sem apertar.','Cante “á” numa nota mais aguda que a natural, sem forçar.','Cante uma frase curta com notas diferentes, sem acompanhamento.']
 const goal=1500,phraseGoal=5000
 const sorted=a=>a.slice().sort((x,y)=>x-y)
 const q=(s,f)=>s[Math.floor((s.length-1)*f)]
 const median=a=>q(sorted(a),.5)
 const voiced=n=>valid(Math.round(n),35,96)
 let take=null
 function summary(tones,phrase=[]){
  const [natural,low,high]=tones
  if(![natural,low,high].every(n=>valid(n,35,96))||low>=natural||natural>=high||high-low<4||high-low>36)return null
  const base={natural,low,high,when:localDate()}
  if(!phrase.length)return {...base,mode:'tones',center:natural}
  const s=sorted(phrase),center=q(s,.5),counts={}
  if(s.length<20||q(s,.95)-q(s,.05)<2||center<low||center>high)return null
  for(const n of s)counts[n]=(counts[n]||0)+1
  const peak=Number(Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||Math.abs(a-center)-Math.abs(b-center))[0])
  return {...base,mode:'phrase',center,from:q(s,.2),to:q(s,.8),peak,
   first:Math.min(low,q(s,.05)),last:Math.max(high,q(s,.95))}
 }
 function measure(){
  if(blockedToday())return popup('Pausa vocal',warning)
  take={tones:[],step:0}
  promptStep()
 }
 function recap(){
  return '<div class="vp-pair">'+take.tones.map((n,i)=>btn('again'+i,labels[i]+' · '+noteAt(n)+' ✓')).join('')+'</div>'
 }
 function promptStep(reason=''){
  const i=take.step,phrase=i===3
  popup('Mapear minha região','<div class="vp">'+
   '<small>'+(phrase?'Etapa opcional':'Nota '+(i+1)+' de 3')+'</small><h3>'+labels[i]+'</h3>'+
   (reason?'<b role="status">'+esc(reason)+'</b>':'')+
   '<p>'+cues[i]+'</p>'+
   small(phrase?'A frase serve para estimar onde você canta mais. Você pode pular esta etapa.':'Sustente por cerca de 2 segundos. A barra avança com 1,5 s de som estável. Respire entre as etapas.')+
   mainBtn('record',reason?'Tentar de novo':phrase?'Cantar a frase':i===0?'Começar com microfone':'Medir '+labels[i].toLowerCase())+
   (phrase?btn('finish','Usar só as três notas'):'')+
   (take.tones.length?small('Toque numa nota para refazê-la. As demais ficam guardadas.')+recap():'')+
   small('Sem piano e sem necessidade de fones. Cante em ambiente tranquilo, longe de música ou TV. Não busque seus limites. Pare se sentir esforço. O áudio fica no aparelho.')+
   btn('profile','Preencher sem microfone')+'</div>')
 }
 function start(){
  const i=take.step
  popup(labels[i],'<div class="vp"><p>'+cues[i]+'</p><h2 id="vp-pitch">…</h2>'+
   '<progress id="vp-time" max="'+(i===3?phraseGoal:goal)+'" value="0" aria-label="Tempo de voz detectada"></progress>'+
   '<b id="readout" aria-live="polite">Iniciando…</b>'+
   '<label>Sinal do microfone<progress id="vp-level" max="1" value="0"></progress></label>'+
   btn('pause','Parar e repetir')+(i===3?btn('finish','Usar só as três notas'):'')+'</div>')
  return listen(true)
 }
 function complete(n){
  const {step:i,tones}=take
  if(i===0&&tones[1]!=null&&n<=tones[1])return promptStep('A nota natural ficou na região grave já medida. Escolha uma nota do meio.')
  if(i===0&&tones[2]!=null&&n>=tones[2])return promptStep('A nota natural ficou na região aguda já medida. Escolha uma nota do meio.')
  if(i===1&&n>=tones[0])return promptStep('Ouvi '+noteAt(n)+'. O grave precisa ficar abaixo de '+noteAt(tones[0])+'.')
  if(i===2&&n<=tones[0])return promptStep('Ouvi '+noteAt(n)+'. O agudo precisa ficar acima de '+noteAt(tones[0])+'.')
  const copy=tones.slice();copy[i]=n
  if(copy.length===3&&!summary(copy))return promptStep('Ouvi '+noteAt(n)+'. Confira as notas. O plano usa de 4 a 36 semitons. Não force para atingir esse intervalo.')
  take.tones=copy
  take.step=copy.length
  if(copy.length<3)return promptStep()
  reviewTake()
 }
 function reviewTake(){
  popup('Três notas captadas','<div class="vp"><p>Confira se as três notas foram confortáveis. Toque em uma delas se quiser repetir.</p>'+recap()+
   mainBtn('finish','Usar as três notas')+btn('phrase','Adicionar frase cantada')+
   small('A frase é opcional. Só com ela dá para estimar a região mais usada nessa amostra.')+'</div>')
 }
 function capture(){
  const i=take.step,phrase=i===3,start=performance.now()
  const time=$('#vp-time'),pitch=$('#vp-pitch'),signal=$('#vp-level'),out=$('#readout')
  let values=[],held=0,last=null,previous=null,hadSignal=false,hadNote=false
  return (freq,rms=0)=>{
   const now=performance.now(),value=69+12*Math.log2(freq/440),ok=voiced(value)
   const delta=last===null?Infinity:now-last
   signal.value=clamp(Math.sqrt(rms*8),0,1)
   hadSignal||=rms>=.004;hadNote||=ok
   if(now-start>=20000){
    promptStep(!hadSignal?'Sinal muito baixo. Confira a entrada do microfone e aproxime um pouco o celular.':!hadNote?'Há som, mas a nota não ficou clara. Tente sem ruído de fundo.':phrase?'Faltou um pouco de voz na frase. Tente de novo ou use apenas as três notas.':'A nota variou ou teve pausas. Respire e repita só esta etapa.')
    return true
   }
   if(!phrase&&(delta>320||(ok&&values.length&&Math.abs(value-median(values))>1.05))){
    // Um único pico ou falha breve não deve apagar o que já foi cantado.
    if(delta<=320&&previous!==null&&Math.abs(value-previous)>.65){previous=value;return false}
    held=0;values=[];last=null
   }
   pitch.textContent=ok?noteAt(Math.round(value))+' · '+Math.round(freq)+' Hz':'…'
   if(!ok){
    out.textContent=rms<.004?'Sinal baixo. Aproxime um pouco o celular.':'Há som. Cante uma nota clara.'
    previous=null
   }else{
    if(last!==null&&delta<=320&&(!phrase||previous!==null))held+=Math.min(delta,155)
    last=now;previous=value
    values.push(phrase?Math.round(value):value)
    out.textContent=phrase?'Continue cantando a frase.':'Mantenha o “á” até a barra encher.'
   }
   time.value=held
   if(phrase&&held>=phraseGoal){
    const result=summary(take.tones,values)
    if(result)profile(result)
    else promptStep('Use notas variadas dentro da faixa medida ou siga com as três notas.')
    return true
   }
   if(!phrase&&held>=goal&&values.length>=10){
    complete(Math.round(median(values)))
    return true
   }
   return false
  }
 }
 function stored(v){
  try{
   const m=JSON.parse(v.mapData)
   if(!m||typeof m.when!=='string'||!Number.isFinite(day(m.when)))return null
   const fields=m.mode==='tones'?['natural']:['from','to','peak','first','last']
   if(!['low','high','center',...fields].every(k=>valid(m[k],35,96)))return null
   return m
  }catch{return null}
 }
 function report(m){
  if(!m)return ''
  if(m.mode==='tones')return '<div class="vp-measure"><small>Notas sustentadas · '+esc(fmt(m.when))+'</small><p>Natural · <strong>'+noteAt(m.natural)+'</strong></p>Grave · '+noteAt(m.low)+'<br>Agudo · '+noteAt(m.high)+
   small('Estas são as três notas que você sustentou. Elas não determinam seu tipo vocal nem onde você canta mais. Confirme se foram confortáveis.')+'</div>'
  const choices=suggest(m.low,m.high,m.center)
  return '<div class="vp-measure"><small>Frase de '+esc(fmt(m.when))+'</small><p>Região mais usada<br><strong>'+range(m.from,m.to)+'</strong></p>Nota mais frequente · '+noteAt(m.peak)+
   small('Faixa observada no mapa · '+range(m.first,m.last)+'. A região mais usada abrange os 60% centrais das leituras da frase.')+
   (choices.length?'<b>Referência possível · '+choices.join(' ou ')+'</b>':'Tipo indefinido nesta amostra.')+
   small('Estimativa pela altura das notas desta amostra. A frase e o tom escolhido influenciam o resultado. Confirme o tipo com seu professor.')+'</div>'
 }
 function profile(result=null){
  pending=result
  const v=state.voice,m=result||stored(v)
  const options=['',...Array.from({length:108},(_,i)=>noteAt(i+12,keys))]
  function choose(k,label,num){
   return '<label>'+label+'<select required name="'+k+'">'+options.map((value,i)=>'<option value="'+value+'" '+(i+11===num?'selected':'')+'>'+(i?noteAt(i+11)+' ('+value+')':'Escolha a nota')+'</option>').join('')+'</select></label>'
  }
  popup(result?'Confirme seu mapa':'Meu perfil vocal',report(m)+
   form('profile',field('person','Nome ou apelido (opcional)',v.person,'text','maxlength="45"')+
    sel('type','Tipo vocal de referência',types,v.type||'A definir')+
    small('Confirme apenas as notas que você canta com facilidade. O plano usa esse intervalo mesmo se o tipo ficar a definir. Os exercícios mais curtos precisam de quatro semitons, como Dó3 a Mi3.')+
    choose('low','Grave confortável',result?.low??numberNote(v.low))+choose('high','Agudo confortável',result?.high??numberNote(v.high)),
    'Salvar perfil')+btn('measure','Refazer mapeamento'))
 }
 function planForm(){
  const p=state.vocalPlan
  if(!limits(state.voice))return profile()
  popup('Plano de 30 dias',form('plan',
   sel('days','Quantos dias por semana?',['1','2','3','4','5','6','7'],String(p?.days||3))+
   sel('minutes','Minutos por sessão',['5','10','15'],String(p?.minutes||10))+
   sel('focus','O que quer melhorar?',focuses,p?.focus)+
   small('O ciclo começa hoje e distribui os treinos pela semana. São 3 lições em 5 minutos ou 4 em 10 e 15 minutos, com tempo para pausas. No automático, o plano usa o mapa e as leituras recentes do afinador.')+
   (p?small('Um novo ciclo encerra o anterior. O total de sessões dos ciclos anteriores fica salvo.'):''),
   p?'Iniciar novo ciclo':'Criar meu plano'))
 }
 function submit(kind,d){
  if(kind==='profile'){
   if(!limits(d))return alert('Confira a ordem e o intervalo das notas. São necessários pelo menos quatro semitons. Se não for confortável, não force.')
   const v=state.voice
   const next={...v,low:d.low,high:d.high,person:d.person,type:d.type}
   if(pending)next.mapData=JSON.stringify(pending)
   if(numberNote(next.min)>numberNote(next.low)||numberNote(next.max)<numberNote(next.high))return alert('Essas notas ultrapassam a extensão registrada. Revise os limites em Registrar minhas notas.')
   const prior=state.voiceMaps;
   const maps=[...(prior||[])],previous=stored(v);
   if(!maps.length&&previous)maps.push({date:previous.when,low:v.low||noteAt(previous.low),high:v.high||noteAt(previous.high),source:'Mapa anterior',data:v.mapData});
   if(pending||v.low!==next.low||v.high!==next.high)maps.unshift({date:localDate(),low:next.low,high:next.high,source:pending?'Microfone e confirmação pessoal':'Informado manualmente',data:pending?next.mapData:''});
   state.voiceMaps=maps;state.voice=next
   if(!save()){state.voice=v;state.voiceMaps=prior;return}
   pending=null
   go(4)
   if(!state.vocalPlan)planForm()
   else toast('Perfil atualizado. As próximas notas usam sua faixa confirmada.')
  }else{
   const prev=state.vocalPlan
   const history=prev?[...prev.history,{start:prev.start,done:finished(prev),total:dates(prev).length}].slice(-60):[]
   state.vocalPlan={start:localDate(),days:+d.days,minutes:+d.minutes,focus:d.focus,history,log:{}}
   if(!save()){state.vocalPlan=prev;return}
   later=false;go(4)
  }
 }
 const drill=id=>AnalysisMusic.drill(id)
 const finished=p=>Object.values(p.log).filter(x=>x.completed).length
 const week=(p,d)=>clamp(Math.floor((day(d)-day(p.start))/7),0,4)
 // Só comparamos alvos que tiveram várias leituras na sessão.
 function byPitch(x){
  return Object.entries(x?.pitches||{}).map(([n,r])=>({n:+n,...r,ratio:r.good/r.heard}))
   .filter(r=>r.heard>=4).sort((a,b)=>a.ratio-b.ratio||b.heard-a.heard)
 }
 function feedback(x){
  const targets=byPitch(x)
  if(!x.heard)return small('Sem notas medidas. Na próxima sessão, use fones e ative “Medir afinação” para comparar a voz com o teclado.')
  const lines=targets.map(r=>'<p>'+noteAt(r.n)+' · '+r.good+' de '+r.heard+' no alvo</p>').join('')
  return small(x.good+' de '+x.heard+' notas medidas perto do alvo (±35 cents).')+
   (lines?'<details><summary>Afinação por nota</summary>'+lines+small('Alvos medidos pelo menos quatro vezes. O piano e o ruído podem afetar a leitura.')+'</details>':'')
 }
 function make(p,v,d){
  const {lo,hi}=limits(v),m=stored(v),span=hi-lo,w=week(p,d)
  const past=Object.values(p.log).filter(x=>x.completed).sort((a,b)=>b.completed.localeCompare(a.completed))
  const n=past.length,prev=past[0],center=clamp(m?.center??Math.round((lo+hi)/2),lo,hi)
  let anchor=center
  const review=byPitch(prev).find(r=>r.ratio<.7&&r.n>=lo&&r.n<=hi)
  let f=focuses.indexOf(p.focus),why='Prioridade escolhida no seu plano.'
  if(!f){
   if(review){
    f=1;anchor=review.n
    why='Na última sessão, '+review.good+' de '+review.heard+' tentativas de '+noteAt(anchor)+' ficaram no alvo. Ouça e repita na região dessa nota.'
   }else if(prev?.heard>=8&&prev.good/prev.heard<.7){
    f=1;why='Na última sessão, menos de 70% das notas medidas ficaram perto do alvo. Ouça e repita com calma.'
   }else if(m&&m.mode!=='tones'&&(m.to>=hi-1||m.from<=lo+1)&&n%2===0){
    f=3;why='Sua frase se concentra perto de uma borda da faixa confirmada. Pratique as mudanças de vogal sem buscar notas mais extremas.'
   }else{
    f=[1,2,3,4,1][w]
    why='Prioridade desta etapa · '+phases[w].toLowerCase()+'.'
   }
  }
  const fits=id=>drill(id).span<=span
  const pick=(a,b)=>fits(a)?a:b
  const ids=[n%2&&span>=9?'warm':'soft']
  const core=[null,pick('pitch','rhythm'),pick(n%2?'vu':'sustain','flow'),'transition',pick(n%2?'agility':'rhythm','rhythm')][f]
  if(p.minutes>5&&f!==2)ids.push(pick(n%2?'sustain':'flow','flow'))
  ids.push(core)
  if(p.minutes>5&&f===2)ids.push(pick('projection','transition'))
  ids.push(f===4||n%2?pick('articulation','transfer'):'transfer')
  const budget=(p.minutes*60-(ids.length-1)*15)/ids.length
  const items=ids.map(id=>{
   const echo=id===core&&(f===1||f===4)
   const seconds=drill(id).duration*(echo?2:1)
   return {id,echo,reps:Math.max(1,Math.floor(budget/seconds))}
  })
  return {items,center:anchor,pitches:{},focus:focuses[f],why,index:0,round:0,heard:0,good:0}
 }
 function status(p,today){
  const list=dates(p),offset=day(today)-day(p.start)
  const active=list.find(d=>p.log[d]&&!p.log[d].completed)
  const completed=Object.values(p.log).some(x=>x.completed===today)
  const due=!completed&&(active||(list.includes(today)&&!p.log[today]?today:null))
  const next=list.find(d=>d>today)
  return {list,offset,active,completed,due,next}
 }
 const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 function reminder(){
  const p=state.vocalPlan
  if(!p||later||!limits(state.voice)||blockedToday())return ''
  const {active,due}=status(p,localDate())
  if(!due)return ''
  return '<aside class="card vp" id="vp-reminder"><b>'+(active?'Quer continuar de onde parou?':'Quer fazer o treino de hoje?')+'</b><div class="vp-pair">'+mainBtn('open',active?'Continuar':'Ver treino')+btn('later','Agora não')+'</div></aside>'
 }
 function advice(v){
  const b=limits(v),m=stored(v)
  if(!b)return small('Mapeie sua região ou informe duas notas confortáveis para montar seu treino.')
  const phrase=m&&m.mode!=='tones'
  const a=phrase?Math.max(m.from,b.lo):b.lo,z=phrase?Math.min(m.to,b.hi):b.hi
  return '<p>Faixa confortável · <b>'+range(b.lo,b.hi)+'</b></p>'+
   (m?.mode==='tones'&&m.natural>=b.lo&&m.natural<=b.hi?'<p>Nota natural do teste · <b>'+noteAt(m.natural)+'</b></p>':'')+
   (phrase&&a<=z?'<p>Comece testando frases em <b>'+range(a,z)+'</b>, onde sua amostra se concentra dentro da faixa confortável.</p>':'')+
   small('Para escolher o tom de cada música, confira também o grave e o pico do refrão em Análise Musical. Uma única frase não define sua voz.')
 }
 function dashboard(){
  const v=state.voice,p=state.vocalPlan,m=stored(v),b=limits(v)
  const head='<section class="card vp"><h2>'+esc([v.person,v.type].filter(Boolean).join(' · ')||'Meu perfil vocal')+'</h2>'
  const info=head+advice(v)+(m?'<details><summary>Meu último mapa</summary>'+report(m)+'</details>':'')+
   '<div class="vp-pair">'+btn('measure',m?'Refazer mapa':'Mapear minha região',b?'full':'primary full')+btn('profile',b?'Editar perfil':'Sem microfone')+'</div></section>'
  if(!b)return info
  if(!p)return info+'<div class="card vp"><h2>30 dias de canto</h2>'+small('Escolha seus dias e o tempo disponível. As notas do piano vão respeitar sua faixa.')+mainBtn('plan','Montar meu plano')+'</div>'
  const today=localDate(),{list,offset,active,completed,due,next}=status(p,today)
  let content='<section class="card vp"><small>PLANO VOCAL · '+p.days+'× por semana · '+p.minutes+' min</small><h2>'+(offset>=30?'Fim dos 30 dias':offset<0?'Início em '+fmt(p.start):'Dia '+(offset+1)+' de 30')+'</h2>'+
   '<progress max="'+list.length+'" value="'+finished(p)+'" aria-label="Sessões concluídas"></progress><small>'+finished(p)+' de '+list.length+' sessões concluídas</small>'
  if(blockedToday())content+=warning+small('Revise o registro em “Como está sua voz?” quando estiver confortável.')
  else if(due){
   const x=p.log[due]||make(p,v,due)
   const fits=x.items.slice(x.index).every(i=>drill(i.id).span<=b.hi-b.lo)
   content+='<h3>'+(active?'Quer continuar? · ':'Hoje · ')+esc(x.focus)+'</h3>'+small(esc(x.why))
   if(active&&active!==today)content+=small('Retome a sessão de '+fmt(active)+'. Faça só uma sessão hoje.')
   content+='<ol class="vp-list">'+x.items.map((it,i)=>{
    const a=drill(it.id)
    return '<li '+(i===x.index?'aria-current="step"':'')+'><b>'+(i<x.index?'✓ ':'')+a.name+'</b> · '+time(it.reps*a.duration*(it.echo?2:1))+'<small>'+a.syllables+(it.echo?' · Ouça e repita':' · Cante junto')+'</small></li>'
   }).join('')+'</ol>'
   content+=fits?mainBtn('play',(active?'Continuar':'Começar')+' · Lição '+(x.index+1)+(x.round?' · Repetição '+(x.round+1):'')):small('Sua faixa mudou. Adapte as lições para continuar.')
   if(!fits)content+=btn('adapt','Adaptar sessão à nova faixa')
   if(active)content+=btn('later','Agora não')
   content+=small('Descanse pelo menos 15 s entre lições. O tempo inclui pausas e é aproximado. Pare se sentir desconforto. Use fones para medir a afinação.')
  }else{
   content+='<h3>'+(completed?'Treino de hoje concluído ✓':offset>=30?'Ciclo encerrado':'Hoje é dia de descanso')+'</h3>'
   const last=Object.values(p.log).find(x=>x.completed===today)
   if(last)content+=small('Agora aplique o exercício a uma frase da sua música. Cante com a última sílaba e depois com a letra.')+feedback(last)
   if(next)content+=small('Próxima sessão · '+fmt(next))
  }
  const recent=Object.values(p.log).filter(x=>x.completed).sort((a,b)=>b.completed.localeCompare(a.completed))[0]
  if(!completed&&recent)content+='<details><summary>Último treino · '+fmt(recent.completed)+'</summary>'+feedback(recent)+'</details>'
  content+='<details><summary>Calendário e progresso</summary>'+list.map(d=>{
   const x=p.log[d]
   return '<p><b>'+fmt(d)+'</b> · '+(x?.completed?'Concluído em '+fmt(x.completed):x?'Em andamento':d<today?'Não realizado':d===today&&completed?'Pausa':phases[week(p,d)])+'</p>'
  }).join('')+p.history.slice().reverse().map(h=>small('Ciclo de '+fmt(h.start)+' · '+h.done+' de '+h.total+' sessões')).join('')+'</details>'+
   btn('plan','Iniciar outro plano')+small('O progresso fica neste navegador. Use Preferências e backup para guardar uma cópia.')+'</section>'
  return content+info
 }
 function action(cmd){
  if(cmd==='measure')return measure()
  if(cmd==='record')return start()
  if(cmd==='pause')return promptStep()
  if(cmd==='finish')return profile(summary(take.tones))
  if(cmd==='phrase'){take.step=3;return promptStep()}
  if(/^again[012]$/.test(cmd)){take.step=Number(cmd.at(-1));return promptStep()}
  if(cmd==='profile')return profile()
  if(cmd==='plan')return planForm()
  if(cmd==='open')return go(4)
  if(cmd==='later'){later=true;return go(0)}
  if(!['play','adapt'].includes(cmd))return
  const p=state.vocalPlan,v=state.voice,b=limits(v)
  const {due}=status(p,localDate())
  if(!due||!b||blockedToday())return go(4)
  const x=p.log[due]??=make(p,v,due)
  if(cmd==='adapt'){
   for(const it of x.items.slice(x.index)){
    if(drill(it.id).span>b.hi-b.lo){
     const id=({warm:'soft',sustain:'flow',vu:'flow',projection:'transition',pitch:'rhythm',agility:'rhythm',articulation:'transfer'})[it.id]
     it.reps=Math.max(1,Math.floor(it.reps*drill(it.id).duration/drill(id).duration))
     it.id=id
    }
   }
   x.round=0;save();return go(4)
  }
  if(!save())return
  const item=x.items[x.index]
  if(!AnalysisMusic.lesson(main,v,{...item,group:'daily-'+p.start+'-'+due,round:x.round,center:clamp(x.center,b.lo,b.hi),
   label:'Lição '+(x.index+1)+' de '+x.items.length+' · '+x.focus+(item.echo?' · Ouça e repita':''),
   checkpoint(r){if(x.round!==r){x.round=r;save()}},
   exit(){go(4)},
   complete(heard,good,readings=[]){
    for(const reading of readings){
     const row=x.pitches[reading.pitch]??={heard:0,good:0}
     row.heard++;if(reading.hit)row.good++
    }
    x.index++;x.round=0;x.heard+=heard;x.good+=good
    if(x.index===x.items.length)x.completed=localDate()
    save();go(4)
    if(!x.completed)toast('Lição concluída. Faça uma pausa antes da próxima.')
   }
  }))toast('Aguarde a análise em andamento.')
 }
 function validate(p){
  const iso=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(day(d))&&date(day(d))===d
  if(!iso(p.start)||!valid(p.days,1,7)||![5,10,15].includes(p.minutes)||!focuses.includes(p.focus)||!Array.isArray(p.history)||p.history.length>60||!p.log||p.log.constructor!==Object)throw Error()
  for(const h of p.history)if(!iso(h.start)||!valid(h.total,1,30)||!valid(h.done,0,h.total))throw Error()
  const list=dates(p)
  for(const [d,x] of Object.entries(p.log)){
   if(!list.includes(d)||!valid(x.center,12,119)||!focuses.includes(x.focus)||typeof x.why!=='string'||!Array.isArray(x.items)||x.items.length!==(p.minutes===5?3:4)||!valid(x.heard,0,100000)||!valid(x.good,0,x.heard))throw Error()
   if(x.pitches?.constructor!==Object)throw Error()
   for(const [key,row] of Object.entries(x.pitches)){
    if(!valid(+key,12,119)||!valid(row.heard,1,x.heard)||!valid(row.good,0,row.heard))throw Error()
   }
   for(const it of x.items)if(typeof it.id!=='string'||!drill(it.id)||typeof it.echo!=='boolean'||!valid(it.reps,1,60))throw Error()
   if(x.completed!==undefined){
    if(!iso(x.completed)||x.index!==x.items.length||x.round!==0)throw Error()
   }else if(!valid(x.index,0,x.items.length-1)||!valid(x.round,0,x.items[x.index].reps-1))throw Error()
  }
  return p
 }
 return {capture,action,submit,reminder,dashboard,validate}
})()
