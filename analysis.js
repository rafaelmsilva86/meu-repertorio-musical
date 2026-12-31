'use strict';
// Análise Musical: dados descritivos, recomendações locais e exercícios originais.
window.AnalysisMusic=(()=>{
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const demands={sustain:'Sustentação de notas',range:'Amplitude vocal',transition:'Mudanças de região',agility:'Agilidade',rhythm:'Ritmo e precisão',articulation:'Articulação',dynamics:'Variação de intensidade',projection:'Projeção percebida'};
const midi=s=>{const m=/^([A-G])([#b♯♭]?)([0-8])$/.exec(String(s||'').trim());if(!m)return null;const n=12*(+m[3]+1)+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]])+('#♯'.includes(m[2])&&m[2]?1:'b♭'.includes(m[2])&&m[2]?-1:0);return n>=12&&n<=119?n:null};
const note=n=>Number.isInteger(n)?names[n%12]+(Math.floor(n/12)-1):'Não medido';
function videoId(value){
 try{
  // Corrige pontuação omitida por alguns métodos de entrada no celular.
  const raw=String(value||'').trim().replace(/^https?[:]?\/\//i,'https://');
  const u=new URL(/^(?:(?:m|www|music)\.)?youtube\.com\/|^(?:www\.)?youtu\.be\//i.test(raw)?'https://'+raw:raw);
  if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  let id;
  if(['youtu.be','www.youtu.be'].includes(u.hostname))id=u.pathname.split('/')[1];
  else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)){
   if(u.pathname==='/watch')id=u.searchParams.get('v');
   else id=/^\/watchv=([A-Za-z0-9_-]{11})(?:&|$)/.exec(u.pathname)?.[1]||
    /^\/(?:shorts|live|embed)\/([^/]+)/.exec(u.pathname)?.[1];
  }
  return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null;
 }catch{return null}
}
const urlFor=id=>'https://www.youtube.com/watch?v='+id;
const bounded=(v,n=300)=>typeof v==='string'?v.trim().slice(0,n):'';
function normalize(raw,source){
 if(!raw||typeof raw!=='object')throw Error('Resposta sem dados de análise.');
 const lo=midi(raw.low),hi=midi(raw.high),tl=midi(raw.tessituraLow),th=midi(raw.tessituraHigh);
 const ordered=lo!==null&&hi!==null&&lo<=hi;
 const tess=tl!==null&&th!==null&&tl<=th&&(!ordered||tl>=lo&&th<=hi);
 const selected=[...new Set(Array.isArray(raw.demands)?raw.demands.filter(k=>Object.hasOwn(demands,k)):[])].slice(0,8);
 return {source:source==='gemini'?'gemini':'manual',key:bounded(raw.key,40),low:ordered?note(lo):'',high:ordered?note(hi):'',tessituraLow:tess?note(tl):'',tessituraHigh:tess?note(th):'',summary:bounded(raw.summary,900),attention:bounded(raw.attention,300),demands:selected,limitations:bounded(raw.limitations,500)};
}
function compatibility(a,v){
 const lo=midi(a?.low),hi=midi(a?.high),cl=midi(v?.low),ch=midi(v?.high);
 if([lo,hi,cl,ch].includes(null)||lo>hi||cl>ch)return null;
 const tl=midi(a.tessituraLow),th=midi(a.tessituraHigh);
 const candidates=Array.from({length:13},(_,i)=>i-6).map(shift=>{
 const outside=Math.max(0,cl-lo-shift)+Math.max(0,hi+shift-ch);
 const tessOutside=tl===null||th===null?0:Math.max(0,cl-tl-shift)+Math.max(0,th+shift-ch);
 return {shift,outside,tessOutside,score:outside*10+tessOutside*3+Math.abs(shift)*.15};});
 candidates.sort((a,b)=>a.score-b.score||Math.abs(a.shift)-Math.abs(b.shift)); return candidates[0];
}
const library={
 warm:{name:'Emissão suave',phase:'Preparação',why:'Iniciar com uma coordenação leve, sem procurar volume.',how:'Faça um M suave em uma nota confortável. Abra para U mantendo a facilidade.',offsets:[0,0,2,0],syllable:'M → U'},
 sustain:{name:'Som contínuo',phase:'Sustentação',why:'A música pede notas prolongadas.',how:'Inicie V suavemente e passe para U. Mantenha a nota por dois segundos, sem aumentar a pressão.',offsets:[0,0,0],syllable:'V → U'},
 range:{name:'Arco curto',phase:'Mobilidade',why:'Explorar diferentes alturas sem chegar às extremidades.',how:'Ouça cada referência e imite com vibração labial ou U confortável.',offsets:[0,2,4,2,0],syllable:'U'},
 transition:{name:'Deslize leve',phase:'Coordenação',why:'Explorar mudanças de região sem forçar a passagem.',how:'Passe suavemente de uma nota para a outra com U. Se houver esforço, faça em região mais baixa.',offsets:[0,3,5,3,0],syllable:'U'},
 agility:{name:'Notas alternadas',phase:'Agilidade',why:'Preparar mudanças rápidas de altura.',how:'Ouça e imite cada referência em MI. Comece devagar; preserve clareza e conforto.',offsets:[0,2,0,4,2,0],syllable:'MI'},
 rhythm:{name:'Pulso regular',phase:'Ritmo',why:'Preparar entradas e duração de notas.',how:'Bata o pulso e diga DU em intensidade leve. Alterne uma emissão longa e duas curtas, em uma nota confortável.',offsets:[0,0,0],syllable:'DU'},
 articulation:{name:'Vogais claras',phase:'Articulação',why:'A música pede mudanças articulatórias claras.',how:'Diga MA, ME, MI, MO e MU na mesma nota, sem endurecer a mandíbula.',offsets:[0,0,0,0,0],syllable:'MA · ME · MI · MO · MU'},
 dynamics:{name:'Intensidade controlada',phase:'Dinâmica',why:'Preparar variações de volume sem perder estabilidade.',how:'Faça U leve e um pequeno aumento de intensidade, voltando ao leve. Não procure a intensidade máxima.',offsets:[0,0,0],syllable:'U'},
 projection:{name:'Ressonância leve',phase:'Ressonância',why:'Explorar clareza sonora, sem tentar copiar o timbre do cantor.',how:'Faça N suave e abra para O, em volume moderado e confortável.',offsets:[0,2,0],syllable:'N → O'},
 pitch:{name:'Ouvir e reproduzir',phase:'Percepção e afinação',why:'Desenvolver identificação e autocorreção de notas.',how:'Ouça a nota, espere o som terminar e reproduza no microfone. Repita sem o auxílio visual.',offsets:[0,2,4,2,0],syllable:'M ou A'},
 transfer:{name:'Aplicação no repertório',phase:'Transferência',why:'Verificar se a coordenação funciona quando você canta a música.',how:'Abra o vídeo oficial. Escolha uma frase confortável, escute, pratique suavemente e cante com as palavras. Se a região não encaixar, reveja a tonalidade.',offsets:[],syllable:''}
};
function plan(a,v,minutes){
 const picks=['warm'];
 const requested=(a?.demands||[]).filter(k=>library[k]);
 if(requested.includes('sustain'))picks.push('sustain');
 picks.push('pitch');
 const max=minutes===5?2:minutes===10?3:5;
 for(const k of requested.filter(k=>k!=='sustain').slice(0,max))picks.push(k);
 picks.push('transfer');
 const unique=[...new Set(picks)],total=minutes*60,part=Math.floor(total/unique.length/15)*15;
 return unique.map((k,i)=>({id:k,...library[k],seconds:i===unique.length-1?total-part*(unique.length-1):part}));
}
let host,profile={},data,saveState,selected=null,prefill=null,view='overview',status='',busy=false,audio=null,mic=null,run=0,frame=0,toneTimer=0,activeId='',step=0,measures=[];
const SERVER='https://analise-musical.liveconexao.workers.dev/';
let attempt=null,started=0,clock=0,preview=null,rangeShift=0;
const demoId='9hE5-98ZeCg';
function shortcut(hash){
 const [path,query]=hash.split('?');
 if(!['#analise','#treino'].includes(path))return false;
 if(busy)return true;
 const args=new URLSearchParams(query),id=args.get('v');
 selected=null;preview=null;status='';view='overview';prefill=null;
 if(/^[a-z0-9_-]{11}$/i.test(id||'')){
  prefill={link:urlFor(id),formOnly:true};
  if(path==='#treino'){
   preview={id,title:bounded(args.get('titulo'),100)||'Prática vocal',minutes:5,practice:[],done:[],analysis:null};
   selected=id;view='train';
  }
 }
 return true;
}
const client='Ov23lim58mO4AkycnUq1',home='https://rafaelmsilva86.github.io/meu-repertorio-musical/';
const sessionKey='mrm.session.v1',pendingKey='mrm.pending.v1';
const params=new URLSearchParams(location.search);
const returning=params.has('state')&&(params.has('code')||params.has('error'));
if(returning)history.replaceState(null,'',location.pathname);
const base64url=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const random=()=>base64url(crypto.getRandomValues(new Uint8Array(32)));
function session(){
 try{const val=localStorage.getItem(sessionKey)||'';return /^\d{13}\.[a-f0-9]{64}$/.test(val)&&Number(val.split('.')[0])>Date.now()?val:''}catch{return ''}
}
async function begin(id){
 const verifier=random(),state=random(),challenge=base64url(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
 localStorage.setItem(pendingKey,JSON.stringify({id,state,verifier,when:Date.now()}));
 const query=new URLSearchParams({client_id:client,redirect_uri:home,scope:'',state,code_challenge:challenge,code_challenge_method:'S256',allow_signup:'false'});
 location.assign('https://github.com/login/oauth/authorize?'+query);
}
async function post(body,access=''){
 const headers={'Content-Type':'application/json'};
 if(access)headers.Authorization='Bearer '+access;
 const controller=new AbortController(),login=!access;
 let expire,timer;
 const deadline=new Promise((_,reject)=>{expire=why=>{reject(Error(why));controller.abort()}});
 attempt={login,stop:()=>expire('Consulta cancelada. O serviço pode ter recebido o pedido.')};
 started=Date.now();
 const limit=login?30000:120000;
 timer=setTimeout(()=>expire('O serviço não respondeu em '+limit/1000+' segundos. Confira a conexão. Você pode tentar de novo ou praticar sem IA.'),limit);
 clock=setInterval(reportTime,1000);
 setStatus(login?'Confirmando seu acesso…':'Consultando o Gemini…');
 try{
  const request=async()=>{
   const res=await fetch(SERVER,{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',headers,body:JSON.stringify(body),signal:controller.signal});
   if(res.status===401&&access)localStorage.removeItem(sessionKey);
   if(res.status===429)throw Error('Limite de consultas atingido ou serviço ocupado. Use um treino salvo e tente mais tarde.');
   let json;try{json=await res.json()}catch{throw Error('O serviço não respondeu em formato válido. Tente mais tarde.')}
   if(!res.ok)throw Error(bounded(json.error,220)||'Tente novamente mais tarde.');
   return json;
  };
  return await Promise.race([request(),deadline]);
 }finally{clearTimeout(timer);clearInterval(clock);attempt=null}
}
async function finishLogin(){
 if(busy)return;
 busy=true;
 try{
  const pending=JSON.parse(localStorage.getItem(pendingKey)||'null');
  if(!pending||params.get('state')!==pending.state||Date.now()-pending.when>600000)throw Error('A confirmação expirou. Abra a música e tente de novo.');
  localStorage.removeItem(pendingKey);
  selected=pending.id;
  if(!current()||!params.get('code'))throw Error('Acesso cancelado. Nenhuma análise foi enviada.');

  const result=await post({action:'login',code:params.get('code'),verifier:pending.verifier});
  if(!result.session)throw Error('Tente entrar de novo.');
  localStorage.setItem(sessionKey,result.session);
  if(!session())throw Error('O navegador não salvou o acesso. Verifique o armazenamento.');
  busy=false;await analyze(pending.id);
 }catch(err){busy=false;setStatus(failureMessage(err))}
}
async function analyze(id){
 if(busy)return;
 busy=true;
 try{
  if(window.navigator?.onLine===false)throw Error('Sem internet. Conecte-se ou use o treino sem IA.');
  const access=session();
  if(!access){
   setStatus('Abrindo o GitHub para confirmar seu acesso…');await begin(id);
   status='Se o GitHub não abriu, use o Chrome para entrar e toque em Analisar.';return
  }

  const result=await post({videoId:id,authorized:true},access);
  if(!result.analysis)throw Error('Não foi possível analisar o vídeo.');
  const item=data.items.find(i=>i.id===id);if(!item)return;
  item.title=bounded(result.title,150)||item.title;
  const next=normalize(result.analysis,'gemini');
  if(withoutEvidence(next)&&item.analysis&&!withoutEvidence(item.analysis)){
   status='A nova consulta não confirmou canto. Mantivemos o resultado anterior.';return
  }
  item.analysis=next;item.done=[];
  if(!persist()){status='Resultado disponível apenas nesta tela.';return}
  view='overview';status=withoutEvidence(item.analysis)?'Sem dados de canto suficientes. Treino não gerado.':'Estimativa concluída. Confira os dados antes de treinar.';
 }catch(err){status='Análise não concluída. '+failureMessage(err)}
 finally{busy=false;if(host?.querySelector('.am'))draw()}
}
const newStore=()=>({items:[],endpoint:SERVER,minutes:5});
function cleanStore(s){
 if(!s||typeof s!=='object')return newStore();
 return {items:(Array.isArray(s.items)?s.items:[]).filter(x=>x&&typeof x==='object'&&/^[a-zA-Z0-9_-]{11}$/.test(x.id)).slice(0,150).map(x=>({id:x.id,title:bounded(x.title,150),songId:bounded(x.songId,80),date:bounded(x.date,35),analysis:x.analysis?normalize(x.analysis,x.analysis.source):null,done:Array.isArray(x.done)?x.done.filter(k=>Object.hasOwn(library,k)):[],minutes:[5,10,15].includes(x.minutes)?x.minutes:5,practice:Array.isArray(x.practice)?x.practice.slice(0,30).filter(p=>p&&typeof p==='object').map(p=>({date:bounded(p.date,35),comfort:bounded(p.comfort,60),notes:bounded(p.notes,300)})):[]})),endpoint:SERVER,minutes:[5,10,15].includes(s.minutes)?s.minutes:5};
}
const persist=()=>saveState(data);
const current=()=>preview||data.items.find(x=>x.id===selected);
const controls=(x,l,c='')=>'<button type="button" class="'+c+'" data-am="'+x+'">'+e(l)+'</button>';
const input=(n,l,v='',t='text',attr='')=>'<label>'+e(l)+'<input name="'+n+'" type="'+t+'" value="'+e(v)+'" '+attr+'></label>';
const fieldArea=(n,l,v='')=>'<label>'+e(l)+'<textarea name="'+n+'" maxlength="500">'+e(v)+'</textarea></label>';
function reportTime(){
 const el=host?.querySelector?.('[data-am-wait]');
 if(!el||!busy)return;
 const elapsed=Math.floor((Date.now()-started)/1000);
 el.textContent=(elapsed<12?'Aguardando resposta':elapsed<40?'A consulta continua':'O serviço está demorando')+' · '+elapsed+' s';
}
const textStatus=()=>busy&&attempt?'<div class="am-status" role="status"><strong>'+e(status)+'</strong><p data-am-wait>Aguardando resposta…</p><progress aria-label="Consulta em andamento"></progress><p class="note">Mantenha esta tela aberta. Limite de espera de '+(attempt.login?30:120)+' segundos.</p>'+controls('cancel','Cancelar')+'</div>':status?'<p class="am-status" role="status">'+e(status)+'</p>':'';
function pick(x){if(busy)return;preview=null;status='';prefill=x||null;selected=null;view='overview'}
function render(node,v,s,save){
 host=node;profile=v||{};data=cleanStore(s);saveState=save;
 if(prefill&&!prefill.formOnly){const x=prefill;prefill=null;const found=data.items.find(i=>i.songId===x.id);if(found){selected=found.id;view='overview'}else{selected=null;view='overview';prefill={title:x.t+' · '+x.a,link:x.links?.find(l=>videoId(l.url))?.url||'',songId:x.id,formOnly:true}}}
 draw();
}
function stop(){
 run++;clearTimeout(toneTimer);cancelAnimationFrame(frame);mic?.getTracks().forEach(t=>t.stop());mic=null;
 if(audio){audio.close().catch(()=>{});audio=null}
 activeId='';
}
function draw(){
 stop();if(!host)return;let x=current();if(!x&&selected){selected=null;view='overview'}
 const base='<section class="am"><div class="am-head"><h1>Análise Musical</h1><p>Cole o link e descubra o que treinar antes de cantar.</p></div>';
 const notice='<p class="note">Ao analisar, você confirma que tem autorização para enviar este vídeo público ao Gemini.</p>';
 const account=session()?controls('disconnect','Sair neste aparelho'):'<p class="note">No primeiro acesso, entre pelo GitHub. A sessão dura até 90 dias neste aparelho.</p>';
 if(!x){
 let p=prefill?.formOnly?prefill:{};
 const visible=data.items.filter(i=>i.id!==demoId||i.analysis?.source==='manual'||i.practice.length||i.done.length);
 host.innerHTML=base+'<div class="card"><form data-am-form="add">'+input('link','Link do YouTube',p.link,'text','required inputmode="url" placeholder="Cole o link do vídeo" autocapitalize="none" spellcheck="false"')+'<small class="note" data-link-status aria-live="polite"></small><input type="hidden" name="songId" value="'+e(p.songId||'')+'"><button class="primary full" '+(busy?'disabled':'')+'>'+(busy?'Aguarde…':'Analisar')+'</button>'+notice+'</form>'+account+'</div>'+textStatus()+(visible.length?'<h2>Minhas análises</h2>'+visible.map(i=>'<div class="card am-song"><div><b>'+e(i.title)+'</b><small>'+e(i.analysis?(i.analysis.source==='gemini'?'Estimativa Gemini':'Análise manual'):'Pendente de análise')+'</small></div><div class="actions">'+controls('open:'+i.id,'Abrir','primary')+controls('delete:'+i.id,'Remover')+'</div></div>').join(''):'')+'</section>';return;
 }
 const a=preview?{demands:['rhythm','articulation']}:x.analysis,fit=compatibility(a,profile);
 const tabs='<div class="am-tabs" role="group" aria-label="Etapas">'+[['overview','Resumo'],['analysis','Dados'],['train','Treino']].map(([id,label])=>'<button type="button" data-am="tab:'+id+'" aria-pressed="'+(view===id)+'">'+label+'</button>').join('')+'</div>';
 let body='<div class="card"><h2>'+e(x.title)+'</h2><a class="am-link" href="'+urlFor(x.id)+'" target="_blank" rel="noopener noreferrer">Abrir no YouTube ↗</a>'+(preview?'<p class="note">Treino geral de ritmo e dicção. Sem análise do áudio.</p>'+controls('prepare','Usar este link na análise'):tabs)+'</div>'+textStatus();
 if(busy&&attempt){
  host.innerHTML=base+'<div class="card"><h2>'+e(x.title)+'</h2>'+textStatus()+'</div></section>';
  host.querySelector('.am-status')?.scrollIntoView?.({block:'center'});return
 }
 if(view==='overview'&&!preview){
  if(a&&!withoutEvidence(a))body+='<div class="card"><h2>O que treinar</h2><p>'+e(plan(a,profile,x.minutes).map(k=>k.phase).join(' · '))+'</p>'+controls('tab:train','Abrir treino guiado','primary full')+'</div>';
  else if(!a)body+='<div class="card"><p>Sem resultado ainda. Você pode tentar a análise ou praticar ritmo e dicção sem enviar o vídeo.</p><div class="actions">'+controls('retry','Tentar análise','primary')+controls('basic','Treino sem IA')+'</div>'+notice+'</div>';
 }
 if(view==='overview'&&a){
 body+='<div class="card"><h2>Leitura da música</h2><p class="note">'+(a?e(a.source==='gemini'?'Estimativa da IA, não medição acústica.':'Dados informados manualmente; não verificados.'):'Sem resultado.')+'</p><div class="am-metrics">'+[['Tom',a?.key],['Grave',a?.low],['Agudo',a?.high]].map(([l,v])=>'<div><small>'+l+'</small><strong>'+e(v||'—')+'</strong></div>').join('')+'</div>'+(a?'<p><b>Foco:</b> '+e(a.attention||'Não informado')+'</p><p>'+e(a.summary)+'</p>':'')+'</div><div class="card"><h2>Compatibilidade</h2><p>Região confortável: '+e(profile.low&&profile.high?profile.low+' a '+profile.high:'a medir em Minha Voz')+'</p>'+(fit?'<p><b>'+e(fit.shift===0?'Manter o tom':(fit.shift>0?'+':'')+fit.shift+' semitons')+'</b> · sugestão inicial baseada na extensão informada.</p><p class="note">'+(fit.outside?'Ainda há notas estimadas fora da região confortável. Escolha outra tonalidade ou repertório e valide com a voz.':'Teste o conforto sustentado no refrão; extensão não garante tessitura.')+'</p>':'<p class="note">Sem dados suficientes para sugerir transposição.</p>')+'</div>';
 }
 if(view==='analysis'){
 body+='<div class="card"><h2>Exigências estimadas</h2>'+(a?'<p class="note">'+e(a.source==='gemini'?'Origem: Gemini':'Origem: entrada manual')+'</p><p>Tessitura estimada: '+e(a.tessituraLow&&a.tessituraHigh?a.tessituraLow+' a '+a.tessituraHigh:'não informada')+'</p><ul>'+a.demands.map(k=>'<li>'+e(demands[k])+'</li>').join('')+'</ul><p>'+e(a.limitations||'Valide os resultados cantando em região confortável.')+'</p>':'<p>Ainda não há dados.</p>')+'</div>';
 }
 if(view==='overview'||view==='analysis'){
 body+=(a||view==='analysis'?'<div class="card"><form data-am-form="ai"><button class="primary full" '+(busy?'disabled':'')+'>'+(busy?'Aguarde…':a?'Analisar novamente':'Analisar')+'</button>'+notice+'</form></div>':'')+'<details class="card"><summary>Inserir dados manualmente (sem IA)</summary><form data-am-form="manual">'+input('key','Tom (cifra)',a?.key)+input('low','Nota grave (ex.: C3)',a?.low)+input('high','Nota aguda (ex.: G4)',a?.high)+input('tessituraLow','Tessitura grave (opcional)',a?.tessituraLow)+input('tessituraHigh','Tessitura aguda (opcional)',a?.tessituraHigh)+fieldArea('attention','Principal dificuldade',a?.attention)+fieldArea('summary','Observações',a?.summary)+'<fieldset><legend>Exigências observadas</legend>'+Object.entries(demands).map(([id,l])=>'<label class="am-check"><input type="checkbox" name="demand" value="'+id+'" '+(a?.demands.includes(id)?'checked':'')+'>'+e(l)+'</label>').join('')+'</fieldset><button class="primary full">Salvar análise manual</button></form></details>';
 }
 if(view==='train'){
 if(withoutEvidence(a))body+='<div class="card"><h2>Sem dados de canto suficientes</h2><p>Não foi possível montar um treino vocal para esse vídeo. Confira os dados ou escolha uma gravação com canto claro.</p>'+controls('tab:analysis','Ver dados','primary')+'</div>';
 else if(!a)body+='<div class="card"><p>Faça a análise automática ou insira dados manualmente para obter o treino direcionado.</p>'+controls('tab:analysis','Inserir dados','primary')+'</div>';
 else{
 const p=plan(a,profile,x.minutes); const total=p.filter(item=>x.done.includes(item.id)).length;
 body+='<div class="card"><h2>Preparação da voz</h2><p>'+total+' de '+p.length+' exercícios concluídos</p><progress max="'+p.length+'" value="'+total+'"></progress><div class="am-tabs">'+[5,10,15].map(n=>'<button data-am="minutes:'+n+'" type="button" aria-pressed="'+(n===x.minutes)+'">'+n+' min</button>').join('')+'</div>'+'<p class="note">'+(hasRange()?'Faixa confortável de '+e(profile.low)+' a '+e(profile.high)+'.':'Sem medidas em Minha Voz. A referência inicial é ajustável. Cante apenas onde ficar confortável.')+'</p><p>Ouça cada nota e responda na sua vez. Use fones para medir a afinação.</p>'+controls('start','Começar treino','primary full')+controls('reset','Reiniciar treino')+'</div>'+p.map(item=>'<article class="card am-ex"><small>'+e(item.phase)+' · '+Math.floor(item.seconds/60)+'m '+item.seconds%60+'s</small><h3>'+e(item.name)+'</h3><p>'+e(item.how)+'</p><details><summary>Por que praticar?</summary><p>'+e(item.why)+'</p></details><div class="actions">'+controls('exercise:'+item.id,'Praticar','primary')+controls('done:'+item.id,x.done.includes(item.id)?'Concluído ✓':'Marcar concluído')+'</div><div data-am-ex="'+item.id+'"></div></article>').join('')+(preview?'':'<div class="card"><h2>Como foi a transferência?</h2><form data-am-form="practice"><label>Conforto<select name="comfort"><option>Confortável</option><option>Parcialmente confortável</option><option>Desconfortável</option></select></label>'+fieldArea('notes','Anotações')+'<button class="primary full">Registrar prática</button></form><p class="note">Se houver desconforto, interrompa a emissão e reveja o exercício com seu professor.</p>'+x.practice.slice(0,5).map(p=>'<p class="note">'+e(p.date.slice(0,10))+' · '+e(p.comfort)+' · '+e(p.notes)+'</p>').join('')+'</div>');
 }}
 host.innerHTML=base+controls('list','← Minhas análises','am-back')+body+'</section>';
}
function hasRange(){
 const l=midi(profile.low),h=midi(profile.high);
 return l!==null&&h!==null&&l<=h;
}
function targetNotes(item){
 if(!item.offsets.length)return [];
 const saved=hasRange(),l=saved?midi(profile.low):43,h=saved?midi(profile.high):67;
 const span=Math.min(h-l,Math.max(...item.offsets));
 const root=Math.max(l,Math.min(h-span,(saved?Math.round((l+h-span)/2):55)+rangeShift));
 return item.offsets.map(n=>root+Math.min(n,span));
}
function instruction(it,i){
 if(it.id==='articulation')return ['MA','ME','MI','MO','MU'][i];
 if(it.id==='rhythm')return ['DU longo','DU curto','DU curto'][i];
 if(it.id==='dynamics')return ['U leve','U médio','U leve'][i];
 return it.syllable;
}
function exercise(id){
 stop();let x=current(),item=plan(preview?{demands:['rhythm','articulation']}:x.analysis,profile,x.minutes).find(p=>p.id===id);
 if(!item)return;
 host.querySelectorAll('[data-am-ex]').forEach(b=>b.replaceChildren());
 activeId=id;step=0;let box=host.querySelector('[data-am-ex="'+id+'"]'),ns=targetNotes(item);
 box.innerHTML='<div class="am-ex-panel">'+(ns.length?
 '<div class="am-reference"><small>Nota de referência</small><strong data-am-note>'+note(ns[0])+'</strong><span data-sound>'+e(instruction(item,0))+'</span></div><div class="actions">'+controls('lower','− 1 semitom')+controls('higher','+ 1 semitom')+'</div><p class="note">Uma rodada tem '+ns.length+' notas. Repita com pausas durante o tempo sugerido.</p>'+controls('guidedMic','Iniciar com microfone','primary full')+controls('guided','Iniciar sem microfone','full')+'<output class="am-readout" aria-live="polite">Escute primeiro. Depois, cante.</output><progress data-guide max="'+ns.length+'" value="0"></progress>'+controls('pause','Parar sequência','full')+'<details><summary>Praticar uma nota por vez</summary><div class="actions">'+controls('cue','Ouvir nota')+controls('next','Próxima nota')+controls('listen','Medir minha voz')+controls('stopMic','Parar medição')+'</div></details><p class="note">O microfone mede a altura, não a técnica. O áudio fica neste aparelho. Pare se sentir desconforto.</p>':
 '<p>Escolha uma frase. Fale no ritmo, cante com uma vogal e depois com as palavras. Compare a facilidade nas três tentativas.</p><a href="'+urlFor(x.id)+'" target="_blank" rel="noopener noreferrer">Abrir vídeo ↗</a>')+controls('advance',ns.length?'Concluir e avançar':'Finalizar treino','primary full')+'</div>';
 box.closest('article')?.scrollIntoView({block:'start'});
}
function advance(){
 const it=active(),x=current();if(!it)return;
 const p=plan(preview?{demands:['rhythm','articulation']}:x.analysis,profile,x.minutes);
 if(!x.done.includes(it.id))x.done.push(it.id);
 if(!preview)persist();
 const next=p[p.findIndex(k=>k.id===it.id)+1];
 status=next?'':x.done.length>=p.length?'Treino concluído. Descanse a voz.':'Confira os exercícios pendentes.';
 draw();if(next)exercise(next.id);else host.querySelector('.am')?.scrollIntoView({block:'start'});
}
const panel=()=>host.querySelector('[data-am-ex="'+activeId+'"]');
function adjust(change){
 const it=active();if(!it)return;stopCapture();
 const old=targetNotes(it)[0];rangeShift+=change;
 const ns=targetNotes(it);if(ns[0]===old)rangeShift-=change;
 step=0;const box=panel();box.querySelector('[data-am-note]').textContent=note(ns[0]);
 box.querySelector('[data-sound]').textContent=instruction(it,0);
 box.querySelector('output').textContent=ns[0]===old?'Limite da faixa de prática.':'Referência ajustada. Toque em Iniciar.';
}
async function guided(useMic){
 const it=active();if(!it)return;
 const ns=targetNotes(it);if(!ns.length)return;
 stopCapture();
 const token=run,box=panel(),out=box.querySelector('output'),progress=box.querySelector('progress');
 progress.value=0;
 let ctx,an,buffer,matched=0,heard=0;
 const later=(fn,ms)=>{toneTimer=setTimeout(()=>{if(token===run)fn()},ms)};
 try{
  audio=new AudioContext();ctx=audio;await ctx.resume();if(token!==run)return;
  if(useMic){
   out.textContent='Permita o microfone ou escolha Iniciar sem microfone.';
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(token!==run){stream.getTracks().forEach(t=>t.stop());return}
   mic=stream;an=ctx.createAnalyser();an.fftSize=4096;buffer=new Float32Array(an.fftSize);
   ctx.createMediaStreamSource(stream).connect(an);
  }
 }catch{
  if(token===run){stopCapture();out.textContent=useMic?'Não foi possível iniciar. Verifique a permissão ou use Iniciar sem microfone.':'O navegador não iniciou o áudio. Confira o volume e tente novamente.'}
  return;
 }
 const play=i=>{
  if(token!==run)return;
  if(i===ns.length){
   stopCapture();
   out.textContent=(useMic?(heard?matched+' de '+heard+' notas medidas perto do alvo (±35 cents). '+(ns.length-heard)+' sem leitura.':'Não detectei uma voz clara. Use fones e tente de novo.'):'Rodada concluída.')+' Repita ou avance.';
   return;
  }
  step=i;const target=ns[i],sound=instruction(it,i),num=(i+1)+'/'+ns.length;
  box.querySelector('[data-am-note]').textContent=note(target);
  box.querySelector('[data-sound]').textContent=sound;
  const dur=it.id==='sustain'?2100:it.id==='rhythm'?(i===0?1800:900):1550;
  const cueDuration=it.id==='rhythm'?dur/2000:0.65;
  out.textContent='Ouça · '+num;
  const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=440*2**((target-69)/12);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08,t+.035);
  g.gain.setValueAtTime(.08,t+cueDuration-.10);g.gain.linearRampToValueAtTime(0,t+cueDuration);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+cueDuration);
  later(()=>{
   const start=performance.now(),values=[];let last=0;
   out.textContent='Sua vez · '+sound;
   function measure(now){
    if(token!==run||!an)return;
    frame=requestAnimationFrame(measure);if(now-last<120||now-start<150)return;last=now;
    an.getFloatTimeDomainData(buffer);
    const hz=frequency(buffer,ctx.sampleRate);
    if(!hz||!Number.isFinite(hz))return;
    const n=69+12*Math.log2(hz/440),c=Math.round(100*(n-target));values.push(c);
    out.textContent='Cante · '+note(Math.round(n))+' · '+(c>0?'+':'')+c+' cents';
   }
   if(an)frame=requestAnimationFrame(measure);
   later(()=>{
    cancelAnimationFrame(frame);progress.value=i+1;
    if(!an)out.textContent='Respire · '+num;
    else if(values.length<3)out.textContent='Sem leitura clara · '+num;
    else{
     values.sort((a,b)=>a-b);const c=values[Math.floor(values.length/2)];
     heard++;if(Math.abs(c)<=35)matched++;
     out.textContent=(Math.abs(c)<=35?'Perto do alvo':c<0?'Abaixo do alvo':'Acima do alvo')+' · '+(c>0?'+':'')+c+' cents';
    }
    later(()=>play(i+1),1050);
   },dur);
  },cueDuration*1000+280);
 };
 play(0);
}
function active(){let x=current();return x&&activeId?plan(preview?{demands:['rhythm','articulation']}:x.analysis,profile,x.minutes).find(p=>p.id===activeId):null}
function stopCapture(){run++;clearTimeout(toneTimer);cancelAnimationFrame(frame);mic?.getTracks().forEach(t=>t.stop());mic=null;if(audio){audio.close().catch(()=>{});audio=null}}
async function cue(){
 let item=active();if(!item)return;let ns=targetNotes(item);if(!ns.length)return;stopCapture();
 try{audio=new AudioContext();await audio.resume();let ctx=audio,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=440*2**((ns[step]-69)/12);g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(.09,ctx.currentTime+.03);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.65);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.7)}catch{status='Áudio indisponível neste navegador.'}
}
async function listen(){
 let item=active();if(!item)return;let ns=targetNotes(item);if(!ns.length)return;stopCapture();let token=run,box=host.querySelector('[data-am-ex="'+activeId+'"]'),out=box.querySelector('output');measures=[];
 try{out.textContent='Solicitando acesso ao microfone…';audio=new AudioContext();let ctx=audio;await ctx.resume();let s=await navigator.mediaDevices.getUserMedia({audio:true});if(token!==run){s.getTracks().forEach(t=>t.stop());return}mic=s;let an=ctx.createAnalyser();an.fftSize=4096;ctx.createMediaStreamSource(s).connect(an);let buffer=new Float32Array(an.fftSize),last=0;
 const update=t=>{if(token!==run)return;frame=requestAnimationFrame(update);if(t-last<135)return;last=t;an.getFloatTimeDomainData(buffer);let hz=frequency(buffer,ctx.sampleRate);if(!hz||!Number.isFinite(hz)){out.textContent='Aguardando uma nota clara…';return}let n=69+12*Math.log2(hz/440),c=Math.round(100*(n-ns[step]));measures.push(c);if(measures.length>8)measures.shift();let stable=measures.length>=5&&Math.max(...measures)-Math.min(...measures)<=30;out.textContent=note(Math.round(n))+' · '+(c>=0?'+':'')+c+' cents · '+(Math.abs(c)<=35?'Próximo da referência':c<0?'Abaixo da referência':'Acima da referência')+(stable?' · Estável':'');};frame=requestAnimationFrame(update);
 }catch{if(token===run){stopCapture();out.textContent='Não foi possível acessar o microfone.'}}
}
function changeStep(){let it=active();if(!it)return;let ns=targetNotes(it);if(!ns.length)return;stopCapture();step=(step+1)%ns.length;let box=host.querySelector('[data-am-ex="'+activeId+'"]');box.querySelector('[data-am-note]').textContent=note(ns[step]);box.querySelector('[data-sound]').textContent=instruction(it,step);box.querySelector('output').textContent='Ouça a nova referência.'}
function setStatus(msg){status=msg;draw()}
function withoutEvidence(a){return !!a&&a.source==='gemini'&&!a.demands.length&&!(a.low&&a.high)&&!(a.tessituraLow&&a.tessituraHigh)}
function failureMessage(err){
 const msg=bounded(err.message,250);
 if(err.name==='TimeoutError'||err.name==='AbortError')return 'O tempo de espera terminou. Tente novamente em alguns minutos.';
 if(/HTTP 50[234]/.test(msg))return 'Gemini temporariamente indisponível. Tente novamente em alguns minutos.';
 if(err instanceof TypeError)return 'Sem conexão com o servidor. Verifique a internet e tente novamente.';
 return msg||'Não foi possível concluir a solicitação.';
}
async function submit(form){
 let fd=new FormData(form),kind=form.dataset.amForm,x=current();
 if(busy)return;
 if(kind==='add'){
  const id=videoId(fd.get('link'));
  if(!id){prefill={formOnly:true,link:bounded(fd.get('link'),2048)};setStatus('Cole o link de um vídeo público do YouTube.');return}
  const songId=bounded(fd.get('songId'),80);
  let item=data.items.find(i=>i.id===id);
  if(!item){
   if(data.items.length>=150){setStatus('Você já tem 150 análises. Remova uma antes de adicionar outra.');return}
   item={id,title:bounded(prefill?.title,150)||'Vídeo '+id,songId,date:new Date().toISOString(),analysis:null,done:[],minutes:data.minutes,practice:[]};
   data.items.unshift(item);
  }else if(songId&&!item.songId)item.songId=songId;
  if(!persist())return;
  prefill=null;selected=id;view='overview';
  if(item.analysis&&!withoutEvidence(item.analysis)){setStatus('Resultado salvo neste aparelho. Nenhuma nova consulta.');return}
  return analyze(id);
 }
 if(!x)return;
 if(kind==='manual'){
 const raw=Object.fromEntries(fd);raw.demands=fd.getAll('demand');for(let k of ['low','high','tessituraLow','tessituraHigh'])if(raw[k]&&midi(raw[k])===null){setStatus('Confira as notas: use cifras com oitava, como C3 ou F#4.');return}
 for(const [lo,hi] of [['low','high'],['tessituraLow','tessituraHigh']])if(Boolean(raw[lo])!==Boolean(raw[hi])||raw[lo]&&midi(raw[lo])>midi(raw[hi])){setStatus('Informe os dois limites em ordem crescente, ou deixe ambos em branco.');return}
 x.analysis=normalize(raw,'manual');x.done=[];persist();view='overview';setStatus('Análise manual salva.');return;
 }
 if(kind==='practice'){x.practice.unshift({date:new Date().toISOString(),comfort:bounded(fd.get('comfort'),60),notes:bounded(fd.get('notes'),300)});x.practice=x.practice.slice(0,30);persist();setStatus('Prática registrada.');return}
 if(kind==='ai')return analyze(x.id);
}
function click(cmd){
 if(cmd==='cancel'){attempt?.stop();return}
 if(busy)return;
 if(cmd==='prepare'){const id=preview.id;preview=null;selected=null;view='overview';prefill={link:urlFor(id),formOnly:true};setStatus('');window.scrollTo(0,0);return}
 if(cmd==='basic'){let item=current();preview={...item,analysis:null,done:[],practice:[]};view='train';setStatus('');return}
 if(cmd==='retry'){analyze(current().id);return}
 if(cmd==='start'){const x=current(),p=plan(preview?{demands:['rhythm','articulation']}:x.analysis,profile,x.minutes);exercise((p.find(k=>!x.done.includes(k.id))||p[0]).id);return}
 if(cmd==='guided'||cmd==='guidedMic'){guided(cmd==='guidedMic');return}
 if(cmd==='pause'){stopCapture();let out=host.querySelector('[data-am-ex="'+activeId+'"] output');if(out)out.textContent='Sequência interrompida. Toque em Iniciar para repetir.';return}
 if(cmd==='lower'||cmd==='higher'){adjust(cmd==='lower'?-1:1);return}
 if(cmd==='advance'){advance();return}
 if(cmd==='disconnect'){localStorage.removeItem(sessionKey);localStorage.removeItem(pendingKey);setStatus('Você saiu neste aparelho.');return}
 let [action,arg]=cmd.split(':'),x=current();if(action==='open'){selected=arg;view='overview';status='';draw();return}
 if(action==='list'){preview=null;prefill=null;selected=null;view='overview';status='';draw();return}
 if(action==='delete'){if(confirm('Remover somente esta análise? A música do repertório será preservada.')){data.items=data.items.filter(i=>i.id!==arg);persist();draw()}return}
 if(!x)return;
 switch(action){case 'tab':view=arg;status='';draw();host.querySelector('.am')?.scrollIntoView?.({block:'start'});break;case 'minutes':x.minutes=Number(arg);persist();draw();break;case 'done':x.done=x.done.includes(arg)?x.done.filter(k=>k!==arg):[...x.done,arg];persist();draw();break;case 'reset':x.done=[];persist();draw();break;case 'exercise':exercise(arg);break;case 'cue':cue();break;case 'next':changeStep();break;case 'listen':listen();break;case 'stopMic':stopCapture();host.querySelector('[data-am-ex="'+activeId+'"] output').textContent='Medição encerrada.';break;}
}
document.addEventListener('click',ev=>{let b=ev.target.closest('[data-am]');if(b&&host?.contains(b))click(b.dataset.am)});
document.addEventListener('input',ev=>{
 const field=ev.target;
 if(!field.matches('[data-am-form="add"] input[name="link"]')||!host?.contains(field))return;
 const id=videoId(field.value),msg=host.querySelector('[data-link-status]');
 if(!msg)return;
 if(id){
  const fixed=field.value!==urlFor(id);
  field.value=urlFor(id);
  msg.textContent=fixed?'Link reconhecido e simplificado.':'Link reconhecido.';
 }else msg.textContent=field.value.length>20?'Confira se o link inclui o código do vídeo.':'';
});
document.addEventListener('submit',ev=>{if(ev.target.matches('[data-am-form]')&&host?.contains(ev.target)){ev.preventDefault();submit(ev.target)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopCapture();const out=activeId&&panel()?.querySelector('output');if(out)out.textContent='Pausado. Toque em Iniciar para repetir.'}});
window.addEventListener('pagehide',()=>{stop();attempt?.stop()});
window.addEventListener('pageshow',ev=>{
 if(ev.persisted&&host?.querySelector('.am')&&!busy){status='Se a consulta não foi concluída, toque em Tentar análise.';draw()}
});
return {shortcut,returning,finishLogin,render,pick,stop,validate:cleanStore,_test:{videoId,midi,normalize,compatibility,plan,note,targetNotes}};
})();
