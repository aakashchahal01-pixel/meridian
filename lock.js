// The plan is stored locked. The code is typed once; after that this phone keeps the key, never the code.
const Lock=(()=>{
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const file=()=>fetch('plan.json').then(r=>{if(!r.ok)throw Error('plan');return r.json()});
async function read(f,raw){const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);PLAN.load(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(f.iv)},k,un(f.data)))))}
return{
  async resume(){const k=await store.key();if(!k)return false;try{await read(await file(),un(k));return true}catch{return false}},
  async open(code){                                  // true, 'wrong' or 'offline'
    let f;try{f=await file()}catch{return'offline'}
    const b=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.toLowerCase().replace(/[^a-z0-9]/g,'')),'PBKDF2',false,['deriveBits']),raw=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:un(f.salt),iterations:f.rounds},b,256);
    try{await read(f,raw)}catch{return'wrong'}await store.key(b64(raw));return true}
};
})();
