// How the year is laid out. The exercises, meals and targets themselves are locked in plan.json.
const PLAN=(()=>{
let P=null;
let cleared=0; // calendar week in which Phase 2 began, 0 = not cleared
const DAY=864e5,START=Date.UTC(2027,0,1),LAST=Date.UTC(2028,11,31);
const NAMES=['Fri','Sat','Sun','Mon','Tue','Wed','Thu'];
// Which week of the written plan a calendar date falls in.
function planWeek(t){const w=Math.floor((t-START)/DAY/7)+1;if(w<5)return w;if(cleared&&w>=cleared)return Math.min(65,5+w-cleared);return w%2?3:4}
const phase=w=>w<5?0:w<19?1:w<21?2:w<51?3:w<65?4:5;
const easy=w=>[11,18,26,32,38,44,50,57,64].includes(w);
const INFO=[
 {reps:w=>['about 4','3 to 4','about 3','about 3'][w-1],steps:w=>['8,000','8,000','8,500','9,000'][w-1],walk:'20'},
 {set:0,reps:w=>w<7?'2 to 3':'about 2',steps:w=>w<9?'9,000':'10,000',walk:'25–30'},
 {set:0,reps:()=>'about 2',steps:()=>'10,000',walk:'25–30'},
 {set:1,reps:()=>'1 to 2',steps:()=>'8,000 to 9,000',walk:'20'},
 {set:2,reps:()=>'about 2',steps:()=>'10,000 to 11,000',walk:'30'},
 {set:2,reps:()=>'about 2',steps:()=>'8,000 to 10,000',walk:null}];
const VIDEO={rdl:'_oyxCn2iSjU',pull:'CAwf7n6Luuc',lat:'4hTUCDUQaNA'};
const video=(k,n)=>VIDEO[k]?'https://www.youtube.com/watch?v='+VIDEO[k]:'https://www.youtube.com/results?search_query='+encodeURIComponent(n+' proper form');
function plan(t){
 const w=planWeek(t),ph=phase(w),d=NAMES[Math.round((t-START)/DAY)%7],s=P.sched[d],I={...INFO[ph],...P.add[ph]};
 const rows=s&&P.sessions[s].ex.map(([k,wk])=>{const x=P.ex[k];
  if(ph===0){const [n,r,kg]=wk[w-1];return{k,x,sets:n,reps:r+(x.sec?' sec':''),load:x.sec?'':kg?kg+' kg'+x.unit:'bodyweight'}}
  const n=x.sets[I.set];return{k,x,sets:easy(w)?Math.max(1,(n+1)>>1):n,reps:x.lo+'–'+x.hi+(x.sec?' sec':''),load:''}});
 const menu=P[ph===0?'A':'B'][d];
 return{w,ph,d,s,I,rows,menu:menu.meals,food:menu.food,soak:menu.soak,sprout:menu.sprout,kcal:Math.round(menu.k+(I.k||0)),prot:Math.round(menu.p+(I.p||0))};
}
const mins=x=>{const[,h,m,a]=x.match(/(\d+):(\d+) (.)/);return(h%12+(a==='p'?12:0))*60+ +m};
// Whole pulses needed tomorrow, and sprouts needed the day after.
function soak(t){if(t>=LAST)return[];const o=new Map(plan(t+DAY).soak);if(t+DAY<LAST)for(const[k,v]of plan(t+2*DAY).sprout)o.set(k,(o.get(k)||0)+v);return[...o]}
const utc=d=>{const[y,m,x]=d.split('-');return Date.UTC(y,m-1,x)};
return{
 get ready(){return!!P},load(x){P=x},
 at:(d,c)=>{cleared=c||0;return plan(utc(d))},
 soak:(d,c)=>{cleared=c||0;return soak(utc(d))},
 week:d=>Math.floor((utc(d)-START)/DAY/7)+1,          // calendar week, Friday to Thursday
 weekStart:w=>new Date(START+(w-1)*7*DAY).toISOString().slice(0,10),
 warm:s=>P.sessions[s].warm, easy, video, mins};
})();
