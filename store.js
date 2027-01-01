// Saving. Everything lives in this phone's own database, in the app. Nothing is sent anywhere.
// Records are only ever added to: unknown fields are kept, nothing is wiped by an update.
// NEVER rename the database 'meridian' or its stores, or history is lost.
const store=(()=>{
const SETS=['days','todos','weeks','conf','vision','months','sits'];
const S=Object.fromEntries(SETS.map(s=>[s,{}]));
let db=null,onchange=()=>{};const urls={},wait={};
const api={S,status:'local',ready:false,save,start,merge,backup,check,restore,addPhoto,photo,key,subscribe:f=>{onchange=f}};
const done=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)});
const get=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});

// Two copies of one record: the newest fields win, and ticks are compared one by one so none are lost.
function merge(a,b){
  if(!a)return b;if(!b)return a;
  const[old,neu]=(a.at||0)<=(b.at||0)?[a,b]:[b,a],out={...old,...neu};
  if(a.t||b.t){out.t={...a.t};for(const[k,v]of Object.entries(b.t||{}))if(!out.t[k]||(v.at||0)>=(out.t[k].at||0))out.t[k]=v}
  return out;
}
function status(s){if(api.status!==s){api.status=s;onchange('status')}}
function put(list){                                  // list of [key, record]
  if(!db)return Promise.resolve(false);
  try{const t=db.transaction('recs','readwrite');for(const[k,v]of list)t.objectStore('recs').put(JSON.parse(JSON.stringify(v)),k);
    return done(t).then(()=>{status('saved');return true},()=>{status('full');return false})}
  catch{return reopen().then(()=>db?put(list):false)}
}
function save(set,id,patch){const v={...S[set][id],...patch,at:M.now()};S[set][id]=v;return put([[set+'|'+id,v]])}
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('meridian',1);r.onupgradeneeded=()=>{for(const s of['recs','photos'])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s)};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('blocked'))});
async function reopen(){db=null;try{db=await open();db.onclose=()=>{db=null;reopen()};db.onversionchange=()=>db.close()}catch{status('off')}}
async function start(){
  await reopen();
  if(db){const t=db.transaction('recs'),st=t.objectStore('recs'),[ks,vs]=await Promise.all([get(st.getAllKeys()),get(st.getAll())]);
    ks.forEach((k,i)=>{const[s,...id]=k.split('|');if(S[s])S[s][id.join('|')]=merge(vs[i],S[s][id.join('|')])});status('saved');
    try{navigator.storage?.persist?.()}catch{}}
  api.ready=true;onchange('data');
}

// The key that opens the plan. It stays out of backups.
async function key(k){if(!db)return null;if(k){await put([['lock|key',{k}]]);return k}return(await get(db.transaction('recs').objectStore('recs').get('lock|key')))?.k}

/* ---------- photos: kept as bytes beside the records, turned into an address only when one is on screen ---------- */
async function addPhoto(blob){
  if(!db)throw Error('off');const id='p'+M.now().toString(36)+Math.random().toString(36).slice(2,6),buf=await blob.arrayBuffer(),t=db.transaction('photos','readwrite');
  t.objectStore('photos').put({type:blob.type||'image/jpeg',buf},id);await done(t);urls[id]=URL.createObjectURL(blob);return id;
}
function photo(id,cb){                               // the address now if known, else later through cb
  if(urls[id])return urls[id];
  if(cb&&db){(wait[id]=wait[id]||get(db.transaction('photos').objectStore('photos').get(id)).then(p=>{delete wait[id];return p?urls[id]=URL.createObjectURL(new Blob([p.buf],{type:p.type})):null},()=>null)).then(cb)}
  return'';
}

/* ---------- backup: one file with everything, photos too. Restore only ever adds. ---------- */
const b64=buf=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>no(f.error);f.readAsDataURL(new Blob([buf]))});
async function backup(pics=true){
  const parts=[`{"app":"Meridian","version":2,"made":${JSON.stringify(new Date(M.now()).toISOString())},"data":${JSON.stringify(S)}`];
  if(pics&&db){parts.push(',"photos":{');let first=true;
    for(const k of await get(db.transaction('photos').objectStore('photos').getAllKeys())){const p=await get(db.transaction('photos').objectStore('photos').get(k));parts.push(`${first?'':','}${JSON.stringify(k)}:{"type":${JSON.stringify(p.type)},"b64":"${await b64(p.buf)}"}`);first=false}
    parts.push('}')}
  parts.push('}');return new Blob(parts,{type:'application/json'});
}
function check(text){
  const bad={error:'That isn’t a Meridian backup. Nothing was changed.'};let b;try{b=JSON.parse(text)}catch{return bad}
  if(b?.app!=='Meridian'||!b.data||typeof b.data!=='object')return bad;
  const ok=v=>v&&typeof v==='object'&&!Array.isArray(v),data={},photos={};
  for(const s of SETS){data[s]={};for(const[id,v]of Object.entries(ok(b.data[s])?b.data[s]:{}))if(ok(v)&&/^[\w-]{1,60}$/.test(id)&&(s!=='days'||/^\d{4}-\d\d-\d\d$/.test(id)))data[s][id]=v}
  for(const[id,p]of Object.entries(ok(b.photos)?b.photos:{}))if(/^[\w-]{1,60}$/.test(id)&&/^image\/(jpeg|png|webp)$/.test(p?.type)&&typeof p.b64==='string')photos[id]=p;
  return{data,photos,days:Object.keys(data.days).length,pics:Object.keys(photos).length,made:String(b.made||'').slice(0,10)};
}
async function restore(r){
  const list=[];
  for(const s of SETS)for(const[id,v]of Object.entries(r.data[s]||{})){const old=S[s][id],nxt=merge(old,v);if(JSON.stringify(old)===JSON.stringify(nxt))continue;S[s][id]=nxt;list.push([s+'|'+id,nxt])}
  if(db&&Object.keys(r.photos||{}).length){const have=new Set(await get(db.transaction('photos').objectStore('photos').getAllKeys()));
    for(const[id,p]of Object.entries(r.photos)){if(have.has(id))continue;const bin=atob(p.b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const t=db.transaction('photos','readwrite');t.objectStore('photos').put({type:p.type,buf:u.buffer},id);await done(t);list.pics=1}}
  if(list.length&&db&&!await put(list))throw Error('full');
  return list.length+(list.pics||0);
}
return api;
})();
