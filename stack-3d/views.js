/* Index layouts. Each one gives every visible card a 3D target {x,y,z,rx,ry,w,h,op}
   (x,y from the screen centre, z toward the viewer) and, if needed, a deco painter for lines and labels.
   The look stays the project's own: white page, thin grey lines, SF Pro labels. */
(()=>{
const hash = n => { n = Math.sin(n*127.1+311.7)*43758.5453; return n - Math.floor(n); };
const fit = (c, w, h) => { const r=c.w/c.h; return r > w/h ? {w, h:w/r} : {w:h*r, h}; };
const hide = c => { c.T = {...(c.T||{x:0,y:0,z:-600,rx:0,ry:0,w:100,h:100}), op:0}; };
const catOrder = () => Object.keys(CATS);
const pad2 = n => String(n).padStart(2,'0');
const INK='rgba(28,28,30,', LINE='rgba(60,60,67,.16)';
const FONT='"SF Pro Text","SF Pro Display",-apple-system,BlinkMacSystemFont,"Inter","Helvetica Neue",Arial,sans-serif';

const L = {};

/* 1. Lưới: the existing masonry */
L.grid = {name:'Grid', desc:'Columns, scroll down', axis:'y',
  icon:'<rect x="6" y="5" width="9" height="10"/><rect x="17" y="5" width="9" height="14"/><rect x="28" y="5" width="9" height="8"/><rect x="6" y="17" width="9" height="10"/><rect x="17" y="21" width="9" height="6"/><rect x="28" y="15" width="9" height="12"/>',
  build(list){
    const pad = W<640?14:70, gap = W<640?10:18;
    const cols = W<640 ? 2 : W<1000 ? 4 : 6;
    const cw = (W - pad*2 - gap*(cols-1))/cols;
    const colH = new Array(cols).fill(0);
    list.forEach(c=>{
      const col = colH.indexOf(Math.min(...colH));
      const h = cw*(c.h/c.w);
      c.T = {x:-W/2 + pad + col*(cw+gap) + cw/2, y:-H/2 + 56 + colH[col] + h/2, z:0, rx:0, ry:0, w:cw, h, op:1};
      colH[col] += h + gap;
    });
    return {max: Math.max(0, Math.max(...colH) - (H - 120))};
  }};

/* 2. Đường hầm: pictures on the walls, floor and ceiling of a long box; scroll = walk forward */
L.tunnel = {name:'Tunnel', desc:'Pictures on four walls, scroll to walk in', axis:'z', fog:3400,
  icon:'<path d="M4 4 L16 12 M40 4 L28 12 M4 28 L16 20 M40 28 L28 20" stroke="currentColor" stroke-width="1" fill="none" opacity=".5"/><rect x="16" y="12" width="12" height="8" fill="none" stroke="currentColor" stroke-width="1" opacity=".5"/><rect x="5" y="9" width="5" height="5"/><rect x="34" y="17" width="5" height="5"/><rect x="19" y="24" width="6" height="3"/><rect x="21" y="5" width="6" height="3"/>',
  build(list){
    const hw = W*.5, hh = H*.47;
    const cell = Math.round(Math.max(120, Math.min(W,H)*.21));
    const rows = Math.max(2, Math.round(2*hh/cell)), ch = 2*hh/rows;
    const cols = Math.max(3, Math.round(2*hw/cell)), cwid = 2*hw/cols;
    const slots = [];
    for(let r=0;r<rows;r++) slots.push(['L',r]);
    for(let q=0;q<cols;q++) slots.push(['C',q]);
    for(let r=rows-1;r>=0;r--) slots.push(['R',r]);
    for(let q=cols-1;q>=0;q--) slots.push(['F',q]);
    let k=0, n=0, depth=0;
    while(n<list.length && k<4000){
      const ring = Math.floor(k/slots.length), sIdx = k%slots.length; k++;
      if(hash(ring*31+sIdx*7+3) < .42) continue;          // leave gaps, like a sparse wall
      const [side,j] = slots[sIdx], z = -40 - (ring+.5)*cell;
      const c = list[n++]; depth = z;
      const m = .985;
      if(side==='L') c.T = {x:-hw, y:-hh+(j+.5)*ch, z, rx:0, ry:90, w:cell*m, h:ch*m, op:1};
      if(side==='R') c.T = {x: hw, y:-hh+(j+.5)*ch, z, rx:0, ry:-90, w:cell*m, h:ch*m, op:1};
      if(side==='C') c.T = {x:-hw+(j+.5)*cwid, y:-hh, z, rx:-90, ry:0, w:cwid*m, h:cell*m, op:1};
      if(side==='F') c.T = {x:-hw+(j+.5)*cwid, y: hh, z, rx: 90, ry:0, w:cwid*m, h:cell*m, op:1};
    }
    return {max: Math.max(0, -depth - 1600)};
  }};

/* 3. Khung toả: a centre sheet holding a fanned pile, the rest framed around it; scroll = next page */
L.frame = {name:'Frame', desc:'A centre sheet, pictures around it', axis:'none',
  icon:'<rect x="13" y="8" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1" opacity=".6"/><rect x="18" y="12" width="6" height="8"/><rect x="21" y="11" width="6" height="8" opacity=".7"/><rect x="4" y="4" width="6" height="6"/><rect x="34" y="4" width="6" height="6"/><rect x="4" y="22" width="6" height="6"/><rect x="34" y="22" width="6" height="6"/><rect x="19" y="1" width="6" height="4"/><rect x="19" y="27" width="6" height="4"/>',
  page:0, acc:0,
  onWheel(d){ this.acc += d; if(Math.abs(this.acc) > 140){ const dir=Math.sign(this.acc); this.acc=0;
      const np = Math.max(0, Math.min(this.pages-1, this.page+dir)); if(np!==this.page){ this.page=np; layoutGrid(); } } },
  build(list){
    const phone = W<640;
    const C = phone?3:6, R = phone?6:4;
    const cw = W/C, chh = H/R;
    const pw = phone? W*.9 : Math.min(W*.46, 640), ph = phone? H*.34 : Math.min(H*.6, 520);
    // ring cells that do not touch the centre sheet
    const cells=[];
    for(let r=0;r<R;r++) for(let q=0;q<C;q++){
      const cx=-W/2+(q+.5)*cw, cy=-H/2+(r+.5)*chh;
      if(Math.abs(cx) < pw/2+cw*.25 && Math.abs(cy) < ph/2+chh*.25) continue;
      if(!phone && (r===0||r===R-1) && (q===0||q===C-1)) continue;   // corners hold the menus
      if(phone && r===0) continue;
      cells.push([cx,cy,q,r]);
    }
    const fan = 5, per = fan + cells.length;
    this.pages = Math.max(1, Math.ceil(list.length/per));
    this.page = Math.min(this.page, this.pages-1);
    const start = this.page*per;
    const fs = Math.min(pw,ph)*(phone?.5:.46), fx = phone? pw*.16 : pw*.1;
    list.forEach((c,i)=>{
      const k=i-start;
      if(k<0 || k>=per){ c.T={x:(k<0?-1:1)*W*.2, y:0, z:-900, rx:0, ry:0, w:fs*.5, h:fs*.5, op:0}; return; }
      if(k<fan){
        const s=fit(c, fs*.85, fs);
        c.T={x:fx - fs*.42 + k*fs*.2, y: fs*.24 - k*fs*.13, z:k*4, rx:0, ry:0, w:s.w, h:s.h, op:1};
      } else {
        const [cx,cy,q,r]=cells[k-fan];
        // pull each picture toward the outer edge of its cell
        const ox = (cx<0?-1:1)*cw*.08, oy=(cy<0?-1:1)*chh*.06;
        const s=fit(c, cw*.72, chh*.78);
        c.T={x:cx+ox, y:cy+oy, z:0, rx:0, ry:0, w:s.w, h:s.h, op:1};
      }
    });
    // labels for the albums on this page
    const cats = catOrder().filter(k=>list.some(c=>c.cat===k));
    const page=this.page, pages=this.pages;
    return {max:0, deco:(g,P)=>{
      g.strokeStyle=LINE; g.lineWidth=1;
      // cell grid + diagonals from the sheet's corners
      g.beginPath();
      for(let q=1;q<C;q++){ const [x]=P(-W/2+q*cw,0); g.moveTo(x,0); g.lineTo(x,H); }
      for(let r=1;r<R;r++){ const [,y]=P(0,-H/2+r*chh); g.moveTo(0,y); g.lineTo(W,y); }
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{ const a=P(sx*pw/2,sy*ph/2), b=P(sx*W/2,sy*H/2); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); });
      g.stroke();
      // the sheet
      const a=P(-pw/2,-ph/2), b=P(pw/2,ph/2);
      g.fillStyle='rgba(255,255,255,.78)'; g.strokeStyle='rgba(0,0,0,.07)';
      g.beginPath(); g.roundRect(a[0],a[1],b[0]-a[0],b[1]-a[1],28); g.fill(); g.stroke();
      // album list down the left edge of the sheet
      cats.slice(0,8).forEach((k,i)=>{
        const [x,y]=P(-pw/2+28, -ph/2+48+i*(phone?26:34));
        g.textAlign='left'; g.fillStyle=INK+'.9)'; g.font=`600 ${phone?14:18}px ${FONT}`;
        const label='• '+CATS[k]; g.fillText(label,x,y);
        const tw=g.measureText(label).width;
        g.font=`500 10px ${FONT}`; g.fillStyle=INK+'.45)';
        g.fillText(pad2(list.filter(c=>c.cat===k).length), x+tw+4, y-9);
      });
      g.textAlign='center'; g.font=`500 11px ${FONT}`; g.fillStyle=INK+'.45)';
      const [px,py]=P(0,ph/2-18); g.fillText(`${page+1} / ${pages}`, px, py);
    }};
  }};

/* 4. Dòng thời gian: one column per album, pictures hang above and below a centre line; scroll sideways */
L.timeline = {name:'Timeline', desc:'One column per album along an axis', axis:'x',
  icon:'<line x1="2" y1="16" x2="42" y2="16" stroke="currentColor" stroke-width="1" opacity=".6"/><line x1="14" y1="3" x2="14" y2="29" stroke="currentColor" stroke-width=".8" opacity=".4"/><line x1="29" y1="3" x2="29" y2="29" stroke="currentColor" stroke-width=".8" opacity=".4"/><rect x="4" y="10" width="4" height="5"/><rect x="9" y="7" width="4" height="8"/><rect x="4" y="17" width="4" height="6"/><rect x="17" y="5" width="4" height="10"/><rect x="22" y="17" width="4" height="9"/><rect x="17" y="17" width="4" height="4"/><rect x="32" y="9" width="4" height="6"/><rect x="32" y="17" width="4" height="7"/><rect x="37" y="17" width="4" height="4"/>',
  build(list){
    const phone=W<640;
    const tw = Math.max(48, Math.min(H*.105, 104)), gap = 8;
    const room = H/2 - 110;                       // space above / below the axis
    const groups = catOrder().map(k=>[k, list.filter(c=>c.cat===k)]).filter(g=>g[1].length);
    let x = -W/2 + (phone?20:70);
    const cols=[];
    groups.forEach(([k,items],gi)=>{
      const x0 = x; let i=0, sub=0;
      while(i<items.length){
        // each sub-column: a few above, a few below, uneven like a hand-made board
        for(const side of [-1,1]){
          let used=0; const cap = room*(.35+.65*hash(gi*97+sub*13+(side>0?5:0)));
          while(i<items.length){
            const c=items[i], s=fit(c, tw, tw*1.45);
            if(used>0 && used+s.h>cap) break;
            c.T={x:x+tw/2, y: side*(14+used+s.h/2), z:0, rx:0, ry:0, w:s.w, h:s.h, op:1};
            used+=s.h+gap; i++;
          }
        }
        x += tw + gap; sub++;
      }
      cols.push([k, x0, x, items.length]);
      x += phone?36:64;
    });
    const total = x + W/2;
    return {max: Math.max(0, total - W + (phone?20:70)), deco:(g,P)=>{
      g.strokeStyle='rgba(60,60,67,.35)'; g.lineWidth=1;
      const [, ay]=P(0,0); g.beginPath(); g.moveTo(0,ay); g.lineTo(W,ay); g.stroke();
      g.strokeStyle=LINE;
      cols.forEach(([k,x0,x1,n],i)=>{
        const [lx]=P(x0-(phone?18:32),0);
        g.beginPath(); g.moveTo(lx,64); g.lineTo(lx,H-60); g.stroke();
        const [ex]=P(x1-120,0); let [tx]=P(x0,0); tx=Math.min(Math.max(tx,24),Math.max(ex,tx));   // label sticks while its album is on screen
        g.textAlign='left'; g.fillStyle=INK+'.85)'; g.font=`600 12px ${FONT}`;
        g.fillText(`${pad2(i+1)}  ${CATS[k]}`, tx, H-82);
        g.fillStyle=INK+'.45)'; g.font=`500 11px ${FONT}`;
        g.fillText(`${n} images`, tx, H-66);
      });
    }};
  }};

/* 5. Mạng toả: one picture in the middle, a ring around it, every album bursting out in rays; scroll = zoom */
L.burst = {name:'Network', desc:'Avatar in the middle, albums in rays', axis:'z', pan:true,
  icon:'<circle cx="22" cy="16" r="9" fill="none" stroke="currentColor" stroke-width=".8" opacity=".5"/><rect x="20" y="14" width="4" height="4"/><g opacity=".75"><rect x="2" y="15" width="3" height="2"/><rect x="6" y="15" width="3" height="2"/><rect x="35" y="15" width="3" height="2"/><rect x="39" y="15" width="3" height="2"/><rect x="21" y="1" width="2" height="3"/><rect x="21" y="28" width="2" height="3"/><rect x="7" y="5" width="3" height="2"/><rect x="34" y="25" width="3" height="2"/><rect x="34" y="5" width="3" height="2"/><rect x="7" y="25" width="3" height="2"/></g>',
  build(list){
    if(!list.length) return {max:0};
    const phone=W<640;
    const rx = phone? W*.34 : Math.min(W*.27, 430), ry = phone? H*.2 : Math.min(H*.27, 240);
    // the centre is the profile avatar (set in Setting), not a picture
    const M = Math.min(list.length, phone?16:26);
    const ring=[];
    for(let i=0;i<M;i++){
      const c=list[i], a=-Math.PI/2 + i/M*Math.PI*2, s=fit(c, H*.058, H*.058);
      c.T={x:Math.cos(a)*rx, y:Math.sin(a)*ry, z:0, rx:0, ry:0, w:s.w, h:s.h, op:1}; ring.push([c.T.x,c.T.y]);
    }
    // rays: albums get sectors in proportion to their size
    const rest=list.slice(M);
    const NR = phone?18:30, sz = Math.max(14, H*.03);
    const byCat = catOrder().map(k=>rest.filter(c=>c.cat===k)).filter(a=>a.length);
    let rayIdx=0;
    byCat.forEach(items=>{
      const nr = Math.max(1, Math.round(NR*items.length/rest.length));
      items.forEach((c,j)=>{
        const ray = rayIdx + (j % nr), along = Math.floor(j/nr);
        const a = -Math.PI/2 + (ray + .5)/NR*Math.PI*2 + (hash(ray)-.5)*.06;
        const side = (along%2? 1:-1)*sz*.55, r = 1.16 + along*.5*(sz*1.15)/ry;
        const ux=Math.cos(a), uy=Math.sin(a);
        const s=fit(c, sz, sz);
        c.T={x: ux*rx*r - uy*side, y: uy*ry*r + ux*side, z:0, rx:0, ry:0, w:s.w, h:s.h, op:1};
      });
      rayIdx += nr;
    });
    return {max: 1100, deco:(g,P)=>{
      g.strokeStyle=LINE; g.lineWidth=1;
      const [cx,cy]=P(0,0);
      g.beginPath();
      ring.forEach(([x,y],i)=>{ const [px,py]=P(x,y); const [qx,qy]=P(x*.35+(i%2?20:-20), y*.35); g.moveTo(cx,cy); g.quadraticCurveTo(qx,qy,px,py); });
      g.stroke();
      // faint arcs between neighbours on the ring
      g.beginPath();
      ring.forEach(([x,y],i)=>{ const [nx,ny]=ring[(i+3)%ring.length]; const a=P(x,y), b=P(nx,ny), m=P((x+nx)*.42,(y+ny)*.42); g.moveTo(a[0],a[1]); g.quadraticCurveTo(m[0],m[1],b[0],b[1]); });
      g.strokeStyle='rgba(60,60,67,.08)'; g.stroke();
    }};
  }};

/* ---------- glue ---------- */
const KEY='stack3d.index';
let cur = 'grid';
try{ cur = localStorage.getItem(KEY) || 'grid'; }catch(e){}
if(!L[cur]) cur='grid';
IDX = L[cur];

window.layoutGrid = function(){
  const list = cards.filter(c=>c.vis);
  cards.forEach(c=>{ if(c.I){ c.mw=Math.max(c.mw||0,c.I.w); c.mh=Math.max(c.mh||0,c.I.h); } });
  const r = IDX.build(list) || {};
  document.body.classList.toggle('fog', !!IDX.fog);
  gridMax = r.max || 0; DECO = r.deco || null; layoutVer++;
  gridScrollT = Math.min(gridScrollT, gridMax);
  cards.forEach(c=>{ if(!c.vis) hide(c); });
};

/* deco canvas */
const cv=document.getElementById('deco'), g=cv.getContext('2d');
let decoOn=false, lastKey='', layoutVer=0;
/* profile avatar for Mạng toả */
const AV_KEY='stack3d.avatar';
const av=document.createElement('div'); av.id='avatar';
av.innerHTML='<img alt=""><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4.2"/><path d="M3.5 21c.8-4.4 4.4-6.8 8.5-6.8s7.7 2.4 8.5 6.8z"/></svg>';
document.getElementById('stage').append(av);
const avImg=av.querySelector('img'), avVid=document.createElement('video');
avVid.muted=true; avVid.loop=true; avVid.playsInline=true; avVid.autoplay=true; av.prepend(avVid);
let avUrl='';
function setAvatar(url, isVid){
  if(avUrl && avUrl.startsWith('blob:') && avUrl!==url) URL.revokeObjectURL(avUrl); avUrl=url||'';
  av.classList.toggle('has',!!url); av.classList.toggle('vid',!!(url&&isVid));
  if(url&&isVid){ avImg.removeAttribute('src'); avVid.src=url; avVid.play().catch(()=>{}); }
  else { avVid.removeAttribute('src'); avVid.load(); if(url) avImg.src=url; else avImg.removeAttribute('src'); }
  document.querySelectorAll('.av-prev').forEach(p=>{
    p.classList.toggle('has',!!url); p.style.backgroundImage=(url&&!isVid)?`url("${url}")`:'';
    let v=p.querySelector('video');
    if(url&&isVid){ if(!v){ v=document.createElement('video'); v.muted=v.loop=v.playsInline=v.autoplay=true; p.append(v); } v.src=url; v.play().catch(()=>{}); }
    else if(v) v.remove();
  });
}
/* video avatars are too big for localStorage: keep the file in IndexedDB */
const AVDB=()=>new Promise((ok,no)=>{ const r=indexedDB.open('stack3d-avatar',1); r.onupgradeneeded=()=>r.result.createObjectStore('av'); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
async function avPut(blob){ const db=await AVDB(); return new Promise(ok=>{ const t=db.transaction('av','readwrite'); blob?t.objectStore('av').put(blob,'video'):t.objectStore('av').delete('video'); t.oncomplete=ok; t.onerror=ok; }); }
async function avGet(){ try{ const db=await AVDB(); return await new Promise(ok=>{ const q=db.transaction('av').objectStore('av').get('video'); q.onsuccess=()=>ok(q.result||null); q.onerror=()=>ok(null); }); }catch(_){ return null; } }
let avOp=-1, avZ=null, avR=0;
function placeAvatar(anyOpen){
  const show = IDX===L.burst ? gridK*(anyOpen?.25:1) : 0;
  if(Math.abs(show-avOp)>.002){ avOp=show; av.style.opacity=show.toFixed(3); av.style.visibility=show<.01?'hidden':'visible'; }
  if(show<.01) return;
  const r=Math.round(Math.max(25, H*.0595)), z=gridScroll.toFixed(1)+'|'+panX.toFixed(1)+'|'+panY.toFixed(1);
  if(r!==avR || z!==avZ){ avR=r; avZ=z; av.style.width=av.style.height=(2*r)+'px'; av.style.transform=`translate3d(${(panX-r).toFixed(1)}px,${(panY-r).toFixed(1)}px,${gridScroll.toFixed(1)}px)`; }
}
window.drawDeco = function(anyOpen){
  placeAvatar(anyOpen);
  const a = gridK * (anyOpen?.25:1);
  if(a<.01 || !DECO){ if(decoOn){ g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height); decoOn=false; lastKey=''; } return; }
  const key = a.toFixed(3)+'|'+gridScroll.toFixed(1)+'|'+panX.toFixed(1)+'|'+panY.toFixed(1)+'|'+W+'x'+H+'|'+layoutVer;
  if(key===lastKey) return; lastKey=key;
  const dpr=Math.min(2,devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr) || cv.height!==Math.round(H*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
  g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H); g.globalAlpha=a; decoOn=true;
  const ax=IDX.axis, pn=IDX.pan?1:0, ox = (ax==='x'?-gridScroll:0)+pn*panX, oy = (ax==='y'?-gridScroll:0)+pn*panY, oz = ax==='z'?gridScroll:0;
  const s = 1600/(1600-oz);
  const P=(x,y)=>[W/2 + (x+ox)*s, H*.45 + (y+oy+H*.05)*s];
  DECO(g,P);
  g.globalAlpha=1;
};

/* settings panel */
const box=document.getElementById('opts');
const avRow=document.createElement('div'); avRow.className='avrow';
avRow.innerHTML='<div class="av-prev"></div><div><b>Avatar</b></div><label class="pill">Change<input type="file" accept="image/*,video/*" hidden></label><button class="pill av-del">Remove</button>';
box.previousElementSibling.before(avRow);
avRow.querySelector('input').addEventListener('change', async e=>{
  const f=e.target.files[0]; e.target.value=''; if(!f) return;
  if(f.type.startsWith('video/')){
    await avPut(f); try{ localStorage.setItem(AV_KEY,'video'); }catch(_){}
    setAvatar(URL.createObjectURL(f), true); return;
  }
  const bmp=await createImageBitmap(f), n=Math.min(bmp.width,bmp.height), S=400;
  const cnv=document.createElement('canvas'); cnv.width=cnv.height=S;
  cnv.getContext('2d').drawImage(bmp,(bmp.width-n)/2,(bmp.height-n)/2,n,n,0,0,S,S);
  const url=cnv.toDataURL('image/jpeg',.86);
  try{ localStorage.setItem(AV_KEY,url); }catch(_){}
  avPut(null); setAvatar(url);
});
avRow.querySelector('.av-del').onclick=()=>{ try{ localStorage.removeItem(AV_KEY); }catch(_){} avPut(null); setAvatar(''); };
let savedAv=''; try{ savedAv=localStorage.getItem(AV_KEY)||''; }catch(_){}
if(savedAv==='video') avGet().then(b=>setAvatar(b?URL.createObjectURL(b):'', !!b)); else setAvatar(savedAv);
Object.entries(L).forEach(([k,v])=>{
  const b=document.createElement('button'); b.className='opt'+(k===cur?' on':''); b.dataset.k=k;
  b.innerHTML=`<svg viewBox="0 0 44 32" fill="currentColor" style="color:rgba(28,28,30,.7)">${v.icon}</svg><div><b></b></div>`;
  b.querySelector('b').textContent=v.name; b.title=v.desc;
  b.onclick=()=>{
    cur=k; IDX=L[k]; try{ localStorage.setItem(KEY,k); }catch(e){}
    box.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x===b));
    gridScrollT=0; gridScroll=0; panXT=panYT=panX=panY=0; if(IDX.page!==undefined) IDX.page=0;
    layoutGrid();
    if(mode!=='grid') document.querySelector('#mode .pill[data-mode="grid"]').click();
  };
  box.append(b);
});
layoutGrid();
})();
