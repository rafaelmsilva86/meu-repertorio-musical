'use strict';
// Análise Musical: dados descritivos, recomendações locais e exercícios originais.
window.AnalysisMusic=(()=>{
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const demands={sustain:'Sustentação de notas',range:'Amplitude vocal',transition:'Mudanças de região',agility:'Agilidade',rhythm:'Ritmo e precisão',articulation:'Articulação',dynamics:'Variação de intensidade',projection:'Projeção percebida'};
const midi=s=>{const m=/^([A-G])([#b♯♭]?)([0-8])$/.exec(String(s||'').trim());if(!m)return null;const n=12*(+m[3]+1)+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]])+('#♯'.includes(m[2])&&m[2]?1:'b♭'.includes(m[2])&&m[2]?-1:0);return n>=12&&n<=119?n:null};
const note=n=>Number.isInteger(n)?names[n%12]+(Math.floor(n/12)-1):'Não medido';
function videoId(value){try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;let id;if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)){id=u.pathname==='/watch'?u.searchParams.get('v'):/^\/(?:shorts|live|embed)\/([^/]+)/.exec(u.pathname)?.[1]}return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null}catch{return null}}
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
let host,profile={},data,saveState,selected=null,prefill=null,view='overview',status='',busy=false,audio=null,mic=null,run=0,frame=0,toneTimer=0,activeId='',step=0,measures=[],countdown=null,interval=null;
const SERVER='https://analise-musical.liveconexao.workers.dev/';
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
 const res=await fetch(SERVER,{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(access?120000:30000)});
 if(res.status===401&&access)localStorage.removeItem(sessionKey);
 let json;try{json=await res.json()}catch{throw Error('O serviço não respondeu. Tente novamente mais tarde.')}
 if(!res.ok)throw Error(bounded(json.error,220)||'Tente novamente mais tarde.');
 return json;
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
  setStatus('Confirmando seu acesso…');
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
  const access=session();
  if(!access){setStatus('Confirme seu acesso no GitHub. A análise continuará automaticamente.');await begin(id);return}
  setStatus('Analisando o vídeo…');
  const result=await post({videoId:id,authorized:true},access);
  if(!result.analysis)throw Error('Não foi possível analisar o vídeo.');
  const item=data.items.find(i=>i.id===id);if(!item)return;
  item.title=bounded(result.title,150)||item.title;
  item.analysis=normalize(result.analysis,'gemini');item.done=[];
  if(!persist()){status='Resultado disponível apenas nesta tela.';return}
  status=withoutEvidence(item.analysis)?'Sem dados de canto suficientes. Treino não gerado.':'Estimativa concluída. Confira os dados antes de treinar.';
 }catch(err){status='Análise não concluída. '+failureMessage(err)}
 finally{busy=false;if(host?.querySelector('.am'))draw()}
}
const newStore=()=>({items:[],endpoint:SERVER,minutes:5});
function cleanStore(s){
 if(!s||typeof s!=='object')return newStore();
 return {items:(Array.isArray(s.items)?s.items:[]).filter(x=>x&&typeof x==='object'&&/^[a-zA-Z0-9_-]{11}$/.test(x.id)).slice(0,150).map(x=>({id:x.id,title:bounded(x.title,150),songId:bounded(x.songId,80),date:bounded(x.date,35),analysis:x.analysis?normalize(x.analysis,x.analysis.source):null,done:Array.isArray(x.done)?x.done.filter(k=>Object.hasOwn(library,k)):[],minutes:[5,10,15].includes(x.minutes)?x.minutes:5,practice:Array.isArray(x.practice)?x.practice.slice(0,30).filter(p=>p&&typeof p==='object').map(p=>({date:bounded(p.date,35),comfort:bounded(p.comfort,60),notes:bounded(p.notes,300)})):[]})),endpoint:SERVER,minutes:[5,10,15].includes(s.minutes)?s.minutes:5};
}
const persist=()=>saveState(data);
const current=()=>data.items.find(x=>x.id===selected);
const controls=(x,l,c='')=>'<button type="button" class="'+c+'" data-am="'+x+'">'+e(l)+'</button>';
const input=(n,l,v='',t='text',attr='')=>'<label>'+e(l)+'<input name="'+n+'" type="'+t+'" value="'+e(v)+'" '+attr+'></label>';
const fieldArea=(n,l,v='')=>'<label>'+e(l)+'<textarea name="'+n+'" maxlength="500">'+e(v)+'</textarea></label>';
const textStatus=()=>status?'<p class="am-status" role="status">'+e(status)+'</p>':'';
function pick(x){prefill=x||null;selected=null;view='overview'}
function render(node,v,s,save){
 host=node;profile=v||{};data=cleanStore(s);saveState=save;
 if(prefill&&!prefill.formOnly){const x=prefill;prefill=null;const found=data.items.find(i=>i.songId===x.id);if(found){selected=found.id;view='overview'}else{selected=null;view='overview';prefill={title:x.t+' · '+x.a,link:x.links?.find(l=>videoId(l.url))?.url||'',songId:x.id,formOnly:true}}}
 draw();
}
function stop(){
 run++;clearTimeout(toneTimer);clearInterval(interval);cancelAnimationFrame(frame);mic?.getTracks().forEach(t=>t.stop());mic=null;
 if(audio){audio.close().catch(()=>{});audio=null}
 activeId='';countdown=null;
}
function draw(){
 stop();if(!host)return;let x=current();if(!x&&selected){selected=null;view='overview'}
 const base='<section class="am"><div class="am-head"><h1>Análise Musical</h1><p>Conheça as exigências do repertório, prepare a voz e pratique com feedback.</p></div>';
 const notice='<p class="note">Ao analisar, você confirma que pode enviar este vídeo público ao Gemini. Use apenas conteúdo autorizado e sem dados privados.</p>';
 const account=session()?controls('disconnect','Sair neste aparelho'):'<p class="note">No primeiro acesso, entre pelo GitHub. A sessão dura até 90 dias neste aparelho.</p>';
 if(!x){
 let p=prefill?.formOnly?prefill:{};
 host.innerHTML=base+'<div class="card"><form data-am-form="add">'+input('link','Link do YouTube',p.link,'url','required placeholder="Cole o link do vídeo" autocapitalize="none" spellcheck="false"')+'<input type="hidden" name="songId" value="'+e(p.songId||'')+'"><button class="primary full" '+(busy?'disabled':'')+'>'+(busy?'Aguarde…':'Analisar')+'</button>'+notice+'</form>'+account+'</div>'+textStatus()+'<h2>Minhas análises</h2>'+(data.items.length?data.items.map(i=>'<div class="card am-song"><div><b>'+e(i.title)+'</b><small>'+e(i.analysis?(i.analysis.source==='gemini'?'Estimativa Gemini':'Análise manual'):'Pendente de análise')+'</small></div><div class="actions">'+controls('open:'+i.id,'Abrir','primary')+controls('delete:'+i.id,'Remover')+'</div></div>').join(''):'<p>Nenhuma análise cadastrada.</p>')+'</section>';return;
 }
 const a=x.analysis,fit=compatibility(a,profile);
 const tabs='<div class="am-tabs" role="group" aria-label="Etapas">'+[['overview','Resumo'],['analysis','Dados'],['train','Treino']].map(([id,label])=>'<button type="button" data-am="tab:'+id+'" aria-pressed="'+(view===id)+'">'+label+'</button>').join('')+'</div>';
 let body='<div class="card"><h2>'+e(x.title)+'</h2><a class="am-link" href="'+urlFor(x.id)+'" target="_blank" rel="noopener noreferrer">Abrir no YouTube ↗</a>'+tabs+'</div>'+textStatus();
 if(view==='overview'){
 body+='<div class="card"><h2>Leitura da música</h2><p class="note">'+(a?e(a.source==='gemini'?'Estimativa da IA, não medição acústica.':'Dados informados manualmente; não verificados.'):'Aguardando análise. Nenhuma característica foi presumida.')+'</p><div class="am-metrics">'+[['Tom',a?.key],['Grave',a?.low],['Agudo',a?.high]].map(([l,v])=>'<div><small>'+l+'</small><strong>'+e(v||'—')+'</strong></div>').join('')+'</div>'+(a?'<p><b>Foco:</b> '+e(a.attention||'Não informado')+'</p><p>'+e(a.summary)+'</p>':'')+'</div><div class="card"><h2>Compatibilidade</h2><p>Região confortável: '+e(profile.low&&profile.high?profile.low+' a '+profile.high:'a medir em Minha Voz')+'</p>'+(fit?'<p><b>'+e(fit.shift===0?'Manter o tom':(fit.shift>0?'+':'')+fit.shift+' semitons')+'</b> · sugestão inicial baseada na extensão informada.</p><p class="note">'+(fit.outside?'Ainda há notas estimadas fora da região confortável. Escolha outra tonalidade ou repertório e valide com a voz.':'Teste o conforto sustentado no refrão; extensão não garante tessitura.')+'</p>':'<p class="note">Sem dados suficientes para sugerir transposição.</p>')+'</div>';
 }
 if(view==='analysis'){
 body+='<div class="card"><h2>Exigências estimadas</h2>'+(a?'<p class="note">'+e(a.source==='gemini'?'Origem: Gemini':'Origem: entrada manual')+'</p><p>Tessitura estimada: '+e(a.tessituraLow&&a.tessituraHigh?a.tessituraLow+' a '+a.tessituraHigh:'não informada')+'</p><ul>'+a.demands.map(k=>'<li>'+e(demands[k])+'</li>').join('')+'</ul><p>'+e(a.limitations||'Valide os resultados cantando em região confortável.')+'</p>':'<p>Ainda não há dados.</p>')+'</div>';
 }
 if(view==='overview'||view==='analysis'){
 body+='<div class="card"><form data-am-form="ai"><button class="primary full" '+(busy?'disabled':'')+'>'+(busy?'Aguarde…':a?'Analisar novamente':'Analisar')+'</button>'+notice+'</form></div><details class="card"><summary>Inserir dados manualmente (sem IA)</summary><form data-am-form="manual">'+input('key','Tom (cifra)',a?.key)+input('low','Nota grave (ex.: C3)',a?.low)+input('high','Nota aguda (ex.: G4)',a?.high)+input('tessituraLow','Tessitura grave (opcional)',a?.tessituraLow)+input('tessituraHigh','Tessitura aguda (opcional)',a?.tessituraHigh)+fieldArea('attention','Principal dificuldade',a?.attention)+fieldArea('summary','Observações',a?.summary)+'<fieldset><legend>Exigências observadas</legend>'+Object.entries(demands).map(([id,l])=>'<label class="am-check"><input type="checkbox" name="demand" value="'+id+'" '+(a?.demands.includes(id)?'checked':'')+'>'+e(l)+'</label>').join('')+'</fieldset><button class="primary full">Salvar análise manual</button></form></details>';
 }
 if(view==='train'){
 if(withoutEvidence(a))body+='<div class="card"><h2>Sem dados de canto suficientes</h2><p>Não foi possível montar um treino vocal para esse vídeo. Confira os dados ou escolha uma gravação com canto claro.</p>'+controls('tab:analysis','Ver dados','primary')+'</div>';
 else if(!a)body+='<div class="card"><p>Faça a análise automática ou insira dados manualmente para obter o treino direcionado.</p>'+controls('tab:analysis','Inserir dados','primary')+'</div>';
 else{
 const p=plan(a,profile,x.minutes); const total=p.filter(item=>x.done.includes(item.id)).length;
 body+='<div class="card"><h2>Preparação da voz</h2><p>'+total+' de '+p.length+' exercícios concluídos</p><progress max="'+p.length+'" value="'+total+'"></progress><div class="am-tabs">'+[5,10,15].map(n=>'<button data-am="minutes:'+n+'" type="button" aria-pressed="'+(n===x.minutes)+'">'+n+' min</button>').join('')+'</div>'+(profile.low&&profile.high?'':'<p class="note">Registre sua região confortável em Minha Voz antes de usar as referências sonoras.</p>')+controls('reset','Reiniciar treino')+'</div>'+p.map(item=>'<article class="card am-ex"><small>'+e(item.phase)+' · '+Math.floor(item.seconds/60)+'m '+item.seconds%60+'s</small><h3>'+e(item.name)+'</h3><p>'+e(item.how)+'</p><details><summary>Por que praticar?</summary><p>'+e(item.why)+'</p></details><div class="actions">'+controls('exercise:'+item.id,'Praticar','primary')+controls('done:'+item.id,x.done.includes(item.id)?'Concluído ✓':'Marcar concluído')+'</div><div data-am-ex="'+item.id+'"></div></article>').join('')+'<div class="card"><h2>Como foi a transferência?</h2><form data-am-form="practice"><label>Conforto<select name="comfort"><option>Confortável</option><option>Parcialmente confortável</option><option>Desconfortável</option></select></label>'+fieldArea('notes','Anotações')+'<button class="primary full">Registrar prática</button></form><p class="note">Se houver desconforto, interrompa a emissão e reveja o exercício com seu professor.</p>'+x.practice.slice(0,5).map(p=>'<p class="note">'+e(p.date.slice(0,10))+' · '+e(p.comfort)+' · '+e(p.notes)+'</p>').join('')+'</div>';
 }}
 host.innerHTML=base+controls('list','← Minhas análises','am-back')+body+'</section>';
}
function targetNotes(item){
 const l=midi(profile.low),h=midi(profile.high);
 if(l===null||h===null||l>h||!item.offsets.length)return [];
 const span=Math.max(...item.offsets);
 if(h-l<span)return [Math.round((l+h)/2)];
 let base=Math.max(l,Math.min(h-span,Math.round((l+h-span)/2)));
 return item.offsets.map(n=>base+n);
}
function tick(box,seconds){countdown=Date.now()+seconds*1000;const t=()=>{const s=Math.max(0,Math.ceil((countdown-Date.now())/1000));let el=box.querySelector('[data-am-timer]');if(el)el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s){clearInterval(interval);interval=null;}};t();interval=setInterval(t,250)}
function exercise(id){
 stop();let x=current(),item=plan(x.analysis,profile,x.minutes).find(p=>p.id===id);if(!item)return;activeId=id;step=0;let box=host.querySelector('[data-am-ex="'+id+'"]'),ns=targetNotes(item);
 box.innerHTML='<div class="am-ex-panel"><p>Tempo sugerido: <b data-am-timer></b></p>'+(ns.length?'<p>Referência: <strong data-am-note>'+note(ns[0])+'</strong> · '+e(item.syllable)+'</p><div class="am-tabs">'+controls('cue','Ouvir nota')+controls('next','Próxima nota')+'</div><div class="actions">'+controls('listen','Medir minha voz','primary')+controls('stopMic','Parar medição')+'</div><output class="am-readout" aria-live="polite">Aguardando emissão.</output><small>Feedback de altura, não diagnóstico de técnica. Escute a referência antes de ativar o microfone.</small>':item.id==='transfer'?'<p>Use o vídeo oficial e retorne para registrar o conforto.</p><a href="'+urlFor(x.id)+'" target="_blank" rel="noopener noreferrer">Abrir vídeo ↗</a>':'<p class="note">Cadastre as notas confortáveis em Minha Voz para gerar referências.</p>')+'</div>';tick(box,item.seconds);
}
function active(){let x=current();return x&&activeId?plan(x.analysis,profile,x.minutes).find(p=>p.id===activeId):null}
function stopCapture(){run++;cancelAnimationFrame(frame);mic?.getTracks().forEach(t=>t.stop());mic=null;if(audio){audio.close().catch(()=>{});audio=null}}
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
function changeStep(){let it=active();if(!it)return;let ns=targetNotes(it);if(!ns.length)return;stopCapture();step=(step+1)%ns.length;let box=host.querySelector('[data-am-ex="'+activeId+'"]');box.querySelector('[data-am-note]').textContent=note(ns[step]);box.querySelector('output').textContent='Ouça a nova referência.'}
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
  if(!id){setStatus('Cole o link de um vídeo público do YouTube.');return}
  const songId=bounded(fd.get('songId'),80);
  let item=data.items.find(i=>i.id===id);
  if(!item){
   if(data.items.length>=150){setStatus('Você já tem 150 análises. Remova uma antes de adicionar outra.');return}
   item={id,title:bounded(prefill?.title,150)||'Vídeo '+id,songId,date:new Date().toISOString(),analysis:null,done:[],minutes:data.minutes,practice:[]};
   data.items.unshift(item);
  }else if(songId&&!item.songId)item.songId=songId;
  if(!persist())return;
  prefill=null;selected=id;view='overview';
  if(item.analysis){setStatus('Resultado salvo neste aparelho. Nenhuma nova consulta.');return}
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
 if(cmd==='disconnect'){localStorage.removeItem(sessionKey);localStorage.removeItem(pendingKey);setStatus('Você saiu neste aparelho.');return}
 let [action,arg]=cmd.split(':'),x=current();if(action==='open'){selected=arg;view='overview';status='';draw();return}
 if(action==='list'){selected=null;view='overview';status='';draw();return}
 if(action==='delete'){if(confirm('Remover somente esta análise? A música do repertório será preservada.')){data.items=data.items.filter(i=>i.id!==arg);persist();draw()}return}
 if(!x)return;
 switch(action){case 'tab':view=arg;status='';draw();break;case 'minutes':x.minutes=Number(arg);persist();draw();break;case 'done':x.done=x.done.includes(arg)?x.done.filter(k=>k!==arg):[...x.done,arg];persist();draw();break;case 'reset':x.done=[];persist();draw();break;case 'exercise':exercise(arg);break;case 'cue':cue();break;case 'next':changeStep();break;case 'listen':listen();break;case 'stopMic':stopCapture();host.querySelector('[data-am-ex="'+activeId+'"] output').textContent='Medição encerrada.';break;}
}
document.addEventListener('click',ev=>{let b=ev.target.closest('[data-am]');if(b&&host?.contains(b))click(b.dataset.am)});
document.addEventListener('submit',ev=>{if(ev.target.matches('[data-am-form]')&&host?.contains(ev.target)){ev.preventDefault();submit(ev.target)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCapture()});
window.addEventListener('pagehide',stop);
return {returning,finishLogin,render,pick,stop,validate:cleanStore,_test:{videoId,midi,normalize,compatibility,plan,note,targetNotes}};
})();