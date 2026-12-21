/* Notes: a small glass popup beside an opened picture; what you type is saved in this browser */
(()=>{
const KEY='stack3d.notes';
let notes={}; try{ notes=JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(_){}
const save=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(notes)); }catch(_){} };

const box=document.createElement('div'); box.id='note';
box.innerHTML='<div class="nh"><b>Note</b><span class="ns"></span></div><textarea rows="3" placeholder="Add a note…" spellcheck="false"></textarea>';
document.body.append(box);
const ta=box.querySelector('textarea'), ns=box.querySelector('.ns');
let cur=null, t0=0;

function fit(){ ta.style.height='auto'; ta.style.height=Math.min(ta.scrollHeight, innerHeight*.5)+'px'; }
ta.addEventListener('input',()=>{
  if(!cur) return;
  const v=ta.value; if(v.trim()) notes[cur.id]=v; else delete notes[cur.id];
  save(); fit(); ns.textContent='Saved'; clearTimeout(t0); t0=setTimeout(()=>ns.textContent='',1200);
  cur.el && cur.el.classList.toggle('noted', !!notes[cur.id]);
});
['pointerdown','click','wheel'].forEach(t=>box.addEventListener(t,e=>e.stopPropagation()));
ta.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Escape'){ ta.blur(); if(opened) toggleOpen(opened); } });

// follow the opened card every frame (only one element is measured)
function place(){
  const c=opened;
  if(c!==cur){
    cur=c;
    if(c){ ta.value=notes[c.id]||''; ns.textContent=''; fit(); }
    box.classList.toggle('show', !!c);
  }
  if(c && c.el){
    const r=c.el.getBoundingClientRect(), bw=box.offsetWidth, W=innerWidth, H=innerHeight;
    let x, y;
    if(W - r.right >= bw + 28){ x=r.right + 16; y=r.top; }                 // room on the right
    else if(r.left >= bw + 28){ x=r.left - 16 - bw; y=r.top; }             // else the left
    else if(H - r.bottom >= box.offsetHeight + 120){ x=(W-bw)/2; y=r.bottom + 40; }   // else under it (phones)
    else { x=Math.min(W-bw-12, r.right - bw - 12); y=r.bottom - box.offsetHeight - 12; } // else inside the corner
    y=Math.max(70, Math.min(y, H - box.offsetHeight - 110));
    box.style.transform=`translate3d(${x|0}px,${y|0}px,0)`;
  }
  requestAnimationFrame(place);
}
requestAnimationFrame(place);

// cards that carry a note get a small dot
const mark=()=>{ cards.forEach(c=>{ if(c.el) c.el.classList.toggle('noted', !!notes[c.id]); }); };
setInterval(mark, 1500); mark();
})();
