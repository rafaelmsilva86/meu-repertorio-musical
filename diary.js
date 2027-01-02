'use strict';
// Uma execução tem uma linha. O grupo liga os passos do mesmo plano, sem somar
// novamente os marcadores de progresso, a autoavaliação ou a reprodução.
window.Diary=(()=>{
 const extras={technique:'Técnica vocal',skill:'Habilidade',improvement:'Melhora percebida',result:'Resultado informado e unidade',goal:'Objetivo',advance:'Avanço observado',proof:'Evidência ou referência pessoal'};
 const starred=id=>state.studyStars?.includes(id)||false;
 function toggleStar(id){
  const old=state.studyStars||[];
  state.studyStars=starred(id)?old.filter(k=>k!==id):[...old,id];
  if(!save())state.studyStars=old;
 }
 const rows=()=>state.activities||[];
 const items=()=>state.analysis?.items||[];
 const actionButton=(cmd,name)=>button('diary:'+cmd,name);
 const ratings=['Não avaliado','Fácil','Moderado','Difícil','Desconforto'];
 const sources=['Treino livre','Treino direcionado','Preparação musical','Recomendação da análise musical'];
 const list=()=>AnalysisMusic.choices();
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d);
 const dateOf=p=>{const d=new Date(p.date);return Number.isFinite(+d)?[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'):''};
 function validate(a){
  if(!Array.isArray(a)||new Set(a.map(r=>r.id)).size!==a.length)throw Error();
  for(const r of a){
   if(!validDate(r.date)||!['id','name','stage','exercise','origin','group'].every(k=>typeof r[k]==='string')||typeof r.confirmed!=='boolean')throw Error();
   if(Object.keys(extras).some(k=>r[k]!=null&&typeof r[k]!=='string'))throw Error();
   if(r.heard!==undefined&&(!Number.isInteger(r.heard)||!Number.isInteger(r.good)||r.good<0||r.good>r.heard))throw Error();
  }
 }
 function put(id,fields,group){
  const a=state.activities??=[];
  let row=id&&a.find(r=>r.id===id);
  if(!row){
   id=crypto.randomUUID();
   row={id,group:group||id,date:localDate(),confirmed:false};
   a.unshift(row);
  }
  Object.assign(row,fields);
  save();return row.id;
 }
 function confirmRow(id){
  const row=rows().find(r=>r.id===id);
  if(row&&!row.confirmed){row.confirmed=true;save()}
 }
 function lastGroup(video){
  const r=rows()[0];return r?.video===video&&r.date===localDate()&&r.exercise!=='phrase'?r.group:null
 }
 function resume(){
  const r=rows()[0];
  if(!r||r.confirmed||r.mode==='Plano diário'||!['Selecionado','Iniciado'].includes(r.stage))return '';
  if(r.video&&items().some(x=>x.id===r.video))return button('diary:song:'+r.video,'Retomar música · '+r.song,'full resume','play');
  return AnalysisMusic.drill(r.exercise)?button('diary:again:0','Reabrir treino · '+r.name,'full resume','play'):'';
 }
 const same=(a,b)=>['exercise','bpm','rounds','root','mode','range','pattern','guide','beat','heard'].every(k=>a[k]===b[k]);
 function compare(done){
  const measured=done.filter(x=>x.heard>=5&&x.pattern&&x.stage==='Guia concluída'&&!x.changed);
  for(const a of measured){
   const b=measured.find(x=>x.date<a.date&&same(a,x));
   if(b)return '<b>'+esc(a.name)+'</b>'+[b,a].map(x=>'<p>'+fmt(x.date)+' · '+x.good+' de '+x.heard+' perto do alvo</p><meter aria-label="Notas perto do alvo" min="0" max="'+x.heard+'" value="'+x.good+'"></meter>').join('')+
    '<small>Mesmo exercício, notas medidas, andamento e guia. Diferença de '+(a.good-b.good)+' acertos. Confirme as mesmas condições de gravação antes de interpretar. Dois resultados não comprovam evolução vocal.</small>';
  }
  return '<p>Ainda faltam resultados comparáveis. Repita em dois dias, com fones, microfone, mesmas notas e ajustes. São necessárias pelo menos cinco leituras de notas por execução.</p>';
 }
 function advice(done){
  if(state.checks[0]?.date===localDate()&&state.checks[0].text!==conditions[0]||done.some(r=>r.date===localDate()&&r.rating==='Desconforto'))return warning;
  const hard=done.filter(x=>x.rating==='Difícil'||x.heard>=5&&x.heard-x.good>=2);
  const repeated=hard.find(x=>hard.some(y=>x.exercise===y.exercise&&x.date!==y.date));
  const issue=repeated||hard[0],song=items().find(x=>AnalysisMusic.evidence(x)?.demands?.length);
  const focus=song&&AnalysisMusic.evidence(song).demands[0];
  const rough=state.logs.find(r=>['Moderada','Desafiadora'].includes(r.difficulty));
  if(!issue&&rough&&!focus)return '<p>Você marcou dificuldade em '+esc(rough.title)+'. Confira os limites da música antes de ajustar o tom. Experimente a mesma frase e compare o conforto.</p>'+(get(rough.id)?button('song:'+rough.id,'Abrir ficha'):button('analysis','Analisar música'));
  const id=issue?.exercise||focus;
  if(id==='breath')return '<p>Repita o S em duração mais curta, em fluxo fácil. Observe se termina com ar de sobra.</p>'+actionButton('play:breath','Treinar fluxo');
  if(id==='ear')return '<p>Percepção auditiva · repita os pares e observe se distingue subidas, repetições e descidas sem olhar as teclas.</p>'+actionButton('play:ear','Ouvir pares');
  const it=list().find(i=>i.id===id);
  if(!it)return '<p>Sem evidência suficiente para priorizar uma técnica. Registre a dificuldade depois de praticar ou consulte as exigências de uma música.</p>'+button('go:7','Escolher treino');
  return '<p>'+esc(issue?(repeated?'Dificuldade em dias diferentes':'Dificuldade registrada')+' · '+issue.name:'Exigência sugerida pela análise de '+song.title)+'</p><b>'+esc(it.name)+'</b><p>'+esc(it.why)+'</p><small>'+esc(it.test||'Observe se consegue repetir o desenho com clareza e conforto, sem aumentar o volume.')+'</small>'+actionButton('play:'+it.id,'Abrir exercício');
 }
 function rowView(r,i){
  const result=r.heard?r.good+' de '+r.heard+(r.exercise==='ear'?' respostas corretas':' notas medidas perto do alvo (±35 cents)'):'';
  return '<article class="card"><small>'+fmt(r.date)+' · '+esc(r.origin)+'</small><b>'+esc(r.name)+'</b><p>'+esc([r.phase,r.mode,r.song].filter(Boolean).join(' · '))+'</p><small>'+esc(r.stage)+(r.confirmed?' · Prática confirmada':' · Sem confirmação de prática')+'</small>'+
   (result?'<p>'+result+'</p>':'')+(r.rating||r.note?'<p>Autoavaliação · '+esc([r.rating,r.note].filter(Boolean).join(' · '))+'</p>':'')+
   (Number.isFinite(r.hold)&&r.hold>0?'<p>Maior trecho contínuo perto do alvo · '+r.hold.toFixed(1)+' s nas leituras do microfone</p>':'')+(r.seconds?'<small>'+esc(r.seconds)+' s de guia</small>':'')+
   Object.entries(extras).filter(([k])=>r[k]).map(([k,label])=>'<p>'+label+' · '+esc(r[k])+'</p>').join('')+
   actionButton('edit:'+i,r.confirmed?'Corrigir ou avaliar':'Confirmar ou corrigir')+(AnalysisMusic.drill(r.exercise)||['ear','breath'].includes(r.exercise)?actionButton('again:'+i,'Repetir'):'')+'</article>';
 }
 let limit=12;
 function dashboard(){
  const v=state.voice,logs=rows(),done=logs.filter(r=>r.confirmed).sort((a,b)=>b.date.localeCompare(a.date));
  const sessions=new Set(done.map(r=>r.group)),days=new Set([...done,...state.logs].map(r=>r.date));
  for(const x of items())for(const p of x.practice)if(dateOf(p))days.add(dateOf(p));
  const today=Date.parse(localDate()),week=Array.from(days).filter(d=>today-Date.parse(d)>=0&&today-Date.parse(d)<7*86400000).length;
  const techniques=new Set(done.map(r=>r.name));
  const a=items().filter(x=>x.analysis||x.practice.length||x.done.length||x.applied);
  return '<section class="diary"><div class="card"><h2>'+week+' de 7 dias com prática</h2><p>'+sessions.size+' sessões de treino confirmadas no diário</p><small>Frequência inclui karaokê e práticas registradas nas músicas. Seleção, guia tocada e recomendação não contam como canto.</small>'+actionButton('new','Adicionar progresso')+button('go:2','Registrar no karaokê')+'</div>'+
   '<div class="card"><h2>Próximo treino</h2>'+advice(done)+'</div>'+
   '<details><summary>Desempenho e evolução</summary>'+compare(done)+'<small>O microfone capta também sons do ambiente. A medição não identifica quem cantou.</small></details>'+
   '<details><summary>Técnicas e atividades praticadas · '+techniques.size+'</summary>'+([...techniques].map(esc).join(' · ')||'Sem práticas confirmadas.')+'</details>'+
   '<details><summary>Minha voz e avaliações</summary><p>'+esc([v.type,v.low&&v.high?v.low+' a '+v.high:'Faixa a mapear'].filter(Boolean).join(' · '))+'</p>'+button('go:4','Ver mapa e plano')+
   Object.entries(state.vocalPlan?.log||{}).map(([d,x])=>'<p>'+fmt(d)+' · '+esc(x.focus)+' · '+x.index+' de '+x.items.length+' guias'+(x.heard?' · '+x.good+' de '+x.heard+' perto do alvo':'')+'</p>').join('')+
   (state.voiceMaps||[]).map(m=>'<p>Mapa confirmado · '+esc(m.date)+' · '+esc(m.low)+' a '+esc(m.high)+' · '+esc(m.source)+'</p>').join('')+
   state.checks.map((c,i)=>'<p>'+esc(fmt(c.date))+' · '+esc(c.text)+actionButton('check:'+i,'Corrigir')+'</p>').join('')+'</details>'+
   '<details><summary>Análises e preparações · '+a.length+'</summary>'+a.map(x=>'<article class="card"><b>'+esc(x.title)+'</b><p>'+(AnalysisMusic.eligible(x)?'Recomendadas · '+AnalysisMusic.recommended(x,v).map(it=>esc(it.name)).join(', '):'Sem recomendação validada')+'</p><small>Etapas marcadas · '+x.done.map(id=>esc(AnalysisMusic.drill(id)?.name)).join(', ')+(x.applied?' · Frase praticada':'')+'</small>'+
   x.practice.map((p,i)=>'<p>'+esc(fmt(dateOf(p)))+' · '+esc(p.comfort)+' · '+esc(p.notes)+actionButton('review:'+x.id+':'+i,'Corrigir')+'</p>').join('')+actionButton('song:'+x.id,'Rever com o perfil atual')+'</article>').join('')+button('analysis','Análise musical')+'</details>'+
   '<h2>Diário de treinos</h2>'+(logs.slice(0,limit).map(rowView).join('')||'<p>Sem treinos registrados neste aparelho.</p>')+(logs.length>limit?actionButton('more','Ver mais'):'')+'</section>';
 }
 let editing;
 function action(arg){
  const [op,id,n]=arg.split(':'),r=rows()[+id];
  if(op==='more'){limit+=20;historyView();return}
  if(['play','again','song'].includes(op)){
   if(AnalysisMusic.pending())return toast('Aguarde a análise em curso.');
   if(op==='song'){AnalysisMusic.saved(id);go(6);return}
   go(7);AnalysisMusic.launch(op==='again'?r.exercise:id,(op==='again'&&r.exercise==='ear'?r.earMode:'')||((op==='again'&&r.mode==='Melodia e afinação')?'echo':op==='again'&&r.origin==='Treino direcionado'?'focus':''));return
  }
  editing={op,id,n};
  if(op==='check')return popup('Corrigir avaliação',form('diary',sel('condition','Condição da voz',conditions,state.checks[id].text)));
  if(op==='review'){
   const p=items().find(x=>x.id===id).practice[n];
   return popup('Corrigir prática',form('diary',sel('comfort','Conforto',[...new Set([p.comfort,'Confortável','Parcialmente confortável','Desconfortável'])],p.comfort)+area('note','Observações',p.notes)));
  }
  const old=op==='edit'?r:null;
  const manual=!old||old.stage==='Registro manual';
  const choice=list().find(it=>it.id===old?.exercise);
  const options=[...list().map(it=>it.name),'Direção das notas','Reconhecimento de notas','Reconhecimento de intervalos','Fluxo em S','Outra prática'];
  popup(old?'Confirmar ou corrigir':'Adicionar progresso',form('diary',
   (manual?sel('name','Exercício',options,old?.name):'<p>'+esc(old.name)+' · '+esc(old.stage)+'</p>')+
   field('date','Data',old?.date||localDate(),'date','required max="'+localDate()+'"')+
   sel('origin','Origem',sources,old?.origin)+sel('status','Prática',['Pratiquei','Não pratiquei'],old&&!old.confirmed?'Não pratiquei':'Pratiquei')+
   sel('rating','Dificuldade percebida',ratings,old?.rating)+sel('improvement','Melhora percebida',['Sem comparação','Melhorou','Sem mudança','Piorou'],old?.improvement)+
   area('note','Observações',old?.note||'')+
   '<details><summary>Música, técnica e metas</summary>'+
   (old?.video?'<p>'+esc(old.song)+'</p>':field('song','Música',old?.song||'','text','maxlength="160" list="diarySongs"')+
   '<datalist id="diarySongs">'+[...new Set([...items().map(x=>x.title),...all().map(x=>x.t+' · '+x.a)])].map(t=>'<option value="'+esc(t)+'"></option>').join('')+'</datalist>')+
   Object.entries(extras).filter(([k])=>k!=='improvement').map(([k,title])=>field(k,title,old?.[k]??(k==='technique'?choice?.phase:k==='skill'?choice?.skill:''),'text','maxlength="300"')).join('')+
   '<small>Os resultados digitados são relatos pessoais. Medições automáticas ficam separadas. Evite dados sensíveis.</small></details>'));

 }
 function submit(d){
  const {op,id,n}=editing;
  if(op==='check'){state.checks[id].text=d.condition;save()}
  else if(op==='review'){const x=items().find(x=>x.id===id);Object.assign(x.practice[n],{comfort:d.comfort,notes:d.note.slice(0,300)});save()}
  else{
   const it=list().find(i=>i.name===d.name),old=op==='edit'?rows()[id]:null;
   const fields={date:d.date,origin:d.origin,rating:d.rating,note:d.note.slice(0,500),confirmed:d.status==='Pratiquei'};
   if(old&&old.date!==d.date)fields.changed=true;
   if(!validDate(d.date)||d.date>localDate())return alert('Confira a data.');
   for(const k of Object.keys(extras))if(d[k]!=null)fields[k]=d[k].trim().slice(0,300);
   if(!old?.video&&d.song!=null)fields.song=d.song.trim().slice(0,160);
   if(!old||old.stage==='Registro manual'&&d.name){
    const earMode={'Direção das notas':'ear','Reconhecimento de notas':'notes','Reconhecimento de intervalos':'intervals'}[d.name]||'';
    const id=it?.id||(earMode?'ear':d.name==='Fluxo em S'?'breath':'other');
    const phase=it?.phase||(earMode?'Percepção auditiva':id==='breath'?'Respiração':'Prática livre');
    if(!fields.technique||old&&old.exercise!==id&&fields.technique===old.phase)fields.technique=phase;
    if(!fields.skill||old&&old.exercise!==id&&fields.skill===old.skill)fields.skill=it?.skill||phase;
    Object.assign(fields,{exercise:id,earMode,name:d.name,phase,stage:'Registro manual'});
    if(!old&&fields.confirmed&&rows().some(x=>x.confirmed&&x.date===d.date&&x.exercise===id&&(x.song||'')===(fields.song||''))&&!confirm('Já existe prática semelhante nesse dia. Registrar uma sessão diferente?'))return;
   }
   put(old?.id,fields);
  }
  modal.close();historyView();
 }
 return {starred,toggleStar,recent:()=>rows().filter(r=>r.confirmed).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,30),resume,put,confirmRow,lastGroup,validate,dashboard,action,submit};
})();
