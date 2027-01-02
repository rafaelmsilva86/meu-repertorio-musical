'use strict';
// Worker local, PCM mono a 12 kHz. Nenhum áudio ou sequência de notas é persistido.
const rate=12000,hop=240,win=960;
const pitchNames=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const label=n=>pitchNames[n%12]+(Math.floor(n/12)-1);
const midi=f=>69+12*Math.log2(f/440);
const round=n=>Math.round(n*100)/100;
const sum=a=>a.reduce((s,x)=>s+x,0);
const bins=()=>new Float64Array(12);
const ordered=a=>[...a].sort((a,b)=>a-b);
const quantile=(a,p)=>a[Math.floor((a.length-1)*p)];
// YIN (de Cheveigné e Kawahara, 2002). Diferença cumulativa normalizada,
// primeiro mínimo periódico, interpolação parabólica. Rejeita trechos ambíguos.
function f0(a,pos,d){
 const end=204,size=win-end;
 let cumulative=0,best=0;
 for(let k=1;k<=end;k++){
  let v=0;
  for(let j=pos;j<pos+size;j++){const u=a[j]-a[j+k];v+=u*u}
  cumulative+=v;d[k]=cumulative?v*k/cumulative:1;
  const i=k-1;
  if(i>=11&&d[i]<.12&&d[i]<d[i-1]&&d[i]<=d[k]){
   if(!best)best=i;
   else if(d[i]<d[best]*.25&&d[best]>.035&&Math.abs(i-2*best)<=2)best=i;
   if(d[best]<.01)break;
  }
  if(best&&i>best*2+2)break;
 }
 if(!best)return null;
 const l=d[best-1],m=d[best],r=d[best+1];
 const hz=rate/(best+.5*(l-r)/(l-2*m+r));
 return hz>=60&&hz<=1050?hz:null;
}
function voice(a){
 const rms=[],delta=new Float64Array(205);
 for(let i=0;i+win<=a.length;i+=hop){
  let v=0;for(let j=i;j<i+win;j++)v+=a[j]*a[j];
  rms.push(Math.sqrt(v/win));
 }
 const floor=Math.max(.001,(quantile(ordered(rms),.95)||0)*.045);
 let active=0;
 const track=rms.map((v,i)=>{
  if(v<floor)return null;
  active++;
  const f=f0(a,i*hop,delta);return f?midi(f):null;
 });
 // A mediana reduz erros isolados. Não liga sons através de pausas.
 const filtered=track.map((v,i)=>{
  if(v===null)return null;
  const x=ordered(track.slice(Math.max(0,i-2),i+3).filter(t=>t!==null));
  return x.length>=3?x[x.length>>1]:null;
 });
 const runs=[];
 for(let i=0;i<filtered.length;i++){
  const p=filtered[i];if(p===null)continue;
  const prev=runs.at(-1);
  if(prev&&i-prev.end<=2&&Math.abs(p-prev.n)<.68){prev.val.push(p);prev.end=i}
  else runs.push({start:i,end:i,n:Math.round(p),val:[p]});
 }
 const candidates=runs.filter(r=>{
  const v=ordered(r.val);
  r.pitch=quantile(v,.5);r.n=Math.round(r.pitch);
  return v.length>=6&&quantile(v,.9)-quantile(v,.1)<.86;
 });
 // Evita converter oscilações na fronteira do arredondamento em saltos.
 // Mantém pausas e compara as frequências antes de quantizar as notas.
 const stable=[];
 for(const r of candidates){
  const last=stable.at(-1);
  if(last&&r.start-last.end<=3&&Math.abs(last.pitch-r.pitch)<.5){
   last.end=r.end;last.val.push(...r.val);
   last.pitch=quantile(ordered(last.val),.5);last.n=Math.round(last.pitch);
  }else stable.push(r);
 }
 const counts=new Map();
 for(const r of stable)counts.set(r.n,(counts.get(r.n)||0)+r.val.length);
 const usable=stable.filter(r=>counts.get(r.n)>=10);
 const total=sum(usable.map(r=>r.val.length));
 if(total<100||total*3<active*2)return {warning:'Pouco som periódico estável. Use uma faixa de voz isolada, sem base ou segunda voz.'};
 const histogram=[...counts].filter(([,n])=>n>=10).sort((a,b)=>a[0]-b[0]);
 const notes=histogram.map(([n])=>n);
 const at=p=>{let t=0;for(const [n,w] of histogram)if((t+=w)>=total*p)return n};
 const center=histogram.reduce((a,b)=>a[1]>=b[1]?a:b)[0];
 let jumps=0,largest=0,held=0,longest=0,intervals=0;
 const sizes=new Map(),sections=[];
 for(let i=0;i<usable.length;i++){
  const r=usable[i],prev=usable[i-1],seconds=r.val.length*.02;
  longest=Math.max(seconds,longest);
  if(seconds>=1.2){
   held++;sections.push({start:Math.floor(r.start*.02),end:Math.ceil((r.end+1)*.02),focus:'Sustentação de cerca de '+round(seconds)+' s',cue:'sustain'});
  }
  if(!prev||r.start-prev.end>15||prev.n===r.n)continue;
  const gap=Math.round(Math.abs(prev.pitch-r.pitch));
  if(!gap)continue;
  intervals++;sizes.set(gap,(sizes.get(gap)||0)+1);
  largest=Math.max(largest,gap);
  if(gap>=5){
   jumps++;sections.push({start:Math.floor(prev.start*.02),end:Math.ceil((r.end+1)*.02),focus:'Salto de '+gap+' semitons',cue:'transition'});
  }
 }
 const span=notes.at(-1)-notes[0];
 const demands=[...(held?['sustain']:[]),...(jumps?['transition']:[]),...(span>=9?['range']:[])];
 const enough=total>=200&&intervals>=3&&notes.length>=3;
 return {low:label(notes[0]),high:label(notes.at(-1)),center:label(center),tessituraLow:label(at(.1)),tessituraHigh:label(at(.9)),
  distribution:histogram.map(([n,w])=>({pitch:label(n),weight:round(w*.02)})),
  sections:sections.slice(0,5),demands,
  stats:{voiced:round(total*.02),held,longest:round(longest),intervals,jumps,largest,span,enough,
   sizes:[...sizes].sort((a,b)=>a[0]-b[0]).map(([gap,n])=>gap+' st × '+n).join(' · ')}};
}
// Espectro de Hann e picos interpolados. Agrupa alturas por classe, sem oitava.
function chroma(a,start){
 const n=4096,re=new Float64Array(n),im=new Float64Array(n);
 let power=0;
 for(let i=0,j=0;i<n;i++){
  const v=a[start+i]*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));
  re[j]=v;power+=v*v;
  let b=n>>1;while(j&b){j^=b;b>>=1}j^=b;
 }
 if(power/n<1e-7)return null;
 for(let size=2;size<=n;size*=2){
  const angle=-2*Math.PI/size,cr=Math.cos(angle),ci=Math.sin(angle);
  for(let i=0;i<n;i+=size){
   let u=1,v=0;
   for(let j=i;j<i+size/2;j++){
    const k=j+size/2,x=u*re[k]-v*im[k],y=v*re[k]+u*im[k];
    re[k]=re[j]-x;im[k]=im[j]-y;re[j]+=x;im[j]+=y;
    const z=u*cr-v*ci;v=u*ci+v*cr;u=z;
   }
  }
 }
 const mag=new Float64Array(520),peaks=[];
 for(let i=1;i<mag.length;i++)mag[i]=Math.hypot(re[i],im[i]);
 for(let i=24;i<mag.length-1;i++){
  const l=mag[i-1],m=mag[i],r=mag[i+1];if(m<=l||m<=r)continue;
  const f=(i+.5*(l-r)/(l-2*m+r))*rate/n,p=midi(f);
  if(Math.abs(p-Math.round(p))<.39)peaks.push([Math.round(p)%12,m]);
 }
 peaks.sort((a,b)=>b[1]-a[1]);const z=bins();
 for(const [k,w] of peaks.slice(0,8))if(w>=peaks[0][1]*.13)z[k]+=Math.sqrt(w);
 const total=sum(z);return total?z.map(x=>x/total):null;
}
// Correlação com os perfis tonais de Krumhansl e Kessler, 24 hipóteses.
const profiles=[[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],
 [6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]];
function rank(frames){
 if(frames.length<28)return '';
 const x=bins();for(const f of frames)for(let i=0;i<12;i++)x[i]+=f[i]/frames.length;
 if(x.filter(v=>v>.036).length<5)return '';
 const scores=[];
 for(const [mode,profile] of profiles.entries()){
  const avg=sum(profile)/12;
  for(let root=0;root<12;root++){
   let dot=0,u=0,v=0;
   for(let i=0;i<12;i++){
    const a=x[(root+i)%12]-1/12,b=profile[i]-avg;
    dot+=a*b;u+=a*a;v+=b*b;
   }
   scores.push({key:pitchNames[root]+(mode?' minor':' major'),value:dot/Math.sqrt(u*v||1)});
  }
 }
 scores.sort((a,b)=>b.value-a.value);
 return scores[0].value>=.67&&scores[0].value-scores[1].value>=.09?scores[0].key:'';
}
function harmony(a){
 const frames=[];
 for(let i=0;i+4096<=a.length;i+=3000){const v=chroma(a,i);if(v)frames.push(v)}
 const keys=new Set();
 for(let i=0;i+40<=frames.length;i+=20){
  const k=rank(frames.slice(i,i+40));if(k)keys.add(k);
 }
 const whole=rank(frames);if(whole)keys.add(whole);
 if(keys.size>1)return {key:'',tonal:'Centros tonais divergentes entre trechos. Pode haver modulação ou ambiguidade.'};
 return {key:whole,tonal:whole?'Tonalidade provável da mistura ou base instrumental.':'Sem centro tonal predominante com evidência suficiente.'};
}
self.onmessage=({data})=>{
 try{
  if(!(data.pcm instanceof Float32Array)||data.rate!==rate||data.pcm.length>rate*360)throw Error();
  self.postMessage(data.solo?voice(data.pcm):harmony(data.pcm));
 }catch{self.postMessage({error:'Não foi possível processar o áudio.'})}
};
