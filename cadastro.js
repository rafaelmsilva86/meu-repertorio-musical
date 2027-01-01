'use strict'
// Somente metadados públicos. Não carrega o vídeo nem usa a cota de análise.
window.Cadastro=(()=>{
 const text=x=>typeof x==='string'?x.trim().replace(/\s+/g,' ').slice(0,180):''
 const key=x=>text(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/\s*&\s*/g,' e ').replace(/[^a-z0-9]+/g,' ').trim()
 const years=y=>/^(19|20)\d{2}$/.test(String(y))&&Number(y)<=new Date().getFullYear()?String(y):''
 const channel=x=>text(x).replace(/\s*(?:-\s*Topic|\boficial\b|\bofficial\b)\s*$/i,'').trim()
 const singalong=x=>/\b(karaoke|karaokeando|play ?back|instrumental|sem voz|versao para cantar)\b/.test(key(x))
 function tidy(s){
  return text(s).replace(/\s*[[(](?:[^\])]*?\b(?:oficial|official|karaok[eê]|playback|ao vivo|lyrics?|videoclipe|clipe|com letra|remaster(?:ed)?|ac[uú]stico|dvd|hd|4k)(?=\s|[\])]|$)[^\])]*?)[\])]/gi,' ')
   .replace(/\s*#\S+/g,' ').replace(/^(?:karaok[eê]|playback|instrumental)\s*(?:com letra\s*)?[:|–—-]*\s*/i,'')
   .replace(/\s+(?:karaok[eê]|playback|clipe oficial|official video|ao vivo|com letra|lyric video)$/i,'')
   .replace(/\s+/g,' ').trim().slice(0,150)
 }
 function genre(a,raw,list,groups){
  const credits=key(a),title=key(raw)
  const match=list.filter(x=>{
   const artist=key(x.a)
   return artist&&(artist===credits||artist.length>=5&&(' '+credits+' ').includes(' '+artist+' '))
  })
  const exact=match.filter(x=>key(x.a)===credits)
  const genres=[...new Set((exact.length?exact:match).map(x=>x.g))]
  if(genres.length===1)return genres[0]
  const types=[/\b(pagode|samba)\b/,/\b(forro|piseiro|pisadinha)\b/,/\b(arrocha|brega)\b/,/\b(sertanejo|sertaneja|modao)\b/,/\bmpb\b/,/\b(rock nacional|pop nacional)\b/,/\b(rock internacional|pop internacional)\b/,/\b(hits e festa|carnaval|axe)\b/]
  return groups[types.findIndex(re=>re.test(title))]||''
 }
 function parse(meta,list,groups){
  const raw=text(meta.title),by=channel(meta.author_name),kara=singalong(raw)||singalong(by)
  const known=new Set(list.map(x=>key(x.a)))
  const parts=raw.split(/\s+[-–—|•]\s+|\s*\|\s*/).map(tidy)
   .filter(s=>s&&!/^(?:dvd|videoclipe|karaoke|playback|clipe oficial|official video|audio oficial|letra|ao vivo|lyrics|4k|hd)\b/.test(key(s)))
  let t=parts[0]||tidy(raw),a=''
  const author=by&&!singalong(by)&&!/\b(records|music|musica|producoes|gravadora|canal|letras|vevo|tv|entretenimento)\b/.test(key(by))?by:''
  const isArtist=s=>known.has(key(s))||key(s)===key(author)
  if(parts.length>1){
   const [first,second]=parts
   if(isArtist(second)&&!isArtist(first)){a=second;t=first}
   else if(author&&!isArtist(first)&&!key(first).includes(key(author))&&key(second).includes(key(author))){a=second;t=first}
   else if(author&&!isArtist(first)&&!key(first).includes(key(author))&&/\b(album|vol|tour|projeto|ep|show)\b/.test(key(second)))a=author
   else {a=first;t=second}
  }else{
   const suffix=t.match(/^(.+?)\s*\(([^()]+)\)$/)
   if(suffix&&(isArtist(suffix[2])||kara)){t=tidy(suffix[1]);a=tidy(suffix[2])}
   else a=author
  }
  if(!a&&author)a=author
  if(key(a)===key(t))a=''
  const credit=raw.match(/\b(?:compositor(?:es)?|composiç[aã]o|autor(?:es)?)\s*:\s*([^|()[\]]+)/i)
  const dated=raw.match(/\b(?:lançamento|lançada em|lançado em|released)\s*[:\-]?\s*((?:19|20)\d{2})\b/i)
  return {a,t,g:genre(a,raw,list,groups),kara,composer:text(credit?.[1]),year:years(dated?.[1]),videoTitle:raw,channel:by}
 }
 async function json(url,signal,ms){
  const abort=new AbortController(),cancel=()=>abort.abort()
  if(signal.aborted)throw Error()
  signal.addEventListener('abort',cancel,{once:true})
  const timer=setTimeout(cancel,ms)
  try{
   const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal})
   if(!res.ok)throw Error()
   return await res.json()
  }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
 }
 async function video(id,signal){
  if(!/^[a-zA-Z0-9_-]{11}$/.test(id))throw Error()
  const url=encodeURIComponent('https://www.youtube.com/watch?v='+id)
  const meta=await json('https://www.youtube.com/oembed?format=json&url='+url,signal,6000)
  if(!text(meta.title))throw Error()
  return meta
 }
 let last=0
 async function music(path,signal){
  const wait=last+1100-Date.now()
  if(wait>0)await new Promise(resolve=>setTimeout(resolve,wait))
  if(signal.aborted||Date.now()-last<1000)throw Error()
  last=Date.now()
  return json('https://musicbrainz.org/ws/2/recording/'+path+'&fmt=json',signal,3200)
 }
 function candidate(d,results){
  const matches=(results.recordings||[]).filter(x=>{
   const artists=(x['artist-credit']||[]).map(c=>c.name||c.artist?.name||'').join(' e ')
   return key(tidy(x.title))===key(d.t)&&key(artists)===key(d.a)&&!singalong(x.title)
  })
  const dates=[...new Set(matches.map(x=>years(x['first-release-date']?.slice(0,4))).filter(Boolean))]
  return {year:dates.length===1?dates[0]:'',id:matches.length===1?matches[0].id:''}
 }
 function authors(recording){
  const names=[]
  for(const rel of recording.relations||[]){
   if(rel.type!=='performance'||!rel.work)continue
   for(const r of rel.work.relations||[]){
    if(['composer','lyricist','writer'].includes(r.type)&&text(r.artist?.name))names.push(text(r.artist.name))
   }
  }
  return [...new Set(names)].join(', ').slice(0,300)
 }
 async function enrich(d,signal,update){
  if(!key(d.a)||!key(d.t)||d.year&&d.composer)return
  const query='recording:"'+key(d.t)+'" AND artist:"'+key(d.a)+'"'
  const result=await music('?limit=10&query='+encodeURIComponent(query),signal)
  const match=candidate(d,result)
  if(!d.year&&match.year)update('year',match.year)
  if(!d.composer&&/^[a-f0-9-]{36}$/i.test(match.id)){
   const rec=await music(match.id+'?inc=work-rels+work-level-rels+artist-rels',signal)
   const value=authors(rec)
   if(value)update('composer',value)
  }
 }
 return {parse,video,enrich,genre,key,candidate,authors}
})()
