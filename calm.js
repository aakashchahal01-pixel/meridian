// Meditation. A whole session is laid out first, then joined into one sound file from ready-made clips.
// One file means the voice keeps perfect time and carries on with the screen locked.
const CALM=(()=>{
const FS=.024,FB=144;                                 // one frame: 24 ms of sound, 144 bytes
const PROG={
 calm:{n:'Calm breathing',s:'In for 4, out for 6',p:[4,0,6,0],say:'calm',a:'#5b3fc4',b:'#1f9ec4'},
 box:{n:'Box breathing',s:'4 in, 4 hold, 4 out, 4 hold',p:[4,4,4,4],say:'box',a:'#1f6f8f',b:'#48b9a6'},
 sleep:{n:'Sleep breathing',s:'In 4, hold 7, out 8',p:[4,7,8,0],say:'sleep',a:'#141a4a',b:'#5a4bb0',night:1},
 even:{n:'Even breathing',s:'In for 5, out for 5',p:[5,0,5,0],say:'even',a:'#b2472f',b:'#eba63f'},
 scan:{n:'Body scan',s:'Relax from your feet up',l:['b0','b1','b2','b3','b4','b5','b6','b7','b8','b9','b10','b11','b12','b13','b14'],a:'#8e3f5f',b:'#ef9a74'},
 kind:{n:'Kindness',s:'Good wishes, for you and others',l:['k0','k1','k2','k3','k4','k5','k6','k7','k8','k9'],a:'#a8324a',b:'#f0826a'},
 thanks:{n:'Evening gratitude',s:'Look back gently on the day',l:['g0','g1','g2','g3','g4','g5','g6','g7'],a:'#26316a',b:'#e0895a',night:1},
 sit:{n:'Just sit',s:'Quiet, with a bell if you like',a:'#37414f',b:'#8fa3b0'},
 own:{n:'My own rhythm',s:'Set every breath yourself',p:[4,2,6,0],say:'own',a:'#7a5a12',b:'#e8b64a'}};
const KEYS=['in','hold','out','rest'],NAMES=['Breathe in','Hold','Breathe out','Hold'],TONES=['tin','thold','tout','thold'];
const DEF={k:'calm',min:10,guide:'each',voice:'warm',bg:'piano',bell:0};
const MOVED={waves:'ocean',rain:'stream',hum:'pads'},moved=c=>c&&MOVED[c.bg]?{...c,bg:MOVED[c.bg]}:c;      // sounds that were replaced in 1.1

// Lays out a session. V and X give each clip's place in its file: [first frame, frames].
function plan(c,V,X){
  const P=PROG[c.k]||PROG.calm,T=Math.round(c.min*60/FS),end=c.min*60,ev=[],ph=[],L=k=>(X[k]||V[k])[1]*FS,voiced=c.guide!=='tones';let busy=0;
  const put=(sec,k,late=0)=>{const f=Math.max(Math.round(sec/FS),busy);if(f*FS-sec>late+.03||f+(X[k]||V[k])[1]>T)return false;ev.push([f,k]);busy=f+(X[k]||V[k])[1];return true};
  let s=0;const say=(k,gap=1)=>{s=Math.max(s,busy*FS);put(s,k,1);s=Math.max(s,busy*FS)+gap};
  const TIPS=['e1','e5','e3','e2','e4','e8','e7','e6'];let j=0;
  const ends=!voiced?[]:P.night?['end1','night']:c.min<3?['end3']:['end1','end2','end3'],E=ends.reduce((a,k)=>a+L(k)+1.6,1)+(P.night?1:L('bell'));
  say(c.min<4?'soft':'bell',.2);
  const p=c.k==='own'&&c.p?c.p:P.p;let bellAt=c.bell?c.bell*60:1e9,tip=0,half=c.min<6||!voiced,last=c.min<5||!voiced;
  const visual=(a,b,q=[4,0,6,0],words)=>{for(let t=a;t<b-.01;)for(let i=0;i<4;i++)if(q[i]&&t<b-.01){const d=Math.min(q[i],b-t);ph.push([t,d,i,words?NAMES[i]:'']);t+=d}};
  if(p){
    if(voiced){say('hello',1.2);if(c.min>=5){say('settle',1.8);say('notice',3.5)}say(P.say,.9);if(c.min>=5&&p[1]+p[3]>0)say('dizzy',.9);if(c.min>=3)say('follow',1)}else s+=1;
    visual(0,s);const cyc=p[0]+p[1]+p[2]+p[3],n=Math.max(1,Math.floor((end-E-s)/cyc)),s0=s;tip=s0+(c.min>6?110:75);
    for(let i=0;i<n;i++){
      const t0=s0+i*cyc;let x='';
      if(t0>=bellAt){x='soft';bellAt+=c.bell*60}
      else if(!half&&t0>=end/2){x='half';half=true}
      else if(!last&&t0>=end-62){x='last';last=true}
      else if(c.guide==='some'&&i===6)x='quiet';
      else if(voiced&&t0>=tip&&i<n-1){x=TIPS[j++%8];tip=t0+110}
      const spoken=c.guide==='each'||c.guide==='count'||(c.guide==='some'&&i<6);
      // A bell or a tip goes into the longest quiet gap after a cue, so "breathe in" is not lost. Only if none is long enough does it replace the cue.
      let slot=-1;if(x&&spoken){const room=Math.max(...p.map((d,q)=>d?d-L(KEYS[q])-.2:0));if(x==='soft'&&L(x)>room)x='ping';if(x[0]==='e'&&L(x)>room)x=TIPS.slice(j).concat(TIPS).find(k=>L(k)<=room)||x;slot=[0,1,2,3].filter(q=>p[q]).reduce((a,q)=>p[q]-L(KEYS[q])>p[a]-L(KEYS[a])?q:a,0);if(p[slot]-L(KEYS[slot])-.2<L(x))slot=-1}
      if(x&&slot<0)put(t0,x,.5);
      let t=t0;
      for(let q=0;q<4;q++){const d=Math.min(p[q],end-E-t);if(!p[q]||d<=.01)continue;ph.push([t,d,q,NAMES[q]]);
        if(!spoken)put(t,TONES[q],.1);
        else if(put(t,KEYS[q],.25)&&slot===q)put(t+L(KEYS[q])+.15,x,.4);
        else if(c.guide==='count'&&busy*FS<=t+1.3)for(let k=2;k<=Math.min(8,d);k++)put(t+k-1,'n'+k,.28);
        t+=d}
    }
    s=Math.min(s0+n*cyc,end-E);
  }else{
    const l=P.l;
    if(voiced){say(l?l[0]:'hello',2.5);if(!l){say('settle',2);say('sit',2)}}
    const a=s,b=end-E;
    if(l&&voiced){
      const all=l.slice(1),room=Math.max(1,Math.floor((b-a)/(all.reduce((m,k)=>m+L(k),0)/all.length+2.2))),pick=all.length<=room?all:Array.from({length:room},(_,i)=>all[Math.round(i*(all.length-1)/Math.max(1,room-1))]),slot=(b-a)/pick.length;
      pick.forEach((k,i)=>{const t=a+i*slot;put(t,k,9);if(t+slot/2>=bellAt){put(t+slot*.6,'soft',3);while(bellAt<=t+slot)bellAt+=c.bell*60}else if(slot>55)put(t+slot*.55,TIPS[j++%8],3)});
    }else{
      const marks=[];if(c.bell)for(let m=c.bell*60;m<b-5;m+=c.bell*60)marks.push([m,'soft']);
      if(voiced){if(!half)marks.push([end/2+5,'half']);if(!last)marks.push([end-60,'last']);if(c.guide!=='some')for(let m=a+100;m<b-70;m+=150)marks.push([m,TIPS[j++%8]])}
      marks.sort((x,y)=>x[0]-y[0]).forEach(([t,k])=>put(t,k,6));
    }
    visual(0,b);s=b;
  }
  ph.push([s,end-s,4,'']);s+=1;for(const k of ends)say(k,1.5);
  if(!P.night)put(end-L('bell')-.05,'bell',0);
  return{T,end,ev,ph};
}
// Joins the clips. Everything between them is silence.
function join(pl,V,vb,X,xb){
  const out=new Uint8Array(pl.T*FB),q=X.silence[0]+20,quiet=xb.subarray(q*FB,(q+1)*FB);
  out.set(quiet,0);for(let n=FB;n<out.length;n*=2)out.copyWithin(n,0,Math.min(n,out.length-n));
  for(const[f,k]of pl.ev){const[a,n]=X[k]||V[k];out.set((X[k]?xb:vb).subarray(a*FB,(a+n)*FB),f*FB)}
  return out;
}
// The background for one sitting: whole frames laid end to end, so it repeats with no gap. iPhone ignores volume set by code,
// so the fades are written into the frames themselves, in steps of 1.5 dB. One frame: 36 ms, 432 bytes, MPEG-1 stereo.
const BS=.036,BB=432;
function dim(b,h,s){for(let q=0;q<4;q++){const p=h*8+73+59*q,i=p>>3,k=8-(p&7),w=b[i]<<8|b[i+1],v=Math.max(0,(w>>k&255)-s),z=w&~(255<<k)|v<<k;b[i]=z>>8;b[i+1]=z&255}}
function bed(b,sec,up=4,down=8){
  const n=b.length/BB,T=Math.max(2,Math.floor(sec/BS)),U=Math.min(T>>1,Math.round(up/BS)),D=Math.min(T-U,Math.round(down/BS)),out=[];
  const lay=(a,z,far)=>{for(let f=a;f<z;){const s=f%n,k=Math.min(n-s,z-f);let p=b.subarray(s*BB,(s+k)*BB);if(far){p=p.slice();for(let i=0;i<k;i++)dim(p,i*BB,Math.round(-8*Math.log2(Math.sin(Math.PI/2*far(f+i)))))}out.push(p);f+=k}};
  lay(0,U,f=>(f+.5)/U);lay(U,T-D);lay(T-D,T,f=>(T-f-.5)/D);return out;
}
return{PROG,DEF,FS,FB,NAMES,plan,join,bed,moved};
})();

// The Calm tab and the player. A is the app's toolbox.
const Calm=A=>{
const{S,$,esc,ic}=A,{PROG,DEF,FS}=CALM,KEY='meridian-sit',mem={};
const conf=()=>S.conf.calm||{},mine=()=>Object.entries(conf().mine||{}).filter(([,v])=>v&&!v.gone).map(([k,v])=>[k,CALM.moved(v)]);
const last=()=>{const l=conf().last;return{...DEF,...(l?.bg==='waves'&&!l.name?{...l,bg:DEF.bg}:CALM.moved(l))}};      // waves was only the old default there; in a session saved by name it was kept on purpose
const file=(n,t)=>mem[n]=mem[n]||fetch('voice/'+n).then(r=>{if(!r.ok)throw Error(n);return t==='j'?r.json():r.arrayBuffer().then(b=>new Uint8Array(b))}).catch(e=>{delete mem[n];throw e});
const load=v=>Promise.all([file(v+'.json','j'),file(v+'.mp3'),file('sounds.json','j'),file('sounds.mp3'),file('lines.json','j')]);
const HUSH='data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
let el=null,bg=null,hint=null,glide=0,med=null,raf=0,wake=null,st=null,saved=0;
function voices(){if(!el){el=new Audio;bg=new Audio;for(const a of[el,bg]){a.preload='auto';a.setAttribute('playsinline','')}
  // these signals arrive late, so after quick taps the player itself is asked
  el.onpause=()=>{if(med&&med.sound&&!med.paused&&el.paused&&!el.ended&&!med.swap)pause(true)};el.onplay=()=>{if(med&&med.sound&&med.paused&&!el.paused&&!med.swap)pause(false)};
  el.onended=()=>{if(med?.sound&&!med.swap)finish()}}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}}
const soon=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),12000))]);      // a sound that never starts must not hold up the session
// Plays sound made here. Some browsers only play sound that comes from an address, so that is the second try.
async function sound(a,blob,at,on){const url=URL.createObjectURL(blob);a.src=url;try{await soon(a.play())}catch{if(!on()||!navigator.serviceWorker?.controller)throw Error('no sound');await(await caches.open('meridian-session')).put(at,new Response(blob,{headers:{'Content-Type':'audio/mpeg'}}));if(!on())throw Error('gone');a.src=at+'?'+M.now();await soon(a.play())}return url}
// The background eases out over a quarter of a second where the browser lets code set volume. iPhone does not, so there it stops at once.
function low(){clearInterval(glide);bg.volume=.9;if(bg.volume===1||bg.paused||document.hidden){bg.pause();bg.volume=1;return}let n=9;glide=setInterval(()=>{if(--n>0)bg.volume=n/10;else{clearInterval(glide);bg.pause();bg.volume=1}},28)}
function high(){clearInterval(glide);bg.volume=1;if(!bg.src||bg.ended)return;let n=0;bg.volume=.05;if(bg.volume!==1)glide=setInterval(()=>{bg.volume=Math.min(1,++n/9);if(n>8)clearInterval(glide)},28);bg.play().catch(()=>{})}
async function under(me){if(me.c.bg==='off')return;try{const b=await file(me.c.bg+'.mp3');if(med!==me)return;me.bed=await sound(bg,new Blob(CALM.bed(b,me.end-now()-.5),{type:'audio/mpeg'}),'back/session.mp3',()=>med===me);if(med===me&&me.paused)bg.pause()}catch{}}
const awake=async on=>{try{if(on)wake=await navigator.wakeLock?.request('screen');else{await wake?.release();wake=null}}catch{}};
const now=()=>med?med.loading?0:med.paused?med.off:med.sound?el.currentTime:med.off+(performance.now()-med.t0)/1000:0;

/* ---------- player ---------- */
async function begin(c){
  A.closeSheet();c={...DEF,...c};voices();
  med={c,d:A.today,off:0,t0:performance.now(),paused:false,sound:false,swap:true,end:c.min*60,loading:true};
  el.src=HUSH;const ok=el.play().catch(()=>{});hint=null;clearInterval(glide);bg.volume=1;if(c.bg!=='off'){bg.src=HUSH;bg.play().catch(()=>{});file(c.bg+'.mp3').catch(()=>{})}else bg.removeAttribute('src');
  A.store.save('conf','calm',{last:c});draw();awake(true);const me=med;
  try{const[V,vb,X,xb,words]=await load(c.voice),pl=CALM.plan(c,V,X);if(med!==me)return;
    med.pl=pl;med.words=words;await soon(ok).catch(()=>{});if(med!==me)return;
    const url=await sound(el,new Blob([CALM.join(pl,V,vb,X,xb)],{type:'audio/mpeg'}),'session.mp3',()=>med===me);
    if(med!==me)return URL.revokeObjectURL(url);med.url=url;med.sound=true;
  }catch(e){if(med!==me)return;el.pause();med.mute=true;med.off=0;med.t0=performance.now()}
  med.loading=false;med.swap=false;if(med.paused){med.paused=false;pause(true)}session();draw();under(me);
}
function session(){try{const m=navigator.mediaSession;if(!m)return;m.metadata=new MediaMetadata({title:name(med.c),artist:'Meridian',artwork:[{src:'icons/512.png',sizes:'512x512',type:'image/png'}]});m.setActionHandler('play',()=>pause(false));m.setActionHandler('pause',()=>pause(true));for(const x of['seekbackward','seekforward','previoustrack','nexttrack','seekto'])try{m.setActionHandler(x,null)}catch{}}catch{}}
const name=c=>c.name||PROG[c.k]?.n||'Meditation';
function draw(){
  const P=PROG[med.c.k]||PROG.calm;
  A.openFull('calm'+(med.paused?' held':''),`<div class="aura" style="--a:${P.a};--b:${P.b}"></div><div class="fh"><button class="round" data-do="sit-stop" aria-label="End">${ic('x')}</button><span class="sm">${esc(name(med.c))}</span><span style="width:44px"></span></div><div class="fm" style="justify-content:center"><div class="orb" aria-hidden="true"><svg viewBox="0 0 300 300"><circle class="tr" cx="150" cy="150" r="143"/><circle class="pr" cx="150" cy="150" r="143" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100"/></svg><i></i><i></i><i></i><b id="bc"></b></div><h2 tabindex="-1" id="bt">${med.paused?'Paused':med.loading?'Settle in':''}</h2><p class="cap" id="cap">${med.mute?'Sound isn’t available, so follow the circle.':''}</p></div><div class="ff"><p class="num left" id="ml" role="timer"></p><button class="playb" data-do="sit-pause" aria-label="${med.paused?'Carry on':'Pause'}">${ic(med.paused?'play':'pause')}</button><p class="sm" style="opacity:.75;text-align:center;margin-top:12px">${med.mute?'':'Close your eyes. The voice will guide you.'}</p></div>`);
  cancelAnimationFrame(raf);tick();
}
const ease=x=>.5-.5*Math.cos(Math.PI*x);
function tick(){
  if(!med)return;const t=Math.min(med.end,now()),left=Math.max(0,Math.ceil(med.end-t));
  if(!med.sound&&!med.loading&&!med.paused&&t>=med.end)return finish();
  const orb=document.querySelector('.orb');if(!orb)return;
  let i=med.i||0;const ph=med.pl?.ph;let lab='Settle in',size=.45+.05*ease((performance.now()/1000%8)/8*2),cnt='';
  if(ph){if(ph[i]&&t<ph[i][0])i=0;while(i<ph.length-1&&t>=ph[i+1][0])i++;med.i=i;const[a,d,q,w]=ph[i],x=Math.min(1,Math.max(0,(t-a)/d)),lo=.42;size=q===0?lo+(1-lo)*ease(x):q===1?1:q===2?1-(1-lo)*ease(x):lo;lab=w;if(w)cnt=Math.max(1,Math.ceil(d-(t-a)))}
  orb.style.setProperty('--s',size.toFixed(4));orb.querySelector('.pr').style.strokeDashoffset=100-100*t/med.end;
  if(!med.paused){const b=$('#bt'),c=$('#bc'),k=$('#cap');if(b&&b.textContent!==lab)b.textContent=lab;if(c&&c.textContent!==String(cnt))c.textContent=cnt;
    if(k&&med.pl&&!med.mute){const f=t/FS;let w='';for(const[a,key]of med.pl.ev){if(a>f)break;if(f<a+260&&med.words[key]&&!/^(n\d|in|out|hold|rest)$/.test(key))w=med.words[key]}if(k.textContent!==w)k.textContent=w}}
  const m=$('#ml'),s=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(m&&m.textContent!==s)m.textContent=s;
  if(Math.abs(t-saved)>4&&!med.loading){saved=t;keep(t)}
  raf=requestAnimationFrame(tick);
}
const keep=t=>{try{med?localStorage.setItem(KEY,JSON.stringify({c:med.c,t,d:med.d})):localStorage.removeItem(KEY)}catch{}};
function pause(on=!med?.paused){
  if(!med||med.paused===on)return;
  if(on){med.off=now();med.paused=true;if(med.sound)el.pause();low();awake(false)}
  else{med.paused=false;med.t0=performance.now();if(med.sound)el.play().catch(()=>{});if(med.c.bg!=='off')high();awake(true)}
  keep(med.off);draw();
}
function shut(){cancelAnimationFrame(raf);const m=med;med=null;if(el){el.pause();low()}for(const u of[m?.url,m?.bed])if(u)setTimeout(()=>URL.revokeObjectURL(u),1000);keep(0);awake(false);return m}
function log(c,d,min){A.store.save('sits','s'+M.now().toString(36),{d,min,k:c.k,name:c.name||null})}
function finish(){const{c,d}=shut();log(c,d,c.min);A.sat(d,c.min,true);over(A.plural(c.min,'quiet minute')+'.','Your meditation is ticked.',PROG[c.k])}
function stop(){
  if(!med)return A.closeFull();const t=now(),{c,d}=shut(),min=Math.floor(t/60);
  if(t>=c.min*60*.9){log(c,d,c.min);A.sat(d,c.min,true);return over(A.plural(c.min,'quiet minute')+'.','Your meditation is ticked.',PROG[c.k])}
  if(min>=2){log(c,d,min);A.sat(d,min,false);return over(A.plural(min,'minute')+' still counts.','Saved as partly done.',PROG[c.k])}
  A.left(false);
}
function over(h,p,P){const w=week(),tot=w.reduce((a,x)=>a+x[1],0);A.openFull('calm',`<div class="aura" style="--a:${P.a};--b:${P.b}"></div><div class="fm in" style="justify-content:center"><div class="orb rest" aria-hidden="true" style="--s:.8"><i></i><i></i><i></i></div><h2 tabindex="-1">${h}</h2><p>${p}</p><p class="sm">${A.plural(tot,'minute')} this week</p></div><div class="ff"><button class="big" data-do="sit-close">${A.guiding?'Next':'Done'}</button></div>`);A.render()}
// A session cut short by the phone closing the app is still counted.
function recover(){let k;try{k=JSON.parse(localStorage.getItem(KEY)||'null');localStorage.removeItem(KEY)}catch{}if(!k?.c||!(k.t>=120))return;
  const full=k.t>=k.c.min*60*.9,min=full?k.c.min:Math.floor(k.t/60);log(k.c,k.d,min);A.sat(k.d,min,full);A.render();A.toast('Your '+min+' minute sit was saved')}

/* ---------- the tab ---------- */
const sits=()=>Object.values(S.sits).filter(x=>x.min>0);
const week=()=>{const a=M.monday(A.today);return[0,1,2,3,4,5,6].map(i=>{const d=M.add(a,i);return[d,sits().filter(x=>x.d===d).reduce((m,x)=>m+x.min,0)]})};
function run(){const on=new Set(sits().map(x=>x.d));let d=on.has(A.today)?A.today:M.add(A.today,-1),n=0;while(on.has(d)){n++;d=M.add(d,-1)}return n}
const GUIDE=[['each','Every breath'],['count','Counted aloud'],['some','Now and then'],['tones','Soft tones']],VOICE=[['warm','Warm'],['whisper','Soft'],['deep','Deep']],BG=[['piano','Soft piano'],['pads','Warm pads'],['flute','Bansuri flute'],['stream','Stream'],['ocean','Ocean'],['off','None']],BELL=[[0,'Off'],[1,'1 min'],[2,'2 min'],[5,'5 min'],[10,'10 min']];
const line=c=>[c.min+' min',PROG[c.k].p?GUIDE.find(x=>x[0]===c.guide)?.[1].toLowerCase():c.guide==='tones'?'bells only':'guided',BG.find(x=>x[0]===c.bg)?.[1].toLowerCase()].filter(x=>x&&x!=='none').join(' · ');
const art=P=>`<svg class="ca" viewBox="0 0 160 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(P.p||[4,0,6,0]).filter(Boolean).map((n,i,l)=>`<circle cx="${112+i*3}" cy="${44+i*3}" r="${62-i*(44/l.length)}" fill="#fff" opacity="${.09+.05*i}"/>`).join('')}<circle cx="116" cy="48" r="9" fill="#ffe3a0"/></svg>`;
function view(){
  const l=last(),w=week(),tot=sits().reduce((a,x)=>a+x.min,0),mx=Math.max(10,...w.map(x=>x[1])),P=PROG[l.k]||PROG.calm;file('sounds.mp3').catch(()=>{});load(l.voice).catch(()=>{});if(l.bg!=='off')file(l.bg+'.mp3').catch(()=>{});
  const card=(k,c)=>{const P=PROG[k];return`<button class="prog" data-k="p-${k}" data-do="sit-set" data-p="${k}" style="--a:${P.a};--b:${P.b}">${art(P)}<span><b>${P.n}</b><small>${P.s}</small></span></button>`};
  return`<div class="plain" data-k="h"><h1>Calm</h1><p class="lede">Close your eyes. A voice does the counting.</p></div>
  <div class="hi" data-k="hi" style="--a:${P.a};--b:${P.b}"><svg class="hr" viewBox="0 0 360 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[150,118,88,60].map((r,i)=>`<circle class="rip" style="--i:${i}" cx="270" cy="86" r="${r}" fill="#fff" opacity="${.05+.03*i}"/>`).join('')}<circle cx="270" cy="86" r="30" fill="#ffe3a0"/></svg><p class="sm">${conf().last?'Your last session':'A good place to start'}</p><h2>${esc(name(l))}</h2><p class="sm">${line(l)}</p><div class="acts"><button class="big" data-do="sit-go">${ic('play')}Begin</button><button class="big glass" data-do="sit-set" data-p="last">Change</button></div></div>
  <div class="stats" data-k="st"><div><b class="num">${tot}</b><span>Minutes</span></div><div><b class="num">${sits().length}</b><span>Sessions</span></div><div><b class="num">${run()}</b><span>Day streak</span></div></div>
  <div class="card" data-k="wk"><div class="ch"><b>This week</b><span class="num dim">${w.reduce((a,x)=>a+x[1],0)} min</span></div><div class="vb" style="height:96px">${w.map(([d,m])=>`<div><span class="num">${m||''}</span><i class="mind" style="height:${Math.round(m/mx*56)}px"></i><em class="${d===A.today?'now':''}">${'SMTWTFS'[M.dow(d)]}</em></div>`).join('')}</div></div>
  <section class="g" data-k="br"><div class="gh"><h2>Breathe</h2></div><div class="progs">${['calm','box','sleep','even'].map(k=>card(k)).join('')}</div></section>
  <section class="g" data-k="gu"><div class="gh"><h2>Guided</h2></div><div class="progs">${['scan','kind','thanks','sit'].map(k=>card(k)).join('')}</div></section>
  <section class="g" data-k="my"><div class="gh"><h2>My sessions</h2></div><div class="list">${mine().map(([id,c])=>`<button class="hb" data-k="m-${id}" data-do="sit-set" data-p="my" data-id="${id}"><span class="chip" style="--c:${PROG[c.k]?.a}">${ic('play')}</span><span><b>${esc(c.name)}</b><small>${line(c)}</small></span>${ic('right')}</button>`).join('')}<button class="hb" data-k="new" data-do="sit-set" data-p="own"><span class="chip" style="--c:#b98100">${ic('plus')}</span><span><b>Make your own</b><small>Any length, rhythm, voice and sound</small></span>${ic('right')}</button></div></section>`;
}
const chips=(k,l,v)=>`<div class="chips" role="radiogroup">${l.map(([x,n])=>`<button class="pill" role="radio" data-do="sit-opt" data-k2="${k}" data-v="${x}" aria-checked="${String(v)===String(x)}">${n}</button>`).join('')}</div>`;
const dial=(k,n,v,u)=>`<div class="dial"><button data-do="sit-step" data-k2="${k}" data-v="-1" aria-label="Less">${ic('minus')}</button><span><b class="num" id="d-${k}">${v}</b><small>${n}</small></span><button data-do="sit-step" data-k2="${k}" data-v="1" aria-label="More">${ic('plus')}</button></div>`;
function setup(b){
  const own=b.p==='own',my=b.p==='my'&&CALM.moved(conf().mine?.[b.id]);st=my?{...DEF,...my,id:b.id}:b.p==='last'?last():{...last(),name:undefined,p:undefined,k:b.p||'calm'};if(st.k==='own'&&!st.p)st.p=[...PROG.own.p];
  const P=PROG[st.k];
  A.openSheet(`<h2>${esc(name(st))}</h2><p class="dim" style="margin-top:5px">${P.s}</p>${st.k==='own'?`<h3>Your rhythm, in seconds</h3><div class="card dials">${['Breathe in','Hold','Breathe out','Hold'].map((n,i)=>dial('p'+i,n,st.p[i])).join('')}</div>`:''}<h3>How long?</h3><div class="card">${dial('min','minutes',st.min)}<div class="chips" style="justify-content:center;margin-top:4px">${[3,5,10,15,20,30].map(n=>`<button class="pill" data-do="sit-min" data-v="${n}">${n}</button>`).join('')}</div></div><h3>${P.p?'Guidance':'Voice'}</h3>${P.p?chips('guide',GUIDE,st.guide):chips('guide',P.l?[['each','Guided']]:[['each','Voice'],['tones','Bells only']],st.guide==='tones'&&!P.l?'tones':'each')}<h3>Whose voice?</h3>${chips('voice',VOICE,st.voice)}<p class="sm dim" style="margin:8px 4px 0">Tap one to hear it.</p><h3>Background</h3>${chips('bg',BG,st.bg)}<p class="sm dim" style="margin:8px 4px 0">Tap one to hear it.</p><h3>A bell every</h3>${chips('bell',BELL,st.bell)}<button class="big" data-do="sit-go" data-set="1" style="width:100%;margin-top:24px">${ic('play')}Begin</button><label class="f" for="sn">Keep it as</label><div style="display:flex;gap:8px"><input type="text" id="sn" maxlength="40" placeholder="My morning ten" value="${esc(st.name||'')}"><button class="pill" data-do="sit-keep" style="min-height:50px;border-radius:14px">Save</button></div>${my?`<button class="pill" data-do="sit-gone" data-id="${b.id}" style="margin-top:14px;color:var(--red)">Delete session</button>`:''}`,{close(){hint=null;if(!med&&el){el.pause();low()}}});
  load(st.voice).catch(()=>{});
}
// Only one sample plays at a time. hint is the one that was asked for last.
async function hear(v){voices();const me=hint={};low();med||(el.src=HUSH);const ok=el.play().catch(()=>{});try{const[V,vb]=await load(v);await ok;if(med||hint!==me)return;const u=new Uint8Array((V.hello[1])*144);u.set(vb.subarray(V.hello[0]*144,(V.hello[0]+V.hello[1])*144));el.src=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}));await el.play()}catch{}}
async function taste(v){voices();const me=hint={};el.pause();if(v==='off')return low();clearInterval(glide);bg.volume=1;bg.src=HUSH;const ok=bg.play().catch(()=>{});try{const b=await file(v+'.mp3');await ok;if(med||hint!==me)return;const u=await sound(bg,new Blob(CALM.bed(b,14,1.5,3),{type:'audio/mpeg'}),'back/session.mp3',()=>!med&&hint===me);setTimeout(()=>URL.revokeObjectURL(u),20000)}catch{}}
const fix=c=>{c={...c};if(PROG[c.k].l&&c.guide==='tones')c.guide='each';return c};
const DO={
 'sit-set':setup,'sit-go'(b){begin(fix(b.set?(({id,...c})=>c)(st):last()))},'sit-pause':()=>{if(!med?.loading)pause()},'sit-stop':stop,'sit-close':()=>A.left(true),
 'sit-opt'(b,e){A.radio(e);st[b.k2]=b.k2==='bell'?+b.v:b.v;if(b.k2==='voice')hear(b.v);if(b.k2==='bg')taste(b.v)},
 'sit-min'(b){st.min=+b.v;$('#d-min').textContent=st.min},
 'sit-step'(b){const d=+b.v;if(b.k2==='min')st.min=Math.min(60,Math.max(1,st.min+d));else{const i=+b.k2[1],lo=i%2?0:2;st.p[i]=Math.min(12,Math.max(lo,st.p[i]+d))}$('#d-'+b.k2).textContent=b.k2==='min'?st.min:st.p[+b.k2[1]]},
 'sit-keep'(){const n=$('#sn').value.trim();if(!n)return $('#sn').focus();const{id,...c}=st,k=id||'m'+M.now().toString(36);A.store.save('conf','calm',{mine:{...conf().mine,[k]:{...fix(c),name:n}}});A.closeSheet();A.render();A.toast('Saved to My sessions')},
 'sit-gone'(b){const old=conf().mine[b.id];A.store.save('conf','calm',{mine:{...conf().mine,[b.id]:{...old,gone:1}}});A.closeSheet();A.render();A.toast('Deleted',()=>{A.store.save('conf','calm',{mine:{...conf().mine,[b.id]:old}});A.render()})}
};
return{view,begin,last:()=>fix(last()),recover,DO,sits,week,get on(){return!!med},pause,peek:()=>med&&({...med,t:now(),paused:med.paused}),shown(){if(med&&!med.paused)awake(true)}};
};
