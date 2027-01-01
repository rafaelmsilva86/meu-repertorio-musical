'use strict';
// A chave privada não é exportável. O backup do repertório não contém acesso.
window.AccessDevice=(()=>{
 const marker='repertorio.device.v1';
 const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
 const known=()=>{try{return !!localStorage.getItem(marker)}catch{return false}};
 function db(action,value){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('repertorio.device.v1',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('keys');
   req.onerror=req.onblocked=()=>reject(Error('Armazenamento indisponível.'));
   req.onsuccess=()=>{
    const conn=req.result;
    try{
     const tx=conn.transaction('keys',action==='get'?'readonly':'readwrite'),store=tx.objectStore('keys');
     const op=action==='put'?store.put(value,'device'):store[action]('device');
     tx.oncomplete=()=>resolve(op.result);tx.onabort=tx.onerror=()=>reject(Error('Falha ao acessar o aparelho.'));
    }catch(e){reject(e)}finally{conn.close()}
   };
  });
 }
 async function forget(){localStorage.removeItem(marker);try{await db('delete')}catch{}}
 async function remember(post,session){
  if(known()||!window.indexedDB||!crypto.subtle)return;
  const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
  const pub=hex(await crypto.subtle.exportKey('raw',pair.publicKey));
  const {cert}=await post({action:'remember',pub},session);
  if(!/^[a-f0-9]{64}$/.test(cert||''))return;
  await db('put',{privateKey:pair.privateKey,pub,cert});
  localStorage.setItem(marker,cert);
 }
 async function renew(post){
  if(!known())return '';
  const d=await db('get');
  if(!d||d.cert!==localStorage.getItem(marker)){await forget();return ''}
  const at=Date.now(),data=new TextEncoder().encode('repertorio:renew:'+d.cert+':'+at);
  const proof=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},d.privateKey,data));
  const result=await post({action:'renew',pub:d.pub,cert:d.cert,at,proof});
  if(!result.session)await forget();
  return result.session||'';
 }
 return {remember,known,renew,forget};
})();
