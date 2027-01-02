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
const ENGINE='18.2', VIDEO_PROTOCOL='19.2';
const hasPitchProtocol=engine=>engine==='19.1'||engine===VIDEO_PROTOCOL;
const supported=engine=>engine==='18.0'||engine==='18.1'||engine===ENGINE||hasPitchProtocol(engine);
const localItem=x=>x?.id?.startsWith('local-');
const legacy=a=>a?.source==='gemini'&&!supported(a.engine)||a?.source==='audio'&&a.engine!==ENGINE;
const version=a=>!a?'Sem análise':a.source==='reference'?'Referência enviada':(supported(a.engine)?'Motor '+a.engine:'Versão anterior não validada')+' · '+({manual:'Dados informados',audio:'Áudio local',gemini:'Estimativa por link'}[a.source]||'Origem desconhecida');
const spanOf=a=>midi(a?.low)!==null&&midi(a?.high)!==null?midi(a.high)-midi(a.low):null;
// Os palpites da IA ficam fora dos campos de medição e do cálculo de transposição.
function linkEstimate(raw,a,duration=0){
 const result={};
 if(!raw||typeof raw!=='object'||a.layout==='unavailable')return result;
 if(raw.changing===true)result.changing=true;
 else if(typeof raw.key==='string'&&/^[A-G][#b]? (major|minor)$/.test(raw.key))result.key=raw.key;
 const solo=a.layout==='solo'&&(a.engine==='19.1'||['single','lead_with_backing'].includes(a.line));
 if(!solo&&!(a.layout==='overlap'&&a.line==='lead_with_backing'))return result;
 const low=midi(raw.low),high=midi(raw.high);
 if(low!==null&&high!==null&&(low>high||high-low>36||(low!==high&&raw.lowAt===raw.highAt)))return result;
 for(const [k,n] of [['low',low],['high',high]]){
  const t=raw[k+'At'];
  if(n!==null&&Number.isInteger(t)&&t>=0&&t<(duration||86400)){
   result[k]=note(n);result[k+'At']=t;
  }
 }
 return result;
}
function visibleEstimate(x){
 const a=x.analysis;
 if(a?.source!=='gemini'||!hasPitchProtocol(a.engine))return {};
 return linkEstimate(a.estimate,a,durationOf(x));
}
function completeLink(x){
 const v=visibleEstimate(x);
 return !!((v.key||v.changing)&&v.low&&v.high);
}
function estimateHelp(x,v){
 const a=x.analysis;
 if(!hasPitchProtocol(a.engine))return '<p>Esta versão analisava apenas os trechos. Atualize o link para consultar o tom e as notas.</p>';
 const marks=[['Grave',v.lowAt,v.low],['Agudo',v.highAt,v.high]].filter(m=>m[2]);
 const links=marks.map(([label,t,pitch])=>
  '<a class="v-segment" href="'+urlFor(x.id)+'&amp;t='+Math.max(0,t-2)+'s" target="_blank" rel="noopener noreferrer">'+
  '<b>'+label+' · '+pt(midi(pitch))+'</b><span>Conferir em '+time(t)+' ↗</span></a>').join('');
 const msg=[];
 if(a.layout==='unavailable')msg.push('O Gemini não confirmou acesso ao áudio deste vídeo.');
 else{
  if(v.changing)msg.push('Há indício de mudança de tom.');
  else if(!v.key)msg.push('Não foi possível distinguir a tônica e o modo do acompanhamento.');
  if(marks.length===2)msg.push('Extensão estimada de '+spanOf(v)+' semitons.');
  else if(a.layout==='none')msg.push('O modelo não identificou canto.');
  else if(a.estimate?.low&&!v.low||a.estimate?.high&&!v.high)msg.push('Omitimos horários fora da duração informada.');
  else if(a.layout==='alternating'||a.line==='multiple')msg.push('Há indício de cantores diferentes. Não combinamos suas notas.');
  else if(!marks.length&&['overlap','unclear'].includes(a.layout))msg.push('Não foi possível distinguir uma voz principal das demais.');
  else msg.push('Faltou uma altura com oitava e horário verificável para '+(v.low?'o agudo.':v.high?'o grave.':'os extremos da voz.'));
 }
 if(marks.length)msg.push('Confira a nota e a oitava no vídeo antes de mudar o tom.');
 if(a.retained)msg.push('Os trechos de treino são da consulta anterior.');
 if(!completeLink(x))msg.push('Você pode repetir a consulta ou analisar um arquivo autorizado neste aparelho.');
 return '<p class="hint">'+msg.join(' ')+'</p>'+links;
}
function normalize(raw,source){
 const engine=supported(raw?.engine)?raw.engine:'anterior';
 const local=source==='audio'&&supported(engine);
 const link=source==='gemini'&&supported(engine);
 const a=fields(raw,local?'audio':source);
 a.engine=engine;
 if(source==='audio'&&!local)throw Error('Versão de áudio incompatível.');
 if(local){
  const stats=raw.stats,span=spanOf(a);
  if(span!==null&&stats&&['held','longest','intervals','jumps','largest','voiced'].every(k=>Number.isFinite(stats[k])&&stats[k]>=0)&&stats.span===span){
   a.stats={span,sizes:bounded(stats.sizes,500)};
   for(const k of ['held','longest','intervals','jumps','largest','voiced'])a.stats[k]=stats[k];
   a.stats.enough=stats.enough===true&&stats.intervals>=3&&stats.voiced>=4&&a.distribution.length>=3;
  }else{
   a.low=a.high=a.center=a.tessituraLow=a.tessituraHigh='';a.distribution=[];a.demands=[];a.sections=[];
  }
 }
 if(link){
  a.key=a.low=a.high=a.center=a.artist=a.tessituraLow=a.tessituraHigh='';a.distribution=[];
  a.model=bounded(raw.model,60);
  a.layout=bounded(raw.layout,24);
  a.sections=(['solo','alternating','overlap'].includes(a.layout)||engine===VIDEO_PROTOCOL&&raw.retained===true)?a.sections.filter(s=>s.cue&&s.end-s.start<=60):[];
  a.demands=[...new Set(a.sections.map(s=>s.cue))];
  if(hasPitchProtocol(engine)){
   a.line=engine===VIDEO_PROTOCOL?bounded(raw.line,24):'';
   a.estimate=linkEstimate(raw.estimate,a);
   a.retained=raw.retained===true;
  }
 }
 return a;
}
function eligible(x){
 const a=x?.analysis;if(!a||legacy(a))return false;
 if(a.source==='audio')return !!a.stats?.enough;
 if(a.source==='gemini')return !!sectionsFor(x).length;
 return !!(a.demands.length||spanOf(a)!==null||a.source==='reference');
}
function evidence(x){
 if(!eligible(x))return null;
 const a=x.analysis;
 return a.source==='gemini'?{...a,demands:[...new Set(sectionsFor(x).map(s=>s.cue))]}:a;
}
function measurements(a){
 if(a?.source!=='audio'||!a.stats)return '';
 const s=a.stats;
 return '<div class="v-info"><h3>Voz isolada</h3><p>'+s.voiced+' s de som estável analisado. Extensão de '+s.span+' semitons. A tessitura cobre os 80% centrais do tempo detectado.</p>'+
 '<p>'+s.intervals+' mudanças de altura estimadas em trechos próximos. '+s.jumps+' saltos de pelo menos 5 semitons.'+(s.intervals?' Maior intervalo de '+s.largest+' semitons.':'')+'</p>'+
 (s.sizes?'<small>Intervalos em semitons × ocorrências · '+e(s.sizes)+'</small>':'')+
 '<p>'+s.held+' sustentações de pelo menos 1,2 s. Maior duração contínua estimada de '+s.longest+' s.</p>'+
 (!s.enough?'<small>Amostra curta ou pouco variada para orientar o tom. Grave uma frase mais longa.</small>':'')+'</div>';
}
function fields(raw,source){
 if(!raw||typeof raw!=='object')throw Error('Resposta sem dados de análise.');
 const lo=midi(raw.low),hi=midi(raw.high),tl=midi(raw.tessituraLow),th=midi(raw.tessituraHigh);
 const ordered=lo!==null&&hi!==null&&lo<=hi;
 const tess=tl!==null&&th!==null&&tl<=th&&(!ordered||tl>=lo&&th<=hi);
 const selected=[...new Set(Array.isArray(raw.demands)?raw.demands.filter(k=>Object.hasOwn(demands,k)):[])].slice(0,8);
 const distribution=(Array.isArray(raw.distribution)?raw.distribution:[]).filter(x=>x&&midi(x.pitch)!==null&&Number.isFinite(x.weight)&&x.weight>0&&x.weight<=(source==='audio'?360:100)&&(!ordered||(midi(x.pitch)>=lo&&midi(x.pitch)<=hi))).slice(0,source==='audio'?108:16).map(x=>({pitch:note(midi(x.pitch)),weight:x.weight})).sort((a,b)=>midi(a.pitch)-midi(b.pitch));
 const sections=(Array.isArray(raw.sections)?raw.sections:[]).filter(x=>x&&Number.isInteger(x.start)&&Number.isInteger(x.end)&&x.start>=0&&x.end>x.start&&x.end<=86400&&bounded(x.focus)).slice(0,5).map(x=>({start:x.start,end:x.end,focus:bounded(x.focus,240),verified:x.verified===true,cue:Object.hasOwn(demands,x.cue)?x.cue:''}));
 const center=midi(raw.center);
 return {distribution,sections,artist:bounded(raw.artist,100),center:center!==null&&(!ordered||center>=lo&&center<=hi)?note(center):'',source:source==='gemini'?'gemini':source==='audio'?'audio':'manual',key:bounded(raw.key,40),low:ordered?note(lo):'',high:ordered?note(hi):'',tessituraLow:tess?note(tl):'',tessituraHigh:tess?note(th):'',summary:bounded(raw.summary,900),attention:bounded(raw.attention,300),demands:selected,limitations:bounded(raw.limitations,500)};
}
function compatibility(a,v){
 if(legacy(a)||a?.source==='gemini'||a?.source==='reference'||a?.source==='audio'&&!a.stats?.enough)return null;
 const lo=midi(a?.low),hi=midi(a?.high),cl=midi(v?.low),ch=midi(v?.high);
 if([lo,hi,cl,ch].includes(null)||lo>hi||cl>ch)return null;
 const tl=midi(a.tessituraLow),th=midi(a.tessituraHigh);
 const candidates=Array.from({length:13},(_,i)=>i-6).map(shift=>{
 const outside=Math.max(0,cl-lo-shift)+Math.max(0,hi+shift-ch);
 const tessOutside=tl===null||th===null?0:Math.max(0,cl-tl-shift)+Math.max(0,th+shift-ch);
 return {shift,outside,tessOutside,score:outside*10+tessOutside*3+Math.abs(shift)*.15};});
 candidates.sort((a,b)=>a.score-b.score||Math.abs(a.shift)-Math.abs(b.shift)); return candidates[0];
}
// Exercícios independentes do repertório. A duração acompanha os pulsos de cada padrão.
const phases=['Aquecimento','Respiração e apoio','Coordenação e afinação','Preparação dos trechos difíceis','Aplicação na música'];
function vocal(id,phase,name,bpm,offsets,beats,syllables,why,how,level='Básico',minor=false){
 const units=syllables.split(' ');
 if(offsets.length!==beats.length||beats.some(b=>b<=0))throw Error('Confira o ritmo de '+name);
 return {id,phase:phases[phase],name,bpm,offsets,beats,syllables:offsets.map((_,i)=>units[i%units.length]),why,how,level,minor};
}
const exercises=[
 vocal('warm',0,'Quinta em balanço',66,[0,7,3,7,0],[1,1,1,1,2],'MU','O salto de quinta e a volta pela terça preparam as mudanças de altura.','Ouça o acorde. Cante um MU por nota junto com o piano. Mantenha o U arredondado e alongue o último som.','Básico',true),
 vocal('sustain',1,'Chegada demorada',84,[0,4,7,0],[1,1,1,3],'VU','A chegada longa treina a distribuição do ar até o fim da frase.','Entre com V suave e abra para U. Após a descida, sustente o último U por três tempos sem aumentar o volume.'),
 vocal('pitch',2,'Quinta que repousa',60,[0,7,5,4,2,0],[1,1,0.5,0.5,1,2],'NU','A descida por graus próximos exige precisão depois do salto.','Cante NU em cada tecla iluminada. Ligue as duas notas curtas e descanse na última.'),
 vocal('range',3,'Cúpula repetida',66,[0,4,7,4,7,4,0],[1,0.5,1,0.5,1,0.5,1.5],'MI','O retorno ao agudo ajuda a praticar duas chegadas sem empurrar a voz.','Repita MI com a mesma leveza nos dois pontos altos. Se apertar, baixe a base em Ajustes.','Avançado'),
 vocal('transfer',4,'Cinco cores',66,[0,2,4,2,0],[1,1,1,1,2],'MA ME MI MO MU','A mudança das vogais prepara a passagem do vocalize às palavras.','Use um M breve. Deixe a vogal ocupar o tempo da nota. Mantenha o mesmo pulso ao trocar de vogal.'),
 vocal('vu',1,'Escada em VU',66,[0,2,4,7,4,2,0],[1,1,1,1,1,1,2],'VU','Suba até a quinta e volte no mesmo pulso.','Ouça o acorde e faça um VU por tecla. Encoste de leve os dentes superiores no lábio inferior para o V e solte no U. Sustente o último U por dois tempos.'),
 vocal('flow',1,'Fôlego em arco',72,[0,2,4,2,0],[0.5,0.5,1,1,3],'ZU','Ajuda a manter o fluxo de ar nas frases mais ligadas.','Inicie cada Z sem aperto e mantenha o U da última nota até o fim.'),
 vocal('rhythm',2,'Pulso e resposta',76,[0,0,2,4,2,0,0],[1,0.5,0.5,1,1,0.5,1.5],'DU','Alternar durações treina a entrada das consoantes no pulso.','Cante DU. Use as teclas para acertar as entradas curtas. Ative a batida se precisar.'),
 vocal('transition',3,'Duas cores',60,[0,0,2,2,4,2,0],[0.5,0.5,0.5,0.5,1,1,2],'U Ô','Alternar as vogais prepara a mudança de região sem um aumento brusco de volume.','Faça U e Ô mantendo a boca solta e ligue a passagem entre as duas vogais.','Intermediário'),
 vocal('projection',3,'Quarta sustentada',54,[0,5,4,2,0],[1,2,1,1,1],'M','Sustentar a quarta permite observar se a altura permanece estável.','Faça um M nasal leve. Permaneça dois tempos na segunda nota antes de descer.'),
 vocal('articulation',4,'Pipoca leve',66,[0,2,4,5,7,5,4,2,0],[0.5,0.5,0.5,0.5,1,0.5,0.5,0.5,1.5],'PA PE PI PO PU PO PI PE PA','O P breve prepara ataques claros em palavras próximas.','Solte o P sem soprar forte. Deixe o som de cada vogal seguir o piano.'),
 vocal('agility',2,'Passos rápidos',72,[0,2,4,2,4,5,4,2,0],[0.5,0.5,0.5,0.5,0.5,0.5,1,0.5,1.5],'LI','Os passos curtos trabalham a agilidade com articulação regular.','Diga LI em cada pulso da frase e alongue o último I. Comece devagar.','Intermediário'),
 vocal('dynamics',3,'Arco de intensidade',66,[0,2,4,5,4,2,0],[0.5,0.5,1,2,0.5,0.5,1],'NO','Treina variação de intensidade sem perder a afinação.','Comece leve. Cresça um pouco na subida e volte ao volume inicial ao descer.'),
 vocal('turn',3,'Giro leve',60,[0,2,4,2,4,2,0],[1,.5,.5,.5,.5,1,2],'U','Treine notas rápidas na mesma vogal, sem perder o pulso.','Cante um U contínuo. Acompanhe as quatro notas curtas com o piano. Se borrar as alturas, reduza o andamento.','Intermediário'),
 vocal('soft',0,'Três degraus',72,[0,2,4,2,0],[1,1,1,1,2],'MU','Passos próximos ajudam a aquecer antes de passagens rápidas.','Ligue os cinco MU com volume de conversa e uma respiração tranquila.')
];
const library=Object.fromEntries(exercises.map(it=>[it.id,it]));
const ornament=window.Ornaments?.(vocal,library);
const extra=window.Biblioteca?.(vocal,library)||[];
function instructions(it){
 if(!it.skill)return '';
 return '<details class="v-info"><summary>'+it.skill+' · Como estudar</summary><small>'+it.id+' · '+it.level+' · '+it.bpm+' BPM na versão original</small>'+
  [['Antes',it.need],['Execução',it.how],['Observe',it.listen],['Evite',it.error],['Confira',it.test],['Progrida',it.advance],['Na música',it.apply]].map(([k,v])=>'<p><b>'+k+'</b> · '+v+'</p>').join('')+
  '<small>Use a região confortável. Se sentir aperto, dor, ardência ou cansaço, pare. A referência é sintética e não identifica o registro vocal.</small></details>';
}
const refId='6CI8FE15AlU';
const refData={source:'reference',key:'D',low:'A3',high:'A4',center:'D4',artist:'Wesley Safadão',
 summary:'No refrão, mantenha a clareza das palavras e o pulso do forró. Reserve fôlego para sustentar as notas mais altas no final.',
 attention:'O refrão final reúne as notas mais altas e sustentadas. Prepare a entrada sem aumentar a força.',
 demands:['range','sustain','projection','rhythm','articulation'],
 distribution:[['A3',1],['B3',1],['D4',5],['E4',4],['F#4',4],['G4',3],['A4',2]].map(([pitch,weight])=>({pitch,weight})),
 sections:[{start:217,end:240,focus:'Refrão final com maior intensidade e notas agudas sustentadas.'},{start:43,end:70,focus:'Refrão principal com maior projeção e alcance no agudo.'}],
 limitations:'Dados da referência fornecida. As barras reproduzem proporções aproximadas do gráfico. Os 88% são a estimativa da ferramenta de origem. Não houve nova medição do áudio.'};
const solfege=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'];
const pt=n=>Number.isInteger(n)&&n>=0?solfege[n%12]+(Math.floor(n/12)-1):'—';
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const clamp=(val,min,max)=>Math.min(max,Math.max(min,val));
function fits(it,v){
 const lo=midi(v?.low),hi=midi(v?.high);
 return lo===null||hi===null||lo>hi||hi-lo>=Math.max(...it.offsets);
}
function plan(a,v){
 if(legacy(a))a=null;
 const tags=a?.demands||[],span=spanOf(a);
 const coordination=tags.find(t=>t==='rhythm'||t==='agility');
 const focus=tags.find(t=>['range','transition','projection','dynamics'].includes(t));
 const ids=a?.source==='reference'?['warm','sustain','pitch','range','transfer']:[
  tags.includes('agility')||span!==null&&span<7?'soft':'warm',
  tags.includes('sustain')?'sustain':'flow',
  coordination||'pitch',focus||(span>=9?'range':'transition'),
  tags.includes('articulation')?'articulation':'transfer'
 ];
 return ids.map((id,i)=>fits(library[id],v)?library[id]:
  exercises.find(it=>it.phase===phases[i]&&fits(it,v))||library[id]);
}
function progressOf(x){
 const choices=phases.map((phase,i)=>{
  const id=x.choices?.[i];
  return Object.hasOwn(library,id)&&library[id].phase===phase?id:null;
 });
 return {choices,segment:Number.isInteger(x.segment)&&x.segment>=0&&x.segment<5?x.segment:0,applied:x.applied===true};
}
// Metadados públicos por ID. Nunca geram uma análise nem um treino.
// Fonte da duração em segundos: https://subsrank.com/video/JV_et_kRpLU
const lengths=new Map([['JV_et_kRpLU',154]]);
const seconds=n=>Number.isInteger(n)&&n>0&&n<=86400?n:0;
const durationOf=x=>x.analysis?.source==='audio'?0:lengths.get(x.id)||seconds(x.duration);
// Indícios de IA só orientam o plano depois da conferência de cada trecho.
function sectionsFor(x){
 return candidatesFor(x).filter(s=>x.analysis?.source!=='gemini'||s.verified===true);
}
function candidatesFor(x){
 if(legacy(x.analysis))return [];
 const limit=durationOf(x);
 return (x.analysis?.sections||[]).filter(s=>!limit||s.end<=limit);
}
function review(x){
 const a=x.analysis;
 if(legacy(a)&&a.source==='audio')return 'Medição local anterior à correção de intervalos. Consulte o histórico ou repita a análise com o arquivo original.';
 if(a?.source!=='gemini')return '';
 if(legacy(a))return 'Análise antiga sem validação acústica. Os valores originais estão no histórico e não orientam o treino. Reanalise o link ou use um arquivo autorizado.';
 const warnings=[];
 const words=text=>String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]{2,}/g)||[];
 const title=words(x.title);
 if(x.title&&x.title!=='Vídeo '+x.id&&words(a.artist).some(w=>!title.includes(w))){
  warnings.push('O intérprete sugerido pela IA não coincide com o título. Confira os créditos no vídeo.');
 }
 if(candidatesFor(x).length<a.sections.length)warnings.push('Omitimos marcações fora da duração de '+time(durationOf(x))+'.');
 return warnings.join(' ');
}
function timing(x){
 const a=x.analysis;
 if(a?.source!=='gemini'||legacy(a)||(!a.sections.length&&!a.estimate?.low&&!a.estimate?.high))return '';
 const n=durationOf(x);
 const detail='<p class="hint">'+(n?'Duração de '+time(n)+'. Os horários dentro desse limite ainda são estimativas.':'Horários estimados. A duração deste vídeo não foi confirmada.')+'</p>';
 if(lengths.has(x.id))return detail;
 return detail+'<details><summary>Conferir duração do vídeo</summary><form data-am-form="duration">'+
  input('duration','Duração no YouTube',n?time(n):'','text','placeholder="minutos:segundos" maxlength="7"')+
  '<button class="full">Filtrar trechos</button><small>Deixe vazio para desfazer o filtro.</small></form></details>';
}
function specific(x){
 const s=section(x),a=evidence(x);
 if(!a||!s||a.source==='reference'&&s===a.sections[0])return a;
 // Só prioriza exigências já presentes na análise da música.
 const cues={sustain:/sustent|long[oa]/,projection:/projeção/,range:/agud|alcance|extensão/,rhythm:/ritm|pulso/,
  transition:/passagem|registro/,agility:/rápid|agilidade|melisma/,articulation:/dicção|articula/,dynamics:/dinâmica|intensidade/};
 const focus=s.focus.toLowerCase();
 if(s.cue&&a.demands.includes(s.cue))return {...a,source:'section',cue:s.cue,demands:[s.cue,...a.demands.filter(t=>t!==s.cue)]};
 const tags=a.demands.filter(k=>cues[k]?.test(focus)).sort((i,j)=>focus.search(cues[i])-focus.search(cues[j]));
 if(!tags.length)return a;
 return {...a,source:'section',cue:tags[0],demands:[...new Set([...tags,...a.demands])]};
}
// Só recomenda com uma demanda documentada. Preserva escolhas e etapas já marcadas.
function matches(x,a,i){
 if(!a||a.source==='reference'||!extra.length)return [];
 const tags=a.demands||[],pass=midi(profile?.passage),fit=compatibility(evidence(x),profile);
 const across=pass!==null&&fit&&hasRange()&&pass>=midi(profile.low)&&pass<=midi(profile.high)&&
  midi(a.low)!==null&&midi(a.high)!==null&&midi(a.low)+fit.shift<=pass&&midi(a.high)+fit.shift>=pass;
 const cues=across&&i===3?['transition',...tags]:tags;
 const recent=window.Diary?.recent?.()||[];
 const options=extra.filter(it=>it.phase===phases[i]&&it.cue&&cues.includes(it.cue)&&it.level!=='Avançado'&&fits(it,profile));
 function weight(it){
  const row=recent.find(r=>r.exercise===it.id);
  return cues.indexOf(it.cue)*10-(across&&it.id==='bridge'?5:0)+(it.level==='Intermediário'?2:0)+
   (row?.rating==='Desconforto'?100:row?.rating==='Difícil'?-3:row?.rating==='Fácil'||row?.improvement==='Melhorou'?3:0)
 }
 return options.filter(it=>weight(it)<90).sort((a,b)=>weight(a)-weight(b));
}
function route(x){
 const a=specific(x);
 const steps=plan(evidence(x),profile);
 if(a?.source==='section'){
  steps[3]=plan(a,profile)[3];
  if(a.cue==='agility'){
   steps[2]=library.rhythm;
   steps[3]=library.turn;
  }
 }
 return steps.map((it,i)=>{
  const other=library[x.choices?.[i]];
  if(other?.phase===it.phase&&fits(other,profile))return other;
  const done=x.done?.map(k=>library[k]).find(t=>t?.phase===it.phase);
  if(done&&fits(done,profile))return done;
  return matches(x,a,i)[0]||it;
 });
}
function section(x){const list=sectionsFor(x);return list.includes(x.analysis?.sections?.[x.segment])?x.analysis.sections[x.segment]:list[0]}
function passage(x){
 const s=section(x);
 return '<p>'+e(s?.focus||evidence(x)?.attention||'Escolha uma frase curta em que você sente dificuldade.')+'</p>'+
 (localItem(x)||x.analysis?.source==='audio'?'<small>'+(s?time(s.start)+' a '+time(s.end)+' · ':'')+'Use o trecho do seu arquivo.</small>':'<a class="full" href="'+urlFor(x.id)+(s?'&amp;t='+s.start+'s':'')+'" target="_blank" rel="noopener noreferrer">Ouvir '+(s?time(s.start)+' a '+time(s.end):'no YouTube')+' ↗</a>');
}
function application(x){
 const syllable=route(x)[4].syllables[0],fit=review(x)?null:compatibility(x.analysis,profile);
 return '<article class="v-ex"><small>5. Aplicação na música</small><h2>Agora cante a frase</h2>'+passage(x)+
 '<ol><li>Ouça uma frase curta. Marque o pulso com a mão e escolha onde respirar.</li>'+
 '<li>Volte aqui. Cante a melodia de memória com '+syllable+'. Use só as vogais da frase na segunda vez.</li>'+
 '<li>Repita com a letra. Confira a entrada, a chegada à nota mais alta e a duração da última vogal.</li></ol>'+
 '<p class="hint">O áudio original permanece no mesmo tom. '+(fit?.shift&&!fit.outside?'Experimente cantar sem a gravação, '+Math.abs(fit.shift)+(Math.abs(fit.shift)===1?' semitom ':' semitons ')+(fit.shift>0?'acima':'abaixo')+'. ':'')+'Fique na sua região confortável. A avaliação desta etapa é sua.</p>'+
 controls('applied',x.applied?'Aplicação concluída ✓':'Cantei a frase','v-primary full')+
 controls('tab:train','Voltar à preparação','soft full')+'</article>';
}
const hasRange=()=>midi(profile.low)!==null&&midi(profile.high)!==null&&midi(profile.high)>=midi(profile.low);
function startFor(it,a){
 const span=Math.max(...it.offsets),lo=hasRange()?midi(profile.low):40,hi=hasRange()?midi(profile.high):72;
 if(daily)return clamp(daily.center-Math.round(span/2)-1,lo,Math.max(lo,hi-span));
 const unreliable=legacy(a)||a?.source==='audio'&&!a.stats?.enough||a&&current()?.analysis===a&&review(current());
 const center=unreliable?null:midi(a?.center),fit=unreliable?null:compatibility(a,profile);
 let root=center!==null?center+(fit?.shift||0)-Math.round(span/2):hasRange()?Math.round((lo+hi-span)/2):59;
 if(!hasRange())root=clamp(root,59,60);
 return clamp(root,lo,Math.max(lo,hi-span));
}
function targetNotes(it,root=startFor(it,current()?.analysis)){
 return it.offsets.map(n=>root+n);
}
let host,profile={},data,saveState,selected=null,prefill=null,view='overview',status='',busy=false;
let player=null,settings={direction:0,zone:0,blind:false,tempo:0,reps:0,voice:true,beat:false,amount:75,shift:0},refMode=false;
let context=null,raf=0,generation=0;
const SERVER='https://analise-musical.liveconexao.workers.dev/';
let attempt=null,started=0,clock=0,preview=null;
const demoId='9hE5-98ZeCg';
function shortcut(hash){
 const [path,query]=hash.split('?');
 if(!['#treinos','#analise','#treino','#resumo','#preparacao','#piano','#vu'].includes(path))return false;
 if(busy)return true;
 stop();
 const args=new URLSearchParams(query),id=args.get('v');
 refMode=false;lab='';quiz=null;
 selected=null;preview=null;status='';view='overview';prefill=null;
 if(path==='#treinos'){lab='hub';return true}
 if(/^[a-z0-9_-]{11}$/i.test(id||'')){
  prefill={link:urlFor(id),formOnly:true,training:path==='#preparacao'};
  if(id===refId&&path!=='#analise'){
   reference(path==='#resumo'?'overview':'train');
   if(path==='#vu'||path==='#piano')player={id:path==='#vu'?'vu':'warm',all:false,at:0};
  }else if(path==='#treino'){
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
 const controller=new AbortController(),login=!!body.action;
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
   if(res.status===401&&body.action==='renew')return {};
   if(res.status===401&&access&&body.action!=='remember'){localStorage.removeItem(sessionKey);await window.AccessDevice?.forget()}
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
  let access=session();
  if(!access&&window.AccessDevice?.known()){
   try{access=await window.AccessDevice.renew(post)}catch(err){
    if(err.message?.includes('cancelada'))throw err;
    if(!err.message?.includes('Armazenamento')&&!err.message?.includes('aparelho'))throw err;
    await window.AccessDevice.forget();
   }
   if(access)localStorage.setItem(sessionKey,access);
  }
  if(!access){
   setStatus('Abrindo o GitHub para confirmar seu acesso…');await begin(id);
   status='Se o GitHub não abriu, use o Chrome para entrar e toque em Analisar.';return
  }

  try{await window.AccessDevice?.remember(post,access)}catch(err){
   if(err.message?.includes('cancelada'))throw err;
  }
  const result=await post({videoId:id,authorized:true,protocol:VIDEO_PROTOCOL},access);
  if(!result.analysis)throw Error('Não foi possível analisar o vídeo.');
  const item=data.items.find(i=>i.id===id);if(!item)return;
  const previousServer=result.analysis.engine==='18.0';
  if((!previousServer&&result.analysis.engine!==VIDEO_PROTOCOL)||(previousServer&&item.analysis))throw Error('O servidor ainda não ativou a nova versão. O resultado anterior foi preservado.');
  const next=normalize({...result.analysis,engine:previousServer?ENGINE:VIDEO_PROTOCOL,model:result.model},'gemini');
  for(const s of next.sections)s.verified=false;
  const previous=structuredClone(item);
  const old=visibleEstimate(item),updated=visibleEstimate({...item,analysis:next});
  const fields=['low','high','key','changing'];
  const gain=fields.some(k=>updated[k]&&!old[k]),loss=fields.some(k=>old[k]&&!updated[k]);
  if(loss&&(!gain||completeLink(item))){
   status='A nova estimativa ficou incompleta. Mantivemos o resultado salvo.';return
  }
  if(!candidatesFor({...item,analysis:next}).length&&item.analysis){
   if(!gain){status='Sem novos dados confiáveis. Resultado anterior preservado.';return}
   if(item.analysis.source==='gemini'&&!legacy(item.analysis)&&candidatesFor(item).length){
    next.sections=structuredClone(item.analysis.sections);
    next.demands=[...item.analysis.demands];next.retained=true;
   }
  }
  item.title=bounded(result.title,150)||item.title;
  const same=previous.analysis?.source==='gemini'&&next.sections.length===previous.analysis.sections.length&&
   next.sections.every((s,i)=>['start','end','cue'].every(k=>s[k]===previous.analysis.sections[i][k]));
  if(same)next.sections.forEach((s,i)=>s.verified=previous.analysis.sections[i].verified===true);
  archive(item);item.analysis=next;
  if(!same){item.done=[];Object.assign(item,progressOf({}))}
  if(!persist()){Object.assign(item,previous,{versions:previous.versions||[]});status='Armazenamento insuficiente. Resultado anterior preservado.';return}
  view='overview';status=loss?'Confira a nova estimativa parcial. A anterior está no histórico.':previousServer?'O servidor retornou apenas a análise de trechos. Atualize as notas após a publicação do servidor.':!candidatesFor(item).length?'Não há trechos de treino identificados nesta consulta.':'Confira os indícios na aba Análise. Para medir notas, use a faixa vocal isolada.';
 }catch(err){status='Análise não concluída. '+failureMessage(err)}
 finally{busy=false;if(host?.querySelector('.am'))draw()}
}
const newStore=()=>({items:[],endpoint:SERVER,minutes:5});
function archive(x){
 if(!x.analysis)return;
 (x.versions??=[]).unshift({date:x.date,analysis:x.analysis,done:[...x.done],...progressOf(x)});
 x.date=new Date().toISOString();
}
function versions(x){
 const history=legacy(x.analysis)?[x,...(x.versions||[])]:x.versions;
 if(!history?.length)return '';
 return '<details class="card"><summary>Análises anteriores · '+history.length+'</summary>'+history.map(v=>{
  const a=v.analysis;
  return '<details><summary>'+e(version(a))+' · '+e(v.date?.slice(0,10))+' · '+e(a.estimate?.key||a.key||'Tom em aberto')+'</summary><p>'+e([a.estimate?.low||a.low,a.estimate?.high||a.high,a.tessituraLow,a.tessituraHigh].filter(Boolean).join(' · '))+'</p><p>'+e(a.attention)+'</p><p>'+e(a.summary)+'</p><p>'+e(a.demands.map(k=>demands[k]).join(', '))+'</p><small>'+e(v.done.map(k=>library[k]?.name).join(' · '))+'</small></details>'
 }).join('')+'</details>';
}
function cleanStore(s){
 if(!s||typeof s!=='object')return newStore();
 return {items:(Array.isArray(s.items)?s.items:[]).filter(x=>x&&typeof x==='object'&&/^(?:[a-zA-Z0-9_-]{11}|local-[a-f0-9-]{36})$/.test(x.id)).map(x=>({...progressOf(x),versions:Array.isArray(x.versions)?x.versions.filter(v=>v?.analysis).map(v=>({...progressOf(v),analysis:normalize(v.analysis,v.analysis.source),date:bounded(v.date,35),done:Array.isArray(v.done)?v.done.filter(k=>Object.hasOwn(library,k)):[]})):[],duration:seconds(x.duration),id:x.id,title:bounded(x.title,150),songId:bounded(x.songId,80),date:bounded(x.date,35),analysis:x.analysis?normalize(x.analysis,x.analysis.source):null,done:Array.isArray(x.done)?x.done.filter(k=>Object.hasOwn(library,k)):[],minutes:[5,10,15].includes(x.minutes)?x.minutes:5,practice:Array.isArray(x.practice)?x.practice.filter(p=>p&&typeof p==='object').map(p=>({date:bounded(p.date,35),comfort:bounded(p.comfort,60),notes:bounded(p.notes,300)})):[]})),endpoint:SERVER,minutes:[5,10,15].includes(s.minutes)?s.minutes:5};
}
const persist=()=>saveState(data);
const current=()=>preview||data?.items.find(x=>x.id===selected)||(lab?free:null);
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
function pick(x){if(busy)return;stop();refMode=false;lab='';quiz=null;preview=null;status='';prefill=x||null;selected=null;view='overview'}
function render(node,v,s,save){
 if(daily)stop();
 if(player?.running)halt();
 host=node;profile=v||{};data=cleanStore(s);saveState=save;
 if(prefill?.training&&!preview){
  const saved=data.items.find(i=>i.id===videoId(prefill.link));
  if(saved){selected=saved.id;prefill=null;view=eligible(saved)?'train':'overview';status=eligible(saved)?'Preparação da análise salva neste aparelho.':''}
 }
 if(prefill&&!prefill.formOnly){const x=prefill;prefill=null;const found=linked(x,data.items);if(found){selected=found.id;view='overview'}else{selected=null;view='overview';prefill={title:x.t+' · '+x.a,link:x.links?.find(l=>videoId(l.url))?.url||'',songId:x.id,formOnly:true}}}
 draw();
}
// A captura tem ciclo de vida independente do som do piano.
let capture=null,target=null;
function meter(message='',cents=null){
 const box=host?.querySelector('[data-tuner]');if(!box)return;
 const button=box.querySelector('button'),on=!!capture;
 button.setAttribute('aria-pressed',String(on));
 box.querySelector('[data-mic-label]').textContent=on?'Desligar microfone':'Medir afinação';
 box.querySelector('[data-read]').textContent=message;
 box.querySelector('[data-scale]').hidden=!on;
 const dot=box.querySelector('i');dot.hidden=cents===null;
 if(cents!==null)dot.style.left=clamp(50+cents/2,0,100)+'%';
}
function closeMic(msg=''){
 const c=capture;capture=null;
 if(c){
  cancelAnimationFrame(c.frame);clearTimeout(c.timeout);
  c.trackSource?.disconnect();
  c.stream?.getTracks().forEach(t=>t.stop());
  c.ctx?.close().catch(()=>{});
 }
 if(c||msg)meter(msg);
}
function pitchError(err){
 if(err.name==='NotAllowedError'||err.name==='SecurityError')return 'Microfone bloqueado. No Chrome, abra as permissões do site e permita o microfone. Confira também a permissão do Chrome no Android.';
 if(err.name==='NotFoundError')return 'Nenhum microfone encontrado. Confira o dispositivo de entrada.';
 if(err.name==='NotReadableError'||err.name==='AbortError')return 'Microfone ocupado ou indisponível. Feche outros apps que usam o microfone e tente novamente.';
 return 'Não foi possível iniciar a medição. Abra o app no Chrome e tente de novo.';
}
async function toggleMic(){
 if(capture){closeMic('Microfone desligado.');return}
 if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){meter('Abra o aplicativo em uma página HTTPS do Chrome para acessar o microfone.');return}
 const c=capture={frame:0,timeout:0};
 meter('Permita o acesso ao microfone.');
 c.timeout=setTimeout(()=>{if(capture===c)closeMic('Sem resposta do microfone. Confira a permissão no navegador e toque novamente.')},20000);
 try{
  const ctx=c.ctx=new AudioContext();
  const ready=ctx.resume();
  const pending=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
  pending.then(stream=>{
   if(capture===c)c.stream=stream;
   else stream.getTracks().forEach(t=>t.stop());
  },()=>{});
  await Promise.all([ready,pending]);
  if(capture!==c)return;
  clearTimeout(c.timeout);
  const track=c.stream.getAudioTracks()[0];
  track.onended=()=>{if(capture===c)closeMic('Captura interrompida. Toque para ativar novamente.')};
  const input=c.trackSource=ctx.createMediaStreamSource(c.stream);
  const an=ctx.createAnalyser();an.fftSize=4096;input.connect(an);
  const samples=new Float32Array(an.fftSize);
  let last=-Infinity,previous=null,history=[];
  meter('Microfone ativo. Cante uma nota.');
  function read(now){
   if(c!==capture)return;
   c.frame=requestAnimationFrame(read);
   if(now-last<65)return;
   last=now;
   const aim=player?.running?target:player?.audition??null;
   if(previous!==aim){history=[];previous=aim;c.since=null}
   if(player?.running&&!aim){meter(lab==='echo'?'Ouça e espere sua vez.':'Ouça o acorde ou respire.');return}
   an.getFloatTimeDomainData(samples);
   const f=frequency(samples,ctx.sampleRate);
   if(!Number.isFinite(f)||!f){
    history=[];c.since=null;meter('Microfone ativo · cante '+(aim?pt(aim.pitch):'uma nota estável')+'.');return;
   }
   const n=69+12*Math.log2(f/440);
   history.push(n);if(history.length>3)history.shift();
   const mid=history.slice().sort((a,b)=>a-b)[Math.floor(history.length/2)];
   const reference=aim?.pitch??Math.round(mid),diff=Math.round(100*(mid-reference));
   const name=pt(Math.round(mid)),label=Math.abs(diff)<=35?'No alvo':diff<0?'Abaixo':'Acima';
   let held='';
   if(aim){
    if(Math.abs(diff)>35||now-c.last>180)c.since=null;
    c.last=now;
    if(Math.abs(diff)<=35){
     c.since??=now;
     const duration=(now-c.since)/1000;
     held=' · '+duration.toFixed(1)+' s no alvo';
     if(player?.running&&duration>=.2)player.hold=Math.max(player.hold||0,duration);
    }
   }
   meter(name+' · '+Math.round(hz(mid))+' Hz · '+(diff>0?'+':'')+diff+' cents · '+label+(aim?' de '+pt(reference):'')+held,diff);
   if(player?.running&&aim&&context&&context.currentTime>=aim.after&&context.currentTime<aim.until)aim.values.push(diff);
  }
  c.frame=requestAnimationFrame(read);
 }catch(err){if(c===capture)closeMic(pitchError(err))}
}
function tuner(){
 return '<div class="v-tuner" data-tuner><button type="button" data-am="tune" aria-pressed="false">'+svg('mic')+'<span data-mic-label>Medir afinação</span></button><span data-read role="status" aria-live="off"></span><div data-scale hidden><div class="tune-scale"><i hidden></i></div><div class="tune-label"><span>Abaixo</span><span>No alvo</span><span>Acima</span></div></div><small>Use fones. Cante livremente ou acompanhe o piano. A voz fica no aparelho.</small></div>'
}

function halt(keepMic=false){
 if(breath?.running){
  cancelAnimationFrame(breath.frame);
  const button=host?.querySelector('[data-am="air"]');
  if(button){button.textContent='Iniciar S';host.querySelector('[data-air]').disabled=false;host.querySelector('[data-air-time]').textContent='Interrompido'}
 }
 breath=null;
 generation++;cancelAnimationFrame(raf);
 target=null;
 if(!keepMic)closeMic();
 if(context){const old=context;context=null;old.close().catch(()=>{})}
 if(player)player.running=false;
}
let daily=null,quickRun=null;
function instantPanel(x){
 const steps=route(x);
 if(steps.some(it=>!fits(it,profile)))return '';
 const blocked=typeof state!=='undefined'&&state.checks[0]?.date===localDate()&&state.checks[0].text!==conditions[0];
 if(blocked)return warning;
 return '<details class="v-info"><summary>Preparação rápida</summary><p>'+(evidence(x)?'Com as prioridades desta música.':'Preparação geral na faixa confortável.')+' Use apenas se a voz estiver confortável hoje. Faça pausas quando precisar.</p><ol>'+
  steps.map(it=>'<li>'+it.name+' · '+it.why+'</li>').join('')+'</ol><p>Tempo aproximado, sem pausas extras. A sequência não altera o plano diário nem marca a preparação da música.</p><div class="options">'+[5,10,15].map(n=>controls('quick:'+n,'▶ '+n+' min')).join('')+'</div></details>';
}
function stop(){
 halt();player=null;
 if(quickRun){settings=quickRun.previous;quickRun=null}
 if(daily){
  const prev=daily.previous;daily=null;
  ({settings,profile,host,preview,selected,refMode,lab}=prev);
 }
}
function drill(id){
 if(!Object.hasOwn(library,id))return null;
 const it=library[id];
 return {name:it.name,span:Math.max(...it.offsets),duration:cycleBeats(it)*60/it.bpm,syllables:[...new Set(it.syllables)].join(' · ')};
}
function lesson(node,v,o){
 if(busy)return false;
 stop();
 daily={...o,previous:{settings,profile,host,preview,selected,refMode,lab}};
 host=node;profile=v;preview=null;selected=null;refMode=false;lab=o.echo?'echo':'daily';
 settings={...settings,direction:0,zone:0,blind:false,tempo:0,shift:0,reps:o.reps};
 player={id:o.id,all:false,at:o.round*(o.echo?2:1)*drill(o.id).duration};
 draw();window.scrollTo(0,0);play();return true;
}
function bpm(it){return settings.tempo||it.bpm}
function bounds(it){
 const span=Math.max(...it.offsets);
 return hasRange()?[midi(profile.low),midi(profile.high)-span]:[40,72-span]
}
function anchor(it,a){
 const [lo,hi]=bounds(it);
 if(!hasRange())return startFor(it,a);
 return [startFor(it,a),lo,Math.round((lo+hi)/2),Math.max(lo,hi-3)][settings.zone]??startFor(it,a);
}
function rootFor(it,a,rep){
 const [lo,hi]=bounds(it);
 if(lo>hi)return lo;
 const root=clamp(anchor(it,a)+settings.shift,lo,hi);
 const rise=[[0,1,2,3,2,1][rep%6],Math.min(5,rep),-Math.min(5,rep),0][settings.direction]||0;
 return clamp(root+rise,lo,hi);
}
// Os instantes de som e de destaque visual compartilham o relógio de áudio.
const cycleBeats=it=>3+it.beats.reduce((sum,b)=>sum+b,0);
function score(it,a,count=reps(current()||{minutes:5}),echo=false){
 const spb=60/bpm(it),cycle=cycleBeats(it),events=[];
 for(let r=0;r<count;r++){
  const root=rootFor(it,a,echo?Math.floor(r/2):r),start=cycle*r;
  const add=(pos,len,index,pitches)=>events.push({r,index,root,pitches,listen:echo&&r%2===0,reply:echo&&r%2===1,at:(start+pos)*spb,duration:len*spb});
  add(0,1.65,-1,[0,it.minor?3:4,7].filter(n=>n<=Math.max(...it.offsets)).map(n=>root+n));
  let pos=2;
  it.offsets.forEach((n,index)=>{add(pos,it.beats[index],index,[root+n]);pos+=it.beats[index]});
  add(pos,1,-2,[]);
 }
 return {events,cycle,duration:cycle*count*spb,spb};
}
const hz=n=>440*2**((n-69)/12);
function partial(ctx,bus,f,t,len,amp,attack=.01,tail=.1,hold=.38){
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.frequency.value=f;
 const gain=g.gain;
 gain.setValueAtTime(0,t);
 gain.linearRampToValueAtTime(amp,t+Math.min(attack,len*.25));
 gain.exponentialRampToValueAtTime(Math.max(.00001,amp*hold),t+len);
 gain.exponentialRampToValueAtTime(.00001,t+len+tail);
 o.connect(g).connect(bus);o.start(t);o.stop(t+len+tail+.005);
}
function piano(ctx,bus,n,t,len,volume=1){
 const f=hz(n);
 [.155,.068,.033,.015,.009,.004].forEach((amp,i)=>{
  partial(ctx,bus,f*(i+1)*(1+.00013*i*i),t,len*.97,amp*volume,.006,.13,i?.06:.35);
 });
}
// Guia local. As duas ondas usam a mesma fase e a mesma fundamental do piano.
// A sílaba começa na consoante e abre a vogal sem uma segunda entrada.
const formants={
 A:[780,1190,2540],E:[470,2050,2670],I:[290,2250,3050],
 O:[535,950,2450],'Ô':[455,850,2460],U:[335,730,2280],
 M:[250,1100,2120],N:[285,1640,2520],L:[390,1330,2640],
 V:[265,1000,2350],Z:[305,1700,2500],D:[295,1700,2650],P:[260,900,2200]
};
function wave(f,phone){
 const [a,b,c]=formants[phone],out=new Float32Array(512);
 const consonant='MNLVZDP'.includes(phone);
 let energy=0;
 for(let k=1;k<=Math.min(38,Math.floor(6500/f));k++){
  const h=f*k,peak=(center,w)=>1/(1+((h-center)/w)**2);
  const weight=(k===1?.42:0)+peak(a,110)+(consonant?.085:.56)*peak(b,128)+(consonant?.04:.23)*peak(c,168)+.025/k;
  energy+=weight*weight;
  for(let j=0;j<out.length;j++)out[j]+=weight*Math.sin(2*Math.PI*j*k/out.length);
 }
 for(let j=0;j<out.length;j++)out[j]*=.20/Math.sqrt(energy||1);
 return out;
}
function vowel(ctx,bus,n,t,len,syllable,level=1){
 // A guia aproxima o núcleo vocálico. A palavra completa aparece na tela.
 const unit=syllable.replaceAll('Ô','O').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const v=syllable==='Ô'?'Ô':unit.match(/[AEIOU]/)?.[0]||'M';
 const rate=24000,f=hz(n),onset=unit.length>1&&!'AEIOU'.includes(unit[0])?({B:'P',T:'D',C:'D',G:'D',J:'Z',S:'Z',H:''}[unit[0]]??(formants[unit[0]]?unit[0]:'')):'';

 const lead=Math.min(({M:.128,N:.115,V:.145,Z:.115,D:.052,P:.048,L:.085})[onset]||0,len*.31);
 const buffer=ctx.createBuffer(1,Math.ceil(rate*len),rate),out=buffer.getChannelData(0);
 const body=wave(f,v),first=onset?wave(f,onset):body;
 const friction=({V:.047,Z:.068,P:.1,D:.067})[onset]||0;
 const pressure=({V:.45,Z:.44,P:0,D:.18,L:.68,M:.61,N:.62})[onset]??1;
 const at=(table,i)=>{const j=Math.floor(i);return table[j]+(i-j)*(table[(j+1)%512]-table[j])};
 let prev=0,noise=0;
 for(let j=0;j<out.length;j++){
  const sec=j/rate,phase=(sec*f%1)*512;
  const u=lead?clamp((sec/lead-.55)/.65,0,1):1,cross=u*u*(3-2*u);
  const env=Math.min(1,sec/.012,Math.max(0,(len-sec)/Math.min(.062,len*.2)));
  const white=Math.random()*2-1;
  noise=(noise*.63+white-prev);prev=white;
  const attack=at(first,phase)*pressure+friction*noise*('PD'.includes(onset)?Math.exp(-sec*72):1);
  out[j]=level*env*(attack*(1-cross)+at(body,phase)*cross);
 }
 const src=ctx.createBufferSource();src.buffer=buffer;src.connect(bus);src.start(t);
}
function soundEvent(ctx,bus,it,ev,t,guide){
 if(ev.reply&&ev.index>=0)return;
 if(it.slide&&guide&&ev.index>=0){
  // Se o usuário retomar no meio, reconstrua o restante a partir da tecla atual.
  if(ev.index===0||player?.resumeAt===ev.at){
   const osc=ctx.createOscillator(),amp=ctx.createGain(),spb=ev.duration/it.beats[ev.index];
   const hz=i=>440*2**((ev.root+it.offsets[i]-69)/12);
   osc.frequency.setValueAtTime(hz(ev.index),t);
   let at=t;
   for(let j=ev.index;j<it.offsets.length;j++){
    const length=it.beats[j]*spb;
    if(j+1<it.offsets.length){
     osc.frequency.setValueAtTime(hz(j),at+length*(it.slide==='port'?.72:.06));
     osc.frequency.exponentialRampToValueAtTime(hz(j+1),at+length);
    }
    at+=length;
   }
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.12,t+.04);
   amp.gain.setValueAtTime(.12,at-.07);amp.gain.linearRampToValueAtTime(0,at);
   osc.connect(amp);amp.connect(bus);osc.start(t);osc.stop(at+.01);
  }
  piano(ctx,bus,ev.pitches[0],t,.14,.35);return;
 }
 const gain=it.id==='dynamics'&&ev.index>=0?[.63,.74,.86,1,.86,.74,.63][ev.index]:1;
 ev.pitches.forEach(n=>piano(ctx,bus,n,t,ev.duration,ev.index===-1?.57:gain*(guide?.36:1)));
 if(guide&&ev.index>=0)vowel(ctx,bus,ev.pitches[0],t,ev.duration,it.syllables[ev.index],gain);
}
function mix(ctx){
 const comp=ctx.createDynamicsCompressor(),master=ctx.createGain();
 master.gain.value=settings.amount/100;master.connect(comp).connect(ctx.destination);return master
}
async function audition(n){
 if(player?.running||n<12||n>119)return;
 if(player)player.audition={pitch:n};
 try{
  if(!context)context=new AudioContext();
  const ctx=context;await ctx.resume();if(ctx!==context)return;
  piano(ctx,mix(ctx),n,ctx.currentTime+.01,.8);
  const key=host.querySelector('[data-am="key:'+n+'"]');key?.classList.add('playing');
  setTimeout(()=>key?.classList.remove('playing'),540);
  const out=host.querySelector('[data-audition]');if(out)out.textContent=pt(n)+' · '+Math.round(hz(n))+' Hz';
 }catch{const out=host.querySelector('[data-audition]');if(out)out.textContent='Áudio indisponível.'}
}
function showPlayer(msg){
 if(!player||!host?.querySelector('.studio'))return;
 const studioPanel=host.querySelector('.studio');studioPanel.classList?.toggle?.('memory',!!(settings.blind&&player.running));
 const out=host.querySelector('[data-feedback]');out.textContent=msg;
 const b=host.querySelector('[data-am="play"]');
 b.innerHTML=svg(player.running?'pause':'play');b.setAttribute('aria-label',player.running?'Pausar':'Play');
 host.querySelectorAll('.tuning input,.tuning button,.tuning select,.piano button').forEach(n=>n.disabled=!!player.running);
}
function illuminate(ev,it){
 if(daily&&!ev.reply)daily.checkpoint(ev.listen?ev.r/2:ev.r);
 host.querySelectorAll('.piano [data-pitch]').forEach(k=>{
  k.classList.toggle('playing',ev.pitches.includes(+k.dataset.pitch));k.classList.toggle('tonic',+k.dataset.pitch===ev.root)
 });
 host.querySelectorAll('[data-unit]').forEach(u=>{
  const i=+u.dataset.unit;
  u.classList.toggle('lit',i===ev.index);
  if(ev.index===-1||ev.r!==player.labelRound)u.querySelector('small').textContent=pt(ev.root+it.offsets[i]);
 });
 player.labelRound=ev.r;
 host.querySelector('[data-round]').textContent=(ev.listen?'Ouça · ':ev.reply?'Sua vez · ':'Repetição ')+(lab==='echo'?Math.floor(ev.r/2)+1:ev.r+1)+' de '+reps(current())+' · '+bpm(it)+' BPM';
 host.querySelector('[data-caption]').textContent=ev.index===-1?'Acorde · '+pt(ev.root):ev.index===-2?'Respire':it.syllables[ev.index]+' · '+pt(ev.pitches[0]);
}
let drillPosition=null;
function record(p,stage,extra={}){
 if(!window.Diary)return;
 const x=current(),it=library[p.id];
 const origin=daily||lab==='focus'?'Treino direcionado':lab?'Treino livre':p.all?'Preparação musical':'Recomendação da análise musical';
 const row={origin,mode:quickRun?'Preparação rápida':daily?'Plano diário':lab?modes[lab]?.[0]||'Técnica vocal':'Preparação',exercise:p.id,name:it.name,phase:it.phase,skill:it.skill||it.phase,song:x===free?'':x?.title||'',video:x===free?'':x?.id||'',stage,...extra};
 p.log=window.Diary.put(p.log,row,daily?.group||p.group);
 p.group=p.group||p.log;
}
function startExercise(id,all=false,playNow=true,group=null){
 if(lab&&!player)drillPosition={search:host.querySelector('[data-study-search]')?.value,stars:host.querySelector('[data-star-filter]')?.checked,scroll:window.scrollY,open:Array.from(host.querySelectorAll('details'),d=>d.open)};
 const item=library[id];if(!item)return;
 if(!lab&&current()&&route(current()).some(it=>it.id===id)){
  const song=current();song.choices=route(song).map(it=>it.id);saveProgress()
 }
 stop();player={id,all,at:0,group};record(player,'Selecionado');draw();window.scrollTo(0,0);
 if(playNow)play();
}
function markDone(id){
 if(lab)return;
 const x=current();if(!x.done.includes(id))x.done.push(id);
 saveProgress();
}
function following(id){
 const x=current(),p=route(x),i=p.findIndex(it=>it.id===id);
 return i<0?null:p.slice(i+1).find(it=>!x.done.includes(it.id));
}
function endPlayback(heard,good){
 const samples=Object.values(player.readings||{});
 record(player,'Guia concluída',{seconds:Math.round(player.duration),hold:player.hold||0,changed:!!player.changed,heard:samples.length,good:samples.filter(r=>r.hit).length,pattern:Object.keys(player.readings||{}).sort().map(k=>k+'='+player.readings[k].pitch).join(',')});
 if(daily){
  const done=daily.complete,readings=Object.values(player.readings||{});
  stop();done(readings.length,readings.filter(r=>r.hit).length,readings);return
 }
 const p=player;markDone(p.id);
 const next=quickRun?quickRun.steps[quickRun.at+1]:p.all&&following(p.id);
 if(next){
  if(quickRun)quickRun.at++;
  player={id:next.id,all:true,at:0,group:p.group};
  host.innerHTML=studio(current(),library[next.id]);if(capture)meter('Microfone ativo.');
  play(true);return;
 }
 const measured=!!capture||heard>0;
 if(!lab&&p.all&&library[p.id].phase===phases[4]){
  status=measured?(heard?good+' de '+heard+' notas medidas perto do alvo no último vocalize (±35 cents).':'Sem leitura clara da voz no último vocalize.'):'';
  stop();view='apply';draw();window.scrollTo(0,0);return;
 }
 halt();player.at=0;player.finished=true;
 showPlayer(measured?(heard?good+' de '+heard+' notas medidas perto do alvo (±35 cents).':'Sem leitura clara da voz. Experimente fones.'):'Guia concluída. Confirme se praticou.');
 host.querySelector('[data-caption]').textContent='Concluído ✓';
 host.querySelector('[data-progress]').value=1;
 const clock=host.querySelector('[data-clock]');if(clock)clock.textContent=time(Math.round(p.duration));
}
async function play(continuing=false){
 if(!player)return;
 if(player.running){
  if(Number.isFinite(player.origin))player.at=Math.max(0,(context?.currentTime||0)-player.origin);
  const wasMeasuring=!!capture;halt();showPlayer('Pausado. '+(wasMeasuring?'Microfone desligado. ':'')+'Toque em Play para continuar.');return
 }
 const p=player,it=library[p.id],a=current().analysis;
 const [lo,hi]=bounds(it);
 if(lo>hi){halt();showPlayer('A faixa confortável é estreita para este salto. Revise suas notas em Minha Voz.');return}
 const echo=lab==='echo',rounds=reps(current())*(echo?2:1),seq=score(it,a,rounds,echo);
 p.duration=seq.duration;if(!continuing)halt(true);
 p.audition=null;target=null;
 const token=generation;
 if(!p.at)p.hold=0;
 if(p.finished){p.log=null;p.group=null;p.readings={}}
 p.running=true;p.finished=false;p.origin=null;
 const panel=host.querySelector('.tuning');if(panel)panel.open=false;
 host.querySelector('.units')?.scrollIntoView?.({block:'nearest'});
 const alive=()=>token===generation&&player===p&&p.running;
 showPlayer('Preparando o teclado…');
 try{
  const ctx=context||(context=new AudioContext());
  await ctx.resume();if(!alive())return;
  const bus=mix(ctx);
  let pos=seq.events.findLastIndex(ev=>ev.at<=p.at+.00001);
  if(pos<0||p.at>=seq.duration)pos=0;
  const from=seq.events[pos].at;
  p.resumeAt=from;
  record(p,'Iniciado',{bpm:bpm(it),rounds,root:rootFor(it,a,0),guide:settings.voice,beat:settings.beat,range:[profile.low,profile.high].join('/'),heard:0,good:0,pattern:''});
  const origin=p.origin=ctx.currentTime+(continuing?1.5:.14)-from;
  // Agenda os ataques antes da reprodução. A interface não determina o andamento.
  let scheduled=pos,pulse=Math.ceil(from/seq.spb-.0001);
  function schedule(){
   const head=ctx.currentTime-origin+1.25;
   while(scheduled<seq.events.length&&seq.events[scheduled].at<=head){
   const ev=seq.events[scheduled++],t=origin+ev.at;
   if(t<ctx.currentTime-.04)continue;
   soundEvent(ctx,bus,it,ev,t,settings.voice);
  }
  while(pulse*seq.spb<=head&&pulse<rounds*seq.cycle){
   const i=pulse++,t=origin+i*seq.spb;
   if(t<ctx.currentTime-.04)continue;
   if(i%seq.cycle===1)partial(ctx,bus,940,t,.035,.045,.002,.028,.09);
   if(settings.beat&&i%seq.cycle<seq.cycle-1){
    partial(ctx,bus,(i%seq.cycle)%2?1150:108,t,.07,(i%seq.cycle)%2?.034:.105,.003,.055,.08);
    partial(ctx,bus,2650,t+seq.spb/2,.034,.014,.002,.02,.12);
   }
  }
  }
  showPlayer(echo?'Ouça primeiro. Cante só na sua vez.':'Ouça o acorde e cante junto com as teclas.');
  let previous=null,heard=0,good=0,values=[];
  const conclude=()=>{
   if(values.length>=2){
    values.sort((a,b)=>a-b);
    const hit=Math.abs(values[Math.floor(values.length/2)])<=35;
    heard++;if(hit)good++;
    if(previous?.index>=0){
     p.readings??={};
     p.readings[previous.r+':'+previous.index]={pitch:previous.pitches[0],hit};
    }
   }
   values=[];
  };
  function update(){
   if(!alive())return;
   const elapsed=ctx.currentTime-origin;
   if(elapsed>=seq.duration){conclude();endPlayback(heard,good);return}
   schedule();raf=requestAnimationFrame(update);
   const clock=host.querySelector('[data-clock]');
   if(clock&&clock.textContent!==time(Math.max(0,elapsed)))clock.textContent=time(Math.max(0,elapsed));
   host.querySelector('[data-progress]').value=Math.max(0,elapsed/seq.duration);
   while(pos+1<seq.events.length&&seq.events[pos+1].at<=elapsed)pos++;
   const ev=seq.events[pos];if(elapsed<ev.at)return;
   if(ev!==previous){
    conclude();previous=ev;illuminate(ev,it);
    target=it.slide||ev.index<0||ev.listen?null:{pitch:ev.pitches[0],values,after:origin+ev.at+Math.min(.17,ev.duration*.4),until:origin+ev.at+ev.duration};
   }
  }
  update()
 }catch{if(alive()){halt();showPlayer('Não foi possível iniciar o áudio. Toque em Play novamente.')}}
}
const free={title:'Treino livre',minutes:5,analysis:null,done:[]};
let lab='',quiz=null,earMode='ear',breath=null;
const earTypes={
 ear:['Direção das notas','Como mudou a segunda nota?','Compare a altura dos dois sons.',['Desceu','Igual','Subiu']],
 notes:['Reconhecimento de notas','Qual foi a segunda nota?','A referência é Dó4. Compare com a segunda tecla.',[0,2,4,5,7,9,11].map(i=>pt(60+i))],
 intervals:['Reconhecimento de intervalos','Qual salto você ouviu?','A primeira nota pode variar. Compare a distância até a segunda.',['2ª maior','3ª menor','3ª maior','4ª justa','5ª justa']]
};
function breathCard(){
 return '<details class="v-info"><summary>Fluxo em S · cronômetro</summary><p>Inspire sem encher ao máximo. Toque em iniciar e solte um S leve e uniforme. Pare antes do desconforto. A meta serve como limite.</p>'+
 '<small>Você controla o início e o fim. O relógio não mede fluxo, voz ou capacidade pulmonar.</small>'+
 '<label>Duração<select data-air>'+[4,6,8].map(n=>'<option value="'+n+'">'+n+' segundos</option>').join('')+'</select></label>'+
 '<p data-air-time>Pronto</p>'+controls('air','Iniciar S','full')+'<button type="button" class="soft full" data-am="saveAir" disabled>Confirmar prática</button>'+'</details>';
}
function airTest(save){
 const read=host.querySelector('[data-air-time]'),button=host.querySelector('[data-am="air"]'),choice=host.querySelector('[data-air]');
 if(!read||!choice)return;
 if(save){
  if(!breath?.result||breath.running||breath.saved)return;
  window.Diary?.put(null,{exercise:'breath',mode:'Tempo manual',name:'Fluxo em S',origin:'Treino livre',stage:'Confirmação manual',confirmed:true,skill:'Controle do ar',result:breath.result+' s de cronômetro · meta de '+breath.limit+' s'});
  breath.saved=true;read.textContent+=' · Registrado';return
 }
 function finish(){
  cancelAnimationFrame(breath.frame);
  breath.running=false;breath.result=Math.min(breath.limit,(performance.now()-breath.start)/1000).toFixed(1);
  choice.disabled=false;button.textContent='Repetir S';read.textContent='Descanse · '+breath.result+' s';
  host.querySelector('[data-am="saveAir"]').disabled=Number(breath.result)<0.5;
 }
 if(breath?.running){finish();return}
 breath={running:true,limit:+choice.value,start:performance.now()};
 choice.disabled=true;button.textContent='Parar S';host.querySelector('[data-am="saveAir"]').disabled=true;
 function step(){
  if(!breath?.running)return;
  const seconds=(performance.now()-breath.start)/1000;
  if(seconds>=breath.limit)return finish();
  read.textContent=seconds.toFixed(1)+' s';breath.frame=requestAnimationFrame(step);
 }
 step();
}
const modes={
 technique:['Técnica vocal','Escolha um vocalize pelo objetivo e cante com o teclado.'],
 ear:['Percepção auditiva','Compare dois sons sem ver as notas.'],
 echo:['Melodia e afinação','Ouça uma frase curta e cante de volta sem a guia.'],
 focus:['Treino direcionado','Escolha a dificuldade que quer resolver.']
};
function filterStudies(){
 const field=host.querySelector('[data-study-search]');if(!field)return;
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const q=norm(field.value.trim()),stars=host.querySelector('[data-star-filter]').checked;
 let count=0;
 host.querySelectorAll('[data-study]').forEach(el=>{
  const it=library[el.dataset.study];
  el.hidden=!!((stars&&!window.Diary?.starred?.(it.id))||!norm([it.id,it.name,it.phase,it.skill,it.level,it.category,it.syllables.join(' '),it.why].join(' ')).includes(q));
  if(!el.hidden)count++
 });
 host.querySelectorAll('details').forEach(d=>{
  if(d.querySelector('[data-study]')){
   d.hidden=!d.querySelector('[data-study]:not([hidden])');
   if(q||stars)d.open=!d.hidden;
  }
 });
 host.querySelector('[data-found]').textContent=count+(count===1?' exercício':' exercícios');
}
function training(x){
 const begin='<section class="am detail training"><div class="v-top">'+iconBtn(lab==='hub'?'lab:back':'lab:hub','Voltar','back')+'<h1>'+(modes[lab]?.[0]||'Treinos vocais')+'</h1></div>';
 const back=x===free?'':controls('lab:back','Voltar à música','soft full');
 let body='<small>'+e(x.title)+' · Prática independente do progresso da preparação</small>';
 const drill=(it,label=it.name)=>'<article class="v-ex" data-study="'+it.id+'"><h3>'+label+'</h3><p>'+it.why+'</p><small>'+it.syllables.join(' · ')+' · '+it.level+' · '+time(Math.round(cycleBeats(it)*60/bpm(it)*reps(x)*(lab==='echo'?2:1)))+'</small>'+instructions(it)+
  (lab==='technique'&&window.Diary?.starred?controls('star:'+it.id,window.Diary.starred(it.id)?'★ Remover dos favoritos':'☆ Favoritar estudo','soft full'):'')+
  (fits(it,profile)?controls('exercise:'+it.id,'Tocar '+it.name,'full'):'<p>Fora da faixa confortável cadastrada.</p>')+'</article>';
 if(lab==='hub'){
  body+=Object.entries(modes).map(([key,[name,desc]])=>'<article class="v-ex">'+controls('lab:'+key,name,'full')+'<p>'+desc+'</p></article>').join('');
 }else if(lab==='technique'){
  const groups=[['Aquecimento',['warm','soft']],['Respiração',['sustain','flow']],['Apoio e coordenação',['vu','rhythm','agility']],['Afinação',['pitch']],...[3,4].map(i=>[phases[i],exercises.filter(it=>it.phase===phases[i]).map(it=>it.id)])];
  for(const cat of new Set(extra.map(it=>it.category)))groups.push([cat,extra.filter(it=>it.category===cat).map(it=>it.id)]);
  body+='<div class="card"><label>Buscar entre '+Object.keys(library).length+' exercícios<input type="search" data-study-search placeholder="Técnica, sílaba ou nome"></label><label><input type="checkbox" data-star-filter> Só exercícios favoritos</label><small data-found role="status"></small></div>';
  body+=breathCard()+groups.map(([p,ids])=>'<details class="v-info"><summary>'+p+'</summary>'+ids.map(k=>drill(library[k])).join('')+'</details>').join('')+(ornament?.(drill)||'');
 }else if(lab==='focus'){
  const tags=specific(x)?.demands||[];
  if(extra.length)body+=instantPanel(x);
  body+=(tags.length?'<h2>Prioridades da música</h2>'+tags.map(k=>drill(library[k],demands[k])).join(''):'')+
   '<h2>O que você quer melhorar?</h2>'+drill(library.pitch,'Acertar saltos')+
   Object.keys(demands).filter(k=>!tags.includes(k)).map(k=>drill(library[k],demands[k])).join('')+
   [...new Set(extra.map(it=>it.skill))].map(skill=>'<details><summary>'+skill+'</summary>'+extra.filter(it=>it.skill===skill).map(it=>drill(it)).join('')+'</details>').join('');
 }else if(lab==='echo'){
  body+='<p>Primeiro ouça. Depois do segundo acorde, repita as notas com a sílaba indicada. As teclas acendem sem tocar a melodia. Use fones e ative Medir afinação para comparar sua voz.</p>'+
   ['soft','pitch','sustain','transfer'].map(k=>drill(library[k])).join('')+extra.filter(it=>['recall','thirds','fourth','neighbor','contrast','handoff'].includes(it.id)).map(it=>drill(it)).join('');
 }else if(lab==='ear'){
  const q=quiz,type=earTypes[earMode];
  body+='<div class="options">'+Object.entries(earTypes).map(([id,t])=>controls('type:'+id,t[0],id===earMode?'v-primary':'')).join('')+'</div><article class="v-ex"><h2>'+type[1]+'</h2><p>'+type[2]+'</p>'+
   controls('hear',q?'Ouvir de novo':'Ouvir duas notas','full v-primary')+
   (q?'<div class="options">'+type[3].map((word,i)=>q.answered?'':controls('guess:'+i,word)).join('')+'</div>'+
   '<p role="status">'+e(q.message)+'</p><small>'+q.good+' acertos em '+q.count+' tentativas</small>'+
   (q.answered?controls('pair','Próximo par','full'):''):'')+'</article>';
 }
 return begin+body+back+'</section>';
}
async function listen(fresh=false){
 if(fresh||!quiz){
  const first=earMode==='notes'?60:55+Math.floor(Math.random()*9),delta=[-5,-3,-2,0,0,0,2,3,5][Math.floor(Math.random()*9)];
  const answer=Math.floor(Math.random()*earTypes[earMode][3].length);
  const diff=earMode==='ear'?delta:(earMode==='notes'?[0,2,4,5,7,9,11]:[2,3,4,5,7])[answer];
  quiz={log:quiz?.log,answer:earMode==='ear'?1+Math.sign(delta):answer,first,second:first+diff,count:quiz?.count||0,good:quiz?.good||0,message:''};
 }
 draw();
 const q=quiz;
 try{
  const ctx=context=new AudioContext();
  await ctx.resume();if(context!==ctx)return;
  const bus=mix(ctx),start=ctx.currentTime+.05;
  piano(ctx,bus,q.first,start,.62);piano(ctx,bus,q.second,start+.88,.62);
  q.played=true;
 }catch{if(q===quiz&&lab==='ear'){q.message='Áudio indisponível. Tente ouvir de novo.';draw()}}
}
function guess(i){
 const q=quiz;if(!q?.played||q.answered)return;
 const correct=q.answer;
 q.answered=true;q.count++;if(i===correct)q.good++;
 if(window.Diary)q.log=window.Diary.put(q.log,{origin:'Treino livre',mode:'Percepção auditiva',name:earTypes[earMode][0],earMode,exercise:'ear',stage:'Respondeu',confirmed:true,good:q.good,heard:q.count});
 q.message=(i===correct?'Acertou! ':'Confira. ')+pt(q.first)+' → '+pt(q.second)+' · '+earTypes[earMode][3][correct]+'.';
 draw();
}
function draw(){
 halt();if(!host)return;let x=current();if(!x&&selected){selected=null;view='overview'}
 const base='<section class="am"><div class="am-head"><h1>Análise Musical</h1><p>Cole o link e descubra o que treinar antes de cantar.</p></div>';
 const notice='<p class="note">O link permite estimar o tom, as notas e os trechos de treino. Para medir a voz, use áudio isolado autorizado. Ao analisar o link, você confirma que pode enviar o vídeo público ao Gemini.</p>';
 const account=session()||window.AccessDevice?.known()?controls('disconnect','Sair neste aparelho'):'<p class="note">No primeiro acesso, entre pelo GitHub. Este aparelho pode lembrar o acesso até você sair ou apagar os dados.</p>';
 if(!x){
 let p=prefill?.formOnly?prefill:{};
 const visible=data.items.filter(i=>i.id!==demoId||['manual','audio'].includes(i.analysis?.source)||i.practice.length||i.done.length);
 host.innerHTML=base+'<div class="card"><form data-am-form="add">'+input('link','Link do YouTube',p.link,'text','required inputmode="url" placeholder="Cole o link do vídeo" autocapitalize="none" spellcheck="false"')+'<small class="note" data-link-status aria-live="polite"></small><input type="hidden" name="songId" value="'+e(p.songId||'')+'"><button class="primary full" '+(busy?'disabled':'')+'>'+(busy?'Aguarde…':'Analisar')+'</button>'+notice+'</form><div data-ref '+(videoId(p.link)===refId?'':'hidden')+'>'+controls('reference','Abrir referência de Ressaca de Saudade','soft full')+'</div>'+account+'</div>'+textStatus()+audioForm()+controls('lab:hub','Treinos vocais','full')+(visible.length?'<h2>Minhas análises</h2>'+visible.map(i=>'<div class="card am-song"><div><b>'+e(i.title)+'</b><small>'+e(i.analysis?version(i.analysis):'Pendente de análise')+'</small></div><div class="actions">'+controls('open:'+i.id,'Abrir','primary')+controls('delete:'+i.id,'Remover')+'</div></div>').join(''):'')+'</section>';return;
 }
 if(busy&&attempt){host.innerHTML=base+'<div class="card"><h2>'+e(x.title)+'</h2>'+textStatus()+'</div></section>';host.querySelector('.am-status')?.scrollIntoView?.({block:'center'});return}
 if(player){host.innerHTML=studio(x,library[player.id]);return}
 if(lab){host.innerHTML=training(x);return}
 const warning=review(x),a=legacy(x.analysis)?null:evidence(x)||x.analysis,fit=warning?null:compatibility(a,profile),source=version(x.analysis);
 const ready=eligible(x)||!!preview;
 const byLink=a?.source==='gemini',pending=byLink&&!ready&&candidatesFor(x).length>0;
 const values=byLink?visibleEstimate(x):a;
 const displayPitch=n=>byLink&&n===null?'Sem dado':pt(n);
 const linkInfo=byLink?estimateHelp(x,values):'';
 const tone=values?.changing?'Variável':values?.key?keyLabel(values.key):byLink?'Indefinido':'—';
 const checkHint='A IA pode confundir fala, instrumentos e canto. Ouça o trecho e confirme apenas se ouvir a voz cantando com a característica indicada.';
 const checkLink=controls('tab:analysis','Conferir trechos sugeridos','v-primary full');
 const tabs='<div class="v-tabs" role="group" aria-label="Sua música">'+[['overview','Resumo'],['analysis','Análise'],['train','Preparação']].map(([id,label])=>'<button type="button" data-am="tab:'+id+'" aria-pressed="'+(view===id)+'">'+(id==='train'?svg('play'):'')+label+'</button>').join('')+'</div>';
 let body='<section class="am detail"><div class="v-top">'+iconBtn('list','Minhas análises','back')+'<h1>Sua música</h1>'+iconBtn('catalog','Repertório','notes')+'</div>'+tabs+textStatus();
 if(warning)body+='<div class="am-status"><b>Confira antes de cantar</b><p>'+e(warning)+'</p><small>Confirme a versão da gravação antes de trabalhar o tom.</small></div>';
 const links=controls('tab:train','Ver meu plano de preparação →','v-primary full');
 const limits='<details class="limits"><summary>Limitações da análise</summary><p>'+e(a?.limitations||'O link permite estimativas. Valide o tom e a extensão cantando confortavelmente. As notas dos vocalizes são exercícios independentes.')+'</p></details>';
 const manual='<details class="card"><summary>Inserir dados manualmente (sem IA)</summary><form data-am-form="manual">'+input('key','Tom (cifra)',a?.key)+input('low','Nota grave (ex.: C3)',a?.low)+input('high','Nota aguda (ex.: G4)',a?.high)+input('tessituraLow','Tessitura grave (opcional)',a?.tessituraLow)+input('tessituraHigh','Tessitura aguda (opcional)',a?.tessituraHigh)+fieldArea('attention','Principal dificuldade',a?.attention)+fieldArea('summary','Observações',a?.summary)+'<fieldset><legend>Exigências observadas</legend>'+Object.entries(demands).map(([id,l])=>'<label class="am-check"><input type="checkbox" name="demand" value="'+id+'" '+(a?.demands.includes(id)?'checked':'')+'>'+e(l)+'</label>').join('')+'</fieldset><button class="primary full">Salvar análise manual</button></form></details>';
 const offerRefresh=byLink&&!completeLink(x);
 const requestLink='<form data-am-form="ai"><button class="full">'+(offerRefresh?'Atualizar tom e notas pelo link':x.analysis?'Analisar novamente por link':'Tentar análise')+'</button>'+notice+'</form>';
 const refresh=preview?(localItem(x)?controls('list','Voltar às análises','full'):controls('prepare','Usar este link na análise','full')):(localItem(x)||offerRefresh?'':requestLink)+audioForm()+manual;
 if(offerRefresh&&!preview&&(view==='overview'||view==='analysis'))body+=requestLink;
 const compare=x.id===refId&&!refMode?controls('reference','Ver referência dos prints','full soft'):''; 
 if(view==='apply'&&ready){body+=application(x)}else if(view==='overview'){
  const artist=localItem(x)?'Arquivo do aparelho':a?.source==='gemini'?'YouTube · Estimativa por IA':a?.artist||'YouTube';
  body+='<article class="v-summary">'+(localItem(x)?'':'<a href="'+urlFor(x.id)+'" target="_blank" rel="noopener noreferrer" class="cover" aria-label="Abrir no YouTube"><img data-cover alt="" src="https://i.ytimg.com/vi/'+x.id+'/hqdefault.jpg" referrerpolicy="no-referrer">'+svg('play')+'</a>')+'<div class="v-inner"><h2>'+e(x.title)+'</h2><p class="muted">'+e(artist||'YouTube')+'</p>'+
    metrics([['Tom provável',tone],['Mais grave',displayPitch(midi(values?.low))],['Mais aguda',displayPitch(midi(values?.high))]])+
    (byLink?linkInfo:spanOf(a)!==null?'<p>Extensão · '+spanOf(a)+' semitons</p>':'<small>Traço indica dado não identificado. Nenhuma transposição foi calculada.</small>')+
    '<h3 class="aqua">'+svg('focus')+' Principal ponto de atenção</h3><p>'+e(pending?checkHint:byLink?section(x)?.focus||'Nenhum trecho confirmado.':a?.attention||'Sem informação suficiente sobre o canto.')+'</p><p class="muted">'+e(byLink?'Hipótese da IA · '+(a.summary||'Sem dados'):a?.summary)+'</p><div class="v-origin">'+e(source)+'<b>'+(refMode?'88% na origem':a?.source==='gemini'?'Por link':'')+'</b></div></div></article>';
  if(ready)body+=links;
  if(!ready&&!preview)body+=(pending?checkLink:'')+controls('basic','Treino sem IA',pending?'full':'v-primary full');
  body+=(pending?'':controls('tab:analysis','Ver análise detalhada','full soft'))+compare+limits+refresh+versions(x);
 }else if(view==='analysis'){
  const dist=a?.distribution||[],peak=dist.slice().sort((a,b)=>b.weight-a.weight)[0],center=midi(a?.center)||midi(peak?.pitch);
  const lo=midi(values?.low),hi=midi(values?.high);
  const bars=peak?'<div class="v-chart">'+dist.map(n=>'<div><i style="height:'+Math.round(100*n.weight/peak.weight)+'%" class="'+(n.weight>=peak.weight*.8?'peak':'')+'"></i><span>'+pt(midi(n.pitch))+'</span></div>').join('')+'</div><p class="hint">'+(a.source==='audio'?'Tempo detectado em cada nota · '+dist.map(n=>pt(midi(n.pitch))+' '+n.weight+' s').join(' · '):'Distribuição aproximada da referência.')+'</p>':'<p class="muted">Não há distribuição confiável para esta análise.</p>';
  body+=measurements(a)+'<div><h2>Análise da música</h2><p class="muted">'+e(source)+(refMode?' · confiança indicada de 88%':'')+'</p></div><details open class="v-info"><summary>Notas e extensão</summary>'+
  metrics([['Mais grave',displayPitch(lo)],['Mais aguda',displayPitch(hi)],byLink?['Tom provável',tone]:['Concentração',pt(center)]])+linkInfo+'<h3>Distribuição das notas</h3>'+bars+
  (lo===null&&hi===null?'<p>Sem notas vocais identificadas para o teclado.</p>':'<h3>Notas no teclado</h3>'+keyboard(lo??hi,hi??lo,center,byLink?[{pitch:values.low},{pitch:values.high}]:dist)+'<p class="hint" data-audition>Toque em uma tecla para ouvir.</p>')+'</details>';
  body+='<div class="v-info"><h2>'+(byLink?'Trechos sugeridos pela IA':'Trechos mais exigentes')+'</h2>'+(byLink?'<p>'+checkHint+'</p>':'')+timing(x)+(candidatesFor(x).map(s=>a?.source==='audio'?'<p>'+time(s.start)+' a '+time(s.end)+' · '+e(s.focus)+'</p>':'<a class="v-segment" href="'+urlFor(x.id)+'&amp;t='+s.start+'s" target="_blank" rel="noopener noreferrer"><b>'+time(s.start)+' a '+time(s.end)+' ↗</b><span>'+e(s.focus)+'</span></a>'+(byLink?controls('verify:'+a.sections.indexOf(s),s.verified?'Confirmado por mim · desfazer':'Confirmo o canto e a característica',s.verified?'full soft':'full'):'')).join('')||'<p>'+e(a?.attention||'Sem trechos identificados.')+'</p><small>Sem marcações de tempo confiáveis.</small>')+'</div>';
  body+='<div class="v-info"><h2>Exigências vocais</h2><div class="pills">'+((byLink&&!ready?[]:a?.demands)?.map(k=>'<span>'+e(demands[k])+'</span>').join('')||'Sem dados')+'</div><p>Tessitura estimada · '+(a?.tessituraLow?pt(midi(a.tessituraLow))+' a '+pt(midi(a.tessituraHigh)):'não informada')+'</p></div>';
  body+='<div class="v-info"><h2>Compatibilidade com sua voz</h2><p>'+ (hasRange()?'Região confortável de '+pt(midi(profile.low))+' a '+pt(midi(profile.high))+'.':'Cadastre sua região confortável em Minha Voz para comparar.')+'</p>'+(fit?.outside?'<p>Nenhum ajuste de até 6 semitons acomoda toda a extensão na sua região.</p>':fit?'<b>'+(fit.shift===0?'Experimente manter o tom':(fit.shift>0?'Suba ':'Baixe ')+Math.abs(fit.shift)+(Math.abs(fit.shift)===1?' semitom':' semitons'))+'</b><p class="hint">'+(fit.outside?'Ainda há notas fora da região cadastrada.':'Confira o conforto no refrão antes de decidir.')+'</p>':'')+'</div>'+(ready?links:'')+compare+limits+refresh+versions(x);
 }else if(!ready){
  if(pending)body+='<div class="card"><h2>Confira o canto antes de treinar</h2><p>'+checkHint+'</p>'+checkLink+controls('basic','Treino geral sem análise','full')+'</div>';
  else body+='<div class="card"><h2>Sem dados de canto suficientes</h2><p>Use áudio autorizado ou dados manuais na aba Análise.</p>'+controls('tab:analysis','Ver análise','full')+controls('basic','Treino geral sem análise','full')+compare+'</div>';
 }else{
  const top=route(x),total=top.filter(i=>x.done.includes(i.id)).length;
  const duration=n=>time(Math.round(top.reduce((sum,it)=>sum+score(it,a,n).duration,0)));
  const sections=sectionsFor(x),s=section(x);
  body+='<div class="intro"><h2>Prepare sua música</h2><p>'+e(x.title)+'</p><small>'+(refMode?'Referência dos prints':!a?'Treino geral sem análise de áudio':e(source))+'</small>'+
   '<p class="progress-text">'+total+' de 5 etapas marcadas · '+duration(reps(x))+' de piano'+(x.applied?' · Frase praticada ✓':'')+'</p><progress value="'+total+'" max="5"></progress></div>'+
   '<div class="v-ex"><h3>Trecho para praticar</h3><div class="options">'+sections.map(item=>controls('section:'+a.sections.indexOf(item),time(item.start)+' a '+time(item.end),s===item?'v-primary':'')).join('')+'</div>'+passage(x)+timing(x)+
   '<small>Os vocalizes preparam as habilidades da música. Use a melodia do trecho na etapa 5.</small></div>'+
   (top.every(it=>fits(it,profile))?'<button data-am="start" class="v-primary full">'+svg('play')+(total===5?'Repetir preparação':total?'Continuar preparação':'Começar preparação')+'</button>':'<p class="am-status">A faixa cadastrada é menor que o menor exercício do plano. Confira os limites em Minha Voz. Evite forçar a voz.</p>')+
   '<div class="duration">'+[5,10,15].map(n=>'<button data-am="minutes:'+n+'" aria-pressed="'+(!settings.reps&&x.minutes===n)+'">'+duration(n/5*6)+'</button>').join('')+'</div>'+
   '<small>Tempo de piano em minutos e segundos. Reserve mais tempo para cantar a frase.</small>'+
   top.map((it,i)=>exerciseCard(it,i,x)).join('')+
   controls('apply',x.applied?'Frase praticada ✓ · Repetir':'Aplicar na frase','v-primary full')+
   '<small>Use uma região confortável. Se houver dor ou esforço persistente, pare.</small>'+
   controls('reset','Reiniciar progresso','soft full')+controls('lab:hub','Treinos vocais','full');
  if(!preview)body+='<details class="card"><summary>Registrar prática</summary><form data-am-form="practice"><label>Conforto<select name="comfort"><option>Confortável</option><option>Parcialmente confortável</option><option>Desconfortável</option></select></label>'+fieldArea('notes','Anotações')+'<button class="v-primary full">Salvar prática</button></form>'+x.practice.slice(0,5).map(p=>'<p>'+e(p.date.slice(0,10))+' · '+e(p.comfort)+' · '+e(p.notes)+'</p>').join('')+'</details>';
  body+=limits;
 }
 const linkedSong=typeof get==='function'&&x.songId?get(x.songId):null;
 if(linkedSong)body+='<button type="button" class="full v-primary" data-do="song:'+e(linkedSong.id)+'">Cantar no karaokê · abrir ficha</button>';
 host.innerHTML=body+'<div class="v-end">'+controls('list','Nova música','soft')+controls('catalog','Voltar ao repertório','soft')+'</div></section>';
 const cover=host.querySelector('[data-cover]');if(cover?.addEventListener)cover.addEventListener('error',()=>cover.hidden=true);
}
function reference(tab='overview'){
 let saved={};try{saved=JSON.parse(localStorage.getItem('mrm.reference.v1'))||{}}catch{}
 preview={...progressOf(saved),id:refId,title:'Wesley Safadão - Ressaca de Saudade [DVD WS In Miami Beach]',analysis:refData,minutes:[5,10,15].includes(saved.minutes)?saved.minutes:5,done:Array.isArray(saved.done)?saved.done.filter(id=>Object.hasOwn(library,id)):[],practice:[]};
 selected=refId;refMode=true;view=tab;status='';lab='';quiz=null;
}
function saveProgress(){
 if(refMode){try{localStorage.setItem('mrm.reference.v1',JSON.stringify({...progressOf(preview),minutes:preview.minutes,done:preview.done}))}catch{status='Sem espaço para gravar o progresso.'}}
 else if(!preview)persist();
}
function keyLabel(s){
 const match=/^([A-G][#b]?)(?:\s*)(major|maior|minor|menor|m)?$/.exec(s||'');
 return match?pt(midi(match[1]+'4')).replace(/\d/g,'')+(['m','minor','menor'].includes(match[2])?' menor':' maior'):s||'—'
}
function metrics(values){return '<div class="v-metrics">'+values.map(([k,v])=>'<div><small>'+k+'</small><b>'+e(v)+'</b></div>').join('')+'</div>'}
const shapes={mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',play:'M6 4L20 12L6 20Z',pause:'M8 5v14M16 5v14',back:'M20 12H4m7-7-7 7 7 7',notes:'M3 6h9M3 12h8M3 18h6M16 17V4l5 1M16 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0',check:'M5 12l5 5L20 7',again:'M4 10a8 8 0 1 1 1 7M4 4v6h6',next:'M5 4l12 8-12 8zM19 4v16',focus:'M12 2C13 8 6 9 9 14c2-1 4-3 4-6 4 3 6 6 5 9a7 7 0 1 1-13-4',settings:'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M8 4v4m8 2v4m-8 2v4'};
function svg(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[k]+'"/></svg>'}
function iconBtn(cmd,title,icon,cls=''){return '<button type="button" data-am="'+cmd+'" aria-label="'+e(title)+'" class="v-icon '+cls+'">'+svg(icon)+'</button>'}
function exerciseCard(it,i,x){
 const done=x.done.includes(it.id);
 const options=[...exercises,...matches(x,specific(x),i)].filter(t=>it.phase===t.phase&&t.id!==it.id&&fits(t,profile));
 const alt=options.length?'<details><summary>Trocar nesta etapa</summary>'+options.map(t=>controls('swap:'+t.id,t.name+' · '+t.syllables[0],'full')).join('')+'</details>':'';
 const goal=['Aqueça em volume confortável antes de experimentar o trecho.','Planeje uma respiração antes da frase.','Compare sua entrada com o piano e confira a última nota.','Prepare a passagem mais exigente.','Passe das sílabas para as vogais da frase e depois para as palavras.'][i];
 return '<article class="v-ex '+(i<5?'priority':'')+'"><small>'+(i+1)+'. '+it.phase+'</small><div class="v-row"><div><h3>'+it.name+'</h3><span>'+it.level+' · '+time(Math.round(score(it,x.analysis).duration))+'</span></div>'+iconBtn('done:'+it.id,(done?'Desmarcar ':'Concluir ')+it.name,'check',done?'checked':'unchecked')+iconBtn('exercise:'+it.id,'Tocar '+it.name,'play','v-primary')+'</div><p>'+it.why+'</p>'+(it.skill?'<p>Foco · '+it.skill+' · '+(it.cue==='transition'&&!specific(x)?.demands?.includes('transition')?'a faixa estimada cruza a passagem informada.':e(demands[it.cue]||it.cue))+'</p>'+instructions(it):'')+'<details><summary>Como praticar</summary><p>'+goal+' '+it.how+'</p></details>'+alt+'</article>';
}
function keyboard(lo,hi,root,dist=[]){
 const white=n=>![1,3,6,8,10].includes(n%12);
 let l=Math.min(lo,hi),r=Math.max(lo,hi);
 while(!white(l))l--;while(!white(r))r++;
 if(r-l<13){l=Math.max(12,l-2);while(!white(l))l--;r=Math.min(119,Math.max(r,l+14));while(!white(r))r++}
 let keys=[];for(let n=l;n<=r;n++)keys.push(n);
 let whites=keys.filter(white).length,num=0;
 return '<div class="key-wrap"><div class="piano" style="min-width:'+whites*26+'px">'+keys.map(n=>{
  const light=white(n),left=(num-(light?0:.32))*100/whites;
  if(light)num++;
  const hit=dist.find(d=>midi(d.pitch)===n);
  return '<button type="button" data-am="key:'+n+'" data-pitch="'+n+'" aria-label="Ouvir '+pt(n)+'" class="'+(light?'ivory':'ebony')+(n===root?' tonic':'')+(hit?' marked-note':'')+'" style="left:'+left+'%;width:'+(light?100:64)/whites+'%">'+(light?solfege[n%12]+(n%12===0?'<br>'+Math.floor(n/12-1):''):'')+'</button>';
 }).join('')+'</div></div>';
}
function reps(x){return settings.reps||quickRun?.rounds||({5:6,10:12,15:18}[x.minutes]||6)}
function studio(x,it){
 const final=!lab&&it.phase===phases[4],echo=lab==='echo';
 const a=x.analysis,base=rootFor(it,a,0),roots=Array.from({length:reps(x)},(_,i)=>rootFor(it,a,i)),low=Math.min(...roots),peak=Math.max(...roots)+Math.max(...it.offsets);
 const duration=cycleBeats(it)*60/bpm(it)*reps(x)*(echo?2:1);
 const toggle=(id,label)=>'<label class="switch">'+label+'<input type="checkbox" data-setting="'+id+'" '+(settings[id]?'checked':'')+'></label>';
 const select=(id,title,options,current)=>'<label>'+title+'<select data-setting="'+id+'">'+options.map(([k,label])=>'<option value="'+k+'" '+(current===k?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 return '<section class="am detail studio">'+(quickRun?'<strong>Preparação rápida · '+(quickRun.at+1)+' de '+quickRun.steps.length+'</strong>':'')+(daily?'<strong>'+e(daily.label)+'</strong>':'')+'<div class="v-player"><div class="v-intro"><div class="v-row"><h2>'+it.name+'</h2>'+controls('exit','Sair','exit')+'</div><small>'+it.phase+' · '+it.level+' · '+bpm(it)+' BPM · '+time(Math.round(60*cycleBeats(it)/bpm(it)))+(echo?' por metade do par':' por repetição')+'</small><p>'+it.why+'</p></div><div class="play-body"><p class="guide">'+(echo?'Ouça primeiro. Na sua vez, cante com as teclas iluminadas, sem o som da melodia. ': '')+it.how+'</p>'+instructions(it)+'<small>'+pt(low)+' a '+pt(peak)+' · <span data-clock>0:00</span> de '+time(Math.round(duration))+' de guia</small><div class="units">'+it.syllables.map((s,i)=>'<span data-unit="'+i+'">'+s+'<small style="display:block;color:inherit;font-size:.7em">'+pt(base+it.offsets[i])+'</small></span>').join('')+'</div>'+
 keyboard(low,peak,base)+'<div class="v-caption" data-caption>Base · '+pt(base)+'</div><small data-audition>Toque nas teclas para ouvir.</small>'+
 '<div class="switches">'+toggle('voice',it.slide?'Guia contínua':'Voz guia sintética')+toggle('beat','Batida')+'</div>'+(it.slide?'<small>As teclas marcam os extremos. O afinador de notas fixas fica desligado no deslizamento.</small>':tuner())+
 '<details class="tuning"><summary>'+svg('settings')+' Ajustes</summary><div class="v-set">'+controls('lower','− 1 semitom')+'<b>'+pt(base)+'</b>'+controls('higher','+ 1 semitom')+'</div>'+
 (daily?'':select('tempo','Andamento',[[0,'Original · '+it.bpm+' BPM'],...[48,54,60,66,72,78,84,90,96,108].map(n=>[n,n+' BPM'])],settings.tempo)+
 select('direction','Progressão',[[0,'Subir e voltar'],[1,'Subir até 5 semitons'],[2,'Descer até 5 semitons'],[3,'Base fixa']],settings.direction)+
 (hasRange()?select('zone','Região confortável',[[0,'Automática'],[1,'Grave'],[2,'Média'],[3,'Aguda']],settings.zone):'')+
 select('blind','Teclado durante a guia',[[0,'Mostrar notas'],[1,'Desafio de memória']],Number(settings.blind))+
 select('reps','Repetições',[[0,'Conforme o plano'],...[1,2,3,4,6,8,12,18].map(n=>[n,n===1?'1 vez':n+' vezes'])],settings.reps))+
 '<label>Volume do piano e da guia<input type="range" data-setting="amount" min="10" max="100" step="5" value="'+settings.amount+'"></label>'+
 '<small>'+(hasRange()?'Faixa confortável · '+pt(midi(profile.low))+' a '+pt(midi(profile.high)):'Base ajustável. Use apenas alturas confortáveis.')+' A guia aproxima vogais e algumas consoantes. Leia o texto para a dicção. Pause para ajustar a altura, o ritmo ou a voz. Use fones para medir a afinação.</small></details>'+
 '<div class="transport">'+iconBtn('restart','Recomeçar','again')+iconBtn('play','Play','play','v-primary')+(lab?'':iconBtn('advance',final?'Ir à frase':'Pular exercício','next'))+'</div>'+
 '<small data-round>Repetição 1 de '+reps(x)+' · '+bpm(it)+' BPM</small><progress data-progress max="1" value="0"></progress><div data-feedback role="status">Acorde de entrada e depois uma sílaba por nota.</div>'+
 (window.Diary?controls('practiced','Confirmar que pratiquei','soft full'):'')+
 (lab?controls('exit',daily?'Voltar ao plano':'Voltar ao treino','soft full'):controls('complete',final?'Concluir e aplicar na frase':'Concluir e avançar',final?'v-primary full':'soft full'))+'</div></div></section>';
}
function refreshSettings(){
 halt(true);player.readings={};player.at=0;if(player.finished){player.log=null;player.group=null}player.finished=false;player.audition=null;host.innerHTML=studio(current(),library[player.id]);if(capture)meter('Microfone ativo.');
 host.querySelector('.tuning').open=true
}
document.addEventListener('change',ev=>{
 const field=ev.target,id=field.dataset?.setting;
 if(!player||!host?.contains(field)||!Object.hasOwn(settings,id))return;
 if(field.type==='checkbox'){settings[id]=field.checked;if(player.running)player.changed=true;return}
 if(player.running)return;
 if(id==='zone')settings.shift=0;settings[id]=Number(field.value);refreshSettings()
});
function setStatus(msg){status=msg;draw()}
// Uma mistura nunca alimenta a extensão vocal. Cada faixa solo corresponde a uma voz.
function audioForm(){
 return '<details class="card"><summary>Analisar arquivo de áudio</summary><p>Processamento neste aparelho, sem usar a cota do Gemini. Use áudio autorizado da mesma versão. Até 6 minutos e 32 MB por arquivo.</p>'+
 '<form data-am-form="audio"><label>Música completa ou instrumental · tom provável<input type="file" name="mix" accept="audio/*"></label>'+
 '<label>Uma voz isolada · notas e extensão<input type="file" name="solo" accept="audio/*"></label>'+
 '<small>Escolha um ou ambos. Para dueto, use uma faixa por cantor em análises separadas. Não coloque a música completa no campo de voz. O detector não separa cantores nem reconhece instrumentos.</small>'+
 '<button class="primary full">Analisar neste aparelho</button></form></details>';
}
async function decode(file,solo,signal){
 if(file.size>32*1024*1024)throw Error('Use um arquivo de até 32 MB.');
 const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!AC||!window.Worker)throw Error('O navegador não suporta análise local. Experimente o Chrome atualizado.');
 const stop=()=>{if(signal.aborted)throw Error('Análise local cancelada.')};
 stop();
 const raw=await file.arrayBuffer();stop();
 let decoded;
 try{decoded=await new AC(1,1,12000).decodeAudioData(raw)}
 catch{throw Error('Falha ao ler o áudio. Tente WAV ou MP3 sem proteção.')}
 stop();
 if(decoded.duration>360||decoded.sampleRate!==12000)throw Error('Use um trecho de até 6 minutos compatível com este navegador.');
 const pcm=new Float32Array(decoded.length);
 for(let c=0;c<decoded.numberOfChannels;c++){
  const ch=decoded.getChannelData(c);
  for(let i=0;i<pcm.length;i++)pcm[i]+=ch[i]/decoded.numberOfChannels;
 }
 decoded=null;
 return new Promise((resolve,reject)=>{
  const worker=new Worker('./acoustics.js');
  const done=(err,value)=>{worker.terminate();signal.removeEventListener('abort',cancel);if(err)reject(Error(err));else resolve(value)};
  const cancel=()=>done('Análise local cancelada.');
  signal.addEventListener('abort',cancel,{once:true});
  worker.onerror=()=>done('Analisador indisponível. Reabra o app com internet para atualizar o cache.');
  worker.onmessage=({data})=>done(data.error,data);
  worker.postMessage({pcm,rate:12000,solo},[pcm.buffer]);
 });
}
async function localAnalysis(fd,x){
 const mix=fd.get('mix'),solo=fd.get('solo');
 if(!mix?.size&&!solo?.size)return setStatus('Selecione ao menos um arquivo autorizado.');
 if(mix?.size&&solo?.size&&mix.name===solo.name&&mix.size===solo.size&&mix.lastModified===solo.lastModified)return setStatus('Use arquivos distintos para a música e a voz isolada.');
 const controller=new AbortController();
 attempt={stop:()=>controller.abort()};busy=true;started=Date.now();
 const deadline=setTimeout(attempt.stop,120000);
 clock=setInterval(reportTime,1000);
 try{
  setStatus('Processando áudio neste aparelho…');
  const backing=mix?.size?await decode(mix,false,controller.signal):{};
  const lead=solo?.size?await decode(solo,true,controller.signal):{};
  if(controller.signal.aborted)throw Error('Análise local cancelada.');
  const info=[backing.tonal||'Sem acompanhamento para estimar o tom.',lead.warning||(!solo?.size?'Sem faixa vocal isolada.':'Alturas estimadas a partir da frequência medida no arquivo de voz. Notas próximas da fronteira entre dois semitons podem aparecer nas duas barras.')].join(' ');
  if(!backing.key&&!lead.low){status=info+' Nenhum resultado anterior foi substituído.';return}
  const a=normalize({...lead,key:backing.key,engine:ENGINE,summary:info,
   attention:lead.sections?.[0]?.focus||(lead.low?'Confira as extremidades cantando a frase.':'Extensão vocal não identificada.'),
   limitations:'O tom é uma hipótese harmônica. As notas arredondam frequências estáveis com Lá4 = 440 Hz. Sons curtos, ruído, vibrato, vozes sobrepostas e harmônicos podem ocultar ou deslocar notas. A medição vale apenas para o trecho e a voz fornecidos.'},'audio');
  const title=bounded((solo?.size?solo:mix).name,150)||'Áudio local';
  const item=x||{id:'local-'+crypto.randomUUID(),title,date:new Date().toISOString(),songId:prefill?.songId||'',minutes:data.minutes,practice:[],done:[]};
  if(!x)data.items.unshift(item);
  const prior=structuredClone(item);
  archive(item);item.analysis=a;item.done=[];Object.assign(item,progressOf({}));
  if(!persist()){
   if(!x)data.items.shift();else Object.assign(item,prior,{versions:prior.versions||[]});
   throw Error('Sem espaço para o resultado. Exporte seu backup.');
  }
  selected=item.id;prefill=null;view='overview';status='Resultado local salvo. O arquivo não foi armazenado nem enviado.';
 }catch(err){status=err.message||'Não foi possível processar este áudio.'}
 finally{clearInterval(clock);clearTimeout(deadline);attempt=null;busy=false;if(host?.querySelector('.am'))draw()}
}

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
 if(kind==='audio')return localAnalysis(fd,x);
 if(kind==='add'){
  const id=videoId(fd.get('link'));
  if(!id){prefill={formOnly:true,link:bounded(fd.get('link'),2048)};setStatus('Cole o link de um vídeo público do YouTube.');return}
  const songId=bounded(fd.get('songId'),80);
  let item=data.items.find(i=>i.id===id);
  if(!item){

   item={id,title:bounded(prefill?.title,150)||'Vídeo '+id,songId,date:new Date().toISOString(),analysis:null,done:[],minutes:data.minutes,practice:[]};
   data.items.unshift(item);
  }else if(songId&&!item.songId)item.songId=songId;
  if(!persist()){setStatus('Não foi possível salvar. Verifique o armazenamento do aparelho.');return}
  prefill=null;selected=id;view='overview';
  if(item.analysis&&!legacy(item.analysis)&&(item.analysis.source!=='gemini'||completeLink(item))){setStatus('Resultado salvo neste aparelho. Nenhuma nova consulta.');return}
  return analyze(id);
 }
 if(!x||preview||lab)return;
 if(kind==='duration'){
  const raw=String(fd.get('duration')||'').trim(),m=/^(\d{1,4}):([0-5]\d)$/.exec(raw);
  const duration=m?seconds(Number(m[1])*60+Number(m[2])):0;
  if(raw&&!duration){setStatus('Informe minutos e segundos, por exemplo 2:34.');return}
  const previous=section(x),oldThird=route(x)[2];x.duration=duration;
  if(previous!==section(x)){
   x.segment=Math.max(0,x.analysis.sections.indexOf(section(x)));
   x.applied=false;if(x.choices){x.choices[2]=null;x.choices[3]=null}
   x.done=x.done.filter(id=>!phases.slice(route(x)[2]===oldThird?3:2).includes(library[id]?.phase));
  }
  setStatus(persist()?'Filtro de duração atualizado.':'Filtro disponível só nesta tela.');return
 }
 if(kind==='manual'){
 const raw=Object.fromEntries(fd);raw.demands=fd.getAll('demand');for(let k of ['low','high','tessituraLow','tessituraHigh'])if(raw[k]&&midi(raw[k])===null){setStatus('Confira as notas: use cifras com oitava, como C3 ou F#4.');return}
 for(const [lo,hi] of [['low','high'],['tessituraLow','tessituraHigh']])if(Boolean(raw[lo])!==Boolean(raw[hi])||raw[lo]&&midi(raw[lo])>midi(raw[hi])){setStatus('Informe os dois limites em ordem crescente, ou deixe ambos em branco.');return}
 if(raw.tessituraLow&&raw.low&&(midi(raw.tessituraLow)<midi(raw.low)||midi(raw.tessituraHigh)>midi(raw.high))){setStatus('A tessitura precisa estar dentro da extensão.');return}
 archive(x);x.analysis=normalize({...raw,engine:ENGINE},'manual');x.done=[];Object.assign(x,progressOf({}));persist();view='overview';setStatus('Análise manual salva.');return;
 }
 if(kind==='practice'){x.practice.unshift({date:new Date().toISOString(),comfort:bounded(fd.get('comfort'),60),notes:bounded(fd.get('notes'),300)});persist();setStatus('Prática registrada.');return}
 if(kind==='ai')return analyze(x.id);
}
function click(cmd){
 if(cmd.startsWith('star:')){
  const id=cmd.slice(5);
  if(Object.hasOwn(library,id)){
   window.Diary.toggleStar(id);
   host.querySelector('[data-am="star:'+id+'"]').textContent=window.Diary.starred(id)?'★ Remover dos favoritos':'☆ Favoritar estudo';
   filterStudies();
  }
  return
 }
 if(cmd==='cancel'){attempt?.stop();return}
 if(busy)return;
 if(cmd==='catalog'){stop();if(typeof history!=='undefined'&&history.state?.from===2)back();else go(2);return}
 if(cmd==='reference'){stop();reference();draw();window.scrollTo(0,0);return}
 if(cmd==='prepare'){const id=preview.id;refMode=false;preview=null;selected=null;view='overview';prefill={link:urlFor(id),formOnly:true};setStatus('');window.scrollTo(0,0);return}
 if(cmd==='basic'){const item=current();preview={...item,analysis:null,choices:[],applied:false,segment:0,done:[],practice:[]};view='train';setStatus('');return}
 if(cmd==='retry'){analyze(current().id);return}
 if(cmd.startsWith('lab:')){
  stop();const to=cmd.slice(4);
  if(to==='hub'&&!lab&&!current()&&typeof go==='function'){go(7);return}
  if(to==='back'&&current()===free&&typeof back==='function'){back();return}
  lab=to==='back'?'':to;quiz=null;draw();window.scrollTo(0,0);return
 }
 if(cmd==='air'||cmd==='saveAir'){airTest(cmd==='saveAir');return}
 if(cmd.startsWith('type:')&&Object.hasOwn(earTypes,cmd.slice(5))){earMode=cmd.slice(5);quiz=null;draw();return}
 if(cmd==='hear'||cmd==='pair'){listen(cmd==='pair');return}
 if(cmd.startsWith('guess:')){guess(+cmd.slice(6));return}
 if(cmd.startsWith('quick:')&&lab==='focus'){
  const minutes=Number(cmd.slice(6)),steps=route(current());
  if(![5,10,15].includes(minutes)||steps.some(it=>!fits(it,profile)))return;
  startExercise(steps[0].id,true,false);
  quickRun={steps,at:0,previous:settings,rounds:Math.max(1,Math.round((minutes*60-6)/steps.reduce((total,it)=>total+cycleBeats(it)*60/it.bpm,0)))};
  settings={...settings,reps:0,tempo:0,shift:0,zone:0,direction:0,blind:false};
  draw();play();return
 }
 if(cmd==='start'){
  status='';const x=current(),p=route(x);
  if(p.every(it=>x.done.includes(it.id))){x.done=[];x.applied=false;saveProgress()}
  startExercise(p.find(it=>!x.done.includes(it.id)).id,true);return
 }
 if(cmd==='exit'&&daily){const exit=daily.exit;stop();exit();return}
 if(cmd==='exit'){
  stop();draw();
  if(lab==='technique'&&(drillPosition?.stars||drillPosition?.search)){
   host.querySelector('[data-study-search]').value=drillPosition.search||'';
   host.querySelector('[data-star-filter]').checked=!!drillPosition.stars;
   filterStudies();
  }
  if(lab&&drillPosition)host.querySelectorAll('details').forEach((d,i)=>d.open=!!drillPosition.open[i]);
  window.scrollTo(0,lab&&drillPosition?drillPosition.scroll:0);return
 }
 if(cmd==='practiced'&&player){if(!player.log)record(player,'Confirmação manual');window.Diary?.confirmRow(player.log);showPlayer('Prática confirmada. Você pode corrigir em Minha Evolução.');return}
 if(cmd==='play'){play();return}
 if(cmd==='tune'){toggleMic();return}
 if(cmd==='restart'){player.readings={};halt(true);player.at=0;play();return}
 if(cmd==='lower'||cmd==='higher'){
  const it=library[player.id],now=rootFor(it,current().analysis,0);
  const [lo,hi]=bounds(it);
  settings.shift=clamp(now+(cmd==='lower'?-1:1),lo,hi)-anchor(it,current().analysis);
  refreshSettings();return
 }
 if(cmd==='advance'||cmd==='complete'){
  const all=player.all,it=library[player.id];
  if(cmd==='complete')markDone(player.id);
  const next=!lab&&following(player.id);
  if(next)startExercise(next.id,all,false,player.group);
  else{
   if(!lab&&it.phase===phases[4])view='apply';
   stop();draw();window.scrollTo(0,0)
  }
  return
 }
 if(cmd==='disconnect'){window.AccessDevice?.forget();localStorage.removeItem(sessionKey);localStorage.removeItem(pendingKey);setStatus('Você saiu neste aparelho.');return}
 let [action,arg]=cmd.split(':'),x=current();if(action==='open'){selected=arg;view='overview';status='';draw();return}
 if(action==='list'){stop();refMode=false;lab='';quiz=null;preview=null;prefill=null;selected=null;view='overview';status='';draw();return}
 if(action==='delete'){if(confirm('Remover somente esta análise? A música do repertório será preservada.')){data.items=data.items.filter(i=>i.id!==arg);persist();draw()}return}
 if(!x)return;
 switch(action){
 case 'verify':{
  const s=x.analysis?.sections?.[+arg];
  if(preview||x.analysis?.source!=='gemini'||!s||!candidatesFor(x).includes(s))break;
  const old=x.segment;
  s.verified=!s.verified;
  if(section(x))x.segment=x.analysis.sections.indexOf(section(x));
  if(!persist()){
   s.verified=!s.verified;x.segment=old;setStatus('Sem espaço para salvar a confirmação.');break;
  }
  setStatus(s.verified?'Trecho confirmado. A preparação usa apenas os trechos que você conferiu.':'Confirmação removida.');
  break
 }
 case 'section':
  if(sectionsFor(x).includes(x.analysis?.sections?.[+arg])&&section(x)!==x.analysis.sections[+arg]){
   const oldThird=route(x)[2];x.segment=+arg;x.applied=false;
   if(x.choices){x.choices[2]=null;x.choices[3]=null}
   x.done=x.done.filter(id=>!phases.slice(route(x)[2]===oldThird?3:2).includes(library[id]?.phase));
   saveProgress();draw()
  }
  break;
 case 'swap':{
  const it=library[arg],i=phases.indexOf(it?.phase);
  if(i<0||!fits(it,profile))break;
  x.choices=progressOf(x).choices;x.choices[i]=arg;
  x.done=x.done.filter(id=>library[id].phase!==it.phase);
  x.applied=false;saveProgress();draw();break
 }
 case 'apply':status='';view='apply';draw();window.scrollTo(0,0);break;
 case 'applied':status='';if(!x.applied)window.Diary?.put(null,{origin:'Preparação musical',mode:'Aplicação',exercise:'phrase',song:x.title,video:x.id,name:'Cantei a frase',stage:'Confirmação manual',confirmed:true},window.Diary?.lastGroup(x.id));x.applied=true;saveProgress();view='train';draw();window.scrollTo(0,0);break;
 case 'tab':view=arg;status='';draw();window.scrollTo(0,0);break;
 case 'minutes':x.minutes=Number(arg);settings.reps=0;saveProgress();draw();break;
 case 'done':x.done=x.done.includes(arg)?x.done.filter(k=>k!==arg):[...x.done,arg];saveProgress();draw();break;
 case 'reset':x.done=[];x.applied=false;saveProgress();draw();break;
 case 'exercise':startExercise(arg);break;
 case 'key':audition(Number(arg));break
 }
}
document.addEventListener('click',ev=>{let b=ev.target.closest('[data-am]');if(b&&host?.contains(b))click(b.dataset.am)});
document.addEventListener('input',ev=>{
 const field=ev.target;
 if(host?.contains(field)&&field.matches('[data-study-search],[data-star-filter]')){filterStudies();return}
 if(!field.matches('[data-am-form="add"] input[name="link"]')||!host?.contains(field))return;
 const id=videoId(field.value),msg=host.querySelector('[data-link-status]');
 const ref=host.querySelector('[data-ref]');if(ref)ref.hidden=id!==refId;
 if(!msg)return;
 if(id){
  const fixed=field.value!==urlFor(id);
  field.value=urlFor(id);
  msg.textContent=fixed?'Link reconhecido e simplificado.':'Link reconhecido.';
 }else msg.textContent=field.value.length>20?'Confira se o link inclui o código do vídeo.':'';
});
document.addEventListener('submit',ev=>{if(ev.target.matches('[data-am-form]')&&host?.contains(ev.target)){ev.preventDefault();submit(ev.target)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(player?.running)play();else halt()}});
window.addEventListener('pagehide',()=>{stop();attempt?.stop()});
window.addEventListener('pageshow',ev=>{
 if(ev.persisted&&host?.querySelector('.am')&&!busy){status='Se a consulta não foi concluída, toque em Tentar análise.';draw()}
});
function contextState(){return {lab,selected,view,refMode,prefill,preview}}
function restore(c,n){
 if(busy)return;
 stop();shortcut(n===7?'#treinos':'#analise');
 if(!c)return;
 if(c.refMode)reference(c.view);else preview=c.preview||null;
 selected=c.selected;view=c.view;prefill=c.prefill;lab=c.lab;
}
function launch(id,mode){
 if(id==='breath'){click('lab:technique');const d=host.querySelector('[data-air]')?.closest('details');if(d)d.open=true;return}
 if(id==='ear'||mode==='ear'){earMode=Object.hasOwn(earTypes,mode)?mode:'ear';click('lab:ear');return}
 if(!Object.hasOwn(library,id))return;
 lab=mode==='echo'?'echo':mode==='focus'?'focus':'technique';
 draw();startExercise(id,false,false);
}
function linked(x,items=[]){
 return items.find(i=>i.songId===x.id)||items.find(i=>x.links?.some(l=>videoId(l.url)===i.id));
}
function saved(id,tab='analysis'){pick(null);selected=id;view=tab}
function recommended(x,v){
 if(!eligible(x))return [];
 const prev=profile;profile=v;
 try{return route(x).map(it=>({id:it.id,name:it.name,why:it.why}))}finally{profile=prev}
}
return {eligible,evidence,context:contextState,restore,cancel:()=>attempt?.stop(),pending:()=>busy,launch,saved,linked,recommended,choices:()=>Object.values(library),lesson,drill,videoId,shortcut,returning,finishLogin,render,pick,stop,validate:cleanStore,_test:{videoId,midi,normalize,compatibility,plan,note,targetNotes,score,startFor,exercises,refData}};
})();

