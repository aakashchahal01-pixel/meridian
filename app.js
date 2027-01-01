// Meridian's screens. Rules live in core.js, saving in store.js, charts in charts.js, meditation in calm.js.
{
const S=store.S,$=s=>document.querySelector(s),app=$('#app'),sheet=$('#sheet'),full=$('#full'),toastEl=$('#toast');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still=matchMedia('(prefers-reduced-motion:reduce)');
const fmt=(d,o)=>new Date(M.ms(d)).toLocaleDateString('en-GB',{timeZone:'UTC',...o});
const DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const span=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
let today=M.key(M.now()),view='today';
let tr={tab:'cal',cal:'month',range:'28',at:null,sel:null},me={q:'',m:null,all:false},fold={},hold=new Set(),out=new Set(),pops=new Set();

/* ---------- drawing ---------- */
const img=(id,c='')=>{const u=store.photo(id);return`<img data-ph="${esc(id)}" ${u?`src="${u}"`:''} alt="" ${c}>`};
const I={
 minus:'<path d="M5 12h14"/>',walk:'<circle cx="13" cy="4.500" r="1.800"/><path d="m8.500 20 2.500-5.500M15.500 20l-1.700-4.500-2.800-2.500 1-5-3.500 2v3M12 8l2.200 2.500 2.800.8"/>',bolt:'<path d="M13 3 5 13.500h6L10.500 21 19 10.500h-6z"/>',drop:'<path d="M12 3.500s6 6.300 6 10.500a6 6 0 0 1-12 0c0-4.200 6-10.500 6-10.500z"/>',bowl:'<path d="M3.500 11.500h17a8.500 8.500 0 0 1-6 8h-5a8.500 8.500 0 0 1-6-8zM9 8c0-1.500 1.500-1.500 1.500-3M13.500 8c0-1.500 1.500-1.500 1.500-3"/>',spark:'<path d="M12 4c.8 4.600 2.400 6.200 7 7-4.600.8-6.200 2.400-7 7-.8-4.600-2.400-6.200-7-7 4.600-.8 6.200-2.400 7-7z"/>',work:'<rect x="3.500" y="7.500" width="17" height="12" rx="3"/><path d="M9 7.500V6a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 6v1.500M3.500 12.500h17"/>',laptop:'<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 18.500h18"/>',coin:'<circle cx="12" cy="12" r="8.500"/><path d="M9 8h6M9 11h6M9.500 8c5.500 0 5.500 5 0 5l4 4"/>',book:'<path d="M12 6.500C10 5 7 4.800 4 5.300v13c3-.5 6-.3 8 1.200 2-1.500 5-1.700 8-1.200v-13c-3-.5-6-.3-8 1.200zM12 6.500v13"/>',calm:'<path d="M12 19c-5 0-8.500-2.500-8.500-6 2.500 0 4 .8 5 2C8 11 9.500 7.500 12 5c2.500 2.500 4 6 3.500 10 1-1.200 2.500-2 5-2 0 3.500-3.500 6-8.500 6z"/>', vision:'<path d="M3 18h18M5.500 18a6.500 6.500 0 0 1 13 0"/><circle cx="12" cy="7" r="2.500"/>',me:'<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>',lock:'<rect x="5.500" y="10.500" width="13" height="9.500" rx="3"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
 play:'<path d="M8 5.500v13l10.500-6.500z"/>',chart:'<path d="M4 18 9 12l4 3 7-8"/>',link:'<circle cx="8" cy="12" r="4.500"/><circle cx="16" cy="12" r="4.500"/>',save:'<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>',edit:'<path d="M5 19h3L19 8l-3-3L5 16zM13.500 7.500l3 3"/>',pen:'<path d="M5 19h3L19 8l-3-3L5 16z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
 track:'<rect x="4" y="5" width="16" height="15" rx="3.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4M8 15l2.500 2 5-4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',more:'<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3"/>',x:'<path d="m7 7 10 10M17 7 7 17"/>',
 right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',
 album:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.500"/>',podcast:'<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
 film:'<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><path d="m10.500 9.500 4 2.500-4 2.500z"/>',
 replan:'<path d="M4 12a8 8 0 0 1 13.700-5.600L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.700 5.600L4 15.500M4 20v-4.500h4.500"/>',
 busy:'<path d="M13 3 5 13.500h6L10.500 21 19 10.500h-6z"/>',pause:'<path d="M9 5.500v13M15 5.500v13"/>',order:'<path d="M4 7h16M4 12h16M4 17h10"/>',star:'<path d="m12 4 2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.700-5 2.700 1.100-5.500L4 9.700 9.600 9z"/>',
 moon:'<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',goal:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
 cam:'<path d="M4 8.500A2.500 2.500 0 0 1 6.500 6H8l1.500-2h5L16 6h1.500A2.500 2.500 0 0 1 20 8.500v8a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 16.500z"/><circle cx="12" cy="12.500" r="3.500"/>',grip:'<path d="M6 9h12M6 15h12"/>',plan:'<path d="M5 9v6M8 6.500v11M16 6.500v11M19 9v6M8 12h8"/>',cloud:'<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.500 3.500 0 0 1-.5 7z"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const TI={wake:'drop',move:'plan',bath:'drop',skinAm:'spark',skinPm:'spark',job:'work',free:'laptop',income:'coin',rest:'cloud',read:'book',meditate:'calm',left:'check',sleep:'moon'},icon=t=>t.meal||/^m\d$/.test(t.id)?'bowl':t.walk||/^walk/.test(t.id)?'walk':TI[t.id]||'star';
const MK={done:'<circle class="d" cx="12" cy="12" r="10"/><path class="w" d="m7.500 12.300 3.200 3.200 6-6.500"/>',half:'<circle class="h1" cx="12" cy="12" r="8.900"/><path class="h2" d="M12 3a9 9 0 0 0 0 18z"/>',
 miss:'<path class="x" d="m7 7 10 10M17 7 7 17"/>',skip:'<path class="s" d="M6.500 12h11"/>',open:'<circle class="ring" cx="12" cy="12" r="9.500"/>',none:'<circle class="dot" cx="12" cy="12" r="2.500"/>'};
const NAME={done:'Done',half:'Partly done',miss:'Missed',skip:'Skipped or not planned',open:'To do',none:'Not yet'};
const mk=m=>`<svg class="mk" viewBox="0 0 24 24" role="img" aria-label="${NAME[m]}">${MK[m]}</svg>`;

// Updates only what changed, so nothing flickers or jumps.
function morph(el,html){const t=el.cloneNode(false);t.innerHTML=html;kids(el,t)}
function kids(a,b){
  const keyed={};for(const c of a.children)if(c.dataset.k)keyed[c.dataset.k]=c;
  let cur=a.firstChild;
  for(const n of[...b.childNodes]){
    const k=n.dataset?.k;let m=k?keyed[k]:null;
    if(!k&&cur&&cur.nodeName===n.nodeName&&!cur.dataset?.k)m=cur;
    if(!m){a.insertBefore(n,cur);continue}
    if(m===cur)cur=cur.nextSibling;else a.insertBefore(m,cur);
    if(m.nodeType!==1){if(m.nodeValue!==n.nodeValue)m.nodeValue=n.nodeValue;continue}
    for(const x of[...m.attributes])if(!n.hasAttribute(x.name)&&x.name!=='open')m.removeAttribute(x.name);
    for(const x of n.attributes)if(m.getAttribute(x.name)!==x.value)m.setAttribute(x.name,x.value);
    if(m!==document.activeElement||!/^(INPUT|TEXTAREA)$/.test(m.nodeName))kids(m,n);
  }
  while(cur){const x=cur.nextSibling;cur.remove();cur=x}
}

/* ---------- sky: dawn to night, by India time ---------- */
const SKY={light:[[4,'#232c5e','#4b4a86'],[6,'#f4b48a','#fbe1c4'],[9,'#9ccbf0','#e4f0f8'],[15,'#8fc2ec','#f2ebdd'],[18.300,'#f0a173','#f9d3a6'],[20.300,'#26316a','#57508c'],[28,'#151d48','#343a72']],
 dark:[[4,'#0c1133','#1a1f44'],[6,'#4a3247','#7d4f48'],[9,'#1b3b62','#2f5a7e'],[15,'#1d3d64','#435873'],[18.300,'#553049','#8a4f41'],[20.300,'#121940','#2a2552'],[28,'#0a0e26','#171b3c']]};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*k));
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
function paintSky(){
  const el=$('#sky');if(!el.firstChild)el.innerHTML='<svg viewBox="0 0 400 430" preserveAspectRatio="xMidYMin slice">'+Array.from({length:46},(_,i)=>`<circle cx="${(i*137.5)%400}" cy="${(i*61.8)%300}" r="${.5+(i%4)*.3}" fill="#fff" opacity="${.3+(i%5)*.13}"/>`).join('')+'</svg>';
  el.style.opacity=view==='today'?1:0;
  const h=M.minute(M.now())/60,K=SKY[dark()?'dark':'light'];let i=0;while(i<K.length-2&&h>=K[i+1][0])i++;
  const k=Math.min(1,Math.max(0,(h-K[i][0])/(K[i+1][0]-K[i][0]))),a=mix(K[i][1],K[i+1][1],k),b=mix(K[i][2],K[i+1][2],k);
  el.style.background=`linear-gradient(rgb(${a}),rgb(${b}))`;
  const lum=c=>{const[r,g,l]=c.map(v=>(v/=255)<.04?v/12.9:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*l};
  const root=document.documentElement.style,day=lum(a)>.2,hx=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''),deep=dark()?'#0d0f15':day?'#35406b':'#141936';
  root.setProperty('--sky-ink',day?'#17181c':'#ffffff');root.setProperty('--h1',`rgb(${mix(hx(b),deep,day?.16:.3)})`);root.setProperty('--h2',`rgb(${mix(hx(b),deep,day?.3:.55)})`);el.firstChild.style.opacity=day?0:1;
}
function arc(p,hills){
  const r=170,a=73,x=r*Math.sin(a*Math.PI/180),y=202-r*Math.cos(a*Math.PI/180),d=`M${180-x} ${y}A${r} ${r} 0 0 1 ${180+x} ${y}`;
  return`<svg class="arc" viewBox="0 0 360 172" role="img" aria-label="Sun ${Math.round(p*100)} percent of the way to its peak"><defs><radialGradient id="gl"><stop stop-color="#ffdf94" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc65a" stop-opacity=".42"/><stop offset="1" stop-color="#ffc65a" stop-opacity="0"/></radialGradient></defs><path class="hz" d="M0 ${y}h360"/><path class="base" d="${d}"/><path class="lit" d="${d}" pathLength="200" stroke-dasharray="200 900" style="stroke-dashoffset:${200-100*p}"/><g class="sun" style="transform:rotate(${-a*(1-p)}deg)"><circle class="glow" cx="180" cy="32" r="44" fill="url(#gl)" style="opacity:${.55+.45*p}"/><circle cx="180" cy="32" r="11" fill="#ffc64f"/><circle cx="180" cy="32" r="7" fill="#ffe3a0"/></g>${hills?HILLS:''}</svg>`}
const HILLS='<defs><linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--h1)"/><stop offset="1" stop-color="var(--bg)"/></linearGradient><linearGradient id="hm" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--h2)"/><stop offset="1" stop-color="var(--bg)"/></linearGradient></defs><path d="M-200 150C-120 128-60 158 0 150S90 122 150 140s90 10 150-8 130 6 260 16V260H-200z" fill="url(#hl)"/><path d="M-200 172C-100 158-40 176 40 170s110-14 180-2 130-10 340-4V260H-200z" fill="url(#hm)"/><path d="M-200 259H600V520H-200z" fill="var(--bg)"/>';

/* ---------- saving ---------- */
const day=d=>S.days[d]||{};
function saveDay(d,patch){
  const nxt={...day(d),...patch},tmp={...S,days:{...S.days,[d]:nxt}};
  store.save('days',d,{...patch,p:M.freeze(M.tasks(tmp,d,today))});
}
const refreeze=()=>{if(day(today).p)saveDay(today,{})};
function setMark(d,id,s,extra){
  const x=S.todos[id];
  if(x&&!x.rep){if(s==='d')store.save('todos',id,{done:d});else if(x.done)store.save('todos',id,{done:null})}
  saveDay(d,{t:{...day(d).t,[id]:{s,at:M.now(),...extra}}});
}
const canSet=()=>true;
const setMain=patch=>{store.save('conf','main',patch);refreeze()};
const setCfg=patch=>setMain({v:M.withCfg(S,today,patch).v});

/* ---------- toast and sheet ---------- */
let tt=0,undo=null;
function toast(msg,fn,label='Undo'){clearTimeout(tt);undo=fn||null;toastEl.innerHTML=`<span>${esc(msg)}</span>${fn?`<button data-do="undo">${label}</button>`:'<i style="width:10px"></i>'}`;try{toastEl.popover='manual';if(toastEl.matches(':popover-open'))toastEl.hidePopover();toastEl.showPopover();void toastEl.offsetWidth}catch{}toastEl.classList.add('on');tt=setTimeout(()=>toastEl.classList.remove('on'),fn?5000:3200)}
let onSheet=null,closing=0;
function openSheet(html,opt={}){
  if(sheet.open)flush();clearTimeout(closing);onSheet=opt;
  sheet.innerHTML=`<div class="grab"></div><button class="close" data-do="close" aria-label="Close">${ic('x')}</button><div class="sh">${html}</div>`;
  const t=sheet.querySelector('h2');if(t){t.classList.add('t');t.id='st';t.tabIndex=-1}
  if(!sheet.open)sheet.showModal();t?.focus({preventScroll:true});
  sheet.scrollTop=0;sheet.getBoundingClientRect();sheet.classList.add('up');
}
function closeSheet(){if(!sheet.open)return;flush();sheet.style.transform='';sheet.classList.remove('up');onSheet?.close?.();onSheet=null;closing=setTimeout(()=>{sheet.close();sheet.innerHTML=''},still.matches?0:300)}
sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});
sheet.addEventListener('pointerdown',e=>{
  const g=e.target.closest('.grab');if(!g)return;const y0=e.clientY;let y=0;g.setPointerCapture(e.pointerId);sheet.style.transition='none';
  g.onpointermove=m=>{y=Math.max(0,m.clientY-y0);sheet.style.transform=`translateY(${y}px)`};
  g.onpointerup=g.onpointercancel=()=>{g.onpointermove=null;sheet.style.transition='';if(y>90)closeSheet();else sheet.style.transform=''};
});

// Any field marked data-f="set|record|name" saves itself a moment after typing, and when its sheet closes.
let fieldTimer=0;
function flush(){
  clearTimeout(fieldTimer);
  for(const el of document.querySelectorAll('[data-f]')){
    const[set,id,k]=el.dataset.f.split('|'),num=el.inputMode==='decimal',raw=el.value.trim(),v=num?(raw?parseFloat(raw.replace(/,/g,'')):null):raw,old=S[set][id]?.[k]??(num?null:'');
    if(num&&raw&&!(v>0))continue;
    if(v!==old)store.save(set,id,{[k]:v});
  }
}
document.addEventListener('input',e=>{if(e.target.dataset?.f){clearTimeout(fieldTimer);fieldTimer=setTimeout(flush,700)}});
const field=(set,id,k,label,hint='',max=160)=>`<label class="f" for="f-${id}-${k}">${label}</label><input type="text" id="f-${id}-${k}" data-f="${set}|${id}|${k}" maxlength="${max}" placeholder="${esc(hint)}" value="${esc(S[set][id]?.[k]||'')}" autocomplete="off">`;

/* ---------- words ---------- */
const MEDIA={movie:['film','Today’s film','film'],series:['series','Today’s episode','film'],video:['video','Today’s video','film'],album:['album','Today’s album','album'],podcast:['podcast','Today’s podcast','podcast']};
const media=(d,k)=>MEDIA[k][1];
const goalsOf=d=>S.weeks[M.monday(d)]||{};
function subtitle(t,d){
  const r=d===today&&day(d).re?.[t.id],m=r??t.min,mins=m?span(m):'';
  if(t.custom)return[t.once?(t.from<d?'Carried over':'Just once'):'Repeats',mins].filter(Boolean).join(' · ');
  if(d===today&&t.must&&M.missed(S,d,t.id))return'Two minutes counts today';
  if(t.meal)return t.meal[1]+(t.media?' · '+(t.rest?'the rest of your episode':media(d,t.media)):'');
  if(t.media)return[mins,media(d,t.media)].filter(Boolean).join(' · ');
  if(t.goal)return[goalsOf(d)[t.goal]||'',mins].filter(Boolean).join(' · ');
  if(t.id==='read'&&M.main(S).book)return M.main(S).book+' · '+mins;
  if(t.id==='left'){const n=M.tasks(S,d,today).filter(x=>x.once&&M.mark(S,d,x,today)==='open').length;return n?plural(n,'small thing')+' waiting':'A last look before bed'}
  if(t.id==='sleep')return'Rest is part of the work';
  return mins;
}
function summary(list,c){
  if(c==='green')return'All must-dos done. The rest is a bonus.';
  const m=list.filter(t=>t.must),n=m.filter(t=>M.mark(S,today,t,today)==='done').length,p=M.planOf(S,today);
  const kind=day(today).busy?'Busy day, must-dos only':p.s?p.s+' gym day':p.d==='Sun'?'A day to recover':'Easy walk day';
  return`${kind}. ${n?`${n} of ${m.length} must-dos done.`:plural(m.length,'must-do')+' to reach the peak.'}`;
}

/* ---------- Today ---------- */
function head(){
  const pre=today<M.START,n=M.diff(M.START,today)+1;
  return`<p class="date">${fmt(today,{day:'numeric',month:'long'})} · ${pre?'Practice, day 1 is Monday':n>M.DAYS?'Year complete':'Day '+n+' of 365'}</p><h1>${fmt(today,{weekday:'long'})}</h1>`;
}
const noteRow=(icon,title,sub,act)=>`<button class="note" data-k="n-${act}" data-do="${act}">${ic(icon)}<span><b>${title}</b><span class="sm dim">${sub}</span></span>${ic('right')}</button>`;
function vToday(){
  const list=M.tasks(S,today,today),color=M.dayColor(S,today,today,list),pause=M.pauseOf(S,today);
  const top=`<div class="hero" data-k="hero"><div class="top"><div>${head()}</div><div style="display:flex;gap:8px"><button class="round" data-do="add" aria-label="Add a task">${ic('plus')}</button><button class="round" data-do="options" aria-label="Day options">${ic('more')}</button></div></div><p class="sum">${pause?'Paused. Nothing to do and nothing lost.':esc(summary(list,color))}</p>${arc(pause?0:M.climb(S,today,today,list),true)}</div>`;
  if(pause)return top+`<div class="empty" data-k="pause"><h2>${esc(pause.why||'Time away')}</h2><p>${pause.to?'Back on '+fmt(M.add(pause.to,1),{weekday:'long',day:'numeric',month:'long'})+'.':'Come back whenever you’re ready.'} Your streaks are safe.</p><button class="pill" data-do="resume">Resume today</button></div>`+status();
  const open=list.filter(t=>M.mark(S,today,t,today)==='open'),nx=open[0],then=open[1];
  const strip=C.strip();let next;
  if(nx){
    const again=nx.must&&M.missed(S,today,nx.id);
    next=`<div class="next" data-k="next"><button class="go" data-do="info" data-id="${nx.id}"><span class="chip big-chip" style="--c:var(--${M.area(nx.id)})">${ic(icon(nx))}</span><p class="lab">Next up</p><h2>${esc(nx.title)}</h2><p>${esc(subtitle(nx,today))}</p></button><div class="acts">${nx.id==='meditate'?`<button class="big" data-do="sit-go">${ic('play')}Begin</button>`:''}<button class="big${nx.id==='meditate'?' alt':''}" data-do="done" data-id="${nx.id}">${ic('check')}Done</button>${again&&nx.id!=='meditate'?`<button class="big alt" data-do="tiny" data-id="${nx.id}">2-minute version</button>`:''}</div>${then?`<p class="sm dim" style="margin-top:13px">Then ${esc(then.title.replace(/^./,c=>c.toLowerCase()))}</p>`:''}</div>`;
  }else next=`<div class="next" data-k="next"><p class="lab">That’s today</p><h2>${color==='green'?'The sun made it all the way up.':'You’re done for today.'}</h2><p class="dim" style="margin-top:6px">Sleep well. Tomorrow is already planned.</p></div>`;
  let notes='';
  const nm=M.add(M.monday(today),7);
  if(M.dow(today)===0&&!(S.weeks[nm]?.free&&S.weeks[nm]?.income))notes+=noteRow('goal','Two goals for next week','One for freelancing, one for income','goals-next');
  const lb=S.conf.backup?.last,kept=Object.keys(S.days).filter(d=>d>=M.START).length;if(kept>6&&(!lb||M.diff(lb,today)>13))notes+=noteRow('save','Time for a backup',lb?'The last one was '+M.diff(lb,today)+' days ago':'Keep a copy outside this phone','backup');
  const night=M.minute(M.now())>=20*60;
  const close=noteRow('moon',day(today).closed?'Day closed':'Close the day',day(today).closed?'Tap to change your note or photo':'30 seconds: mood, photo, a note','close-day');
  if(night)notes+=close;
  const body=M.GROUPS.map(g=>{
    const all=list.filter(t=>t.grp===g);if(!all.length)return'';
    const isOpen=t=>M.mark(S,today,t,today)==='open'||hold.has(t.id)||out.has(t.id),o=all.filter(isOpen),f=all.filter(t=>!isOpen(t));
    const n=all.filter(t=>/done|half/.test(M.mark(S,today,t,today))).length;
    return`<section class="g" data-k="g-${g}"><div class="gh"><h2>${g}</h2>${/Morning|Night/.test(g)&&o.length>1?`<button class="guide" data-do="guide" data-g="${g}">${ic('play')}Guide me</button>`:`<span class="sm dim num">${n} of ${all.length}</span>`}</div><div class="list">${o.map(row).join('')}${f.length?`<button class="fold" data-k="fold" data-do="fold" data-g="${g}" aria-expanded="${!!fold[g]}">${mk(f.some(t=>M.mark(S,today,t,today)==='done')?'done':'skip')}<span>${f.length} finished</span>${ic('right')}</button>${fold[g]?f.map(row).join(''):''}`:''}</div></section>`}).join('');
  return top+installNote()+strip+next+C.rings()+notes+body+(night?'':close)+status();
}
function row(t){
  const m=M.mark(S,today,t,today),fin=m!=='open',why=day(today).t?.[t.id]?.why;
  return`<div class="row${fin?' fin':''}${out.has(t.id)?' out':''}${pops.has(t.id)?' pop':''}" data-k="t-${t.id}"><div><button class="tick" data-do="done" data-id="${t.id}" aria-pressed="${m==='done'}" aria-label="${m==='done'?'Untick':'Tick'} ${esc(t.title)}">${mk(m)}</button><button class="open" data-do="info" data-id="${t.id}"><span><b>${esc(t.title)}</b><small>${esc(m==='skip'?why||'Skipped':subtitle(t,today))}</small></span>${t.must&&!fin?'<i class="must" style="font-style:normal">Must</i>':''}<i class="chip" style="--c:var(--${M.area(t.id)})">${ic(icon(t))}</i></button></div></div>`}
function status(){
  const msg={full:'This phone’s storage is full, so new entries may not be kept. Save a backup, then free some space.',off:'Private browsing is on, so nothing can be saved here. Open Meridian in a normal tab or from its icon.'}[store.status];
  return msg?`<p class="sm dim" data-k="status" style="text-align:center;margin:26px 12px 0">${msg}</p>`:'';
}

/* ---------- actions on a task ---------- */
const find=(id,d=today)=>M.tasks(S,d,today).find(t=>t.id===id);
function tick(id,s='d',extra){
  const t=find(id);if(!t)return;
  const was=day(today).t?.[id]?.s||'',green=M.dayColor(S,today,today);
  const to=s==='d'&&was==='d'?'':s;
  if(to){hold.add(id);if(to==='d')pops.add(id)}
  setMark(today,id,to,extra);render();
  if(to){
    setTimeout(()=>{if(!hold.delete(id))return;out.add(id);render();setTimeout(()=>{out.delete(id);pops.delete(id);render()},still.matches?0:290)},still.matches?250:620);
    const peak=green!=='green'&&M.dayColor(S,today,today)==='green';
    toast(peak?'Every must-do done. Beautiful day.':to==='d'?t.title+' done':to==='h'?'Partly done still counts':t.title+' skipped',()=>{hold.delete(id);out.delete(id);setMark(today,id,was);render()});
  }else{hold.delete(id);out.delete(id)}
}
function exercises(p){
  return`<div class="card"><p>End each set with ${p.I.reps(p.w)} reps still in you.${PLAN.easy(p.w)?' Easy week: half the sets.':''}${p.ph?' Use the weights in your tracker.':''}</p></div><div class="card" style="padding-block:2px"><details><summary><span>Warm-up<small>Tap for steps</small></span><b>5 min</b></summary><div class="more"><p>Easy walk or cycle, 10 arm circles, 10 hip hinges.</p><p>${PLAN.warm(p.s)}</p></div></details>${p.rows.map(r=>`<details><summary><span>${r.x.name}<small>Rest ${r.x.rest}</small></span><b class="num">${r.sets} × ${r.reps}${r.load?`<small>${r.load}</small>`:''}</b></summary><div class="more"><p>${r.x.cue}</p><p><b>Avoid:</b> ${r.x.bad}</p><p><b>Swap:</b> ${r.x.swap}</p><a href="${PLAN.video(r.k,r.x.name)}" target="_blank" rel="noopener">Watch the form on YouTube</a></div></details>`).join('')}</div><p class="sm dim" style="margin:12px 4px 0">Ill, dizzy or in pain? Don’t train. See a doctor.</p>`}
function phase2(){                                     // from week 5 of the plan, and only on the user's word
  const c=M.cleared(S);
  if(c){const f=PLAN.weekStart(c);return f>=today?`<div class="card"><p>Phase 2 starts on ${fmt(f,{weekday:'long',day:'numeric',month:'long'})}.</p><button class="pill" data-do="phase" data-w="0" style="margin-top:10px">Undo</button></div>`:''}
  const w=PLAN.week(today);if(w<5)return'';
  const s=PLAN.weekStart(w)===today?w:w+1;
  return`<div class="card"><p><b>Ready for Phase 2?</b></p><p>Start only once your doctor is happy with it. Until then, this plan repeats.</p><button class="pill" data-do="phase" data-w="${s}" style="margin-top:12px">My doctor agreed, start ${fmt(PLAN.weekStart(s),{day:'numeric',month:'short'})}</button></div>`}
const mediaCard=(d,k)=>`<div class="card lnk">${ic(MEDIA[k][2])}<span><b>${MEDIA[k][1]}</b><span class="sm dim">Waiting for you in Marque</span></span></div>`;
function info(id){
  const t=find(id);if(!t)return;
  const d=today,m=M.mark(S,d,t,d),p=M.planOf(S,d);let b='';
  if(t.meal){
    b+=`<div class="card"><p style="font-weight:600;margin-bottom:6px">${t.meal[1]}</p>${t.meal[2].split(' · ').map(x=>`<div class="kv">${x}</div>`).join('')}</div>`;
    if(p.I.add&&t.id==='m5')b+=`<div class="card"><p><b>Add at any meal today</b></p><p>${p.I.add}</p></div>`;
    if(t.id==='m5'){const s=PLAN.soak(d,M.cleared(S));if(s.length)b+=`<div class="card"><p><b>Soak tonight:</b> ${s.map(([k,g])=>g+' g '+k).join(', ')}</p></div>`}
    b+=`<div class="card"><div class="kv"><span>Food target today</span><b class="num">${p.kcal.toLocaleString('en-IN')} kcal · ${p.prot} g protein</b></div></div>`;
  }
  if(t.gym)b+=exercises(p);
  if(t.walk||/^walk/.test(t.id)||t.gym)b+=`<div class="card"><div class="kv"><span>Steps today</span><b class="num">${p.I.steps(p.w)}</b></div>${t.gym?'':'<p class="sm dim" style="margin-top:8px">15 to 30 minutes, slow enough to talk in full sentences.</p>'}</div>`;
  if(t.media)b+=mediaCard(d,t.media);
  if(t.id==='meditate')b+=`<div class="card"><p><b>${esc(calmName())}</b></p><p class="sm dim">Voice-guided, so you can close your eyes. It ticks this task when it ends.</p><div class="acts" style="margin-top:12px"><button class="big" data-do="sit-go">${ic('play')}Begin</button><button class="big alt" data-do="to-calm">Choose</button></div></div>`;
  if(t.id==='skinPm')b+='<div class="card"><p>Do the facial yoga while your skincare settles in.</p></div>';
  for(const[k,a]of Object.entries(AREAS)){const v=S.vision[k];if(v?.plan&&areaIds(k).includes(id)){b+=`<div class="card"><p class="sm dim">${v.obstacle?'If this happens: '+esc(v.obstacle):a[0]+' plan'}</p><p><b>I’ll ${esc(v.plan.replace(/^I[’']ll /i,''))}</b></p></div>`;break}}
  if(t.id==='move')b+=phase2();
  if(t.goal){const g=goalsOf(d)[t.goal];b+=`<button class="card lnk" data-do="goals-this" style="width:100%">${ic('goal')}<span><b>${esc(g||'Set this week’s goal')}</b><span class="sm dim">${g?'This week’s goal':'One small, clear result'}</span></span>${ic('right')}</button>`}
  if(t.id==='read')b+=field('conf','main','book','Book I’m reading','Title',120);
  if(t.id==='left'){const l=M.tasks(S,d,d).filter(x=>x.once&&M.mark(S,d,x,d)==='open');b+=l.length?`<div class="card">${l.map(x=>`<div class="kv">${esc(x.title)}</div>`).join('')}</div>`:'<div class="card"><p>Nothing is waiting. Tidy one thing, or go straight to bed.</p></div>'}
  const tiny=M.HABITS[id]?.[2];
  b+=`<div class="four" role="group" aria-label="Mark this task">${[['d','done','Done'],['h','half','Partly'],['s','skip','Skip'],['','open','Not yet']].map(([s,i,n])=>`<button data-do="mark" data-id="${t.id}" data-s="${s}" aria-pressed="${m===i}">${mk(i)}${n}</button>`).join('')}</div>`;
  if(tiny&&m==='open')b+=`<div class="card"><p><b>Two-minute version</b></p><p>${tiny}</p><button class="pill" data-do="tiny" data-id="${t.id}" style="margin-top:12px">I did this much</button></div>`;
  if(t.custom)b+=`<button class="pill" data-do="remove" data-id="${t.id}" style="margin-top:16px;color:var(--red)">${t.once?'Delete task':'Stop repeating'}</button>`;
  openSheet(`<h2>${esc(t.title)}</h2><p class="dim" style="margin-top:5px">${[t.min?span(day(d).re?.[t.id]??t.min):'',t.must?'Must-do':''].filter(Boolean).join(' · ')}</p>${b}`,{close:render});
}
const WHY=['No time','Too tired','Not feeling well','Not needed today'];
const skipSheet=(id,d)=>openSheet(`<h2>Skip ${esc(find(id,d)?.title||'this')}?</h2><p class="dim" style="margin-top:6px">That’s fine. What’s the reason?</p><div class="chips">${WHY.map(w=>`<button class="pill" data-do="why" data-id="${id}" data-d="${d}" data-why="${w}">${w}</button>`).join('')}</div><label class="f" for="why">Something else</label><input type="text" id="why" maxlength="80"><button class="big" data-do="why" data-id="${id}" data-d="${d}" style="width:100%;margin-top:14px">Skip</button>`);

/* ---------- day options ---------- */
const hhmm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function options(){
  const c=M.cfgAt(S,today),li=(i,t,s,a)=>`<button class="lnk" data-do="${a}" style="width:100%">${ic(i)}<span><b>${t}</b><span class="sm dim">${s}</span></span>${ic('right')}</button>`;
  openSheet(`<h2>Your day</h2><div class="card">${li('replan','Replan the rest','Fits what’s left before bed, must-dos first','replan')}<button class="sw" role="switch" data-do="busy" aria-checked="${!!day(today).busy}"><span class="lnk" style="min-height:0">${ic('busy')}<span><b>Busy day</b><span class="sm dim">Show only my must-dos</span></span></span><i></i></button></div><div class="card">${li('pause','Pause','For travel or illness. Streaks stay safe.','pause')}${li('order','Reorder','Move tasks for today or every day','reorder')}${li('star','My must-dos',c.musts.length+' chosen','musts')}</div><div class="card"><label class="kv" for="bed" style="align-items:center"><span>I go to bed at</span><input type="time" id="bed" value="${hhmm(c.bed)}" style="width:130px"></label><label class="kv" for="wend" style="align-items:center"><span>Job work ends at</span><input type="time" id="wend" value="${hhmm(c.workEnd)}" style="width:130px"></label></div><p class="sm dim" style="margin:10px 4px 0">Only Replan uses these times.</p>`);
}
sheet.addEventListener('change',e=>{
  const m=/^(\d\d):(\d\d)$/.exec(e.target.value||'');
  if(m&&/^(bed|wend)$/.test(e.target.id)&&canSet()){let v=m[1]*60+ +m[2];if(e.target.id==='bed'&&v<240)v+=1440;setCfg({[e.target.id==='bed'?'bed':'workEnd']:v})}
  if(e.target.id==='photo'&&e.target.files[0])addPhoto(e.target.files[0]);
  if(e.target.id==='vphoto'&&e.target.files[0])addVisionPhoto(e.target.files[0],e.target.dataset.a);
  if(e.target.id==='bfile'&&e.target.files[0])e.target.files[0].text().then(readBackup);
});
function doReplan(){
  const before={t:{...day(today).t},re:day(today).re||null},r=M.replan(S,today,M.minute(M.now()));
  const t={...day(today).t};for(const id of r.off)t[id]={s:'s',why:'Set aside by Replan',at:M.now()};
  saveDay(today,{t,re:r.set});closeSheet();render();
  const n=Object.keys(r.set).length;
  toast(n?`${plural(n,'task')} left, about ${span(r.total)}.${r.off.length?` ${r.off.length} set aside.`:''}`:'Nothing left to plan. Rest well.',()=>{const back={...before.t};for(const id of r.off)if(!back[id])back[id]={s:'',at:M.now()};else back[id]={...back[id],at:M.now()};saveDay(today,{t:back,re:before.re});render()});
}
let order=[];
function reorder(){
  const list=M.tasks(S,today,today);
  openSheet(`<h2>Reorder</h2><p class="dim" style="margin-top:6px">Drag a handle, or use the arrow keys on it.</p><div id="drag">${M.GROUPS.map(g=>`<div class="dh" data-g="${g}">${g}</div>`+list.filter(t=>t.grp===g).map(t=>`<div class="drag" data-id="${t.id}"><span>${esc(t.title)}</span><button aria-label="Move ${esc(t.title)}">${ic('grip')}</button></div>`).join('')).join('')}</div><div class="card"><button class="sw" role="switch" id="always" data-do="toggle" aria-checked="false"><span>Use this order every day</span><i></i></button></div><button class="big" data-do="save-order" style="width:100%;margin-top:14px">Save order</button>`);
  const box=$('#drag');
  const canUp=r=>r.previousElementSibling&&r.previousElementSibling!==box.firstElementChild;
  box.onkeydown=e=>{const r=e.target.closest('.drag');if(!r||!/Arrow(Up|Down)/.test(e.key))return;e.preventDefault();if(e.key==='ArrowUp'){if(canUp(r))r.previousElementSibling.before(r)}else r.nextElementSibling?.after(r);e.target.focus()};
  box.onpointerdown=e=>{
    const b=e.target.closest('.drag button'),r=b?.closest('.drag');if(!r)return;e.preventDefault();b.setPointerCapture(e.pointerId);r.classList.add('up');
    let y0=e.clientY;const sc=sheet.querySelector('.sh');
    b.onpointermove=m=>{
      const rc=sc.getBoundingClientRect();if(m.clientY>rc.bottom-60)sc.scrollTop+=8;else if(m.clientY<rc.top+60)sc.scrollTop-=8;
      r.style.transform='';const own=r.getBoundingClientRect();let mid=own.top+own.height/2;
      const p=r.previousElementSibling,n=r.nextElementSibling;
      if(canUp(r)&&m.clientY<p.getBoundingClientRect().top+p.offsetHeight/2)p.before(r);
      else if(n&&m.clientY>n.getBoundingClientRect().top+n.offsetHeight/2)n.after(r);
      const now=r.getBoundingClientRect();r.style.transform=`translateY(${m.clientY-now.top-now.height/2}px)`;
    };
    b.onpointerup=b.onpointercancel=()=>{b.onpointermove=null;r.style.transform='';r.classList.remove('up')};
  };
}
function saveOrder(){
  const ids=[],grp={};let g='Morning';for(const x of $('#drag').children){if(x.dataset.g)g=x.dataset.g;else{ids.push(x.dataset.id);grp[x.dataset.id]=g}}
  if($('#always').getAttribute('aria-checked')==='true'){if(!canSet())return;
    const c=M.cfgAt(S,today);setCfg({order:ids.concat((c.order||[]).filter(x=>!ids.includes(x))),grp:{...c.grp,...grp}});saveDay(today,{order:null,grp:null})}
  else saveDay(today,{order:ids,grp});
  closeSheet();render();toast('Order saved');
}
function musts(){
  const c=M.cfgAt(S,today),opts=M.DEFAULT.filter(id=>!['sleep','left','rest'].includes(id));
  openSheet(`<h2>My must-dos</h2><p class="dim" style="margin-top:6px">Choose up to five. They decide the colour of your day, from today on.</p><div class="card" id="ml" style="padding-block:4px">${opts.map(id=>`<button class="sw" role="switch" data-do="must" data-id="${id}" aria-checked="${c.musts.includes(id)}"><span>${M.HABITS[id][0]}${id==='job'?'<br><span class="sm dim">Freelancing at weekends</span>':''}</span><i></i></button>`).join('')}</div><p class="err" id="me" role="alert"></p>`);
}
function pauseSheet(){
  openSheet(`<h2>Pause</h2><p class="dim" style="margin-top:6px">Paused days are grey and never break a streak.</p><div class="chips" id="pw">${['Travel','Illness','Time off'].map((w,i)=>`<button class="pill" role="radio" data-do="radio" aria-checked="${!i}">${w}</button>`).join('')}</div><label class="f" for="pto">Last day away (optional)</label><input type="date" id="pto" min="${today}"><button class="big" data-do="start-pause" style="width:100%;margin-top:18px">Pause from today</button>`);
}
function addSheet(b){const at=b?.d>today?b.d:today;
  openSheet(`<h2>Add a task</h2><label class="f" for="nt">What is it?</label><input type="text" id="nt" maxlength="90" autocomplete="off" enterkeyhint="done"><p class="err" id="ne" role="alert"></p><div class="chips" id="nr"><button class="pill" role="radio" data-do="radio" data-v="once" aria-checked="true">Just once</button><button class="pill" role="radio" data-do="radio" data-v="rep" aria-checked="false">Repeats</button></div><label class="f" for="nf">Starting</label><input type="date" id="nf" min="${today}" max="2027-12-31" value="${at}"><div id="nd" hidden><label class="f">On these days</label><div class="five" style="grid-template-columns:repeat(7,1fr)">${[1,2,3,4,5,6,0].map(i=>`<button role="checkbox" data-do="toggle" data-v="${i}" aria-checked="true" aria-label="${DOW[i]}">${DOW[i].slice(0,2)}</button>`).join('')}</div></div><label class="f">Part of the day</label><div class="chips" id="ng">${M.GROUPS.map(g=>`<button class="pill" role="radio" data-do="radio" aria-checked="${g==='Night'}">${g}</button>`).join('')}</div><label class="f">How long?</label><div class="chips" id="nm">${[5,15,30,60].map(n=>`<button class="pill" role="radio" data-do="radio" data-v="${n}" aria-checked="${n===15}">${n} min</button>`).join('')}</div><button class="big" data-do="save-task" style="width:100%;margin-top:22px">Add task</button><p class="sm dim" style="margin-top:12px;text-align:center">One-off tasks wait for you until they’re done.</p>`);
  setTimeout(()=>$('#nt')?.focus(),still.matches?0:330);
}
const radio=id=>$(id+' [aria-checked=true]');
function saveTask(){
  const title=$('#nt').value.trim();if(!title){$('#ne').textContent='Give it a short name first.';$('#nt').focus();return}
  const rep=radio('#nr').dataset.v==='rep',days=[...document.querySelectorAll('#nd [aria-checked=true]')].map(b=>+b.dataset.v);
  if(rep&&!days.length){$('#ne').textContent='Choose at least one day.';return}
  store.save('todos','x'+M.now().toString(36)+Math.random().toString(36).slice(2,5),{title,grp:radio('#ng').textContent,min:+radio('#nm').dataset.v,from:$('#nf').value>=today?$('#nf').value:today,rep:rep?days:null,made:M.now()});
  refreeze();closeSheet();render();toast('Added to '+(radio('#ng')?.textContent||'your list'));
}
function goals(wk){
  const g=S.weeks[wk]||{};
  openSheet(`<h2>${wk>today?'Next week':'This week'}</h2><p class="dim" style="margin-top:6px">From ${fmt(wk,{weekday:'long',day:'numeric',month:'long'})}. They’ll show inside your tasks.</p><label class="f" for="gf">One freelancing goal</label><input type="text" id="gf" maxlength="120" placeholder="Send three proposals" value="${esc(g.free||'')}"><label class="f" for="gi">One income goal</label><input type="text" id="gi" maxlength="120" placeholder="Finish one page of my business idea" value="${esc(g.income||'')}"><button class="big" data-do="save-goals" data-w="${wk}" style="width:100%;margin-top:20px">Save goals</button>`);
}

/* ---------- night close ---------- */
const MOOD=['Low','Flat','Okay','Good','Great'],ENERGY=['Empty','Low','Okay','Good','Full'];
let noteTimer=0;
const face=i=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01" stroke-width="2.600"/><path d="${['M8.500 16.500q3.500-3.500 7 0','M8.700 15.800q3.300-1.400 6.600 0','M8.500 15.300h7','M8.500 14.500q3.500 2.400 7 0','M8 13.800q4 5 8 0'][i]}"/></svg>`;
const batt=i=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7.500" width="16" height="9" rx="2.500"/><path d="M21.500 11v2"/>${i?`<path d="M5.500 10v4h${i*2.700}v-4z" fill="currentColor" stroke="none"/>`:''}</svg>`;
const scale=(k,names,draw,v)=>`<div class="five" role="radiogroup" aria-label="${k}">${names.map((n,i)=>`<button role="radio" data-do="${k}" data-v="${i+1}" aria-checked="${v===i+1}">${draw(i)}${n}</button>`).join('')}</div>`;
function closeDay(d=today){
  const x=day(d),t=M.add(d,1),p=M.planOf(S,t),l=M.tasks(S,t,today),s=PLAN.soak(d,M.cleared(S));
  openSheet(`<h2>Close the day</h2><h3>How did it feel?</h3>${scale('mood',MOOD,face,x.mood)}<h3>Energy</h3>${scale('energy',ENERGY,batt,x.energy)}<h3>One photo</h3><div id="ph">${photoBox(x)}</div><h3><label for="ns">Steps today</label></h3><input type="text" inputmode="numeric" id="ns" maxlength="6" placeholder="From your Health app" value="${x.steps||''}" autocomplete="off"><h3><label for="nn">A note</label></h3><textarea id="nn" maxlength="4000" placeholder="What stayed with you today?">${esc(x.note||'')}</textarea><div class="chips"><button class="pill" id="tidy" data-do="tidy">Tidy my words</button><button class="pill" id="rawb" data-do="raw" ${x.raw&&x.raw!==x.note?'':'hidden'}>Use my original</button></div><p class="sm dim" id="nmsg" role="status" style="margin-top:9px">To speak, tap the microphone on your keyboard.</p>
  <h3>Tomorrow, ${fmt(t,{weekday:'long'})}</h3><div class="card"><div class="kv"><span>Moving</span><b>${p.s?'Gym, '+p.s:'Easy walk'}</b></div><div class="kv"><span>First</span><b>${esc(l[1]?.meal?.[1]||l[0]?.title||'')}</b></div><div class="kv"><span>Must-dos</span><b>${l.filter(t=>t.must).length}</b></div>${s.length?`<div class="kv"><span>Soak tonight</span><b style="white-space:normal">${s.map(([k,g])=>g+' g '+k).join(', ')}</b></div>`:''}</div><button class="big" data-do="closed" style="width:100%;margin-top:18px">Good night</button>`,{d,close(){saveNote();render()}});
}
const photoBox=x=>x.photo?`${img(x.photo,'class="photo"')}<div class="chips"><label class="pill" for="photo">Change photo</label></div><input type="file" id="photo" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px">`:`<label class="card lnk" for="photo" style="cursor:pointer;margin-top:0">${ic('cam')}<span><b>Add a photo</b><span class="sm dim" id="pmsg">One picture to remember today by</span></span></label><input type="file" id="photo" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px">`;
function saveNote(){clearTimeout(noteTimer);const n=$('#nn');const d=onSheet?.d||today;if(n&&n.value!==(day(d).note||''))saveDay(d,{note:n.value});const s=$('#ns'),v=s&&(parseInt(s.value.replace(/\D/g,''))||0);if(s&&v!==(day(d).steps||0))saveDay(d,{steps:v||null})}
sheet.addEventListener('input',e=>{if(/^n[ns]$/.test(e.target.id)){clearTimeout(noteTimer);noteTimer=setTimeout(saveNote,900)}});
sheet.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nt'){e.preventDefault();saveTask()}});
async function shrink(file){                          // about 150-300 KB, longest side 1400 px
  const url=URL.createObjectURL(file);
  try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('blank')),'image/jpeg',.74))}finally{URL.revokeObjectURL(url)}
}
async function upload(file,say){
  say('Saving your photo');
  try{return await store.addPhoto(await shrink(file))}
  catch{say('That photo didn’t save. Please try once more.');return null}
}
async function addPhoto(file){
  const d=onSheet?.d||today,id=await upload(file,t=>{const m=$('#pmsg')||$('#nmsg');if(m)m.textContent=t});
  if(id){saveDay(d,{photo:id});if($('#ph')&&onSheet?.d===d)$('#ph').innerHTML=photoBox(day(d))}
}
// Tidies a spoken note on the phone itself: fillers, doubled small words, capitals and full stops. The original is kept.
function tidyText(s){
  s=s.replace(/\b(um+|uh+|erm+|hmm+)\b[,.]?\s*/gi,'').replace(/\b(the|a|an|i|and|to|in|is|it|was|my|we|of|so|but)(\s+\1\b)+/gi,'$1').replace(/[ \t]+/g,' ').replace(/ +([,.!?;:])/g,'$1').replace(/([,;:!?])(?=\p{L})/gu,'$1 ').replace(/\bi\b(?=[ ’'])/g,'I').trim();
  s=s.replace(/(^|[.!?]\s+|\n\s*)(\p{Ll})/gu,(m,a,c)=>a+c.toUpperCase());return s&&!/[.!?…]$/.test(s)?s+'.':s;
}
function tidy(){const box=$('#nn'),d=onSheet?.d||today,raw=box.value.trim(),msg=$('#nmsg');if(!raw){msg.textContent='Write or speak a few words first.';return}
  const text=tidyText(raw);box.value=text;saveDay(d,{raw,note:text});$('#rawb').hidden=text===raw;msg.textContent=text===raw?'Already tidy.':'Tidied. Your original is safe.'}

/* ---------- Track ---------- */
const ctx=()=>({S,today});
const TABS=[['cal','Calendar'],['charts','Charts'],['habits','Habits']];
const KEY=`<div class="key">${[['done','Done'],['half','Partly'],['miss','Missed'],['skip','Skipped or not planned']].map(([m,n])=>`<span>${mk(m)}${n}</span>`).join('')}</div>`;
const CKEY=`<div class="key">${[['green','All must-dos'],['amber','Half or more'],['red','Under half'],['grey','Paused'],['open','Today']].map(([c,n])=>`<span><i class="c-${c}"></i>${n}</span>`).join('')}</div>`;
const navRow=(t,prev,next)=>`<div class="nav"><button data-do="go" data-d="${prev||''}" ${prev?'':'disabled'} aria-label="Earlier">${ic('left')}</button><h2 class="h2">${t}</h2><button data-do="go" data-d="${next||''}" ${next?'':'disabled'} aria-label="Later">${ic('right')}</button></div>`;
function vTrack(){
  const pre=today<M.START,c=ctx();let b='';
  const hd=`<div class="plain" data-k="h"><h1>Track</h1><div class="seg" role="tablist">${TABS.map(([k,n])=>`<button role="tab" data-do="seg" data-v="${k}" aria-selected="${tr.tab===k}">${n}</button>`).join('')}</div></div>`;
  if(tr.tab==='cal')b=`<div class="seg3" role="tablist" data-k="cs">${[['month','Month'],['week','Week'],['year','Year']].map(([k,n])=>`<button role="tab" data-do="calv" data-v="${k}" aria-selected="${tr.cal===k}">${n}</button>`).join('')}</div>`+(tr.cal==='month'?C.month(tr):tr.cal==='week'?vWeek(c):C.year(c));
  else{const e=pre?C.example():c;b=(pre?`<div class="ex" data-k="ex">${ic('chart')}<span><b>An example of what’s coming</b><small>These are made-up days. Yours begin on Monday 4 January.</small></span></div>`:'')+(tr.tab==='charts'?C.charts(e,tr):vHabits(e))}
  return hd+`<div class="in" data-k="v-${tr.tab}-${tr.cal}">${b}</div>`+status();
}
function vWeek(c){
  const a=M.monday(tr.at&&tr.at<=c.today?tr.at:c.today),ds=[0,1,2,3,4,5,6].map(i=>M.add(a,i)),by=ds.map(d=>Object.fromEntries(M.tasks(c.S,d,c.today).map(t=>[t.id,t])));
  const ids=[...new Set([...M.DEFAULT,...by.flatMap(o=>Object.keys(o))])].filter(id=>by.some(o=>o[id]));
  const any=id=>by.find(o=>o[id])[id],must=ids.filter(id=>id!=='free'&&any(id).must),rest=ids.filter(id=>!must.includes(id));
  const line=id=>`<div class="r"><span>${esc(any(id).label)}</span>${ds.map((d,i)=>mk(by[i][id]?M.mark(c.S,d,by[i][id],c.today):d>c.today?'none':'skip')).join('')}</div>`;
  return navRow(a===M.monday(c.today)?'This week':fmt(ds[0],{day:'numeric',month:'short'})+' to '+fmt(ds[6],{day:'numeric',month:'short'}),a>M.START?M.add(a,-7):'',M.add(a,7)<=c.today?M.add(a,7):'')
  +`<div class="wk"><div class="r h"><span></span>${ds.map(d=>`<button class="${d===c.today?'now':''}" data-do="day" data-d="${d}" aria-label="${fmt(d,{weekday:'long',day:'numeric',month:'long'})}">${DOW[M.dow(d)][0]}<b>${+d.slice(8)}</b></button>`).join('')}</div><div class="r sep">Must-dos</div>${must.map(line).join('')}<div class="r sep">Everything else</div>${rest.map(line).join('')}</div>${KEY}`;
}
const pct=r=>r==null?'New':Math.round(r*100)+'%';
function habitIds(c,H){const l={};for(const h of H)for(const t of h.list)if(!t.once)l[t.id]=t.label;const m=M.cfgAt(c.S,c.today).musts;return Object.keys(l).sort((a,b)=>m.includes(b)-m.includes(a)||M.DEFAULT.indexOf(a)-M.DEFAULT.indexOf(b)).map(id=>[id,l[id]])}
function vHabits(c){
  const H=M.history(c.S,c.today);
  return`<div class="list">${habitIds(c,H).map(([id,n])=>{const h=M.habit(H,id);return`<button class="hb" data-do="habit" data-id="${id}"><span class="chip" style="--c:var(--${M.area(id)})">${ic(icon({id}))}</span><span><b>${esc(n)}</b><small>${h.run?h.run+'-day streak':'Ready for a fresh start'}</small></span><span class="hr2">${C.ring(h.rate||0,M.area(id),46,4.5)}<em class="num">${h.rate==null?'New':Math.round(h.rate*100)}</em></span></button>`}).join('')}</div>`;
}
function habitSheet(id){
  const c=today<M.START?C.example():ctx(),H=M.history(c.S,c.today),h=M.habit(H,id),n=habitIds(c,H).find(x=>x[0]===id)?.[1]||id,last=H.slice(-28);
  openSheet(`<h2>${esc(n)}</h2><div class="stats"><div><b class="num">${pct(h.rate)}</b><span>Completed</span></div><div><b class="num">${h.run}</b><span>Streak now</span></div><div><b class="num">${h.best}</b><span>Best streak</span></div></div><h3>By weekday</h3><div class="card"><div class="bars">${[1,2,3,4,5,6,0].map(i=>`<div class="${h.weak===i?'lo':''}"><span class="num">${h.by[i]==null?'':Math.round(h.by[i]*100)}</span><i style="height:${h.by[i]==null?0:Math.round(h.by[i]*78)}%"></i>${DOW[i].slice(0,2)}</div>`).join('')}</div><p class="sm" style="margin-top:12px">${h.weak!=null?`${DOW[h.weak]} is your hardest day, at ${pct(h.weakRate)}. A two-minute version counts.`:h.n<14?'Your weakest day shows after two weeks of ticks.':'No weak day. Lovely.'}</p></div><h3>Last four weeks</h3><div class="card"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;justify-items:center">${'<i></i>'.repeat(last.length?(M.dow(last[0].d)+6)%7:0)}${last.map(x=>mk(x.marks[id]||'skip')).join('')}</div></div><p class="sm dim" style="margin:12px 4px 0">One miss a week never breaks a streak.</p>`);
}
let daySel=null;
function daySheet(d){
  const c=ctx();if(d<M.START||d>c.today)return C.planSheet(d);
  const l=M.tasks(c.S,d,c.today),x=c.S.days[d]||{},fix=M.canFix(d,today),p=M.pauseOf(c.S,d),col=M.dayColor(c.S,d,c.today,l);
  const top=sheet.open?sheet.querySelector('.sh')?.scrollTop:0;
  openSheet(`<h2>${fmt(d,{weekday:'long',day:'numeric',month:'long'})}</h2><p class="dim" style="margin-top:6px">${p?esc(p.why||'Paused'):{green:'All must-dos done',amber:'More than half the way',red:'A lighter day',open:'In progress',grey:'Nothing planned'}[col]||''}${x.mood?' · Felt '+MOOD[x.mood-1].toLowerCase():''}${x.energy?' · Energy '+ENERGY[x.energy-1].toLowerCase():''}</p>${x.photo?`<div style="margin-top:14px">${img(x.photo,'class="photo"')}</div>`:''}${x.note?`<div class="card"><p style="white-space:pre-wrap">${esc(x.note)}</p></div>`:''}${fix?`<div class="chips"><button class="pill" data-do="close-past" data-d="${d}">${x.note||x.photo?'Edit note or photo':'Add a note or photo'}</button></div>`:''}${M.GROUPS.map(g=>{const a=l.filter(t=>t.grp===g);return a.length?`<h3>${g}</h3><div class="list">${a.map(t=>{const m=M.mark(c.S,d,t,c.today),on=daySel===t.id;return`<button class="hb" ${fix?`data-do="fix" data-d="${d}" data-id="${t.id}" aria-expanded="${on}"`:'style="cursor:default"'}>${mk(m)}<span><b>${esc(t.title)}</b>${x.t?.[t.id]?.why?`<small>${esc(x.t[t.id].why)}</small>`:''}</span></button>${on?`<div class="four" style="margin:0 12px 12px">${[['d','done','Done'],['h','half','Partly'],['s','skip','Skip'],['','miss','Clear']].map(([s,i,n])=>`<button data-do="fix-to" data-d="${d}" data-id="${t.id}" data-s="${s}" style="background:var(--fill)">${mk(s?i:d===today?'open':M.mark({...c.S,days:{}},d,t,c.today))}${n}</button>`).join('')}</div>`:''}`}).join('')}</div>`:''}).join('')}<p class="sm dim" style="margin:16px 4px 0">${fix?'Tap a task to correct it. Days stay open for a week.':'This day is settled. Days can be corrected for a week.'}</p>`);
  sheet.querySelector('.sh').scrollTop=top||0;
}

/* ---------- full screen: guided routines and the meditation timer ---------- */
let guide=null,fullGone=0;
function openFull(tone,html){clearTimeout(fullGone);full.className=(full.open?'up ':'')+tone;full.innerHTML=`<div class="fs">${html}</div>`;if(!full.open)full.showModal();full.getBoundingClientRect();full.classList.add('up');full.querySelector('h2')?.focus({preventScroll:true})}
function closeFull(){guide=null;if(!full.open)return;full.classList.remove('up');fullGone=setTimeout(()=>{full.close();full.innerHTML=''},still.matches?0:300);render()}
full.addEventListener('cancel',e=>{e.preventDefault();if(calm.on)calm.pause(true);else closeFull()});
const tone=()=>guide?.g==='Morning'?'am':'pm';
function startGuide(g){const ids=M.tasks(S,today,today).filter(t=>t.grp===g&&M.mark(S,today,t,today)==='open').map(t=>t.id);if(!ids.length)return;guide={g,ids,i:0};drawGuide()}
function drawGuide(){
  const{g,ids,i}=guide,bar=`<div class="fh"><button class="round" data-do="end-guide" aria-label="Leave">${ic('x')}</button><span class="sm num">${i<ids.length?i+1+' of '+ids.length:g}</span><span style="width:44px"></span></div>${arc(i/ids.length)}`;
  if(i>=ids.length){const nx=M.tasks(S,today,today).find(t=>M.mark(S,today,t,today)==='open');
    return openFull(tone(),bar+`<div class="fm in"><h2 tabindex="-1">${g==='Night'?'That’s everything.':'Morning done.'}</h2><p>${g==='Night'?'Close the day, then rest.':nx?'Next is '+esc(nx.title.replace(/^./,c=>c.toLowerCase()))+', when you’re ready.':'The day is yours.'}</p></div><div class="ff"><button class="big" data-do="${g==='Night'?'guide-close':'end-guide'}">${g==='Night'?'Close the day':'Carry on'}</button></div>`)}
  const t=find(ids[i]);if(!t){guide.i++;return drawGuide()}
  const fin=M.mark(S,today,t,today)==='done',m=t.id==='meditate';
  openFull(tone(),bar+`<div class="fm in"><h2 tabindex="-1">${esc(t.title)}</h2><p>${esc(t.meal?t.meal[1]:subtitle(t,today))}</p>${t.meal?`<ul>${t.meal[2].split(' · ').map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${m?`<button class="pill" data-do="sit-go">${ic('play')}Begin ${esc(calmName())}</button>`:''}${t.gym?`<button class="pill" data-do="info" data-id="move">See today’s exercises</button>`:''}</div><div class="ff"><button class="big" data-do="guide-done" data-id="${t.id}">${ic('check')}${fin?'Done, next':m?'Already done':'Done'}</button><div class="two"><button data-do="guide-back" ${i?'':'disabled'}>Back</button><button data-do="guide-next">Not now</button></div></div>`);
}
const calmName=()=>{const c=calm.last();return c.min+' min, '+(c.name||CALM.PROG[c.k].n).replace(/^./,x=>c.name?x:x.toLowerCase())};
function sat(d,min,full){                              // a finished sit ticks the day it began on
  const cur=day(d).t?.meditate,tot=calm.sits().filter(x=>x.d===d).reduce((a,x)=>a+x.min,0);setMark(d,'meditate',full||cur?.s==='d'?'d':'h',{min:tot});
}

/* ---------- Vision ---------- */
const AREAS={body:['Body',['move','walkL','walkD','m2','m3','m5'],'#ee7a5c','#7a2436','Strong and light','Train four days a week'],income:['Income',['job','free','income'],'#f0b13a','#74420c','Free to choose','Reach my first steady freelance month'],skills:['Skills',['read','free'],'#35a9c9','#123f63','Always learning','Finish twelve books'],mind:['Mind',['meditate','read','sleep'],'#7b66d9','#1b1a50','Calm and clear','Meditate most days']};
const areaIds=k=>S.vision[k]?.habits||AREAS[k][1];

function areaNow(k,H){
  const ids=areaIds(k),list=M.tasks(S,today,today).filter(t=>ids.includes(t.id)),n=list.filter(t=>M.mark(S,today,t,today)==='done').length;
  return{n,of:list.length,rate:M.rate(H.slice(-28).flatMap(h=>ids.map(i=>h.marks[i])))};
}
function vVision(){
  const H=M.history(S,today);
  const cards=Object.entries(AREAS).map(([k,a])=>{const v=S.vision[k]||{},p=areaNow(k,H),ph=(v.photos||[]).slice(0,3);
    return`<button class="vis" data-k="a-${k}" data-do="area" data-a="${k}" style="--a:${a[2]};--b:${a[3]}"><div class="pics n${ph.length}">${ph.length?ph.map(x=>img(x)).join(''):`<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M60 190a120 120 0 0 1 240 0" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.500"/><g style="transform-origin:180px 190px;transform:rotate(${-80*(1-(p.rate||0))}deg)"><circle cx="180" cy="70" r="30" fill="#fff" opacity=".18"/><circle cx="180" cy="70" r="13" fill="#ffe3a0"/></g></svg>`}</div><div class="tx"><span class="sm">${a[0]}</span><h2>${esc(v.words||a[4])}</h2><span class="sm">${esc(v.goal||'Tap to set your goal')}</span><div class="bar"><i style="width:${Math.round((p.rate||0)*100)}%"></i></div><span class="xs num">${p.of?`${p.n} of ${p.of} today`:'Resting today'}${p.rate==null?'':` · ${Math.round(p.rate*100)}% over four weeks`}</span></div></button>`}).join('');
  const ids=LINES.map(([k,def,hs])=>{const n=M.ticks(S,hs);return`<button class="hb" data-do="line" data-id="${k}"><span><b>${esc(S.conf.identity?.[k]||def)}</b><small>${n?plural(n,'tick')+' of proof':'Your first tick is the first proof'}</small></span><span class="dots" aria-hidden="true">${[6,5,4,3,2,1,0].map(i=>`<i class="${hs.some(h=>/[dh]/.test(day(M.add(today,-i)).t?.[h]?.s||''))?'on':''}"></i>`).join('')}</span></button>`}).join('');
  return`<div class="plain" data-k="h"><h1>Vision</h1><p class="lede">What it’s all for.</p></div><div class="board" data-k="b">${cards}</div><section class="g" data-k="i"><div class="gh"><h2>Who I’m becoming</h2></div><div class="list">${ids}</div></section><section class="g" data-k="l"><div class="gh"><h2>Letter to myself</h2></div>${letterCard()}</section>`+status();
}
const LINES=[['move','I’m someone who trains',['move','walkL','walkD']],['job','I do work I’m proud of',['job']],['free','I’m a freelancer people trust',['free']],['income','I build my own income',['income']],['read','I’m a reader',['read']],['calm','I make room for calm',['meditate']],['meals','I eat to feel strong',['m1','m2','m3','m4','m5']],['care','I look after myself',['wake','bath','skinAm','skinPm']],['rest','I protect my rest',['rest','left','sleep']]];
function lineSheet(k){const[,def,hs]=LINES.find(x=>x[0]===k),n=M.ticks(S,hs);
  openSheet(`<h2>${esc(S.conf.identity?.[k]||def)}</h2><p class="dim" style="margin-top:6px">${n?plural(n,'tick')+' say so.':'Every tick is a small vote for this.'}</p>${field('conf','identity',k,'In my own words',def,80)}<h3>Proof</h3><div class="card">${hs.map(h=>`<div class="kv"><span>${M.HABITS[h][0]}</span><b class="num">${M.ticks(S,[h])}</b></div>`).join('')}</div>`,{close:render})}
function area(k){
  const a=AREAS[k],v=S.vision[k]||{},p=areaNow(k,M.history(S,today)),ids=areaIds(k),w=M.why(S,ids);
  openSheet(`<h2>${a[0]}</h2><div class="stats" style="grid-template-columns:1fr 1fr"><div><b class="num">${p.n} of ${p.of}</b><span>Done today</span></div><div><b class="num">${p.rate==null?'New':Math.round(p.rate*100)+'%'}</b><span>Over four weeks</span></div></div><h3>Photos</h3><div class="pg">${(v.photos||[]).map(x=>`<div>${img(x)}<button data-do="unphoto" data-a="${k}" data-p="${esc(x)}" aria-label="Remove photo">${ic('x')}</button></div>`).join('')}${(v.photos||[]).length<6?`<label class="addp" for="vphoto" aria-label="Add a photo">${ic('plus')}</label>`:''}</div><input type="file" id="vphoto" data-a="${k}" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"><p class="sm dim" id="vmsg" role="status" style="margin-top:8px"></p>${field('vision',k,'words','Words that pull me forward',a[4],60)}${field('vision',k,'goal','My goal for 2027',a[5])}<h3>Daily tasks behind it</h3><div class="chips">${M.DEFAULT.filter(i=>i!=='left').map(i=>`<button class="pill" role="checkbox" data-do="link" data-a="${k}" data-id="${i}" aria-checked="${ids.includes(i)}">${M.HABITS[i][0]}</button>`).join('')}</div>${field('vision',k,'obstacle','What’s most likely to get in the way?','I get home late and tired')}${w?`<p class="sm dim" style="margin:8px 4px 0">Your most common reason so far: ${esc(w.toLowerCase())}.</p>`:''}${field('vision',k,'plan','If that happens, I’ll','do the two-minute version')}`,{close:render});
}
async function addVisionPhoto(file,k){const id=await upload(file,t=>{const m=$('#vmsg');if(m)m.textContent=t});if(!id)return;flush();store.save('vision',k,{photos:[...(S.vision[k]?.photos||[]),id]});if(sheet.open&&$('#vphoto')?.dataset.a===k)area(k);render()}
const daysTo=()=>Math.max(0,M.diff(today,M.OPEN));
function letterCard(){
  const s=M.letterState(S,today),l=S.conf.letter||{};
  return s==='draft'?`<button class="note" data-do="letter">${ic('pen')}<span><b>${l.text?'Finish your letter':'Write to yourself'}</b><span class="sm dim">It opens on 31 December 2027</span></span>${ic('right')}</button>`
  :s==='sealed'?`<div class="next" style="text-align:center"><div style="display:grid;place-items:center;color:var(--gold-ink)">${ic('lock')}</div><h2 class="num" style="font-size:52px;margin-top:6px">${daysTo()}</h2><p class="dim">${daysTo()===1?'day':'days'} until your letter opens</p></div>`
  :`<button class="note" data-do="letter">${ic('pen')}<span><b>Your letter is open</b><span class="sm dim">Read it beside your real year</span></span>${ic('right')}</button>`;
}
function letter(){
  const s=M.letterState(S,today),l=S.conf.letter||{};if(s==='sealed')return;
  if(s==='draft')return openSheet(`<h2>Letter to myself</h2><p class="dim" style="margin-top:6px">What do you hope is true on 31 December 2027? What should you remember?</p><textarea id="lt" data-f="conf|letter|text" maxlength="20000" style="min-height:260px;margin-top:16px" aria-label="Your letter" placeholder="Dear me,">${esc(l.text||'')}</textarea><p class="err" id="le" role="alert"></p><button class="big" data-do="seal" style="width:100%;margin-top:12px">${ic('lock')}Seal until 31 December</button><p class="sm dim" style="margin-top:12px;text-align:center">Your draft saves as you type. Once sealed, you can’t read or change it until it opens.</p>`,{close:render});
  const r=M.results(S,today),u={weight:'kg',waist:'cm'},two=(n,k)=>r[k]?`<div class="kv"><span>${n}</span><b class="num">${k==='income'?money(r[k][0])+' to '+money(r[k][1]):r[k][0]+' to '+r[k][1]+' '+u[k]}</b></div>`:'';
  openSheet(`<h2>Dear me</h2><p class="dim" style="margin-top:6px">Sealed on ${fmt(M.key(l.sealed),{day:'numeric',month:'long',year:'numeric'})}</p><div class="card"><p style="white-space:pre-wrap">${esc(l.text)}</p></div><h3>What really happened</h3><div class="stats"><div><b class="num">${r.green}</b><span>Full days</span></div><div><b class="num">${pct(r.rate)}</b><span>Must-dos</span></div><div><b class="num">${r.ticks.toLocaleString('en-IN')}</b><span>Ticks</span></div></div><div class="card">${r.best.map(([id,n])=>`<div class="kv"><span>${M.HABITS[id][0]}</span><b class="num">${n}-day best</b></div>`).join('')}${two('Weight','weight')}${two('Waist','waist')}${two('Monthly income','income')}</div>${Object.entries(AREAS).filter(([k])=>S.vision[k]?.goal).map(([k,a])=>`<div class="card"><p class="sm dim">${a[0]} goal</p><p><b>${esc(S.vision[k].goal)}</b></p></div>`).join('')}`);
}

/* ---------- Me ---------- */
const money=n=>'₹'+Number(n).toLocaleString('en-IN');
const noted=()=>Object.keys(S.days).filter(d=>S.days[d].note||S.days[d].photo).sort().reverse();
const entry=(d,tag)=>{const x=day(d);return`<button class="hb" data-k="j-${d}" data-do="memory" data-d="${d}">${x.photo?img(x.photo,'class="th"'):''}<span><b>${tag||fmt(d,{weekday:'short',day:'numeric',month:'long'})}</b><small class="cl">${esc(x.note||(x.mood?'Felt '+MOOD[x.mood-1].toLowerCase():'A photo'))}</small></span>${ic('right')}</button>`};
function memories(){
  const out=[],dd=today.slice(8),w=M.add(today,-7);
  for(let y=+today.slice(0,4),m=+today.slice(5,7)-1,i=1;i<=24;i++,m--){if(m<1){m=12;y--}const d=`${y}-${String(m).padStart(2,'0')}-${dd}`;if(day(d).note||day(d).photo)out.push([d,i===12?'One year ago':plural(i,'month')+' ago'])}
  if(day(w).note||day(w).photo)out.unshift([w,'A week ago']);
  return out.slice(0,3);
}
function vMe(){
  const all=noted(),q=me.q.trim().toLowerCase(),hits=q?all.filter(d=>(S.days[d].note||'').toLowerCase().includes(q)||fmt(d,{weekday:'long',day:'numeric',month:'long'}).toLowerCase().includes(q)):all,show=q||me.all?hits.slice(0,200):hits.slice(0,3),mem=memories(),ph=all.filter(d=>S.days[d].photo);
  const link=(i,t,s,a)=>`<button class="lnk" data-do="${a}" style="width:100%">${ic(i)}<span><b>${t}</b><span class="sm dim">${s}</span></span>${ic('right')}</button>`;
  const wk=goalsOf(today),mo=S.months[today.slice(0,7)]||{},nm=['weight','waist','income'].filter(k=>mo[k]).length;
  return`<div class="plain" data-k="h"><h1>Me</h1></div><div class="stats" data-k="ms"><div><b class="num">${Object.values(S.days).filter(x=>x.note).length}</b><span>Notes</span></div><div><b class="num">${ph.length}</b><span>Photos</span></div><div><b class="num">${Object.values(S.days).reduce((a,x)=>a+Object.values(x.t||{}).filter(k=>/[dh]/.test(k.s)).length,0).toLocaleString('en-IN')}</b><span>Ticks</span></div></div><input type="text" inputmode="search" data-k="q" id="q" placeholder="Search my journal" aria-label="Search my journal" autocomplete="off" value="${esc(me.q)}" style="margin-top:16px">
  ${!q&&mem.length?`<section class="g" data-k="mem"><div class="gh"><h2>On this day</h2></div><div class="list">${mem.map(([d,t])=>entry(d,t)).join('')}</div></section>`:''}
  <section class="g" data-k="j"><div class="gh"><h2>Journal</h2>${!q&&all.length>3?`<button class="guide" data-do="all-notes">${me.all?'Show less':'See all '+all.length}</button>`:''}</div>${show.length?`<div class="list">${show.map(d=>entry(d)).join('')}</div>`:`<div class="empty"><h2>${q?'Nothing found':'Your story starts tonight'}</h2><p${q?' style="margin-bottom:0"':''}>${q?'Try another word or a month.':'One line when you close the day is enough.'}</p>${q?'':'<button class="pill" data-do="close-day">Close the day</button>'}</div>`}</section>
  ${!q&&ph.length?`<section class="g" data-k="ph"><div class="gh"><h2>A photo a day</h2>${ph.length>6?`<button class="guide" data-do="photos">See all ${ph.length}</button>`:''}</div><div class="pg">${ph.slice(0,6).map(pic).join('')}</div></section>`:''}
  ${q?'':`<section class="g" data-k="m"><div class="card" style="margin:0;padding-block:8px">${link('goal','Weekly goals',wk.free||wk.income?'This week is set':'One for freelancing, one for income','week-goals')}${link('chart','This month’s numbers',nm?nm+' of 3 added':'Weight, waist and income','numbers')}${link('link','Mood and habits','Patterns in your days','patterns')}</div><div class="card" style="padding-block:8px">${link('edit','Edit my routine','Rename, resize, switch off, repeat','routine')}${link('star','My must-dos',M.cfgAt(S,today).musts.length+' chosen','musts')}${link('save','Backup and restore','Keep a copy of everything','backup')}</div></section>`}`+status();
}
const pic=d=>`<button data-do="memory" data-d="${d}" aria-label="Photo from ${fmt(d,{day:'numeric',month:'long'})}">${img(S.days[d].photo)}</button>`;
app.addEventListener('input',e=>{if(e.target.id==='q'){me.q=e.target.value;render()}});
function photos(){const by={};for(const d of noted())if(day(d).photo)(by[d.slice(0,7)]=by[d.slice(0,7)]||[]).push(d);openSheet('<h2>A photo a day</h2>'+Object.entries(by).map(([m,l])=>`<h3>${fmt(m+'-01',{month:'long',year:'numeric'})}</h3><div class="pg">${l.map(pic).join('')}</div>`).join(''))}
function memory(d){if(d>=M.START&&d<=today)return daySheet(d);const x=day(d);openSheet(`<h2>${fmt(d,{weekday:'long',day:'numeric',month:'long'})}</h2>${x.photo?`<div style="margin-top:14px">${img(x.photo,'class="photo"')}</div>`:''}${x.note?`<div class="card"><p style="white-space:pre-wrap">${esc(x.note)}</p></div>`:''}`)}
function weekGoals(){
  const now=M.monday(today),nx=M.add(now,7),past=Object.keys(S.weeks).filter(w=>w<now&&(S.weeks[w].free||S.weeks[w].income)).sort().reverse();
  const tog=(w,k)=>S.weeks[w]?.[k]?`<button class="sw" role="switch" data-do="reached" data-w="${w}" data-f2="${k}" aria-checked="${!!S.weeks[w][k+'Done']}"><span>${esc(S.weeks[w][k])}<br><span class="sm dim">${k==='free'?'Freelancing':'Income'}</span></span><i></i></button>`:'';
  const block=(w,t)=>`<h3>${t}</h3>${S.weeks[w]?.free||S.weeks[w]?.income?`<div class="card" style="padding-block:4px">${tog(w,'free')}${tog(w,'income')}</div>`:''}<div class="chips"><button class="pill" data-do="set-goals" data-w="${w}">${S.weeks[w]?.free||S.weeks[w]?.income?'Edit':'Set two goals'}</button></div>`;
  openSheet(`<h2>Weekly goals</h2><p class="dim" style="margin-top:6px">Switch one on when you reach it.</p>${block(now,'This week')}${block(nx,'Next week')}${past.length?'<h3>Earlier</h3>'+past.map(w=>`<div class="card" style="padding-block:4px"><p class="sm dim" style="padding-top:10px">From ${fmt(w,{day:'numeric',month:'long'})}</p>${tog(w,'free')}${tog(w,'income')}</div>`).join(''):''}`,{close:render});
}
const METRICS=[['weight','Weight','kg'],['waist','Waist','cm'],['income','Income','₹']];
function numbers(){
  const m=me.m||today.slice(0,7),f=m+'-01',pv=M.add(f,-1).slice(0,7),nx=M.add(f,35).slice(0,7),x=S.months[m]||{},ms=Object.keys(S.months).sort();
  const chart=([k,n,u])=>{const l=ms.filter(i=>S.months[i][k]>0).map(i=>[i,S.months[i][k]]);if(l.length<2)return'';const v=l.map(i=>i[1]),lo=Math.min(...v),hi=Math.max(...v),X=i=>10+i*300/(l.length-1),Y=y=>hi===lo?35:60-50*(y-lo)/(hi-lo),show=y=>u==='₹'?money(y):y+' '+u;
    return`<div class="card"><div class="kv"><span>${n}</span><b class="num">${show(v[0])} to ${show(v[v.length-1])}</b></div><svg viewBox="0 0 320 70" style="width:100%;display:block" role="img" aria-label="${n} by month"><path d="M${v.map((y,i)=>X(i)+' '+Y(y)).join('L')}" fill="none" stroke="var(--gold)" stroke-width="2.500" stroke-linejoin="round"/>${v.map((y,i)=>`<circle cx="${X(i)}" cy="${Y(y)}" r="4" fill="var(--gold)"/>`).join('')}</svg><div class="kv xs dim" style="padding:4px 0 0"><span>${fmt(l[0][0]+'-01',{month:'short'})}</span><span>${fmt(l[l.length-1][0]+'-01',{month:'short'})}</span></div></div>`};
  openSheet(`<h2>My numbers</h2><div class="nav" style="margin:16px 0 0"><button data-do="num-month" data-m="${pv}" ${m>'2027-01'?'':'disabled'} aria-label="Earlier month">${ic('left')}</button><b>${fmt(f,{month:'long',year:'numeric'})}</b><button data-do="num-month" data-m="${nx}" ${nx<=today.slice(0,7)?'':'disabled'} aria-label="Later month">${ic('right')}</button></div>${METRICS.map(([k,n,u])=>`<label class="f" for="n-${k}">${n}, ${u}</label><input type="text" inputmode="decimal" id="n-${k}" data-f="months|${m}|${k}" maxlength="12" value="${x[k]??''}" autocomplete="off">`).join('')}<p class="sm dim" style="margin:10px 4px 0">Once a month is enough. It saves as you type.</p>${METRICS.map(chart).join('')}`,{close(){me.m=null;render()}});
}
function patterns(){
  const r=M.links(S,today);
  openSheet(`<h2>Mood and habits</h2><p class="dim" style="margin-top:6px">${r.list.length?'Patterns from your own days, not proof.':''}</p>${r.list.length?r.list.map(x=>`<div class="card"><p>On days with <b>${M.HABITS[x.id][0].toLowerCase()}</b>, your mood averages <b class="num">${x.yes.toFixed(1)}</b> out of 5. On other days it’s <b class="num">${x.no.toFixed(1)}</b>.</p><p class="sm dim">From ${x.days} days</p></div>`).join(''):`<div class="empty" style="margin-top:12px"><h2>${r.n<21?'A little more time':'No clear pattern yet'}</h2><p style="margin-bottom:0">${r.n<21?`Patterns need 21 days of mood. You have ${r.n}.`:'Your mood looks much the same with and without each habit. That’s fine too.'}</p></div>`}`);
}
// Edits are kept with the date they start from, so earlier days stay exactly as they were.
function routineSheet(){
  const c=M.cfgAt(S,today),cus=Object.entries(S.todos).filter(([,x])=>!x.gone&&(x.rep?!x.to||x.to>=today:!x.done)).map(([id,x])=>({id,title:c.edits[id]?.title||x.title,grp:c.edits[id]?.grp||x.grp,rep:x.rep}));
  const base=M.DEFAULT.map(id=>({id,title:c.edits[id]?.title||M.HABITS[id][0],grp:c.grp?.[id]||c.edits[id]?.grp||M.HABITS[id][1]}));
  openSheet(`<h2>Edit my routine</h2><p class="dim" style="margin-top:6px">Changes start today. Earlier days never change.</p>${M.GROUPS.map(g=>{const l=[...base,...cus].filter(t=>t.grp===g);return l.length?`<h3>${g}</h3><div class="list">${l.map(t=>`<button class="hb" data-do="edit-task" data-id="${t.id}"><span><b>${esc(t.title)}</b>${c.edits[t.id]?.off?'<small>Switched off</small>':t.rep?'<small>Repeats</small>':t.rep===null?'<small>Just once</small>':''}</span>${ic('right')}</button>`).join('')}</div>`:''}).join('')}<button class="big" data-do="add" style="width:100%;margin-top:18px">Add a task</button>`);
}
function editTask(id){
  const c=M.cfgAt(S,today),e=c.edits[id]||{},x=S.todos[id],t=[today,M.add(today,1),...[2,3,4,5,6].map(i=>M.add(today,i))].map(d=>M.tasks({...S,conf:{main:{...M.main(S),v:[{...c,from:'2000-01-01',edits:{...c.edits,[id]:{...e,off:false}}}]}}},d).find(t=>t.id===id)).find(Boolean),grp=c.grp?.[id]||e.grp||x?.grp||M.HABITS[id]?.[1],rep=e.rep||x?.rep;
  openSheet(`<h2>${esc(e.title||x?.title||M.HABITS[id][0])}</h2>${x?'':`<div class="card" style="padding-block:4px"><button class="sw" role="switch" id="eon" data-do="toggle" aria-checked="${!e.off}"><span>In my routine</span><i></i></button></div>`}<label class="f" for="et">Name</label><input type="text" id="et" maxlength="90" value="${esc(e.title||x?.title||M.HABITS[id][0])}"><label class="f" for="em">Minutes</label><input type="text" inputmode="numeric" id="em" maxlength="3" value="${e.min??t?.min??15}">${rep?`<label class="f">On these days</label><div class="five" id="ed" style="grid-template-columns:repeat(7,1fr)">${[1,2,3,4,5,6,0].map(i=>`<button role="checkbox" data-do="toggle" data-v="${i}" aria-checked="${rep.includes(i)}" aria-label="${DOW[i]}">${DOW[i].slice(0,2)}</button>`).join('')}</div>`:''}<label class="f">Part of the day</label><div class="chips" id="eg">${M.GROUPS.map(g=>`<button class="pill" role="radio" data-do="radio" aria-checked="${g===grp}">${g}</button>`).join('')}</div>${/^m\d$|^move$/.test(id)?'<p class="sm dim" style="margin:14px 4px 0">Food, exercises and targets still come from your plan.</p>':''}<p class="err" id="ee" role="alert"></p><button class="big" data-do="save-edit" data-id="${id}" style="width:100%;margin-top:16px">Save</button>${x?`<button class="pill" data-do="remove" data-id="${id}" style="margin-top:14px;color:var(--red)">${x.rep?'Stop repeating':'Delete task'}</button>`:e.title||e.min!=null||e.grp?`<button class="pill" data-do="reset-edit" data-id="${id}" style="margin-top:14px">Back to the original</button>`:''}`);
}
function saveEdit(id){
  if(!canSet())return;const c=M.cfgAt(S,today),x=S.todos[id],title=$('#et').value.trim(),min=+$('#em').value,grp=radio('#eg').textContent,days=[...document.querySelectorAll('#ed [aria-checked=true]')].map(b=>+b.dataset.v);
  if(!title)return $('#ee').textContent='Give it a name.';if(!(min>=0&&min<=720))return $('#ee').textContent='Use minutes from 0 to 720.';if($('#ed')&&!days.length)return $('#ee').textContent='Choose at least one day.';
  if(x&&!x.rep){store.save('todos',id,{title,min,grp});refreeze()}
  else{const e={...c.edits[id],min};if(x||title!==M.HABITS[id][0]){e.title=title;e.label=title}else{delete e.title;delete e.label}if($('#eon'))e.off=$('#eon').getAttribute('aria-checked')!=='true';if(x)e.rep=days;e.grp=grp;setCfg({edits:{...c.edits,[id]:e},grp:c.grp?{...c.grp,[id]:grp}:null})}
  routineSheet();render();toast('Saved from today on');
}
let pack=null,ready=null;
function backupSheet(){
  const n=Object.keys(S.days).length,lb=S.conf.backup?.last;pack=ready=null;
  openSheet(`<h2>Backup and restore</h2><p class="dim" style="margin-top:6px">Everything saves by itself, on this iPhone only. Deleting the app deletes it, so keep a copy somewhere safe, such as Files or iCloud Drive.</p><div class="card"><p><b>Save a copy</b></p><p class="sm dim">${plural(n,'day')}, with photos, notes, goals and settings. Your letter is inside the file, sealed or not.${lb?' Last copy: '+fmt(lb,{day:'numeric',month:'long'})+'.':''}</p><button class="big" id="bsave" data-do="save-backup" disabled style="width:100%;margin-top:12px">Getting it ready</button></div><div class="card"><p><b>Restore</b></p><p class="sm dim">This adds what’s missing. It never erases anything here.</p><div class="chips"><label class="pill" for="bfile">Choose file</label></div><input type="file" id="bfile" accept=".json,application/json,text/plain" style="position:absolute;opacity:0;width:1px;height:1px"><label class="f" for="bt2">Or paste a copied backup</label><textarea id="bt2" style="min-height:64px"></textarea><div class="chips"><button class="pill" data-do="paste-backup">Check it</button></div></div><div id="bmsg" role="status"></div>`);
  flush();store.backup().then(b=>{ready=new File([b],`meridian-${today}.json`,{type:'application/json'});const s=$('#bsave');if(s){s.disabled=false;s.textContent='Save a copy'+(b.size>1e6?', '+(b.size/1e6).toFixed(0)+' MB':'')}}).catch(()=>{const s=$('#bsave');if(s)s.textContent='Couldn’t prepare it. Close and try again.'});
}
function readBackup(text){const r=store.check(text),b=$('#bmsg');if(!b)return;pack=r.data?r:null;b.innerHTML=`<div class="card"><p>${r.error||`<b>${plural(r.days,'day')}</b>${r.pics?' and '+plural(r.pics,'photo'):''}, saved on ${/^\d{4}-\d\d-\d\d$/.test(r.made)?fmt(r.made,{day:'numeric',month:'long',year:'numeric'}):'an earlier day'}.`}</p>${r.error?'':'<button class="big" data-do="restore" style="width:100%;margin-top:12px">Restore</button>'}</div>`;b.scrollIntoView({block:'nearest'})}

/* ---------- installing ---------- */
const inBrowser=()=>navigator.standalone===false;       // only true in Safari on an iPhone, before it is on the Home Screen
const installNote=()=>inBrowser()?`<button class="note inst" data-k="inst" data-do="install">${ic('plus')}<span><b>Add Meridian to your Home Screen first</b><span class="sm">Ticks made here in Safari don’t move across</span></span>${ic('right')}</button>`:'';
const STEPS=['Tap the Share button in Safari. On newer iPhones it’s behind the three dots.','Scroll down and tap Add to Home Screen.','Keep Open as Web App on, then tap Add.','Close Safari. Open Meridian from its new icon.'].map((x,i)=>`<div class="kv"><span><b class="num">${i+1}</b></span><p style="flex:1">${x}</p></div>`).join('');
const installSheet=()=>openSheet(`<h2>Make it an app</h2><div class="card steps">${STEPS}</div>`);

/* ---------- render and events ---------- */
// Shown until the plan is opened with its code. In Safari on a phone, installing comes first.
let opening=true,here=false;
function locked(){
  if(opening){morph(app,'');return}
  const inst=inBrowser()&&!here;
  morph(app,`<div class="lockp" data-k="lock-${inst}"><div>${arc(.5)}<h1>Meridian</h1><p>One calm day at a time.</p></div>${inst?`<div class="card steps">${STEPS}</div><button class="pill" data-do="lock-here" style="margin:auto">Use it in Safari instead</button>`:`<form class="card" id="lf"><label for="lc"><b>Your code</b></label><p class="sm dim">You only type it once on this phone.</p><input type="text" id="lc" maxlength="20" placeholder="xxxx-xxxx-xxxx" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false"><p id="le" class="sm" role="alert" style="min-height:1.5em;color:var(--red)"></p><button class="big" id="lb" data-do="unlock" type="button" style="width:100%">Open</button></form>`}</div>`);
}
function render(){
  paintSky();if(!PLAN.ready)return locked();
  morph(app,({today:vToday,track:vTrack,calm:calm.view,vision:vVision,me:vMe})[view]());
  morph($('#tabs'),[['today','sun','Today'],['track','track','Track'],['calm','calm','Calm'],['vision','vision','Vision'],['me','me','Me']].map(([k,i,n])=>`<button data-do="tab" data-v="${k}" ${view===k?'aria-current="page"':''}>${ic(i)}${n}</button>`).join(''));
}
const DO={
  undo(){const f=undo;undo=null;toastEl.classList.remove('on');f?.()},close:closeSheet,
  'to-charts'(){tr.tab='charts';DO.tab({v:'track'})},'to-calm'(){closeSheet();DO.tab({v:'calm'})},'to-month'(b){tr.cal='month';tr.at=tr.sel=b.d;render();scrollTo(0,0)},
  tab(b){if(view===b.v)return scrollTo({top:0,behavior:still.matches?'auto':'smooth'});view=b.v;app.innerHTML='';render();app.classList.remove('in');void app.offsetWidth;app.classList.add('in');scrollTo(0,0)},
  done:b=>tick(b.id),info:b=>info(b.id),fold(b){fold[b.g]=!fold[b.g];render()},
  tiny(b){closeSheet();tick(b.id,'d',{tiny:true})},
  mark(b){if(b.s==='s')return skipSheet(b.id,today);closeSheet();if((day(today).t?.[b.id]?.s||'')===b.s)return;if(b.s)tick(b.id,b.s);else{setMark(today,b.id,'');render()}},
  why(b){const w=b.why||$('#why').value.trim()||'Skipped';if(b.d===today&&view==='today'){closeSheet();tick(b.id,'s',{why:w})}else{setMark(b.d,b.id,'s',{why:w});daySel=null;daySheet(b.d);render()}},
  remove(b){const x=S.todos[b.id],old={...x};store.save('todos',b.id,x.rep?{to:M.add(today,-1),...(x.from>=today?{gone:true}:{})}:{gone:true});refreeze();closeSheet();render();toast(x.rep?'Stopped. Past days stay as they were.':'Deleted',()=>{store.save('todos',b.id,{gone:old.gone||false,to:old.to||null});refreeze();render()})},
  add:b=>addSheet(b),'lock-here'(){here=true;render()},
  async unlock(){const i=$('#lc'),b=$('#lb'),m=$('#le');if(!i.value.trim())return i.focus();b.disabled=true;b.textContent='Opening';m.textContent='';const r=await Lock.open(i.value);if(r===true){i.blur();render();scrollTo(0,0);calm.recover();return}b.disabled=false;b.textContent='Open';m.textContent=r==='wrong'?'That code doesn’t match. Check each letter and try again.':'The plan couldn’t load. Check your internet and try again.'},
  install:installSheet,calv(b){tr.cal=b.v;tr.at=null;render()},range(b){tr.range=b.v;render()},pick(b){tr.sel=b.d;render()},'plan-day':b=>C.planSheet(b.d),update(){navigator.serviceWorker?.getRegistration().then(r=>r?.waiting?.postMessage('go'))},options,replan:doReplan,reorder,musts,pause:pauseSheet,'save-order':saveOrder,'save-task':saveTask,
  busy(){const on=!day(today).busy;saveDay(today,{busy:on});closeSheet();render();toast(on?'Only your must-dos today.':'Your full day is back.')},
  must(b,el){if(!canSet())return;const m=[...M.cfgAt(S,today).musts],i=m.indexOf(b.id),e=$('#me');e.textContent='';if(i>=0){if(m.length===1)return e.textContent='Keep at least one.';m.splice(i,1)}else{if(m.length>=5)return e.textContent='Five is the most. Turn one off first.';m.push(b.id)}setCfg({musts:m});el.setAttribute('aria-checked',i<0);render()},
  'start-pause'(){if(!canSet())return;const to=$('#pto').value||null;if(to&&to<today)return toast('Choose today or later.');const ps=(M.main(S).pauses||[]).filter(p=>p.from<=today).map(p=>!p.to||p.to>=today?{...p,to:M.add(today,-1)}:p).filter(p=>p.to>=p.from);setMain({pauses:[...ps,{from:today,to,why:radio('#pw').textContent}]});closeSheet();render();scrollTo(0,0)},
  resume(){if(!canSet())return;setMain({pauses:(M.main(S).pauses||[]).map(p=>today>=p.from&&(!p.to||today<=p.to)?{...p,to:M.add(today,-1)}:p).filter(p=>p.to>=p.from)});render();toast('Welcome back.')},
  radio(b,el){for(const x of el.parentNode.children)x.setAttribute('aria-checked',x===el);if(el.parentNode.id==='nr')$('#nd').hidden=b.v!=='rep'},
  toggle(b,el){el.setAttribute('aria-checked',el.getAttribute('aria-checked')!=='true')},
  'goals-next':()=>goals(M.add(M.monday(today),7)),'goals-this':()=>goals(M.monday(today)),
  'save-goals'(b){store.save('weeks',b.w,{free:$('#gf').value.trim(),income:$('#gi').value.trim()});closeSheet();render();toast('Goals saved')},
  phase(b){if(!canSet())return;const w=+b.w;setMain({phase2:w});closeSheet();render();toast(w?'Phase 2 starts '+fmt(PLAN.weekStart(w),{day:'numeric',month:'long'})+'.':'Staying with Phase 1.')},
  'close-day':()=>closeDay(),'close-past':b=>closeDay(b.d),
  mood:(b,el)=>{DO.radio(b,el);saveDay(onSheet?.d||today,{mood:+b.v})},energy:(b,el)=>{DO.radio(b,el);saveDay(onSheet?.d||today,{energy:+b.v})},
  tidy,raw(){const d=onSheet?.d||today;$('#nn').value=day(d).raw;saveNote();$('#rawb').hidden=true},
  closed(){const d=onSheet?.d||today;saveNote();saveDay(d,{closed:M.now()});closeSheet();render();toast('Saved. Good night.')},
  seg(b){tr.tab=b.v;tr.at=null;render();scrollTo(0,0)},go(b){tr.at=b.d;tr.sel=null;render()},habit:b=>habitSheet(b.id),
  day(b){daySel=null;daySheet(b.d)},year(b,el,e){const d=e.target.dataset.d;if(d){daySel=null;daySheet(d)}},
  fix(b){daySel=daySel===b.id?null:b.id;daySheet(b.d)},'fix-to'(b){if(b.s==='s')return skipSheet(b.id,b.d);setMark(b.d,b.id,b.s);daySel=null;daySheet(b.d);render()},
  guide:b=>startGuide(b.g),'end-guide':closeFull,'guide-next'(){guide.i++;drawGuide()},'guide-back'(){guide.i=Math.max(0,guide.i-1);drawGuide()},
  'guide-done'(b){if(day(today).t?.[b.id]?.s!=='d')setMark(today,b.id,'d');guide.i++;render();drawGuide()},'guide-close'(){closeFull();closeDay()},
  area:b=>area(b.a),line:b=>lineSheet(b.id),letter,
  unphoto(b){const old=S.vision[b.a].photos;flush();store.save('vision',b.a,{photos:old.filter(x=>x!==b.p)});area(b.a);render()},
  link(b,el){const ids=areaIds(b.a),on=!ids.includes(b.id);if(!on&&ids.length===1)return;store.save('vision',b.a,{habits:on?[...ids,b.id]:ids.filter(x=>x!==b.id)});el.setAttribute('aria-checked',on)},
  seal(b,el){flush();if(!(S.conf.letter?.text||'').trim())return $('#le').textContent='Write a few words first.';if(!el.dataset.sure){el.dataset.sure=1;el.textContent='Seal it for good?';return}store.save('conf','letter',{sealed:M.now()});closeSheet();render();toast('Sealed. See you on 31 December.')},
  memory(b){daySel=null;memory(b.d)},'all-notes'(){me.all=!me.all;render()},photos,'week-goals':weekGoals,'set-goals':b=>goals(b.w),reached(b,el){const k=b.f2+'Done',on=!S.weeks[b.w][k];store.save('weeks',b.w,{[k]:on});el.setAttribute('aria-checked',on)},
  numbers,'num-month'(b){flush();me.m=b.m;numbers()},patterns,routine:routineSheet,'edit-task':b=>editTask(b.id),'save-edit':b=>saveEdit(b.id),
  'reset-edit'(b){if(!canSet())return;const c=M.cfgAt(S,today),e={...c.edits},g=c.grp&&{...c.grp};delete e[b.id];if(g)delete g[b.id];setCfg({edits:e,grp:g});routineSheet();render();toast('Back to the original')},
  backup:backupSheet,async 'save-backup'(){if(!ready)return;
    try{if(navigator.canShare?.({files:[ready]}))await navigator.share({files:[ready]});else{const a=document.createElement('a');a.href=URL.createObjectURL(ready);a.download=ready.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}store.save('conf','backup',{last:today});toast('Backup saved');render()}
    catch(e){if(e?.name!=='AbortError'){const m=$('#bmsg');if(m)m.innerHTML='<div class="card"><p>The file wasn’t saved. Please try once more.</p></div>'}}},
  'paste-backup':()=>readBackup($('#bt2').value),async restore(b,el){if(!pack)return;const p=pack;pack=null;el.disabled=true;try{const n=await store.restore(p);closeSheet();render();toast(n?plural(n,'entry').replace('entrys','entries')+' restored':'Everything was already here')}catch{$('#bmsg').innerHTML='<div class="card"><p>It didn’t all fit on this phone. Free some space and try again. Nothing was erased.</p></div>'}}
};
const calm=Calm({S,$,esc,ic,store,plural,openSheet,closeSheet,openFull,closeFull,toast,render,sat,radio:e=>DO.radio({},e),left(next){if(guide){if(next)guide.i++;drawGuide()}else closeFull()},get today(){return today},get guiding(){return!!guide}});
const C=Charts({S,esc,ic,fmt,plural,img,openSheet,navRow,icon,span,MOOD,DOW,CKEY,get today(){return today}});
Object.assign(DO,calm.DO);
document.addEventListener('click',e=>{const el=e.target.closest('[data-do]');if(el&&!el.disabled)DO[el.dataset.do]?.(el.dataset,el,e)});
function roll(){const k=M.key(M.now());if(k!==today){today=k;hold.clear();out.clear();pops.clear();fold={};tr.at=null}render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else{roll();calm.shown()}});
addEventListener('pagehide',flush);
// Photos are read from the phone's storage only as they come into view.
const near=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){near.unobserve(e.target);const el=e.target;store.photo(el.dataset.ph,u=>{if(u)el.src=u;else el.classList.add('gone')});if(!el.src){const u=store.photo(el.dataset.ph);if(u)el.src=u}}},{rootMargin:'400px'});
const fill=()=>{for(const el of document.querySelectorAll('img[data-ph]:not([src])'))near.observe(el)};
new MutationObserver(fill).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{if(!document.hidden)roll()},60000);
new MutationObserver(paintSky).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paintSky);
store.subscribe(()=>render());
addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='lf')DO.unlock()});
store.start().then(()=>Lock.resume()).then(ok=>{opening=false;render();if(ok)calm.recover()});render();
if('serviceWorker'in navigator&&location.protocol!=='file:'){
  let fresh=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(fresh)location.reload()});
  const ask=()=>{fresh=true;toast('A new version is ready',()=>DO.update(),'Update')};
  navigator.serviceWorker.register('sw.js').then(r=>{if(r.waiting&&navigator.serviceWorker.controller)ask();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ask()})});document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
}
}
