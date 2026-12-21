/* Add: put your own pictures into an album. Saved in this browser (IndexedDB) so they come back next visit. */
(()=>{
const UPATH = {};
const _t = PATH.t, _f = PATH.f;
PATH.t = id => UPATH[id] ? UPATH[id].t : _t(id);
PATH.f = id => UPATH[id] ? UPATH[id].f : _f(id);

const $ = s=>document.querySelector(s);
const note = $('#add-note'), list = $('#add-list'), albumsBox = $('#add-albums');
const AKEY = 'stack3d.albums';
let target = 'photo';

/* ---------- storage ---------- */
let dbp = null;
function db(){
  if(dbp) return dbp;
  dbp = new Promise((res,rej)=>{
    try{
      const r = indexedDB.open('stack3d', 1);
      r.onupgradeneeded = ()=> r.result.createObjectStore('imgs', {keyPath:'id'});
      r.onsuccess = ()=> res(r.result); r.onerror = ()=> rej(r.error);
    }catch(e){ rej(e); }
  });
  return dbp;
}
const tx = (mode, fn) => db().then(d=>new Promise((res,rej)=>{ const t=d.transaction('imgs',mode); const st=t.objectStore('imgs'); const out=fn(st); t.oncomplete=()=>res(out&&out.result); t.onerror=()=>rej(t.error); }));
let canSave = true;

function loadAlbums(){ try{ return JSON.parse(localStorage.getItem(AKEY)||'{}'); }catch(e){ return {}; } }
function saveAlbums(a){ try{ localStorage.setItem(AKEY, JSON.stringify(a)); }catch(e){} }
let userAlbums = loadAlbums();
Object.assign(CATS, userAlbums);

/* ---------- album chips ---------- */
function drawAlbums(){
  albumsBox.textContent='';
  Object.entries(CATS).forEach(([k,v])=>{
    const b=document.createElement('button'); b.className='pill'+(k===target?' on':''); b.textContent=v;
    b.onclick=()=>{ target=k; drawAlbums(); };
    albumsBox.append(b);
  });
}
$('#add-new-btn').onclick=()=>{
  const name = $('#add-new').value.trim(); if(!name) return;
  let k = Object.keys(CATS).find(x=>CATS[x].toLowerCase()===name.toLowerCase());
  if(!k){ k = 'a_'+Date.now().toString(36); CATS[k]=name; userAlbums[k]=name; saveAlbums(userAlbums); buildFilters(); }
  target=k; $('#add-new').value=''; drawAlbums();
};
$('#add-new').addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') $('#add-new-btn').click(); });

/* ---------- images ---------- */
function scaled(bmp, max, q){
  const s = Math.min(1, max/Math.max(bmp.width,bmp.height));
  const c = document.createElement('canvas'); c.width=Math.round(bmp.width*s); c.height=Math.round(bmp.height*s);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  return new Promise(r=>c.toBlob(r,'image/jpeg',q));
}
// first frame (a little in, to skip black starts) of a video, as a canvas
function poster(file){
  return new Promise((res,rej)=>{
    const v=document.createElement('video'), u=URL.createObjectURL(file);
    v.muted=true; v.playsInline=true; v.preload='auto'; v.src=u;
    v.onerror=()=>{ URL.revokeObjectURL(u); rej(new Error('video')); };
    v.onloadeddata=()=>{ v.currentTime=Math.min(1, (v.duration||2)*.1); };
    v.onseeked=()=>{
      const c=document.createElement('canvas'); c.width=v.videoWidth; c.height=v.videoHeight;
      c.getContext('2d').drawImage(v,0,0); URL.revokeObjectURL(u);
      res({c, w:v.videoWidth, h:v.videoHeight});
    };
  });
}
function countAdded(){ const n=list.children.length; $('#add-count').textContent = n ? n+' added' : ''; }
function addCard(rec){
  UPATH[rec.id] = {t:URL.createObjectURL(rec.t), f:URL.createObjectURL(rec.f)};
  const it = {id:rec.id, title:rec.title, cat:rec.cat, w:rec.w, h:rec.h, i:ITEMS.length, user:1, vid:rec.vid?1:0, at:rec.at};
  ITEMS.push(it);
  cards.push({...it, el:null, q:0, slot:ITEMS.length, cs:ITEMS.length+4, vis:1, cv:0, ch:0, open:0, co:0, gx:0, gy0:0, shown:false});
  // thumbnail in the panel, with a remove button
  const d=document.createElement('div'); const im=new Image(); im.src=UPATH[rec.id].t; im.alt='';
  const x=document.createElement('button'); x.textContent='×'; x.title='Remove';
  x.onclick=()=>removeCard(rec.id, d);
  const m=document.createElement('div'); m.className='m';
  const t=document.createElement('b'); t.textContent=CATS[rec.cat]||'Album';
  const dd=document.createElement('span'); dd.textContent=fmtDate(rec.at||Date.now()).replace(/ \d{4}$/,'');
  m.append(t,dd); d.title=rec.title;
  d.append(im,x,m); if(rec.vid) d.classList.add('v'); list.prepend(d); countAdded();
}
function removeCard(id, d){
  const c = cards.find(c=>c.id===id), it = ITEMS.find(i=>i.id===id);
  if(c){ c.removed=1; if(c.el){ c.el.remove(); c.el=null; c.shown=false; } if(opened===c) toggleOpen(c); }
  if(it) it.removed=1;
  d.remove(); countAdded();
  if(canSave) tx('readwrite', st=>st.delete(id)).catch(()=>{});
  buildFilters(); setFilter(filter);
}
async function addFiles(files){
  const imgs = [...files].filter(f=>f.type.startsWith('image/')||f.type.startsWith('video/'));
  if(!imgs.length) return;
  let n=0;
  for(const f of imgs){
    note.textContent = `${++n}/${imgs.length}…`;
    try{
      if(f.type.startsWith('video/')){
        const po = await poster(f);
        const rec = {id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
          title:f.name.replace(/\.[^.]+$/,'').slice(0,60), cat:target, w:po.w, h:po.h, vid:1,
          t: await scaled(po.c, 600, .82), f: f, at:Date.now()};
        addCard(rec);
        if(canSave) await tx('readwrite', st=>st.put(rec)).catch(()=>{ canSave=false; });
        continue;
      }
      const bmp = await createImageBitmap(f);
      const rec = {id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
        title:f.name.replace(/\.[^.]+$/,'').slice(0,60), cat:target, w:bmp.width, h:bmp.height,
        t: await scaled(bmp, 600, .82), f: await scaled(bmp, 1800, .88), at:Date.now()};
      bmp.close && bmp.close();
      addCard(rec);
      if(canSave) await tx('readwrite', st=>st.put(rec)).catch(()=>{ canSave=false; });
    }catch(e){ console.warn('add failed', f.name, e); }
  }
  buildFilters(); setFilter(target);
  const first = cards.filter(c=>c.vis).length - imgs.length;
  if(mode==='stack') scrollT = Math.max(0, first);
  note.textContent = `+${imgs.length} → ${CATS[target]}` + (canSave ? '' : ' (not saved)');
  const view=document.createElement('button'); view.className='pill'; view.textContent='View';
  const k=target; view.onclick=()=>{ closePanels(); setFilter(k); if(mode==='stack') scrollT=0; };
  note.append(view);
}
$('#add-file').addEventListener('change',e=>{ addFiles(e.target.files); e.target.value=''; });
const drop=$('#drop');
['dragenter','dragover'].forEach(t=>addEventListener(t,e=>{ if(!$('#p-add').classList.contains('show')) return; e.preventDefault(); drop.classList.add('over'); }));
['dragleave','drop'].forEach(t=>addEventListener(t,e=>{ drop.classList.remove('over'); }));
addEventListener('drop',e=>{ if(!$('#p-add').classList.contains('show')) return; e.preventDefault(); addFiles(e.dataTransfer.files); });
$('#p-add').addEventListener('wheel',e=>e.stopPropagation());

/* ---------- restore saved pictures ---------- */
drawAlbums();
tx('readonly', st=>st.getAll()).then(rows=>{
  if(!rows || !rows.length) return;
  rows.sort((a,b)=>a.at-b.at).forEach(r=>{ if(!CATS[r.cat]) CATS[r.cat]='Album'; addCard(r); });
  buildFilters(); setFilter(filter); drawAlbums();
}).catch(()=>{ canSave=false; });
})();
