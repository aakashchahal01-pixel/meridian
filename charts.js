// The calendar and every chart. Nothing here changes any saved record. A is the app's toolbox.
const Charts=A=>{
const{S,esc,ic,fmt,plural}=A;
const AR=[['body','Body'],['income','Income'],['skills','Skills'],['mind','Mind']],D1='SMTWTFS';
const hrs=m=>m<60?Math.round(m)+' min':(m/60).toFixed(m<600&&m%60?1:0).replace(/\.0$/,'')+' h';
const pc=x=>x==null?'–':Math.round(x*100)+'%';
const arcd=(cx,cy,r,a,b)=>{const p=t=>[cx+r*Math.cos(t),cy+r*Math.sin(t)],[x,y]=p(a),[u,v]=p(b);return`M${x.toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${u.toFixed(2)} ${v.toFixed(2)}`};

/* ---------- small ring for one day ---------- */
function ring(p,c,sz=40,w=3.5,track=true){const r=(sz-w)/2;return`<svg class="rg" viewBox="0 0 ${sz} ${sz}" aria-hidden="true">${track?`<circle cx="${sz/2}" cy="${sz/2}" r="${r}" class="rt" stroke-width="${w}"/>`:''}${p>0?`<circle cx="${sz/2}" cy="${sz/2}" r="${r}" class="rp s-${c}" stroke-width="${w}" pathLength="100" stroke-dasharray="${Math.min(100,p*100)} 200" transform="rotate(-90 ${sz/2} ${sz/2})"/>`:''}</svg>`}
function share(S,d,today,list=M.tasks(S,d,today)){const m=list.filter(t=>t.must&&M.mark(S,d,t,today)!=='skip');return m.length?m.reduce((a,t)=>{const k=M.mark(S,d,t,today);return a+(k==='done'?1:k==='half'?.5:0)},0)/m.length:0}
const colour=(S,d,today)=>{const c=M.dayColor(S,d,today);return c==='none'||c==='open'?'gold':c};

/* ---------- Today: this week, and four rings ---------- */
function strip(){
  const t=A.today,a=M.monday(t);
  return`<div class="strip" data-k="strip">${[0,1,2,3,4,5,6].map(i=>{const d=M.add(a,i);return`<button data-do="${d<=t&&d>=M.START?'day':'plan-day'}" data-d="${d}" class="${d===t?'now':''}" aria-label="${fmt(d,{weekday:'long',day:'numeric',month:'long'})}"><em>${D1[M.dow(d)]}</em><span>${ring(d<=t?share(S,d,t):0,colour(S,d,t))}<b>${+d.slice(8)}</b></span></button>`}).join('')}</div>`;
}
function rings(){
  const t=A.today,list=M.tasks(S,t,t),q=AR.map(([k,n])=>{const l=list.filter(x=>M.area(x.id)===k),v=l.reduce((a,x)=>{const m=M.mark(S,t,x,t);return a+(m==='done'?1:m==='half'?.5:0)},0);return[k,n,l.length,v]});
  const left=list.filter(x=>M.mark(S,t,x,t)==='open').reduce((a,x)=>a+(S.days[t]?.re?.[x.id]??x.min),0),dn=q.reduce((a,x)=>a+x[3],0);
  return`<button class="card rings" data-k="rings" data-do="to-charts"><svg viewBox="0 0 132 132" aria-hidden="true">${q.map(([k,,n,v],i)=>{const r=60-i*13.5;return`<circle cx="66" cy="66" r="${r}" class="rt" stroke-width="10"/>${n&&v?`<circle cx="66" cy="66" r="${r}" class="rp s-${k}" stroke-width="10" pathLength="100" stroke-dasharray="${v/n*100} 200" transform="rotate(-90 66 66)"/>`:''}`}).join('')}</svg><span><b class="num">${dn%1?dn.toFixed(1):dn} of ${list.length} done</b><small>${left?'About '+hrs(left)+' left':'Nothing left today'}</small>${q.map(([k,n,c,v])=>`<i class="lg"><u class="f-${k}"></u>${n}<em class="num">${c?`${v%1?v.toFixed(1):v}/${c}`:'rest'}</em></i>`).join('')}</span></button>`;
}

/* ---------- calendar ---------- */
function month(st){
  const t=A.today,m=(st.at||t).slice(0,7),f=m+'-01',nx=M.add(f,35).slice(0,7)+'-01',pv=M.add(f,-1).slice(0,7)+'-01',n=M.diff(f,nx),lead=(M.dow(f)+6)%7,sel=st.sel&&st.sel.slice(0,7)===m?st.sel:t.slice(0,7)===m?t:f;
  const cells=Array.from({length:n},(_,i)=>{const d=M.add(f,i),x=S.days[d]||{},past=d<=t,p=past?share(S,d,t):0,pl=M.planOf(S,d),z=M.paused(S,d),once=Object.values(S.todos).some(o=>!o.gone&&!o.rep&&(o.done||o.from)===d);
    return`<button data-k="${d}" data-do="pick" data-d="${d}" class="${d===t?'now ':''}${d===sel?'sel ':''}${z?'z ':''}${past?'':'fut'}" aria-pressed="${d===sel}" aria-label="${fmt(d,{day:'numeric',month:'long'})}${past&&d>=M.START?', '+pc(p)+' of must-dos':''}${pl.s?', gym':''}"><span>${x.photo?A.img(x.photo):''}${ring(p,colour(S,d,t),40,3.5,past)}<b>${i+1}</b></span><i>${pl.s?'<u class="f-body"></u>':''}${once?'<u class="f-skills"></u>':''}${x.note?'<u class="f-mind"></u>':''}</i></button>`}).join('');
  return A.navRow(fmt(f,{month:'long',year:'numeric'}),m>'2027-01'?pv:'',m<'2027-12'?nx:'')
  +`<div class="month card" data-k="mo">${'MTWTFSS'.split('').map(x=>`<em>${x}</em>`).join('')}${'<div></div>'.repeat(lead)}${cells}</div><div class="key"><span><u class="f-body"></u>Gym</span><span><u class="f-skills"></u>Your own task</span><span><u class="f-mind"></u>Note</span><span>Ring: must-dos done</span></div>${agenda(sel)}`;
}
function agenda(d){
  const t=A.today,x=S.days[d]||{},l=M.tasks(S,d,t),p=M.planOf(S,d),fut=d>t,mu=l.filter(q=>q.must),n=mu.filter(q=>M.mark(S,d,q,t)==='done').length,dn=l.filter(q=>/done|half/.test(M.mark(S,d,q,t))).length,z=M.pauseOf(S,d),own=l.filter(q=>q.custom);
  const r=(i,c,a,b)=>`<div class="ag"><span class="chip" style="--c:var(--${c})">${ic(i)}</span><span><b>${a}</b>${b?`<small>${b}</small>`:''}</span></div>`;
  return`<div class="card agenda" data-k="ag"><div class="ch"><h2>${d===t?'Today':fmt(d,{weekday:'long',day:'numeric',month:'long'})}</h2></div>${z?r('pause','grey',esc(z.why||'Paused'),'Nothing planned. Streaks are safe.'):r(p.s?'plan':'walk','body',p.s?'Gym, '+p.s:'Easy walk day',`${p.kcal.toLocaleString('en-IN')} kcal · ${p.prot} g protein`)}${z?'':r('star','income',fut?plural(mu.length,'must-do'):`${n} of ${mu.length} must-dos`,fut?mu.map(q=>esc(q.label)).join(', '):plural(dn,'task')+' ticked in all')}${own.length?r('check','skills',own.map(q=>esc(q.title)).join(', '),'Added by you'):''}${x.mood||x.note?r('moon','mind',x.mood?'Felt '+A.MOOD[x.mood-1].toLowerCase():'A note',esc((x.note||'').slice(0,110))):''}<div class="acts" style="margin-top:12px"><button class="big alt" data-do="${fut||d<M.START?'plan-day':'day'}" data-d="${d}">${fut?'See the plan':'Open day'}</button><button class="big alt" data-do="add" data-d="${d<t?t:d}">${ic('plus')}Task</button></div></div>`;
}
function planSheet(d){
  const l=M.tasks(S,d,A.today),p=M.planOf(S,d);
  A.openSheet(`<h2>${fmt(d,{weekday:'long',day:'numeric',month:'long'})}</h2><p class="dim" style="margin-top:6px">${p.s?'Gym, '+p.s:'Easy walk day'} · ${hrs(l.reduce((a,t)=>a+t.min,0))} planned</p>${M.GROUPS.map(g=>{const a=l.filter(t=>t.grp===g);return a.length?`<h3>${g}</h3><div class="list">${a.map(t=>`<div class="hb" style="min-height:54px"><span class="chip" style="--c:var(--${M.area(t.id)})">${ic(A.icon(t))}</span><span><b>${esc(t.title)}</b><small>${esc(t.meal?t.meal[1]:t.min?A.span(t.min):'')}</small></span>${t.must?'<span class="must" style="flex:none">Must</span>':''}</div>`).join('')}</div>`:''}).join('')}<button class="big" data-do="add" data-d="${d}" style="width:100%;margin-top:18px">Add a task for this day</button>`);
}
function year(c){
  const H=Object.fromEntries(M.history(c.S,c.today).map(h=>[h.d,h.color])),k=x=>Object.values(H).filter(v=>v===x).length,n=Object.keys(H).length;
  const ms=Array.from({length:12},(_,i)=>`2027-${String(i+1).padStart(2,'0')}-01`);
  return`<div class="card hero2"><div class="ch"><b>365 days</b><span class="num dim">${n?'Day '+n:'Starts Monday'}</span></div><div class="track"><i style="width:${n/M.DAYS*100}%"></i></div></div><div class="months">${ms.map(f=>{const nx=M.add(f,35).slice(0,7)+'-01';return`<button class="card" data-do="to-month" data-d="${f}"><b>${fmt(f,{month:'short'})}</b><span>${'<i></i>'.repeat((M.dow(f)+6)%7)}${Array.from({length:M.diff(f,nx)},(_,i)=>{const d=M.add(f,i);return`<i class="c-${H[d]||'none'}"></i>`}).join('')}</span></button>`}).join('')}</div>${A.CKEY}<div class="stats"><div><b class="num">${k('green')}</b><span>Full days</span></div><div><b class="num">${k('amber')}</b><span>Good halves</span></div><div><b class="num">${M.DAYS-n}</b><span>Still to come</span></div></div>`;
}

/* ---------- charts ---------- */
const card=(t,s,b,k)=>`<section class="card chart" data-k="c-${k}"><h2>${t}</h2>${s?`<p class="sm dim">${s}</p>`:''}${b}</section>`;
const none=t=>`<p class="sm dim wait">${t}</p>`;
// Bars sit on one baseline. Only the tallest and the latest carry a number.
function bars(l,{h=110,max,goal}={}){const mx=Math.max(max||0,goal||0,1,...l.map(x=>x.v||0)),top=l.reduce((a,x,i)=>(x.v||0)>(l[a].v||0)?i:a,0);
  return`<div class="vb${l.length>12?' tight':''}" style="height:${h+38}px">${goal?`<u class="goal" style="bottom:${20+goal/mx*h}px"></u>`:''}${l.map((x,i)=>`<${x.d?`button data-do="day" data-d="${x.d}"`:'div'} title="${esc(x.t||'')}" aria-label="${esc(x.t||'')}"><span class="num">${x.v&&(l.length<9||i===top)?x.s??x.v:''}</span><i class="${x.c||''}" style="height:${x.v?Math.max(3,x.v/mx*h):2}px"></i><em class="${x.now?'now':''}">${x.n}</em></${x.d?'button':'div'}>`).join('')}</div>`}
const rows=l=>`<div class="hbars">${l.map(([n,v,txt,c])=>`<div><span>${esc(n)}</span><b class="num">${txt}</b><i><u class="${c}" style="width:${Math.round(v*100)}%"></u></i></div>`).join('')}</div>`;
function lines(ds,sets,lab){                          // one shared scale, 1 to 5
  const W=320,Hh=120,X=i=>16+i*(W-32)/Math.max(1,ds.length-1),Y=v=>Hh-14-(v-1)*(Hh-28)/4;
  return`<svg class="ln" viewBox="0 0 ${W} ${Hh+18}" role="img" aria-label="${lab}">${[1,3,5].map(v=>`<path class="gr" d="M0 ${Y(v)}H${W}"/>`).join('')}${sets.map(([k,c])=>{const raw=ds.map((d,i)=>[i,S_(d)[k]]).filter(x=>x[1]),sm=raw.length>10,p=sm?raw.map(([i],j)=>{const w=raw.slice(Math.max(0,j-2),j+3);return[i,w.reduce((a,x)=>a+x[1],0)/w.length]}):raw;return p.length?`<path class="l s-${c}" d="M${p.map(([i,v])=>X(i).toFixed(1)+' '+Y(v)).join('L')}"/>${!sm?p.map(([i,v])=>`<circle class="f-${c} pt" cx="${X(i).toFixed(1)}" cy="${Y(v)}" r="4"/>`).join(''):''}`:''}).join('')}<text x="2" y="${Hh+14}">${fmt(ds[0],{day:'numeric',month:'short'})}</text><text x="${W-2}" y="${Hh+14}" text-anchor="end">${fmt(ds[ds.length-1],{day:'numeric',month:'short'})}</text></svg>`}
let S_=d=>({});
const MILES=[['First full day',h=>h.green>=1,'sun'],['7-day streak',h=>h.best>=7,'bolt'],['10 full days',h=>h.green>=10,'star'],['100 ticks',h=>h.ticks>=100,'check'],['5 hours calm',h=>h.calm>=300,'moon'],['21-day streak',h=>h.best>=21,'bolt'],['50 full days',h=>h.green>=50,'star'],['1,000 ticks',h=>h.ticks>=1000,'check'],['100 full days',h=>h.green>=100,'sun']];
function charts(c,st){
  const all=M.history(c.S,c.today),n=st.range==='7'?7:st.range==='28'?28:all.length,H=all.slice(-n),pvH=st.range==='all'?[]:all.slice(-2*n,-n);S_=d=>c.S.days[d]||{};
  const mr=l=>M.rate(l.flatMap(h=>h.list.filter(t=>t.must).map(t=>h.marks[t.id]))),r=mr(H),q=pvH.length===n?mr(pvH):null,dl=r!=null&&q!=null?Math.round((r-q)*100):null;
  const count=h=>h.list.filter(t=>/done|half/.test(h.marks[t.id])).length,tk=H.reduce((a,h)=>a+count(h),0),green=H.filter(h=>h.color==='green').length;
  const hab=M.DEFAULT.map(id=>[id,M.habit(all,id)]).filter(x=>x[1].n||x[1].run),sit=Object.values(c.S.sits||{}).filter(x=>x.min>0);
  let o=`<div class="seg3" role="tablist">${[['7','7 days'],['28','4 weeks'],['all','All']].map(([k,t])=>`<button role="tab" data-do="range" data-v="${k}" aria-selected="${st.range===k}">${t}</button>`).join('')}</div>`;
  // 1 the sun gauge
  const a0=Math.PI*1.12,a1=Math.PI*1.88+.0,at=a0+(a1-a0)*(r||0),R=150,cx=180,cy=196;
  o+=`<section class="gauge" data-k="c-g"><svg viewBox="0 0 360 176" role="img" aria-label="${pc(r)} of must-dos done"><defs><radialGradient id="g2"><stop stop-color="#ffdf94"/><stop offset=".4" stop-color="#ffc65a" stop-opacity=".45"/><stop offset="1" stop-color="#ffc65a" stop-opacity="0"/></radialGradient></defs><path d="${arcd(cx,cy,R,a0,a1)}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="7" stroke-linecap="round"/>${r>0?`<path d="${arcd(cx,cy,R,a0,at)}" fill="none" stroke="#ffc64f" stroke-width="7" stroke-linecap="round"/>`:''}<circle cx="${cx+R*Math.cos(at)}" cy="${cy+R*Math.sin(at)}" r="34" fill="url(#g2)"/><circle cx="${cx+R*Math.cos(at)}" cy="${cy+R*Math.sin(at)}" r="10" fill="#ffe3a0"/></svg><div><b class="num">${r==null?'Day '+all.length:pc(r)}</b><p>${r==null?'Your first must-do lifts the sun':'of your must-dos done'}</p>${dl==null?'':`<p class="sm">${dl===0?'Same as the time before':`${Math.abs(dl)} points ${dl>0?'up':'down'} on the ${n===7?'week':'four weeks'} before`}</p>`}</div><div class="g3"><span><b class="num">${green}</b>Full days</span><span><b class="num">${tk.toLocaleString('en-IN')}</b>Ticks</span><span><b class="num">${Math.max(0,...hab.map(x=>x[1].run))}</b>Best live streak</span></div></section>`;
  // 2 tasks a day, or a week
  let bl;if(H.length<=28)bl=H.map((h,i)=>({v:count(h),c:'c-'+(h.color==='open'?'goldb':h.color),d:h.d,n:H.length<9?D1[M.dow(h.d)]:i%7===0?+h.d.slice(8):'',now:h.d===c.today,t:`${fmt(h.d,{weekday:'short',day:'numeric',month:'short'})}: ${plural(count(h),'task')}`}));
  else{const w={};for(const h of H){const k=M.monday(h.d);(w[k]=w[k]||[]).push(count(h))}const e=Object.entries(w).slice(-26);bl=e.map(([k,v],i)=>({v:Math.round(v.reduce((a,b)=>a+b,0)/v.length),c:'goldf',n:i%4===0?fmt(k,{month:'short'}):'',t:'Week of '+fmt(k,{day:'numeric',month:'short'})}))}
  o+=card(H.length<=28?'Tasks done each day':'Tasks done a day, by week',H.length<=28?'Colour shows the day’s must-dos. Tap a bar to open it.':'Average for each week',bars(bl)+(H.length<=28?A.CKEY:''),'t');
  // 3 balance
  const bal=AR.map(([k,t])=>{const v=M.rate(H.flatMap(h=>h.list.filter(x=>M.area(x.id)===k).map(x=>h.marks[x.id])));return[t,v||0,pc(v),'f-'+k]});
  const weak=bal.filter(x=>x[2]!=='–').sort((a,b)=>a[1]-b[1]);
  o+=card('Balance',weak.length>1&&weak[weak.length-1][1]-weak[0][1]>=.1?`${weak[weak.length-1][0]} is strongest. ${weak[0][0]} could use a little more.`:'How much of each part of life you’re keeping up',rows(bal),'b');
  // 4 time
  const tm=AR.map(([k,t])=>[k,t,H.reduce((a,h)=>a+M.minutes(c.S,h,k),0)]),tt=tm.reduce((a,x)=>a+x[2],0);let ang=-Math.PI/2;
  o+=card('Where your time went','From the planned length of what you ticked',tt?`<div class="donut"><svg viewBox="0 0 150 150" aria-hidden="true">${tm.filter(x=>x[2]).map(([k,,v])=>{const s=v/tt*Math.PI*2,g=tm.filter(x=>x[2]).length>1?.035:0,d=arcd(75,75,58,ang+g,ang+Math.max(g+.02,Math.min(s,6.28)-g));ang+=s;return`<path d="${d}" class="s-${k}" fill="none" stroke-width="20"/>`}).join('')}<text x="75" y="74" text-anchor="middle" class="dn">${hrs(tt).replace(/ (h|min)$/,'')}</text><text x="75" y="91" text-anchor="middle">${/h$/.test(hrs(tt))?'hours':'minutes'}</text></svg><div>${tm.map(([k,t,v])=>`<i class="lg"><u class="f-${k}"></u>${t}<em class="num">${hrs(v)}</em></i>`).join('')}</div></div>`:none('Tick a few tasks and your hours appear here.'),'d');
  // 5 heat, last 16 weeks
  const wk=M.monday(c.today),w0=M.add(wk,-15*7),by=Object.fromEntries(all.map(h=>[h.d,h])),mx=Math.max(1,...all.map(count));
  o+=card('The last 16 weeks','Stronger gold means more done',`<div class="heat" role="img" aria-label="Tasks done each day for 16 weeks">${Array.from({length:112},(_,i)=>{const d=M.add(w0,i),h=by[d],v=h?count(h)/mx:0;return`<i class="${h?'h'+(v?Math.ceil(v*4):0):d>c.today?'hx':'h0'}"></i>`}).join('')}</div><div class="ends"><span>${fmt(w0,{day:'numeric',month:'short'})}</span><span>This week</span></div>`,'h');
  // 6 mood
  const md=H.filter(h=>S_(h.d).mood||S_(h.d).energy);
  o+=card('Mood and energy',md.length>10?'Smoothed over five days, from 1 to 5':'From closing the day, 1 to 5',md.length>1?lines(H.map(h=>h.d),[['mood','income'],['energy','skills']],'Mood and energy over time')+`<div class="key"><span><u class="f-income"></u>Mood</span><span><u class="f-skills"></u>Energy</span></div>`:none('Close the day twice and the lines begin.'),'m');
  // 7 weekday
  const wd=[1,2,3,4,5,6,0].map(i=>{const v=mr(all.filter(h=>M.dow(h.d)===i));return{v:v==null?0:Math.round(v*100),n:A.DOW[i].slice(0,3),t:A.DOW[i]+': '+pc(v)}}),best=Math.max(...wd.map(x=>x.v)),tops=wd.filter(x=>x.v===best);for(const x of wd)x.c=x.v===best&&tops.length<3?'goldf':'mutef';
  o+=card('Your week has a shape',all.length>=14&&tops.length===1?A.DOW.find(x=>x.startsWith(tops[0].n))+'s are your strongest day.':'Must-dos done on each weekday, in percent',best?bars(wd,{h:90,max:100}):none('Fills in after your first day.'),'w');
  // 8 meditation
  const sl=H.slice(-28).map((h,i,l)=>({v:sit.filter(x=>x.d===h.d).reduce((a,x)=>a+x.min,0),c:'f-mind',n:l.length<9?D1[M.dow(h.d)]:i%7===0?+h.d.slice(8):'',t:fmt(h.d,{day:'numeric',month:'short'})})),sm=sl.reduce((a,x)=>a+x.v,0);
  o+=card('Calm minutes',sm?plural(sm,'minute')+' of meditation':'',sm?bars(sl,{h:80}):none('Your first session starts this one.'),'c');
  // 9 steps
  const sp=H.slice(-28).map((h,i,l)=>({v:S_(h.d).steps||0,s:((S_(h.d).steps||0)/1000).toFixed(1)+'k',c:(S_(h.d).steps||0)>=8000?'c-green':'mutef',n:l.length<9?D1[M.dow(h.d)]:i%7===0?+h.d.slice(8):'',t:fmt(h.d,{day:'numeric',month:'short'})+': '+(S_(h.d).steps||0)})),sn=sp.filter(x=>x.v);
  o+=card('Steps',sn.length?`${Math.round(sn.reduce((a,x)=>a+x.v,0)/sn.length).toLocaleString('en-IN')} on an average day. The line marks 8,000.`:'',sn.length?bars(sp,{h:90,goal:8000}):none('Add your steps when you close the day.'),'s');
  // 10 streaks
  const sk=hab.filter(x=>x[1].run).sort((a,b)=>b[1].run-a[1].run).slice(0,6),sx=Math.max(1,...sk.map(x=>x[1].best));
  o+=card('Live streaks','One miss a week never breaks one',sk.length?rows(sk.map(([id,h])=>[M.HABITS[id][0],h.run/sx,plural(h.run,'day'),'goldf'])):none('Tick something two days running.'),'k');
  // 11 milestones
  const ms={green:all.filter(h=>h.color==='green').length,best:Math.max(0,...hab.map(x=>x[1].best)),ticks:all.reduce((a,h)=>a+count(h),0),calm:sit.reduce((a,x)=>a+x.min,0)};
  o+=card('Milestones',plural(MILES.filter(x=>x[1](ms)).length,'milestone')+' reached',`<div class="miles">${MILES.map(([t,f,i])=>`<div class="${f(ms)?'on':''}"><span>${ic(i)}</span>${t}</div>`).join('')}</div>`,'x');
  return o;
}
// Before Monday 4 January there is nothing to draw, so the charts show made-up days, clearly marked. They live in memory only.
let ex=null;
function example(){
  if(ex)return ex;let n=7;const rnd=()=>(n=(n*16807)%2147483647)/2147483647,X={days:{},todos:{},weeks:{},vision:{},months:{},sits:{},conf:{}},end='2027-03-18';
  for(let d=M.START;d<=end;d=M.add(d,1)){const good=rnd()<.66,t={};for(const x of M.tasks(X,d,d)){const r=rnd(),p=(good?.97:.66)-(M.area(x.id)==='income'?.1:0)-(M.dow(d)===0?.1:0);if(d===end&&/Evening|Night/.test(x.grp))continue;if(r<p)t[x.id]={s:'d'};else if(r<p+.05)t[x.id]={s:'h'}}
    X.days[d]={t,mood:Math.min(5,(good?3:2)+Math.floor(rnd()*3)),energy:Math.min(5,(good?3:2)+Math.floor(rnd()*2)),steps:Math.round(5500+rnd()*5200)};if(t.meditate)X.sits[d]={d,min:[5,10,10,15][Math.floor(rnd()*4)]}}
  return ex={S:X,today:end};
}
return{strip,rings,month,year,charts,example,planSheet,ring};
};
