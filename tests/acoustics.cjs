// Estímulos de laboratório. Nenhum trecho do repertório.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const dsp={self:{},Float32Array,Float64Array,Math}
vm.runInNewContext(fs.readFileSync('acoustics.js','utf8'),dsp)
const sr=12000,hz=n=>440*2**((n-69)/12)
function vowel(notes,duration=.8,bright=false){
 const n=Math.round(duration*sr)
 return Float32Array.from({length:n*notes.length},(_,i)=>{
  const j=i%n,t=j/sr,w=2*Math.PI*hz(notes[Math.floor(i/n)])*(t+.00025*Math.sin(30*t))
  return .16*Math.min(1,j/210,(n-j)/210)*(Math.sin(w)+(bright?.55:1.4)*Math.sin(2*w)+.32*Math.sin(3*w)+.12*Math.sin(5*w))
 })
}
let maxError=0
for(const f of [65.406,82.407,110,130.813,138.591,174.614,220,261.626,329.628,440,523.251,659.255,880,987.767]){
 const a=Float32Array.from({length:960},(_,i)=>.3*Math.sin(2*Math.PI*f*i/sr))
 const result=dsp.f0(a,0,new Float64Array(205))
 const err=Math.abs(1200*Math.log2(result/f))
 assert.ok(err<9, [f,result,err].join(' '))
 maxError=Math.max(err,maxError)
}
console.log('14 frequências, desvio máximo',maxError.toFixed(2),'cents')
for(const [l,notes,bright,lo,hi] of [['grave',[40,45,52,47,40],false,'E2','E3'],['aguda',[60,64,67,72,76],true,'C4','E5'],['média',[49,52,56,61,69],false,'C#3','A4']]){
 const a=vowel(notes,1.4,bright),x=dsp.voice(a)
 console.log(l,x.low,x.high,x.stats)
 assert.equal(x.low,lo);assert.equal(x.high,hi);assert.equal(x.stats.intervals,4);assert.equal(x.stats.held,5)
 assert.equal(x.stats.span,Math.max(...notes)-Math.min(...notes));assert.deepEqual(dsp.voice(a),x)
}
const duet=vowel([48,50,52,53,55,57,59]),other=vowel([63,67,71,72,74,69,62],.8,true)
const mixed=duet.map((x,i)=>x+other[i])
function asMix(pcm){let out;dsp.self.postMessage=r=>out=r;dsp.self.onmessage({data:{pcm,rate:sr,solo:false}});return out}
assert.equal(asMix(mixed).low,undefined);assert.ok(dsp.voice(mixed).warning)
assert.ok(dsp.voice(new Float32Array(sr*4)).warning)
assert.ok(dsp.voice(vowel([48],.3)).warning)
assert.equal(dsp.harmony(vowel([52],10)).key,'')
// Acordes básicos, sem linha vocal. As tônicas e terças são definidas na síntese.
function chords(root,minor){
 const t=minor?3:4,seq=[[0,t,7],[5,5+t,12],[7,11,14],[0,t,7]]
 const n=sr*3
 return Float32Array.from({length:4*n},(_,i)=>seq[Math.floor(i/n)].reduce((p,d,k)=>p+[.2,.13,.12][k]*Math.sin(2*Math.PI*hz(root+d)*i/sr),0))
}
for(const [r,m,key] of [[48,false,'C major'],[54,true,'F# minor'],[55,false,'G major'],[57,true,'A minor']]){
 const a=chords(r,m),res=asMix(a)
 console.log(key,res.key)
 assert.equal(res.key,key);assert.deepEqual(asMix(a),res)
}
const change=Float32Array.from([...chords(48,false),...chords(54,true)])
assert.equal(asMix(change).key,'')
console.log('OK · misturas, duas vozes sintéticas, silêncio, ambiguidade e repetição')

// Uma pequena oscilação na fronteira de arredondamento não forma um intervalo.
const drift=Float32Array.from({length:sr*5},(_,i)=>.24*Math.sin(2*Math.PI*hz(i<sr*2.5?60.4:60.6)*i/sr))
assert.equal(dsp.voice(drift).stats.intervals,0)
assert.equal(dsp.voice(drift).stats.enough,false)
assert.equal(dsp.voice(vowel([51,52,53,54],1.4)).stats.intervals,3)
console.log('OK · oscilação curta entre notas arredondadas e semitons distintos')
