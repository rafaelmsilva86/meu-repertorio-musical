'use strict'
const $=q=>document.querySelector(q), main=$('main'), modal=$('dialog')
const icons={
sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
moon:'M21 13a9 9 0 0 1-10-10A9.2 9.2 0 1 0 21 13Z',
back:'M20 12H4m7-7-7 7 7 7',
right:'M9 6l6 6-6 6',
pause:'M8 6v12m8-12v12',
out:'M6 18L18 6M7 6h11v11',
logo:'M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4',
home:'M3 10L12 3l9 7v11h-6v-7H9v7H3z',
music:'M9 18V6l12-3v12M9 10l12-3M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M21 15a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3M9 21h6',
heart:'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
stats:'M4 20V9m8 11V4m8 16V12',
plus:'M12 4v16M4 12h16',x:'M6 6l12 12M18 6L6 18',
search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',
settings:'M4 7h9m4 0h3M4 17h3m4 0h9M17 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
shuffle:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3l3-3m5-7 3-2h4m-3-3 3 3-3 3',
play:'M6 4l14 8-14 8Z',text:'M5 5h14M5 10h14M5 15h14M5 20h8',
disc:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0M6 11l1-2 2-2'
}
function icon(name,fill=false){return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="'+(fill?'currentColor':'none')+'"><path d="'+icons[name]+'"/></svg>'}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const button=(cmd,txt,cls='',name='')=>'<button type="button" data-do="'+esc(cmd)+'" class="'+cls+'" '+(cls.includes('icon')?'aria-label="'+esc(txt)+'"':'')+'>'+(name?icon(name):'')+(cls.includes('icon')?'':esc(txt))+'</button>'
const field=(n,title,v='',type='text',props='')=>'<label>'+esc(title)+'<input type="'+type+'" name="'+n+'" value="'+esc(v)+'" '+props+'></label>'
const sel=(n,title,arr,v)=>'<label>'+esc(title)+'<select name="'+n+'">'+arr.map(x=>'<option '+(v===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
const levels=['Não avaliada','Fácil','Moderada','Desafiadora'], eras=['Não informada','Antes de 1960',...'6789012'.split('').map(x=>'Anos '+(x>5?'19':'20')+x+'0')]
const categories=['Pagode e samba','Forró e piseiro','Arrocha e brega','Sertanejo','MPB e acústico','Rock e pop nacional','Rock e pop internacional','Hits e festa']
const pages=['Início','Repertório Musical','Karaokê','Meus Favoritos','Minha Voz','Minha Evolução','Análise Musical','Treinos Vocais'], symbols=['home','music','mic','heart','logo','stats','music','music']
const key='repertorio.pro.v1',defaults={v:1,theme:'claro',size:0,reduce:false,edits:{},meta:{},deleted:[],logs:[],voice:{},checks:[]}
let state=structuredClone(defaults),base=[],page=0,selected='',noticeTimer,blocked=false
try{let data=localStorage.getItem(key);if(data)state=JSON.parse(data)}catch{blocked=true}
function save(){try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(state));return true}catch{alert('Não foi possível gravar neste navegador. Exporte seu backup antes de sair.');return false}}
function toast(s){clearTimeout(noticeTimer);$('#toast').textContent=s;noticeTimer=setTimeout(()=>$('#toast').textContent='',3200)}
function theme(){let d=document.documentElement;d.dataset.theme=state.theme;d.dataset.size=state.size;d.dataset.reduce=!!state.reduce;d.style.fontSize=[100,115,130][state.size]+'%';$('meta[name=theme-color]').content=getComputedStyle(d).getPropertyValue('--bg')}
function all(){return [...Object.values(state.edits).filter(x=>x.id.startsWith('u')).reverse(),...base.map(x=>state.edits[x.id]||x)].filter(x=>!state.deleted.includes(x.id))}
const get=id=>all().find(x=>x.id===id),meta=id=>state.meta[id]||{},listOf=k=>[...new Set(all().map(x=>x[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'))
const cleanFilter=()=>({q:'',g:'Todas',sub:'Todas',level:'Todas',era:'Todas',sort:'Seleção',status:'Todas',limit:24})
let f=cleanFilter(),quick=null,lastPanel='',returnSong=false
const routeKey='repertorio-v2'
history.scrollRestoration='manual'
const snapshot=()=>({app:routeKey,from:history.state?.from,page,f,scroll:scrollY,options:!!main.querySelector('#filters[open]'),stars:!!main.querySelector('#stars[open]'),query:main.querySelector('#favQuery')?.value,context:[6,7].includes(page)?AnalysisMusic.context():null})
function back(){
 if(history.state?.app===routeKey&&history.state.depth>0)history.back()
 else go(0)
}
function go(n,filter={}){
 if(n===1||n===3){if(n===3)filter={...filter,status:'Favoritas'};n=2}
 if(AnalysisMusic.pending()){toast('Conclua ou cancele a análise em curso.');return}
 let depth=history.state?.depth||0
 if(n!==page){
  history.replaceState({...snapshot(),depth},'')
  history.pushState({app:routeKey,depth:depth+1,from:page,page:n,f:{...cleanFilter(),...filter}},'')
 }
 if(n===7)AnalysisMusic.shortcut('#treinos')
 modal.close();page=n;f={...cleanFilter(),...filter};render();window.scrollTo(0,0);main.focus({preventScroll:true})
}
window.addEventListener('hashchange',()=>{if(location.hash==='#treinos'){history.replaceState(history.state,'',location.pathname);go(7)}else if(location.hash==='#minha-voz'){history.replaceState(history.state,'',location.pathname);go(4)}else if(AnalysisMusic.shortcut(location.hash)){history.replaceState(history.state,'',location.pathname);go(6)}})
window.addEventListener('popstate',e=>{
 modal.close()
 let route=e.state
 page=route?.app===routeKey?route.page:0
 if(AnalysisMusic.pending())AnalysisMusic.cancel()
 f={...cleanFilter(),...route?.f}
 if([1,3].includes(page)){if(page===3)f.status='Favoritas';page=2}
 if([6,7].includes(page))AnalysisMusic.restore(route.context,page)
 render()
 if(route?.options&&$('#filters'))$('#filters').open=true
 if(route?.stars&&$('#stars')){$('#stars').open=true;$('#favQuery').value=route.query||'';favorites()}
 window.scrollTo(0,route?.scroll||0);main.focus({preventScroll:true})
})
function popup(title,body,panel='other'){
 stopMic()
 if(!modal.open){quick=null;returnSong=false}
 returnSong=lastPanel==='song'&&modal.open&&panel==='other'
 lastPanel=panel
 modal.dataset.panel=panel
 modal.innerHTML='<div class="heading">'+button('up','Voltar','back','back')+'<h2 id="modalTitle">'+esc(title)+'</h2>'+button('close','Fechar','icon','x')+'</div><div class="inside">'+body+'</div>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('button').focus({preventScroll:true})
}
function up(){
 if(returnSong&&get(selected))song(selected)
 else if(lastPanel==='song'&&quick)picker(true)
 else modal.close()
}
modal.oncancel=e=>{e.preventDefault();up()}
modal.onclose=()=>{if(!modal.open){cancelLookup();stopMic();quick=null;returnSong=false;lastPanel=''}}
function switchIcon(){
 const dark=state.theme==='escuro'
 return button('theme',dark?'Usar tema branco':'Usar tema escuro','icon mode',dark?'sun':'moon')
}
function render(){
 if(page!==6)AnalysisMusic.stop();
 theme()
 $('header').innerHTML=(page?button('back','Voltar','back','back'):'<div class="brand"><span>'+icon('logo')+'</span><strong>Meu Repertório <br>Musical <em>PRO</em></strong></div>')+
 '<div class="tools">'+(page?button('picker','Escolher música','icon','search'):'')+switchIcon()+button('add','Adicionar música','icon','plus')+button('settings','Preferências e backup','icon','settings')+'</div>'
 $('nav').innerHTML=[0,2,4,7,5].map(i=>'<button data-do="go:'+i+'" '+((page===6?2:page)===i?'aria-current="page"':'')+'>'+icon(symbols[i])+pages[i]+'</button>').join('')
 if(page!==0){rotation?.cancel();rotation=null}
 if(page===0)home()
 else if(page<=3)catalog()
 else if(page===4)voice()
 else if(page===5)historyView()
 else if(page===6||page===7)AnalysisMusic.render(main,state.voice,state.analysis,value=>{state.analysis=value;return save()})
}
const search=()=>'<div class="search">'+icon('search')+'<input aria-label="Pesquisar música ou artista" name="q" placeholder="Música ou artista" type="search" value="'+esc(f.q)+'"></div>'
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=false,manualPlay=false,rotation=null
function setSpin(){
 const disc=$('.turntable')
 if(!disc){rotation?.cancel();rotation=null;return}
 const vinyl=disc.querySelector('.vinyl')
 const still=paused||((state.reduce||motion.matches)&&!manualPlay)
 if(rotation?.effect.target!==vinyl){
  rotation?.cancel()
  rotation=vinyl.animate([{transform:'rotate(0turn)'},{transform:'rotate(1turn)'}],{duration:5400,iterations:Infinity,easing:'linear'})
 }
 if(still||document.hidden)rotation.pause()
 else rotation.play()
 disc.classList.toggle('paused',still)
 disc.setAttribute('aria-label',still?'Girar disco':'Pausar disco')
 disc.querySelector('.spinControl').innerHTML=icon(still?'play':'pause')
}
motion.addEventListener('change',()=>{manualPlay=false;setSpin()})
document.addEventListener('visibilitychange',setSpin)
function home(){
 let rows=all(),last=state.logs.find(x=>get(x.id))
 const favorites=rows.filter(x=>meta(x.id).fav).length,practiced=new Set(state.logs.map(x=>x.id)).size
 main.innerHTML=Rotina.reminder()+'<section class="hero">'+
 '<button class="turntable" data-do="spin"><span class="vinyl"><span class="label">'+icon('logo')+'</span></span><span class="spinControl"></span></button>'+
 '<div class="stats"><small>Meu catálogo</small><div><em class="count">'+rows.length+'</em> músicas</div><p class="summary"><span>'+favorites+(favorites===1?' favorita':' favoritas')+'</span><span>'+practiced+(practiced===1?' praticada':' praticadas')+'</span></p></div>'+
 '<div class="heroActions">'+button('picker','Escolher música','primary','search')+button('random','Sortear','shuffle','shuffle')+'</div></section>'+
 (window.Diary?.resume()||'')+
 (last?button('song:'+last.id,'Continuar · '+last.title,'full resume','play'):'')+
 '<div class="shortcuts">'+[2,4,7,5].map(n=>'<button data-do="go:'+n+'" aria-label="'+pages[n]+'"><span>'+icon(symbols[n])+'</span>'+pages[n]+'</button>').join('')+'</div>'+
 button('analysis','Análise Musical','primary full am-entry','logo')+
 '<div class="heading sectionTitle"><h2>Categorias</h2>'+button('go:2','Ver todas','link','right')+'</div>'+
 '<div class="cats">'+[...new Set([...categories,...listOf('g')])].map((g,i)=>'<button data-do="cat:'+esc(g)+'"><canvas width="480" height="230" aria-hidden="true"></canvas><b>'+esc(g)+'</b><span>'+rows.filter(x=>x.g===g).length+' músicas</span>'+icon('right')+'</button>').join('')+'</div>'
 setSpin()
 main.querySelectorAll('.cats canvas').forEach(drawWave)
}
// Tramas instrumentais desenhadas uma única vez por categoria.
function drawWave(el,i){
 const c=el.getContext('2d'),hue=[79,152,65,105,143,76,165,95][i%8]
 const phase=i*1.72
 for(let j=0;j<32;j++){
  c.beginPath()
  c.strokeStyle='hsla('+hue+',92%,'+(48+11*Math.sin(j/6+phase))+'%,'+(.9-j*.018)+')'
  c.lineWidth=1.8
  for(let x=0;x<=480;x+=3){
   const t=x/480,amp=28+50*t
   let y=180-55*t+amp*Math.sin(t*6.6+phase+j*.045)+j*2.6+30*Math.sin(phase+2*t+j*.09)
   c.lineTo(x,y)
  }
  c.stroke()
 }
}
function picker(restore=false){
 const chosen=restore&&quick?quick:{...cleanFilter(),g:page>0&&page<=3?f.g:'Todas',level:page>0&&page<=3?f.level:'Todas',era:page>0&&page<=3?f.era:'Todas',q:page>0&&page<=3?f.q:'',status:page===3?'Favoritas':'Todas',scroll:0}
 popup('Escolher música','<div class="quickhead"><div class="search">'+icon('search')+'<input name="q" type="search" aria-label="Buscar por música ou artista" placeholder="Música ou artista" value="'+esc(chosen.q)+'"></div>'+
 sel('g','Categoria musical',['Todas',...listOf('g')],chosen.g)+
 '<div class="cols">'+sel('level','Dificuldade',['Todas',...levels],chosen.level)+sel('era','Época',['Todas',...eras],chosen.era)+'</div>'+
 '<div class="heading"><button type="button" data-do="onlyFav" aria-label="Só favoritas" aria-pressed="'+(chosen.status==='Favoritas')+'">'+icon('heart')+' Favoritas</button>'+button('resetPicker','Limpar filtros','link')+'</div></div>'+
 '<div class="heading"><strong id="matches" aria-live="polite"></strong>'+button('pickRandom','Sortear','link','shuffle')+'</div><div id="quickList"></div>','picker')
 quick=chosen
 quickResults()
 modal.scrollTop=chosen.scroll
}
function quickResults(){
 const matches=matchesFor(quick,1)
 $('#matches').innerHTML='<em>'+matches.length+'</em> '+(matches.length===1?'resultado':'resultados')
 $('#quickList').innerHTML=matches.slice(0,quick.limit).map(x=>'<button class="hit" data-do="song:'+x.id+'"><span><b>'+esc(x.t)+'</b><small>'+esc(x.a)+'</small><span class="tag">'+esc(x.sub||x.g)+' · '+esc(x.level)+'</span></span>'+icon('right')+'</button>').join('')+
 (matches.length>quick.limit?button('quickMore','Mostrar mais','full'):matches.length?'':'<p>Nenhuma música encontrada. Experimente limpar os filtros.</p>')
 modal.querySelector('[data-do="pickRandom"]').disabled=!matches.length
 modal.querySelectorAll('select').forEach(el=>el.classList.toggle('active',el.value!=='Todas'))
}
modal.addEventListener('input',e=>{
 if(lastPanel!=='picker'||!['q','g','level','era'].includes(e.target.name))return
 quick[e.target.name]=e.target.value
 quick.limit=24;quickResults()
})

function catalog(){
 main.innerHTML='<h1>'+esc(page===1&&f.g!=='Todas'?f.g:pages[page])+'</h1><p class="note"><em>'+all().length+'</em> músicas no catálogo</p>'+button('analysis','Análise musical','primary full am-entry','logo')+
 '<details id="stars"><summary>Meus Favoritos · <span id="favCount"></span></summary><input type="search" id="favQuery" aria-label="Buscar nos favoritos" placeholder="Buscar nos favoritos"><div id="favList"></div></details>'+search()+
 sel('g','Categoria musical',['Todas',...listOf('g')],f.g)+
 '<div class="cols">'+sel('level','Dificuldade',['Todas',...levels],f.level)+sel('era','Época',['Todas',...eras],f.era)+'</div>'+
 '<details id="filters" '+(f.status!=='Todas'||f.sub!=='Todas'||f.sort!=='Seleção'?'open':'')+'><summary>Subcategoria, prática e ordem</summary>'+sel('sub','Subcategoria',['Todas',...listOf('sub')],f.sub)+sel('status','Mostrar',['Todas','Favoritas','Praticadas','Não praticadas'],f.status)+sel('sort','Ordenar por',['Seleção','Título','Artista','Dificuldade','Prática recente'],f.sort)+'</details>'+
 '<div class="heading"><strong id="total" aria-live="polite"></strong>'+button('clear','Limpar filtros')+'</div><div class="actions">'+button('random','Sortear','primary','shuffle')+button('add','Adicionar','','plus')+'</div><div id="tracks"></div>'
 $('#stars').ontoggle=favorites
 results()
}
function filtered(){return matchesFor(f,page)}
function matchesFor(f,page){
 let q=norm(f.q),recent=new Map()
 state.logs.forEach((x,i)=>{if(!recent.has(x.id))recent.set(x.id,i)})
 let arr=all().filter(x=>(page!==3||meta(x.id).fav)&&['g','sub','level','era'].every(k=>f[k]==='Todas'||x[k]===f[k])&&
 (f.status==='Todas'||(f.status==='Favoritas'?meta(x.id).fav:recent.has(x.id)===(f.status==='Praticadas')))&&
 norm([x.t,x.a,x.tags,x.g,x.sub,x.composer].join(' ')).includes(q))
 let k=f.sort==='Artista'?'a':'t'
 if(f.sort!=='Seleção')arr.sort((x,y)=>f.sort==='Dificuldade'?((levels.indexOf(x.level)||4)-(levels.indexOf(y.level)||4)):f.sort==='Prática recente'?(recent.get(x.id)??1e8)-(recent.get(y.id)??1e8):x[k].localeCompare(y[k],'pt'))
 return arr
}
function heart(id){let yes=meta(id).fav;return '<button class="icon" data-do="fav:'+id+'" aria-label="Favorito" aria-pressed="'+!!yes+'">'+icon('heart',yes)+'</button>'}
function favorites(){
 if(!$('#stars'))return
 $('#favCount').textContent=all().filter(x=>meta(x.id).fav).length
 if(!$('#stars').open)return
 const list=matchesFor({...cleanFilter(),status:'Favoritas',q:$('#favQuery').value},2)
 $('#favList').innerHTML=list.map(x=>'<div class="track">'+button('song:'+x.id,x.t+' · '+x.a)+heart(x.id)+'</div><div class="actions">'+button('analyzeFav:'+x.id,'Análise')+'<a href="'+esc(x.links[2].url)+'" target="_blank" rel="noopener noreferrer">Karaokê ↗</a></div>').join('')||'<p>Sem favoritos nesta busca. Use o coração da música.</p>'
}
function results(){
 favorites()

 let arr=filtered()
 $('#total').innerHTML='<em>'+arr.length+'</em> resultados'
 $('#tracks').innerHTML=arr.slice(0,f.limit).map((x,i)=>'<div class="track"><button data-do="song:'+x.id+'"><em>'+(i+1)+'.</em><span>'+esc(x.t)+'<small>'+esc(x.a)+'</small><span class="tag">'+esc(x.level)+' · '+esc(x.sub||x.g)+' · '+esc(x.era)+'</span></span></button>'+heart(x.id)+'</div>').join('')+(arr.length>f.limit?button('more','Mostrar mais','full'):arr.length?'':'<p>Nenhuma música nesta seleção. Altere os filtros ou adicione músicas.</p>')
 main.querySelectorAll('select').forEach(e=>e.classList.toggle('active',!['Todas','Seleção'].includes(e.value)))
}
main.oninput=e=>{
 let el=e.target
 if(el.id==='favQuery')return favorites()
 if(el.name==='q'&&page===0){go(1,{q:el.value});let s=$('[name=q]');s.focus();s.setSelectionRange(s.value.length,s.value.length);return}
 if(page>0&&page<=3&&el.name in f){f[el.name]=el.value;f.limit=24;results();if(el.name==='g'&&page===1)main.querySelector('h1').textContent=f.g==='Todas'?pages[1]:f.g}
}
const actions=['Letra','Ouvir música','Cantar no karaokê']
const area=(n,title,v)=>'<label>'+title+'<textarea name="'+n+'">'+esc(v)+'</textarea></label>'
const external=v=>{try{let u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}
function linkFor(x,j){let q=x.t+' '+x.a+[' letra vídeo (site:vagalume.com.br OR site:letras.mus.br)',' oficial',' karaokê com letra'][j]
 return {status:'Pesquisa específica',url:(j?'https://www.youtube.com/results?search_query=':'https://www.google.com/search?q=')+encodeURIComponent(q)}}
function form(kind,fields,label='Salvar'){return '<form data-kind="'+kind+'">'+fields+'<button class="primary full">'+label+'</button></form>'}
function song(id){
 let x=get(id);if(!x)return
 if(modal.open&&lastPanel==='picker')quick.scroll=modal.scrollTop
 selected=id
 let m=meta(id),last=state.logs.find(l=>l.id===id),an=AnalysisMusic.linked(x,state.analysis?.items)
 popup('Ficha musical','<div class="row"><span class="avatar">'+esc(x.a.split(' ').slice(0,2).map(t=>t[0]).join('').toUpperCase())+'</span><div><h1>'+esc(x.t)+'</h1>'+esc(x.a)+'</div>'+heart(id)+'</div><p class="note">'+esc([x.g,x.sub,x.era,x.year].filter(Boolean).join(' · '))+'</p><p><em>'+esc(x.level)+'</em> · '+(x.level==='Não avaliada'?'sem avaliação':'estimativa geral')+'</p>'+
 (x.composer?'<p class="note">Composição · '+esc(x.composer)+'</p>':'')+
 '<div class="links">'+(page===2?[2,0,1]:[0,1,2]).map(j=>{let l=x.links[j];return '<a target="_blank" rel="noopener noreferrer" class="'+(j===2?'primary':'')+'" href="'+esc(l.url)+'">'+icon(['text','play','mic'][j])+'<span>'+actions[j]+'<small>'+esc(l.status)+'</small></span>'+icon('out')+'</a>'}).join('')+'</div>'+
 '<p>Meu tom · <b>'+esc(m.tone||'A definir')+'</b></p><p class="note">'+(last?'Última prática em '+fmt(last.date)+' · '+esc(last.comfort):'Ainda não praticada')+'</p>'+
 (m.notes?'<p>'+esc(m.notes)+'</p>':'')+
 button('analysisSong',an?.analysis?'Rever análise':'Análise Musical','primary full am-entry','logo')+
 (an?.analysis?button('prepSong:'+an.id,'Preparar esta música','full','play'):'')+button('practice','Registrar prática','primary full')+'<div class="actions">'+button('personal','Meu tom e notas')+button('map','Mapa da voz')+'</div>'+
 '<details><summary>Versão e referências</summary><p>'+esc(x.version||'Versão não especificada')+' · Tom da versão: '+esc(x.key||'não informado')+'</p><p>'+esc(x.tags)+'</p><p class="note">Época aproximada. Confira a tonalidade na versão escolhida. Teste um trecho confortável sem imitar o timbre. Interrompa se sentir desconforto.</p>'+
 (x.source?'<a target="_blank" rel="noopener noreferrer" href="'+esc(x.source)+'">Ver fonte do catálogo</a>':'')+x.links.map((l,j)=>'<p class="note">'+actions[j]+' · '+esc(l.status)+' · '+esc(l.date||'sem conferência')+'</p>').join('')+'</details><div class="actions">'+button('edit','Editar')+button('delete','Excluir')+'</div>','song')
}
// Cadastro rápido. A consulta pertence ao formulário aberto e ao último link colado.
let lookup=null
function cancelLookup(){if(lookup){clearTimeout(lookup.timer);lookup.abort.abort();lookup=null}}
function quickAdd(){
 cancelLookup()
 selected=''
 const groups=[...new Set([...categories,...listOf('g')])]
 popup('Adicionar música','<form data-kind="import">'+
 field('video','Link do YouTube','','text','required inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Cole o link da música ou do karaokê"')+
 '<div data-found role="status"></div>'+
 sel('genre','Categoria',['Automática',...groups],'Automática')+
 '<div data-preview hidden><div class="import-card"><div data-title></div><small data-credit></small>'+
 '<button type="button" data-type></button></div>'+
 '<details data-correct><summary>Ajustar dados</summary>'+
 field('t','Música','','text','maxlength="150"')+field('a','Artista','','text','maxlength="150"')+
 field('composer','Composição','','text','maxlength="300"')+field('year','Ano de lançamento','','number','min="1000" max="2100"')+
 '</details></div><p class="note" data-help></p><button class="primary full" disabled>Salvar música</button></form>'+
 button('manualAdd','Cadastrar manualmente','full')+
 '<small class="import-source">Consulta de dados públicos no YouTube e no MusicBrainz. Sem uso de IA.</small>','import')
 const form=modal.querySelector('form'),el=n=>form.elements.namedItem(n),find=s=>form.querySelector(s)
 const hint=find('[data-found]'),preview=find('[data-preview]'),saveBtn=find('.primary'),details=find('[data-correct]')
 const active=q=>q===lookup&&form.isConnected&&modal.open
 function update(q){
  if(!active(q)||!q.data)return
  const title=el('t').value.trim(),artist=el('a').value.trim()
  const match=all().find(x=>Cadastro.key(x.a)===Cadastro.key(artist)&&Cadastro.key(x.t)===Cadastro.key(title))
  q.existing=match?.id
  q.group=el('genre').value==='Automática'?(match?.g||Cadastro.genre(artist,q.data.videoTitle,all(),categories)):el('genre').value
  find('[data-title]').textContent=title||'Informe a música'
  find('[data-credit]').textContent=[artist||'Informe o artista',q.group,el('year').value,el('composer').value&&'Composição · '+el('composer').value].filter(Boolean).join(' · ')
  const type=find('[data-type]')
  type.textContent=(q.kara?'Karaokê':'Ouvir música')+' · Trocar'
  type.setAttribute('aria-label','Destino do link · '+(q.kara?'Karaokê':'Ouvir música')+'. Toque para trocar')
  const slot=q.kara?2:1
  find('[data-help]').textContent=!q.group?'Escolha uma categoria para continuar.':match?'Já existe uma ficha. Ao salvar, você troca apenas o link de “'+actions[slot]+'” e mantém os outros dados.':q.extra?'Buscando ano e composição. Você já pode salvar.':''
  saveBtn.textContent=match?'Atualizar link da ficha':'Salvar música'
  if(q.saving){saveBtn.textContent='Salvando…';saveBtn.disabled=true}else saveBtn.disabled=false
 }
 find('[data-type]').onclick=()=>{if(lookup?.data){lookup.kara=!lookup.kara;update(lookup)}}
 form.addEventListener('input',ev=>{
  if(ev.target.name!=='video'){
   if(lookup?.data){
    lookup.touched.add(ev.target.name)
    if(['t','a'].includes(ev.target.name)){
     for(const k of ['year','composer'])if(!lookup.touched.has(k))el(k).value=''
    }
    update(lookup)
   }
   return
  }
  cancelLookup()
  for(const name of ['t','a','composer','year'])el(name).value=''
  saveBtn.disabled=true;saveBtn.textContent='Salvar música';details.open=false;preview.hidden=true;find('[data-help]').textContent=''
  const raw=ev.target.value.trim(),id=AnalysisMusic.videoId(raw)
  hint.textContent=!raw?'':id?'Identificando a música…':'Cole o endereço completo de um vídeo do YouTube.'
  if(!id)return
  const q=lookup={id,abort:new AbortController(),touched:new Set()}
  const same=all().find(x=>x.links.some(l=>AnalysisMusic.videoId(l.url)===id))
  if(same){
   hint.textContent='Este vídeo já está no repertório.'
   q.same=same.id;saveBtn.disabled=false;saveBtn.textContent='Abrir '+same.t;return
  }
  q.timer=setTimeout(async()=>{
   const saved=state.analysis?.items?.find(x=>x.id===id&&x.title&&x.title!=='Vídeo '+id)
   let data
   try{
    const video=saved?{title:saved.title}:await Cadastro.video(id,q.abort.signal)
    if(!active(q))return
    data=Cadastro.parse(video,all(),categories)
    hint.textContent=''
   }catch{
    if(!active(q))return
    data={t:'',a:'',kara:false,videoTitle:'',channel:''}
    hint.textContent='Não consegui ler o vídeo. Confira o link ou preencha música e artista abaixo.'
   }
   q.data=data;q.kara=data.kara;preview.hidden=false
   for(const k of ['t','a','composer','year'])el(k).value=data[k]||''
   details.open=!data.t||!data.a
   q.extra=!!(data.t&&data.a&&!all().some(x=>Cadastro.key(x.a)===Cadastro.key(data.a)&&Cadastro.key(x.t)===Cadastro.key(data.t)))
   update(q)
   if(!q.extra)return
   try{
    await Cadastro.enrich(data,q.abort.signal,(k,v)=>{
     if(!active(q)||q.touched.has(k)||q.touched.has('t')||q.touched.has('a'))return
     el(k).value=v;update(q)
    })
   }catch{}finally{
    const pending=q.saving;q.saving=false;q.extra=false;update(q)
    if(pending&&active(q))form.requestSubmit()
   }
  },280)
 })
 form.addEventListener('change',ev=>{if(ev.target.name==='genre'&&lookup)update(lookup)})
 el('video').focus({preventScroll:true})
}
function saveImport(form,d){
 const q=lookup
 if(!q||q.id!==AnalysisMusic.videoId(d.video))return
 if(q.same){const id=q.same;cancelLookup();song(id);return}
 if(!q.data||q.saving)return
 const message=s=>form.querySelector('[data-found]').textContent=s
 if(!d.t||!d.a){
  form.querySelector('details').open=true
  message('Informe o título e o artista.');form.elements.namedItem(d.t?'a':'t').focus();return
 }
 if(!q.group){message('Escolha a categoria musical.');form.elements.namedItem('genre').focus();return}
 if(q.extra){
  q.saving=true
  const btn=form.querySelector('.primary');btn.disabled=true;btn.textContent='Salvando…'
  return
 }
 const existing=all().find(x=>Cadastro.key(x.a)===Cadastro.key(d.a)&&Cadastro.key(x.t)===Cadastro.key(d.t))
 if(existing?.id!==q.existing){message('Confira os dados antes de salvar.');return}
 const id=existing?.id||'u'+crypto.randomUUID(),slot=q.kara?2:1
 const url='https://www.youtube.com/watch?v='+q.id
 const era=d.year?(+d.year<1960?eras[1]:'Anos '+Math.floor(Number(d.year)/10)*10):eras[0]
 const entry=existing?{...existing,links:[...existing.links]}:{
  id,t:d.t,a:d.a,g:q.group,sub:'',year:d.year,composer:d.composer,
  era:eras.includes(era)?era:eras[0],level:levels[0],tags:'',version:q.data.videoTitle,key:'',source:'',
  links:actions.map((_,j)=>linkFor(d,j))
 }
 entry.links[slot]={url,status:q.data.videoTitle?'Vídeo do YouTube':'Link informado',date:localDate()}
 const previous=state.edits[id]
 state.edits[id]=entry
 if(!save()){
  if(previous)state.edits[id]=previous;else delete state.edits[id]
  return
 }
 cancelLookup()
 if(page===1||page===2)f={...cleanFilter(),g:entry.g}
 render();song(id)
 toast(existing?'Link atualizado':'Música salva em '+entry.g)
}
function edit(x={}){
 selected=x.id||''
 popup(x.id?'Editar música':'Adicionar música',form('edit',field('t','Música',x.t,'text','required maxlength="150"')+field('a','Artista',x.a,'text','required maxlength="150"')+
 ['g','sub'].map((k,j)=>field(k,j?'Subcategoria':'Categoria musical',x[k],'text','list="d'+k+'" '+(j?'':'required'))+'<datalist id="d'+k+'">'+listOf(k).map(s=>'<option value="'+esc(s)+'"></option>').join('')+'</datalist>').join('')+
 field('composer','Composição',x.composer,'text','maxlength="300"')+field('tags','Etiquetas',x.tags)+sel('era','Época',eras,x.era)+field('year','Ano conhecido',x.year,'number','min="1000" max="2100"')+sel('level','Dificuldade',levels,x.level)+field('version','Versão',x.version)+field('key','Tom da versão',x.key)+
 '<p class="note">Deixe os links em branco para criar pesquisas automáticas. Use endereços HTTPS.</p>'+actions.map((txt,j)=>field('link'+j,txt,x.links?.[j].status.includes('Pesquisa')?'':x.links?.[j].url,'url')).join('')+area('notes','Observações',meta(selected).notes),'Salvar música'))
}
function localDate(){let d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const fmt=s=>s.split('-').reverse().join('/')
let correction=-1
function practice(index=-1){
 correction=index;const old=state.logs[index];if(old)selected=old.id
 let m=meta(selected)
 popup('Registrar prática','<h3>'+esc(old?.title||get(selected).t)+'</h3>'+form('practice',field('date','Data',localDate(),'date','required max="'+localDate()+'"')+field('time','Duração em minutos','','number','min="1" max="1440"')+field('tone','Tom que usei',m.tone)+sel('difficulty','Dificuldade percebida',levels)+sel('comfort','Conforto',['Não informado','Confortável','Parcialmente confortável','Desconfortável'])+sel('rating','Minha avaliação',['Sem nota','1','2','3','4','5'])+area('notes','Anotações da prática','')))
 if(old)for(const el of modal.querySelectorAll('[name]'))if(Object.hasOwn(old,el.name))el.value=old[el.name]
}
function byId(id){return state.logs.find(x=>x.id===id)}
function historyView(){
 let ids=new Set(state.logs.map(x=>x.id)),current=all(),practiced=current.filter(x=>ids.has(x.id)),bands=new Map()
 for(let x of state.logs)bands.set(x.g,(bands.get(x.g)||0)+1)
 main.innerHTML='<h1>Minha Evolução</h1>'+Diary.dashboard()+'<div class="card"><h2><em>'+practiced.length+'</em> músicas praticadas</h2><p>'+(current.length-practiced.length)+' ainda não praticadas</p>'+Array.from(bands,([g,n])=>'<p>'+esc(g)+' · <em>'+n+'</em> práticas</p>').join('')+'</div>'+
 ['Confortáveis','Com dificuldade registrada'].map((title,i)=>'<details><summary>'+title+'</summary>'+practiced.filter(x=>i?['Moderada','Desafiadora'].includes(byId(x.id).difficulty):byId(x.id).comfort==='Confortável').map(x=>button('song:'+x.id,x.t)).join(' ')+'<small>Com base na prática mais recente.</small></details>').join('')+
 '<h2>Karaokê · '+state.logs.length+'</h2>'+state.logs.map((l,i)=>'<div class="card"><small>'+fmt(l.date)+' · '+esc(l.g)+'</small><b>'+esc(l.title)+'</b><p>'+esc(l.artist)+'</p>'+esc([l.time&&l.time+' min',l.tone&&'Tom '+l.tone,l.difficulty,l.comfort,'Avaliação '+l.rating,l.condition].filter(Boolean).join(' · '))+'<p>'+esc(l.notes)+'</p>'+(get(l.id)?button('song:'+l.id,'Abrir ficha'):'')+button('correct:'+i,'Corrigir')+'</div>').join('')+button('go:0','Voltar ao início')
}
const notes=['Dó','Dó♯/Ré♭','Ré','Ré♯/Mi♭','Mi','Fá','Fá♯/Sol♭','Sol','Sol♯/Lá♭','Lá','Lá♯/Si♭','Si'],letters=['C','C♯/D♭','D','D♯/E♭','E','F','F♯/G♭','G','G♯/A♭','A','A♯/B♭','B']
const note=n=>letters[n%12]+(Math.floor(n/12)-1),hz=n=>440*2**((n-69)/12)
const conditions=['Normal e confortável','Cansada','Rouca','Com desconforto']
const warning='<p>Descanse a voz. Evite insistir no canto com rouquidão ou desconforto.</p>'
function voice(){
 selected=''
 let v=state.voice
 main.innerHTML='<h1>Minha Voz</h1>'+Rotina.dashboard()+button('analysis','Análise Musical','primary full am-entry','logo')+'<div class="card">'+button('map','Mapeamento Visual da Voz','primary full','logo')+'<p>Extensão medida · '+esc([v.min,v.max].filter(Boolean).join(' a ')||'A medir')+'</p><p>Tessitura confortável · '+esc([v.low,v.high].filter(Boolean).join(' a ')||'A medir')+'</p>'+button('voiceEdit','Registrar minhas notas','full')+'<p>'+esc(v.notes)+'</p></div><div class="card"><h2>Como está sua voz?</h2>'+conditions.map((s,i)=>button('check:'+i,s,'full')).join('')+'<p class="note">Registro opcional. Sem diagnóstico clínico.</p>'+state.checks.slice(0,7).map((v,i)=>'<small>'+fmt(v.date)+' · '+esc(v.text)+'</small>'+(!i&&v.text!==conditions[0]?warning:'')).join('')+'</div>'
}
const numberNote=s=>{let n=/^([A-G])([#♯b♭]?)([0-8])$/.exec(s||'');return n?(+n[3]+1)*12+'C D EF G A B'.indexOf(n[1])+('♯#'.includes(n[2])&&n[2]?1:n[2]?-1:0):NaN}
function voiceEdit(){let v=state.voice
 popup('Minhas medidas','<p class="note">Use cifra e oitava, como C3 ou F#4. Deixe em branco o que ainda não mediu.</p>'+form('voice',Object.entries({min:'Nota mais grave medida',max:'Nota mais aguda medida',low:'Grave confortável',high:'Agudo confortável',passage:'Passagem vocal conhecida (opcional)'}).map(([k,t])=>field(k,t,v[k])).join('')+area('notes','Resultados e observações',v.notes)))}
let octave=3,refNote=null,stream,ctx,timer,session=0
function stopMic(){
 session++;clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());stream=null
 if(ctx)ctx.close().catch(()=>{});ctx=null
}
function map(){
 popup('Mapeamento Visual da Voz',button('vp:measure','Mapear minha região','primary full')+(selected?'<p>'+esc(get(selected).t)+' · '+esc(meta(selected).pitches||'Sem notas informadas')+'</p>':'')+
 '<div class="heading">'+button('oct:-1','−')+'<strong id="oct"></strong>'+button('oct:1','+')+'</div><div id="keys"></div><div id="reference"></div><p class="note">Linha simples indica extensão. Dupla indica conforto. Tracejado indica nota cadastrada na ficha. Laranja indica referência ou detecção.</p><p class="note">Grave, médio e agudo são relativos às suas medidas. A região média é a parte central do intervalo cadastrado.</p><div id="readout" role="status"></div><div class="actions">'+button('listen','Ativar microfone','primary','mic')+button('stop','Parar')+'</div><small>Use voz isolada. Ruído e harmônicos podem causar erros de oitava. Uma nota não identifica a tonalidade. Áudio processado apenas neste dispositivo.</small>'+(selected?button('song:'+selected,'Voltar à ficha','full'):''))
 draw()
}
function draw(detected){
 let v=state.voice,low=numberNote(v.low),high=numberNote(v.high),min=numberNote(v.min),max=numberNote(v.max)
 let marks=(meta(selected).pitches||'').split(/[ ,]+/).map(numberNote)
 $('#oct').textContent='Oitava '+octave
 let i=0
 $('#keys').innerHTML='<div class="keyboard">'+letters.map((s,k)=>{
 let n=12*(octave+1)+k,black=s.length>1
 let style=black?'left:'+(i*100/7-5)+'%':''
 if(!black)i++
 return '<button data-do="key:'+n+'" aria-label="'+notes[k]+' '+octave+'" style="'+style+'" class="key '+(black?'black ':'')+(n>=min&&n<=max?'range ':'')+(n>=low&&n<=high?'comfy ':'')+(marks.includes(n)?'marked ':'')+(n===(detected??refNote)?'lit':'')+'">'+(black?s.replace('/','<br>'):notes[k]+' '+s+octave)+'</button>'
 }).join('')+'</div>'
 let reg=refNote>=min&&refNote<=max?['grave','médio','agudo'][Math.floor(3*(refNote-min)/(max-min+1))]:''
 $('#reference').textContent=refNote==null?'Toque em uma tecla para definir a referência.':'Referência · '+note(refNote)+' · '+notes[refNote%12]+' · '+hz(refNote).toFixed(1)+' Hz '+reg
}
async function listen(guided=false){
 stopMic();let token=session,el=$('#readout')
 try{
 el.textContent='Aguardando permissão…'
 const audio=new AudioContext();ctx=audio;await audio.resume()
 if(token!==session)return
 const audioOpts=guided?{echoCancellation:{ideal:false},noiseSuppression:{ideal:false},channelCount:{ideal:1}}:true
 let s=await navigator.mediaDevices.getUserMedia({audio:audioOpts})
 if(token!==session){s.getTracks().forEach(t=>t.stop());return}
 stream=s
 let an=audio.createAnalyser();an.fftSize=4096
 audio.createMediaStreamSource(s).connect(an)
 let a=new Float32Array(an.fftSize),recent=[],scan=guided?Rotina.capture():null
 function update(){
 if(token!==session)return
 an.getFloatTimeDomainData(a)
 if(scan){
  const rms=signalLevel(a)
  if(!scan(frequency(a,audio.sampleRate,rms,true),rms))timer=setTimeout(update,80)
  return
 }
 let freq=frequency(a,audio.sampleRate)
 if(freq){
 let value=69+12*Math.log2(freq/440),n=Math.round(value)
 recent.push(value);if(recent.length>5)recent.shift()
 octave=Math.floor(n/12)-1
 draw(n)
 el.textContent=note(n)+' · '+freq.toFixed(1)+' Hz · '+(recent.length<5?'Medindo':Math.max(...recent)-Math.min(...recent)<.3?'Estável':'Variando')+(refNote===null?'':' · '+Math.round((value-refNote)*100)+' cents em relação à referência')
 }else{recent=[];el.textContent='Aguardando nota nítida…';draw()}
 timer=setTimeout(update,140)
 }
 update()
 }catch(err){
  if(token!==session)return
  stopMic()
  el.textContent=err.name==='NotAllowedError'?'Permissão negada. Libere o microfone nas permissões do site.':err.name==='NotReadableError'?'Microfone ocupado. Feche outros apps de áudio e tente de novo.':'Microfone indisponível. Verifique a permissão e a conexão HTTPS.'
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ctx){stopMic();if($('#readout'))$('#readout').textContent='Captura interrompida.'}})
window.addEventListener('pagehide',stopMic)
function settings(){
 let themes=['Escuro Suave','Conforto Visual','Claro Suave'],sizes=['Normal','Grande','Extragrande']
 popup('Preferências e backup',form('settings',sel('theme','Tema',themes,themes[['escuro','areia','claro'].indexOf(state.theme)])+sel('size','Tamanho da fonte',sizes,sizes[state.size])+sel('reduce','Reduzir movimento',['Não','Sim'],state.reduce?'Sim':'Não'),'Aplicar')+
 '<h3>Dados neste aparelho</h3><p>Sem sincronização automática. Limpar o navegador ou reinstalar pode apagar seu histórico e suas edições. Exporte um backup para restaurá-los.</p>'+button('backup','Exportar backup JSON','full')+'<label>Importar backup JSON<input id="restore" type="file" accept=".json,application/json"></label><p class="note">No Chrome para Android, abra o menu ⋮ e escolha Adicionar à tela inicial ou Instalar aplicativo. O catálogo fica disponível offline após a primeira sincronização. Os links externos precisam de internet.</p>'+button('go:5','Minha Evolução','full'))
}
const validId=s=>typeof s==='string'&&/^(m\d{3,}|u[a-f0-9-]{36})$/.test(s)
function validate(s){
 if(!s||s.v!==1||!['claro','escuro','areia'].includes(s.theme)||![0,1,2].includes(s.size)||typeof s.reduce!=='boolean')throw Error()
 for(let obj of [s.edits,s.meta,s.voice])if(!obj||obj.constructor!==Object)throw Error()
 let strings=o=>Object.values(o).every(v=>typeof v==='string')
 if(!strings(s.voice)||![s.logs,s.deleted,s.checks].every(Array.isArray))throw Error()
 for(let [k,x] of Object.entries(s.edits)){
 if(!validId(k)||k!==x.id||!x.a.trim()||!x.t.trim()||!x.g.trim()||!levels.includes(x.level)||!eras.includes(x.era)||!Array.isArray(x.links)||x.links.length!==3||x.links.some(l=>!external(l.url)||typeof l.status!=='string')||(x.source&&!external(x.source))||typeof x.sub!=='string')throw Error()
 }
 if(new Set(s.deleted).size!==s.deleted.length||!s.deleted.every(validId)||!Object.keys(s.meta).every(validId)||!Object.values(s.meta).every(v=>v&&typeof v==='object'&&(!v.pitches||typeof v.pitches==='string')))throw Error()
 if(s.voiceMaps!==undefined&&(!Array.isArray(s.voiceMaps)||s.voiceMaps.some(x=>!x||!strings(x))))throw Error()
 if(s.studyStars!==undefined&&(!Array.isArray(s.studyStars)||s.studyStars.some(k=>typeof k!=='string')))throw Error()
 if(s.activities!==undefined)Diary.validate(s.activities)
 if(s.vocalPlan)s.vocalPlan=Rotina.validate(s.vocalPlan)
 if(s.analysis!==undefined)s.analysis=AnalysisMusic.validate(s.analysis)
 if(!s.logs.every(l=>validId(l.id)&&strings(l)&&/^\d{4}-\d{2}-\d{2}$/.test(l.date))||!s.checks.every(c=>conditions.includes(c.text)&&typeof c.date==='string'))throw Error()
 let titles=new Set()
 for(let x of [...base.map(b=>s.edits[b.id]||b),...Object.values(s.edits).filter(x=>x.id.startsWith('u'))]){
 if(s.deleted.includes(x.id))continue
 let t=norm(x.t)+'|'+norm(x.a);if(titles.has(t))throw Error();titles.add(t)
 }
 return s
}
modal.onchange=async e=>{
 if(e.target.id!=='restore'||!e.target.files.length)return
 try{
 let file=e.target.files[0];if(file.size>10000000)throw Error()
 let data=validate(JSON.parse(await file.text()))
 if(confirm('Substituir seus dados locais pelo backup selecionado?')){
 localStorage.setItem(key,JSON.stringify(data));state=data;blocked=false;go(0);toast('Backup restaurado')
 }
 }catch{alert('Backup inválido ou sem espaço. Os dados foram mantidos.')}
}
modal.onsubmit=e=>{
 e.preventDefault()
 let d=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()])),kind=e.target.dataset.kind
 let id=selected,m=meta(id)
 if(kind==='diary')return Diary.submit(d)
 if(kind==='profile'||kind==='plan')return Rotina.submit(kind,d)
 if(kind==='import')return saveImport(e.target,d)
 if(kind==='settings'){
 state.theme={'Escuro Suave':'escuro','Conforto Visual':'areia','Claro Suave':'claro'}[d.theme];state.size=['Normal','Grande','Extragrande'].indexOf(d.size);if(state.reduce!==(d.reduce==='Sim')){paused=false;manualPlay=false};state.reduce=d.reduce==='Sim'
 }else if(kind==='edit'){
 if(!d.a||!d.t||!d.g)return alert('Preencha título, artista e categoria.')
 if(all().some(x=>x.id!==id&&norm(x.a)===norm(d.a)&&norm(x.t)===norm(d.t)))return alert('Música já cadastrada para este artista.')
 let old=get(id),same=old&&old.a===d.a&&old.t===d.t
 let links=actions.map((_,j)=>{
 let url=d['link'+j];delete d['link'+j]
 if(!url)return linkFor(d,j)
 if(old&&url===old.links[j].url)return old.links[j]
 return {url,status:'Pendente de verificação'}
 })
 if(links.some(l=>!external(l.url)))return alert('Utilize links HTTPS válidos.')
 if(!id)id='u'+crypto.randomUUID()
 state.meta[id]={...m,notes:d.notes};delete d.notes
 state.edits[id]={...d,id,links,source:same?old.source:''}
 }else if(kind==='personal'){
 if(d.pitches&&d.pitches.split(/[ ,]+/).some(n=>isNaN(numberNote(n))))return alert('Use cifras com oitava separadas por espaço.')
 state.meta[id]={...m,...d}
 }else if(kind==='practice'){
 let x=get(id)
 let condition=state.checks.find(c=>c.date===d.date)?.text||''
 if(correction>=0){let row=state.logs[correction];condition=row.date===d.date?row.condition||'':condition;Object.assign(row,d,{condition});correction=-1}
 else state.logs.unshift({...d,id,title:x.t,artist:x.a,g:x.g,condition})
 state.logs.sort((a,b)=>b.date.localeCompare(a.date))
 if(x&&d.tone&&d.comfort==='Confortável')state.meta[id]={...m,tone:d.tone}
 }else if(kind==='voice'){
 let a=['min','max','low','high'].map(k=>numberNote(d[k]))
 if(d.passage&&isNaN(numberNote(d.passage))||['min','max','low','high'].some((k,i)=>d[k]&&isNaN(a[i]))||a[0]>a[1]||a[2]>a[3]||a[2]<a[0]||a[3]>a[1]||a[3]<a[0]||a[2]>a[1])return alert('Confira as notas e os limites da extensão e do conforto.')
 if((d.low!==state.voice.low||d.high!==state.voice.high)&&d.low&&d.high)(state.voiceMaps??=[]).unshift({date:localDate(),low:d.low,high:d.high,source:'Notas informadas'})
 state.voice={...state.voice,...d}
 }
 save();render()
 if(['edit','personal'].includes(kind))song(id)
 else {modal.close();toast('Dados atualizados')}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(!b)return
 let [cmd,...args]=b.dataset.do.split(':'),arg=args.join(':')
 switch(cmd){
 case 'theme':
  state.theme=state.theme==='escuro'?'claro':'escuro'
  save();theme()
  b.outerHTML=switchIcon()
  $('.mode').focus({preventScroll:true})
  break
 case 'spin':
  manualPlay=b.classList.contains('paused')
  paused=!manualPlay
  setSpin();break
 case 'back':back();break
 case 'up':up();break
 case 'picker':picker();break
 case 'quickMore':quick.limit+=24;quickResults();break
 case 'onlyFav':quick.status=quick.status==='Todas'?'Favoritas':'Todas';b.setAttribute('aria-pressed',quick.status==='Favoritas');quick.limit=24;quickResults();break
 case 'resetPicker':quick={...cleanFilter(),scroll:0};picker(true);break
 case 'pickRandom':{
  const a=matchesFor(quick,1);if(a.length)song(a[Math.floor(Math.random()*a.length)].id)
  break}
 case 'go':if(+arg!==page||page===7)go(+arg);break
 case 'cat':go(1,{g:arg});break
 case 'settings':settings();break
 case 'add':quickAdd();break
 case 'manualAdd':cancelLookup();edit();break
 case 'edit':edit(get(selected));break
 case 'close':modal.close();break
 case 'song':song(arg);break
 case 'analysis':AnalysisMusic.pick(null);go(6);break
 case 'prepSong':AnalysisMusic.saved(arg,'train');go(6);break
 case 'analyzeFav':case 'analysisSong':{const x=get(arg||selected);if(x){AnalysisMusic.pick(x);go(6)}break}
 case 'clear':f=cleanFilter();{let open=$('#stars').open,q=$('#favQuery').value;catalog();$('#stars').open=open;$('#favQuery').value=q;favorites()} window.scrollTo(0,0);break
 case 'more':f.limit+=24;results();break
 case 'random':{
 let a=page===0?all():filtered();if(a.length>1)a=a.filter(x=>x.id!==selected)
 if(a.length)song(a[Math.floor(Math.random()*a.length)].id);else toast('Nenhuma música nesta seleção.')
 break}
 case 'fav':state.meta[arg]={...meta(arg),fav:!meta(arg).fav};save();if(page===0)home();else if(page<=3)results();if(modal.open&&lastPanel==='song')song(arg);break
 case 'correct':practice(+arg);break
 case 'diary':Diary.action(arg);break
 case 'practice':practice();break
 case 'personal':popup('Meu tom e notas',form('personal',field('tone','Tom confortável',meta(selected).tone)+field('pitches','Minhas notas no teclado, como F3 G3',meta(selected).pitches)+area('notes','Observações',meta(selected).notes)));break
 case 'delete':if(confirm('Excluir esta música do catálogo? As práticas serão mantidas no histórico.')){state.deleted.push(selected);save();modal.close();render()}break
 case 'check':state.checks.unshift({date:localDate(),text:conditions[+arg]});save();voice();if(+arg)popup('Condição registrada',warning);break
 case 'vp':Rotina.action(arg);break
 case 'map':refNote=null;octave=3;map();break
 case 'voiceEdit':voiceEdit();break
 case 'oct':octave=Math.max(0,Math.min(8,octave+Number(arg)));draw();break
 case 'key':refNote=+arg;draw();break
 case 'listen':listen();break
 case 'stop':stopMic();draw();$('#readout').textContent='Captura encerrada.';break
 case 'backup':{
 let link=document.createElement('a');link.download='repertorio-'+localDate()+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);break}
 }
})
async function boot(){
 theme()
 try{
 base=(await Promise.all([1,2,3,4,5].map(async n=>(await fetch('./catalogo/'+n+'.json')).json()))).flat()
 if(!base.length)throw Error()
 try{validate(state)}catch{state=structuredClone(defaults);blocked=true}
 render();if(blocked)alert('Armazenamento indisponível ou inválido. Use um backup válido para restaurar.')
 if(!AnalysisMusic.returning&&location.hash==='#treinos'){history.replaceState(null,'',location.pathname);go(7)}else if(!AnalysisMusic.returning&&location.hash==='#minha-voz'){history.replaceState(null,'',location.pathname);go(4)}else if(AnalysisMusic.returning||AnalysisMusic.shortcut(location.hash)){
  if(location.hash)history.replaceState(null,'',location.pathname)
  go(6)
  if(AnalysisMusic.returning)AnalysisMusic.finishLogin()
 }
 if('serviceWorker' in navigator){
  if(navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{
   toast('Atualização pronta. Reabra o aplicativo para usar a nova versão.')
  },{once:true})
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>toast('Cache offline indisponível.'))
 }
 }catch{main.innerHTML='<p>Não foi possível abrir o catálogo. Confira a conexão e recarregue a página.</p>'}
}
boot()

