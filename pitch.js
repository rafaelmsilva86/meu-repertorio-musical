// Correlação normalizada com interpolação do pico. Voz isolada.
function frequency(a, rate) {
 let rms=0
 for(let v of a)rms+=v*v
 if(Math.sqrt(rms/a.length)<0.012)return 0
 let r=[1], end=Math.min(a.length>>1,Math.ceil(rate/60)), length=a.length-end
 for(let lag=1;lag<=end;lag++){
   let xy=0,ss=0
   for(let i=0;i<length;i++){let x=a[i],y=a[i+lag];xy+=x*y;ss+=x*x+y*y}
   r.push(2*xy/(ss||1))
   let [l,m,h]=[r[lag-2],r[lag-1],r[lag]]
   if(lag>rate/1100 && m>.85 && l<m && h<=m)return rate/(lag-1+.5*(l-h)/(l-2*m+h))
 }
 return 0
}
