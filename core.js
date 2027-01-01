// Meridian's rules: dates, the daily list, markers, scores, streaks and Replan.
// Pure functions of the saved state S = {days, todos, weeks, conf}. No screen, no storage, no Claude.
const M=(()=>{
const DAY=864e5,START='2027-01-04',DAYS=365;
const ms=d=>Date.parse(d+'T00:00:00Z'),iso=t=>new Date(t).toISOString().slice(0,10);
const add=(d,n)=>iso(ms(d)+n*DAY),diff=(a,b)=>Math.round((ms(b)-ms(a))/DAY);
const key=t=>iso(t+1.5*36e5);                       // India is UTC+5:30 and a day ends at 4 am
const minute=t=>{const m=Math.floor((t+5.5*36e5)/6e4)%1440;return m<240?m+1440:m};
const dow=d=>new Date(ms(d)).getUTCDay(),weekend=d=>dow(d)%6===0;
const monday=d=>add(d,-((dow(d)+6)%7));
const END=add(START,DAYS-1);
const ramp=d=>d>=START&&diff(START,d)<14;           // first two weeks: only must-dos are scored
const GROUPS=['Morning','Work','Evening','Night'];

/* ---------- settings, versioned by date so old days never change ---------- */
const BASE={musts:['move','job','income','read','meditate'],order:null,grp:null,edits:{},bed:23*60+30,workEnd:19*60};
const main=S=>S.conf?.main||{};
const cfgAt=(S,d)=>{let c=null;for(const v of main(S).v||[])if(v.from<=d)c=v;return{...BASE,...c}};
function withCfg(S,today,patch){
  const v=[...(main(S).v||[])],last=v[v.length-1],next={...cfgAt(S,today),...patch,from:today};
  if(last?.from===today)v[v.length-1]=next;else v.push(next);
  return{...main(S),v};
}
const pauseOf=(S,d)=>(main(S).pauses||[]).find(p=>d>=p.from&&(!p.to||d<=p.to));
const paused=(S,d)=>!!pauseOf(S,d);
const cleared=S=>main(S).phase2||0;
// Days just outside the year borrow the same weekday inside it.
const planOf=(S,d)=>{while(d<START)d=add(d,7);while(d>END)d=add(d,-7);return PLAN.at(d,cleared(S))};

/* ---------- the routine ---------- */
// id: [name for Track, group, two-minute version]
const HABITS={
  wake:['Wake up and water','Morning','Drink one glass of water.'],
  m1:['First meal','Morning','Have the banana.'],
  move:['Gym or walk','Morning','Put your shoes on and walk for two minutes.'],
  bath:['Bath','Morning','Take a quick rinse.'],
  skinAm:['Morning skincare','Morning','Wash your face and put on sunscreen.'],
  m2:['Second meal','Morning','Eat a few bites and sit down for it.'],
  job:['Job work','Work','Write down the first thing to do.'],
  m3:['Lunch','Work','Eat half now, the rest later.'],
  walkL:['Walk after lunch','Work','Walk for two minutes.'],
  m4:['Evening snack','Work','Have the fruit.'],
  free:['Freelancing','Work','Open the project and do one small thing.'],
  income:['Income step','Work','Write down one idea or one next step.'],
  rest:['Rest','Evening','Sit down for two minutes, phone away.'],
  m5:['Dinner','Evening','Eat a small plate.'],
  walkD:['Walk after dinner','Evening','Walk for two minutes.'],
  read:['Read my book','Evening','Read one page.'],
  meditate:['Meditation','Night','Take ten slow breaths.'],
  skinPm:['Night skincare and facial yoga','Night','Wash your face and do one exercise.'],
  left:['Anything left','Night','Pick one thing and start it.'],
  sleep:['Sleep','Night','Lie down, lights off.']};
const DEFAULT=Object.keys(HABITS);
const AREA={job:'income',free:'income',income:'income',read:'skills',meditate:'mind',rest:'mind',left:'mind',sleep:'mind'},area=id=>AREA[id]||(HABITS[id]?'body':'mind');
const MEDIA={m3:'series',m4:'video'};

function routine(S,d){
  const p=planOf(S,d),gym=!!p.s,we=weekend(d),out=[];
  const put=(id,title,min,o={})=>out.push({id,title,label:HABITS[id][0],grp:HABITS[id][1],min,...o});
  const walkMin=+(String(p.I.walk||'').match(/\d+/)||[15])[0];
  const meal=(id,i,title,min)=>put(id,title,min,{meal:p.menu[i],media:MEDIA[id]});
  put('wake','Wake up and water',5);
  meal('m1',0,gym?'Pre-workout meal':'Breakfast',10);
  if(gym)put('move','Gym, '+p.s,60,{gym:true,media:'album'});
  put('bath','Bath',15);
  put('skinAm','Morning skincare',5);
  meal('m2',1,gym?'Post-workout meal':'Mid-morning meal',20);
  if(!we)put('job','Job work',480);
  meal('m3',2,'Lunch',30);
  if(gym)put('walkL','Walk after lunch',15,{media:'podcast'});
  else put('move','Walk after lunch',p.d==='Sun'?15:walkMin,{media:'podcast',grp:'Work',walk:true});
  meal('m4',3,'Evening snack',10);
  put('free','Freelancing',we?180:60,{goal:'free'});
  put('income','One step to grow my income',we?60:30,{goal:'income'});
  if(we)put('rest','Proper rest',60);
  put('m5','Dinner',30,{meal:p.menu[4],media:we?'movie':'series',rest:!we});   // films at weekends, the rest of the episode on weekdays
  put('walkD','Walk after dinner',15,{media:'podcast'});
  put('read','Read my book',20);

  put('meditate','Meditation',10);
  put('skinPm','Night skincare and facial yoga',10);
  put('left','Anything left',15);
  put('sleep','Sleep',0);
  return out;
}
const todoOn=(x,d,e)=>{
  if(x.gone||d<x.from)return false;
  if(x.rep)return!e?.off&&(!x.to||d<=x.to)&&(e?.rep||x.rep).includes(dow(d));
  return x.done?d<=x.done:true;                      // one-off tasks carry over until they are done
};
const applyOrder=(list,order)=>{
  if(!order)return list;
  const known=list.filter(t=>order.includes(t.id)).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  list.forEach((t,i)=>{if(order.includes(t.id))return;
    const prev=list[i-1],at=prev?known.indexOf(prev)+1:0;known.splice(at,0,t)});
  return known;
};
// Everything planned for a day. A past day that was saved keeps the list it had.
function tasks(S,d,today){
  const day=S.days[d]||{},c=cfgAt(S,d);
  if(day.p&&today&&d<today)return day.p.map(([id,title,must,grp,once,min])=>({id,title,label:HABITS[id]?.[0]||title,grp,must:!!must,once:!!once,min:min||0}));
  let list=routine(S,d).filter(t=>!c.edits[t.id]?.off);
  for(const t of list)Object.assign(t,c.edits[t.id]||{});
  const extra=Object.entries(S.todos).filter(([id,x])=>todoOn(x,d,c.edits[id])).sort((a,b)=>(a[1].made||0)-(b[1].made||0));
  for(const[id,x]of extra){
    const t={id,title:x.title,label:x.title,grp:x.grp||'Night',min:x.min||15,custom:true,once:!x.rep,from:x.from,...c.edits[id]};
    const i=list.findIndex(y=>y.id===(t.grp==='Night'?'left':'')),j=i>=0?i:list.findLastIndex(y=>y.grp===t.grp)+1;
    list.splice(j,0,t);
  }
  const g=day.grp||c.grp||{};
  for(const t of list){if(g[t.id])t.grp=g[t.id];t.must=c.musts.includes(t.id)||(t.id==='free'&&weekend(d)&&c.musts.includes('job'))}
  list=applyOrder(list,day.order||c.order);
  list=GROUPS.flatMap(n=>list.filter(t=>t.grp===n));
  if(day.busy)list=list.filter(t=>t.must||/[dh]/.test(day.t?.[t.id]?.s||''));
  return list;
}
const freeze=list=>list.map(t=>[t.id,t.title,t.must?1:0,t.grp,t.once?1:0,t.min||0]);

/* ---------- markers and scores ---------- */
// done, half, miss, skip, open (today, not ticked yet), none (future)
function mark(S,d,t,today){
  const s=S.days[d]?.t?.[t.id]?.s;
  if(s==='d')return'done';if(s==='h')return'half';
  if(s==='s'||paused(S,d))return'skip';
  if(d>today)return'none';if(d===today)return'open';
  if(d<START||t.once||(!t.must&&ramp(d)))return'skip';
  return'miss';
}
function dayColor(S,d,today,list){
  if(d<START||d>today)return'none';
  if(paused(S,d))return'grey';
  const m=(list||tasks(S,d,today)).filter(t=>t.must).map(t=>mark(S,d,t,today));
  if(!m.length||m.every(x=>x==='skip'))return d===today?'open':'grey';
  if(m.every(x=>x==='done'))return'green';
  if(d===today)return'open';                         // an unfinished day is never red
  const n=m.reduce((a,x)=>a+(x==='done'?1:x==='half'?.5:0),0);
  return n/m.length>=.5?'amber':'red';
}
function history(S,today){
  const out=[],last=today<END?today:END;
  for(let d=START;d<=last;d=add(d,1)){const list=tasks(S,d,today);out.push({d,color:dayColor(S,d,today,list),marks:Object.fromEntries(list.map(t=>[t.id,mark(S,d,t,today)])),list})}
  return out;
}
const rate=l=>{const n=l.filter(x=>x==='done'||x==='half'||x==='miss');return n.length?n.reduce((a,x)=>a+(x==='done'?1:x==='half'?.5:0),0)/n.length:null};
function habit(hist,id){
  let run=0,best=0,wk='',used=0;const by=[[],[],[],[],[],[],[]],all=[];
  for(const h of hist){
    const m=h.marks[id];if(!m)continue;
    const w=monday(h.d);if(w!==wk){wk=w;used=0}
    if(m==='done'||m==='half')best=Math.max(best,++run);
    else if(m==='miss'&&++used>1)run=0;              // one miss a week is forgiven
    if(/done|half|miss/.test(m)){all.push(m);by[dow(h.d)].push(m)}
  }
  const r=by.map((l,i)=>[i,rate(l),l.length]).filter(x=>x[2]>1);
  const weak=all.length>=14&&r.length>1?r.reduce((a,x)=>x[1]<a[1]?x:a):null;
  return{run,best,rate:rate(all),n:all.length,weak:weak&&weak[1]<1?weak[0]:null,weakRate:weak?.[1],by:by.map(rate)};
}
// The day after a miss, offer the two-minute version.
const missed=(S,d,id)=>{const y=add(d,-1);if(y<START)return false;const t=tasks(S,y,d).find(t=>t.id===id);return!!t&&mark(S,y,t,d)==='miss'};
// 0 to 1: climbs with every tick and reaches the top only when the must-dos are done.
function climb(S,d,today,list){
  const r=l=>l.length?l.reduce((a,t)=>{const m=mark(S,d,t,today);return a+(m==='done'?1:m==='half'?.5:0)},0)/l.length:0;
  const m=list.filter(t=>t.must);
  if(m.length&&r(m)===1)return 1;
  return .88*(.7*r(m)+.3*r(list));
}

/* ---------- Replan ---------- */
// Must-dos first, then the rest in order while it fits. Returns minutes per task and what to set aside.
function replan(S,d,now){
  const c=cfgAt(S,d),open=tasks(S,d,d).filter(t=>mark(S,d,t,d)==='open'),set={},off=[];
  let left=Math.max(0,c.bed-now);
  const need=t=>t.id==='job'?Math.max(0,Math.min(t.min,c.workEnd-now)):t.min;
  const musts=open.filter(t=>t.must),sum=musts.reduce((a,t)=>a+need(t),0),k=sum>left?left/sum:1;
  for(const t of musts){const n=need(t);set[t.id]=t.id==='job'&&!n?0:Math.max(Math.min(2,n),Math.floor(n*k));left-=set[t.id]}
  left=Math.max(0,left);
  for(const t of open){
    if(t.must)continue;
    if(t.id==='sleep'){set[t.id]=0;continue}
    const past=t.meal?t.id!=='m5'&&now>PLAN.mins(t.meal[0])+150:t.id==='wake'&&now>12*60;
    if(past||t.min>left)off.push(t.id);else{set[t.id]=t.min;left-=t.min}
  }
  return{set,off,total:Object.values(set).reduce((a,b)=>a+b,0)};
}
/* ---------- Vision, Me and the letter ---------- */
const OPEN='2027-12-31';
const letterState=(S,d)=>!S.conf.letter?.sealed?'draft':d>=OPEN?'open':'sealed';
const ticks=(S,ids)=>{let n=0;for(const[d,x]of Object.entries(S.days))if(d>=START)for(const id of ids)if(/[dh]/.test(x.t?.[id]?.s||''))n++;return n};
// The reason most often given for skipping these tasks, once it has come up three times.
function why(S,ids){const c={};for(const x of Object.values(S.days))for(const id of ids){const w=x.t?.[id]?.s==='s'&&x.t[id].why;if(w&&w!=='Skipped'&&w!=='Set aside by Replan')c[w]=(c[w]||0)+1}
  const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return b&&b[1]>2?b[0]:''}
// Mood on days with a habit against days without it. Shown only with three weeks of moods and five days on each side.
function links(S,today){
  const ds=Object.entries(S.days).filter(([d,x])=>d>=START&&d<=today&&x.mood),out=[];
  if(ds.length<21)return{n:ds.length,list:out};
  const avg=l=>l.reduce((a,b)=>a+b,0)/l.length;
  for(const id of DEFAULT){const y=[],n=[];for(const[d,x]of ds){if(!tasks(S,d,today).some(t=>t.id===id))continue;(/[dh]/.test(x.t?.[id]?.s||'')?y:n).push(x.mood)}
    if(y.length>4&&n.length>4&&avg(y)-avg(n)>=.4)out.push({id,yes:avg(y),no:avg(n),days:y.length+n.length})}
  return{n:ds.length,list:out.sort((a,b)=>b.yes-b.no-a.yes+a.no).slice(0,3)};
}
function results(S,today){
  const H=history(S,today),m=Object.keys(S.months||{}).sort(),ms=k=>{const l=m.filter(x=>S.months[x][k]>0);return l.length?[S.months[l[0]][k],S.months[l[l.length-1]][k]]:null};
  return{days:H.length,green:H.filter(h=>h.color==='green').length,rate:rate(H.flatMap(h=>h.list.filter(t=>t.must).map(t=>h.marks[t.id]))),ticks:ticks(S,DEFAULT),
    best:DEFAULT.map(id=>[id,habit(H,id).best]).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]),weight:ms('weight'),waist:ms('waist'),income:ms('income')};
}
// Minutes ticked in one area on one day, from each task's planned length.
const minutes=(S,h,k)=>h.list.reduce((a,t)=>{const m=h.marks[t.id];if(area(t.id)!==k||!/done|half/.test(m))return a;const own=S.days[h.d]?.t?.[t.id]?.min;return a+(own??(t.min||0)*(m==='half'?.5:1))},0);
const canFix=(d,today)=>d<=today&&diff(d,today)<=7;  // today and the past seven days
return{area,minutes,OPEN,letterState,ticks,why,links,results,MEDIA,START,END,DAYS,GROUPS,HABITS,DEFAULT,BASE,ms,add,diff,key,minute,dow,weekend,monday,ramp,main,cfgAt,withCfg,pauseOf,paused,cleared,planOf,tasks,freeze,mark,dayColor,history,rate,habit,missed,climb,replan,canFix,now:()=>Date.now()};
})();
