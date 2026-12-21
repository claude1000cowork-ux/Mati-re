/* Music: a ring of track cards (like a jukebox carousel). Each card is one song. */
(()=>{
const TR = (window.TRACKS||[]).map(([id,title,sub,dur,peaks],i)=>({id,title,sub,dur,peaks,i}));
if(!TR.length) return;
const N = TR.length;
const IT = window.ITEMS || [];
// real covers go here later (e.g. music/cover/m01.jpg); none yet, so cards show the Apple-style note placeholder
const COVERS = window.COVERS || {};
const AL = window.ALBUM || {};
const coverOf = (i,small) => COVERS[TR[i].id] || (small && AL.small) || AL.cover || '';
const NOTE = '<svg class="note" viewBox="0 0 24 24"><path d="M19 3.2v11.6a3.2 3.2 0 1 1-1.6-2.77V7.4L9.6 9v8.1a3.2 3.2 0 1 1-1.6-2.77V5.6z"/></svg>';

const $ = s=>document.querySelector(s);
const root = $('#music'), ring = $('#ring'), np = $('#np'), player = $('#player');
const audio = new Audio(); audio.preload='none'; window.__musicAudio=audio;
const fmt = s=>{ s=Math.max(0,Math.round(s||0)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; };

/* ---------- cards ---------- */
const cards = TR.map(t=>{
  const el=document.createElement('div'); el.className='mcard';
  const cov=coverOf(t.i); let img;
  if(cov){ img=document.createElement('img'); img.alt=''; img.decoding='async'; img.loading='lazy'; img.src=cov; }
  else { img=document.createElement('div'); img.className='ph'; img.innerHTML=NOTE; el.classList.add('noart'); }
  const lab=document.createElement('div'); lab.className='mlab';
  const n=document.createElement('span'); n.className='mn'; n.textContent=String(t.i+1).padStart(2,'0');
  const ti=document.createElement('b'); ti.textContent=t.title;
  const su=document.createElement('span'); su.className='ms'; su.textContent=(t.sub?t.sub+' · ':'')+fmt(t.dur);
  lab.append(n,ti,su);
  const eq=document.createElement('i'); eq.className='eq'; eq.innerHTML='<u></u><u></u><u></u>';
  el.append(img,lab,eq); ring.append(el);
  const c={t,el,lift:0,hi:0};
  el.addEventListener('pointerenter',()=>{ if(!drag.moved) hover=c; });
  el.addEventListener('pointerleave',()=>{ if(hover===c) hover=null; });
  el.addEventListener('pointerdown',()=>{ downCard=c; });
  return c;
});

/* ---------- floor index: one label per track, lying on the floor and pointing out from the ring ---------- */
const labs = TR.map(t=>{
  const el=document.createElement('div'); el.className='mix';
  el.innerHTML='<i></i><span class="t"></span><span class="d"></span>';
  el.querySelector('.t').textContent=t.title;
  el.querySelector('.d').textContent=String(t.i+1).padStart(2,'0')+' · '+fmt(t.dur);
  el.addEventListener('pointerdown',()=>{ downCard=cards[t.i]; });
  ring.append(el); return el;
});
const ptr=document.createElement('div'); ptr.className='mptr'; ptr.innerHTML='<span></span>'; ring.append(ptr);
const ptrDeg=ptr.querySelector('span');

/* ---------- geometry ---------- */
let W,H,R,CH,CW; const TILT=-21;
function geo(){
  W=innerWidth; H=innerHeight;
  const phone = W<640;
  CH = phone ? Math.max(90,Math.min(H*.13,120)) : Math.max(120,Math.min(H*.19,190));
  CW = CH*.74;
  R  = phone ? W*.27 : Math.min(W*.25, H*.4, 420);
  labs && labs.forEach(l=>l._w=0);
  cards.forEach(c=>{ c.el.style.width=CW+'px'; c.el.style.height=CH+'px'; c.el.style.margin=`${-CH/2}px 0 0 ${-CW/2}px`; });
}
geo(); addEventListener('resize',geo);

/* ---------- ring motion ---------- */
let rot=0, rotT=0, hover=null, cur=-1, on=false, lastT=performance.now(), idleUntil=0;
const step = 360/N;
const drag={down:false,moved:false,x:0};
let downCard=null;
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));

root.addEventListener('wheel',e=>{ e.preventDefault(); rotT -= (Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*.06; idleUntil=performance.now()+3000; },{passive:false});
root.addEventListener('pointerdown',e=>{ if(e.target.closest('#player,#np .wave')) return; drag.down=true; drag.moved=false; drag.x=e.clientX; });
addEventListener('pointermove',e=>{
  if(!drag.down) return;
  const dx=e.clientX-drag.x;
  if(Math.abs(dx)>3){ drag.moved=true; hover=null; }
  if(drag.moved){ rotT += dx*.22; drag.x=e.clientX; idleUntil=performance.now()+3000; }
});
addEventListener('pointerup',()=>{
  if(on && downCard && !drag.moved) play(downCard.t.i, true);
  downCard=null; drag.down=false; setTimeout(()=>drag.moved=false,0);
});

function bringFront(i){
  // put the chosen card at the front-right of the ring, where its face is turned toward you
  const want = 32;
  let target = want - i*step;
  target += Math.round((rotT-target)/360)*360;
  rotT = target;
}

const put=(el,k,v)=>{ if(el['_'+k]!==v){ el['_'+k]=v; el.style[k]=v; } };
function frame(now){
  if(!on) return;
  const dt=Math.min(.05,(now-lastT)/1000); lastT=now;
  if(!drag.down && !hover && now>idleUntil && audio.paused) rotT -= 5*dt;
  rot = ease(rot,rotT,6,dt);
  const tilt = TILT;
  for(const c of cards){
    const th = c.t.i*step + rot;
    const rad = th*Math.PI/180, s=Math.sin(rad), co=Math.cos(rad);
    c.lift = ease(c.lift, hover===c?1:0, 12, dt);
    c.hi = ease(c.hi, cur===c.t.i?1:0, 8, dt);
    const flip = s<0 ? 90 : -90;
    const up = c.lift*CH*.08 + c.hi*CH*.22;
    // turn the hovered / playing card a bit more toward you
    const turn = (c.lift*.35 + c.hi*.55) * (s<0?-1:1) * 38;
    put(c.el,'transform',`rotateX(${tilt}deg) rotateY(${th.toFixed(2)}deg) translateZ(${R.toFixed(1)}px) translateY(${(-up).toFixed(1)}px) rotateY(${(flip+turn).toFixed(2)}deg)`);
    put(c.el,'zIndex', String(1000+Math.round(co*R)+(c.hi>.5?400:0)));
    // cards at the back fade a little, like the reference
    put(c.el,'opacity', (0.72+0.28*(co*.5+.5)).toFixed(2));
  }
  // floor labels + red pointer at the front-left
  const PTR = 32, floor = CH/2 + 2, r0 = R + CW*.62;
  let best=-1, bd=1e9;
  for(let k=0;k<N;k++){
    const th = k*step + rot;
    const co = Math.cos(th*Math.PI/180);
    let dd = ((th - PTR) % 360 + 540) % 360 - 180; if(Math.abs(dd)<bd){ bd=Math.abs(dd); best=k; }
    const el=labs[k];
    if(!el._w) el._w=el.offsetWidth;
    // keep every label upright for the viewer: labels on the left half are turned around in place
    const flip = Math.sin(th*Math.PI/180) < -0.05 ? ` translateX(${el._w}px) rotateZ(180deg)` : '';
    put(el,'transform',`rotateX(${tilt}deg) rotateY(${th.toFixed(2)}deg) translateY(${floor}px) translateZ(${r0.toFixed(1)}px) rotateY(-90deg) rotateX(90deg)${flip}`);
    put(el,'opacity',(0.35+0.65*(co*.5+.5)).toFixed(2));
    put(el,'zIndex', String(10+Math.round(co*100)));
  }
  labs.forEach((el,k)=>{ el.classList.toggle('at',k===best); el.classList.toggle('cur',k===cur); });
  put(ptr,'transform',`rotateX(${tilt}deg) rotateY(${(PTR+step*.5).toFixed(2)}deg) translateY(${floor}px) translateZ(${(R+CW*.5).toFixed(1)}px) rotateY(-90deg) rotateX(90deg)`);
  put(ptr,'zIndex','400');
  ptrDeg.textContent = Math.round((((-rot)%360)+360)%360)+'°';
  drawWave();
  requestAnimationFrame(frame);
}

/* ---------- now playing (center) ---------- */
const npT=$('#np-title'), npS=$('#np-sub'), cv=$('#np-wave'), ctx=cv.getContext('2d');
let waveKey='';
function drawWave(){
  if(cur<0) return;
  const t=TR[cur], dpr=Math.min(2,devicePixelRatio||1);
  const w=cv.clientWidth, h=cv.clientHeight;
  if(cv.width!==Math.round(w*dpr)){ cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); }
  const p = audio.duration ? audio.currentTime/audio.duration : 0;
  const key = cur+':'+cv.width+':'+Math.round(p*400);
  if(key===waveKey) return; waveKey=key;
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  const n=t.peaks.length, bw=w/n;
  for(let k=0;k<n;k++){
    const v=Math.max(.06,t.peaks[k]/99), bh=v*h;
    ctx.fillStyle = (k+.5)/n <= p ? '#111' : 'rgba(60,60,67,.22)';
    ctx.beginPath(); ctx.roundRect(k*bw+bw*.18,(h-bh)/2,bw*.64,bh,bw*.32); ctx.fill();
  }
  $('#tm-a').textContent=fmt(audio.currentTime); $('#tm-b').textContent=fmt(audio.duration||t.dur);
}
cv.addEventListener('pointerdown',e=>{
  if(cur<0) return;
  const r=cv.getBoundingClientRect(), p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
  const d=audio.duration||TR[cur].dur; audio.currentTime=p*d; waveKey='';
});

/* ---------- player ---------- */
const plPh=$('#pl-ph'); plPh.innerHTML=NOTE;
$('#pl-sub').textContent = (AL.title? AL.title+' · ':'')+N+' tracks';
const bPlay=$('#pl-play'), plT=$('#pl-title'), plS=$('#pl-sub'), plImg=$('#pl-cover');
function play(i, front){
  i=(i+N)%N;
  if(i===cur){ toggle(); return; }
  cur=i; const t=TR[i];
  audio.src=`music/${t.id}.mp3`; audio.play().catch(()=>{});
  npT.textContent=t.title; npS.textContent=(t.sub||'')+(AL.title?` · ${AL.title}`:'');
  plT.textContent=t.title; plS.textContent=t.sub||fmt(t.dur); const cv2=coverOf(i,true); if(cv2){ plImg.src=cv2; plPh.style.display='none'; plImg.style.display=''; } else { plImg.style.display='none'; plPh.style.display=''; }
  root.classList.add('has'); document.body.classList.add('mhas'); waveKey='';
  cards.forEach(c=>c.el.classList.toggle('cur',c.t.i===i));
  if(front!==false) bringFront(i);
}
function toggle(){ if(cur<0){ play(0); return; } audio.paused ? audio.play().catch(()=>{}) : audio.pause(); }
audio.addEventListener('play',()=>{root.classList.add('playing'); document.body.classList.add('mplaying');});
audio.addEventListener('pause',()=>{root.classList.remove('playing'); document.body.classList.remove('mplaying');});
audio.addEventListener('ended',()=>play(cur+1));
bPlay.onclick=toggle;
$('#pl-prev').onclick=()=>{ if(audio.currentTime>3){ audio.currentTime=0; } else play(cur<0?0:cur-1); };
$('#pl-next').onclick=()=>play(cur+1);
player.addEventListener('pointerdown',e=>e.stopPropagation());

addEventListener('keydown',e=>{
  if(e.target.isContentEditable) return;
  if(e.code==='Space' && (on||cur>=0)){ e.preventDefault(); toggle(); return; }
  if(!on) return;
  if(false){}
  else if(e.key==='ArrowRight') play(cur<0?0:cur+1);
  else if(e.key==='ArrowLeft') play(cur<0?0:cur-1);
});

/* ---------- enter / leave ---------- */
const btn=$('#musicBtn');
function enter(){
  if(on) return; on=true; window.MUSIC_ON=true;
  document.body.classList.add('music');
  document.querySelectorAll('#nav .pill').forEach(x=>x.classList.toggle('on',x===btn));
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('show'));
  lastT=performance.now(); requestAnimationFrame(frame);
}
function leave(){
  if(!on) return; on=false; window.MUSIC_ON=false;
  document.body.classList.remove('music'); btn.classList.remove('on');
}
btn.onclick=e=>{ e.stopPropagation(); btn.blur(); on ? (leave(), document.querySelector('#nav .pill[data-panel=""]').click()) : enter(); };
document.querySelectorAll('#nav .pill[data-panel]').forEach(b=>b.addEventListener('click',leave));
if(location.hash==='#music') enter();
})();
