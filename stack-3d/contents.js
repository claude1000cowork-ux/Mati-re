/* Contents: pressing Projects opens a table of all albums (one big line per album, count as a small raised number); pick one to browse it */
(()=>{
const page=document.createElement('section'); page.id='contents';
page.innerHTML='<div class="cw"><ol id="toc"></ol></div>';
document.body.append(page);
const toc=page.querySelector('#toc');

function build(){
  const live=ITEMS.filter(x=>!x.removed);
  const rows=[['all','All',live.length], ...Object.entries(CATS).map(([k,v])=>[k,v,live.filter(x=>x.cat===k).length])];
  toc.textContent='';
  rows.forEach(([k,name,count])=>{
    const li=document.createElement('li');
    const b=document.createElement('button'); b.className='row'+(count?'':' empty')+(k===(window.__f||'all')?' on':'');
    const t=document.createElement('span'); t.className='t'; t.textContent=name;
    const c=document.createElement('span'); c.className='c'; c.textContent=count;
    b.append(t,c);
    b.onclick=()=>{ proj.click(); if(mode!=='stack') document.querySelector('#mode .pill[data-mode="stack"]').click(); setFilter(k); };
    li.append(b); toc.append(li);
  });
}
function show(){ if(opened) toggleOpen(opened); build(); document.body.classList.add('contents'); page.scrollTop=0; }
function hide(){ document.body.classList.remove('contents'); }

const proj=document.querySelector('#nav .pill[data-panel=""]'), btn=document.getElementById('contentsBtn');
// Contents has its own tab; Projects goes to the pictures
btn.onclick=e=>{ e.stopPropagation(); proj.click(); show(); document.querySelectorAll('#nav .pill').forEach(x=>x.classList.toggle('on',x===btn)); };
document.querySelectorAll('#nav .pill').forEach(b=>{ if(b!==btn) b.addEventListener('click',()=>{ hide(); btn.classList.remove('on'); }); });
addEventListener('keydown',e=>{ if(e.key==='Escape' && document.body.classList.contains('contents')) proj.click(); });
// the site opens on Contents
if(location.hash!=='#music') btn.click();
['wheel','pointerdown'].forEach(t=>page.addEventListener(t,e=>e.stopPropagation()));
})();
