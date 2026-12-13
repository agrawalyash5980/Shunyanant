/*
  Builds every part of the site that depends on the story list
  (assets/js/stories.js): the bar and "Next story" card on story pages,
  the library, and the home page spiral.
  Load order: common.js, covers.js, stories.js, site.js.
*/
(()=>{
const {$,$$,TAU,reduce,P,rgba,fit,reg}=MV;
const ALL=(window.SHUNYANANT_STORIES||[]).filter(s=>s&&s.id&&s.href&&s.title);
const root=document.currentScript.src.replace(/assets\/js\/site\.js(\?.*)?$/,'');
const url=h=>new URL(h,root).href;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const THEMES={
  red:{cls:'t-red',bg:'#d22f28',k:{fg:'#ffffff',c1:'#f7c325',c2:'#9fc3ff'}},
  blue:{cls:'t-blue',bg:'#1c57a6',k:{fg:'#ffffff',c1:'#f7c325',c2:'#ff8a80'}},
  yellow:{cls:'t-yel',bg:'#f2b705',k:{fg:'#17140f',c1:'#c8261f',c2:'#1c57a6'}},
  ink:{cls:'t-ink',bg:'#17140f',k:{fg:'#f3eee3',c1:'#f7c325',c2:'#ff5d4f'}},
  paper:{cls:'t-paper',bg:'#f4efe3',k:{fg:'#17140f',c1:'#d22f28',c2:'#1c57a6'}}};
const theme=s=>THEMES[s.theme]||THEMES.paper;
const coverOf=s=>MV.covers&&MV.covers[s.cover]?s.cover:'spiro';
const meta=s=>[s.chapters?`${s.chapters} chapter${s.chapters>1?'s':''}`:'',s.minutes?`about ${s.minutes} minutes`:''].filter(Boolean).join(' · ');
const newest=[...ALL].sort((a,b)=>String(b.published||'').localeCompare(String(a.published||'')))[0];
MV.site={ALL,url,esc,THEMES,theme,coverOf,meta,newest};

/* ---------- story pages: top bar and next-story card ---------- */
const id=document.body.dataset.story;
if(id){
  const i=ALL.findIndex(s=>s.id===id),cur=ALL[i],nx=i>=0&&ALL.length>1?ALL[(i+1)%ALL.length]:null;
  const bar=$('#site-bar');
  if(bar)bar.innerHTML=`<a href="${url('stories/index.html')}">← All stories</a><span class="now">${esc(cur?cur.title:document.title)}</span>${nx?`<a href="${url(nx.href)}">Next: ${esc(nx.title)} →</a>`:`<a href="${url('index.html')}">Shunyanant</a>`}<span class="progress"></span>`;
  $$('[data-cover="auto"]').forEach(b=>MV.cover(b,cur?coverOf(cur):'spiro',cur||{id,title:document.title}));
  const slot=$('#site-next');
  if(slot&&nx){slot.innerHTML=`<a class="next ${theme(nx).cls}" href="${url(nx.href)}"><div class="ct"><span>Next story</span><h2>${esc(nx.title)}</h2><p>${esc(nx.blurb)}</p></div><div class="fig"><canvas></canvas></div></a>`;MV.cover($('.fig',slot),coverOf(nx),nx)}
}

/* ---------- library ---------- */
const lib=$('#library');
if(lib){
  const sorted=[...ALL].sort((a,b)=>a===newest?-1:b===newest?1:0);
  lib.innerHTML=sorted.map(s=>`<a class="card ${theme(s).cls}${s===newest?' feat':''}" href="${url(s.href)}" data-id="${esc(s.id)}" data-topics="${esc((s.topics||[]).join('|'))}" data-text="${esc((s.title+' '+(s.blurb||'')+' '+(s.topics||[]).join(' ')).toLowerCase())}">
    <div class="fig"><canvas></canvas></div>
    <div class="ct">${s===newest&&ALL.length>1?'<span class="m">Newest story</span>':''}<h2>${esc(s.title)}</h2><p>${esc(s.blurb)}</p><span class="m">${esc(meta(s))}</span></div></a>`).join('')+
    `<p class="empty" id="lib-empty" hidden>No stories match that yet.</p>`;
  $$('.card',lib).forEach(el=>{const s=ALL.find(x=>x.id===el.dataset.id);MV.cover($('.fig',el),coverOf(s),s)});
  const count=$('#lib-count');if(count)count.textContent=`${ALL.length} ${ALL.length===1?'story':'stories'}`;
  const topics=[...new Set(ALL.flatMap(s=>s.topics||[]))].sort();
  const chips=$('#lib-topics'),q=$('#lib-q');let topic='';
  if(chips)chips.innerHTML=`<button class="btn on" data-t="">All</button>`+topics.map(t=>`<button class="btn" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  const apply=()=>{const term=(q&&q.value||'').trim().toLowerCase();let shown=0;const filtering=!!(term||topic);
    $$('.card',lib).forEach(el=>{const ok=(!topic||el.dataset.topics.split('|').includes(topic))&&(!term||el.dataset.text.includes(term));el.hidden=!ok;if(ok)shown++;el.classList.toggle('feat',!filtering&&el.dataset.id===(newest&&newest.id))});
    $('#lib-empty').hidden=shown>0};
  if(chips)chips.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;topic=b.dataset.t;$$('[data-t]',chips).forEach(x=>x.classList.toggle('on',x===b));apply()});
  if(q)q.addEventListener('input',apply);
}

/* ---------- home: every story is a seed in a golden-angle spiral ---------- */
const art=$('#home-art');
if(art){
  const cv=$('canvas',art),C=MV.covers,{dft}=MV.F,GOLD=Math.PI*(3-Math.sqrt(5)),N=64,K=18,cap=$('#home-cap');
  const inside=$('#home-inside');
  if(inside&&newest)inside.innerHTML=`${ALL.length} ${ALL.length===1?'story':'stories'} so far. Newest: <a href="${url(newest.href)}">${esc(newest.title)}</a>.`;
  const list=$('#home-list');if(list)list.innerHTML=ALL.map(s=>`<li><a href="${url(s.href)}">${esc(s.title)}</a></li>`).join('');
  const shapeAt=m=>{const pts=[];for(let i=0;i<N;i++){const u=TAU*i/N,d=1+Math.sin(u)**2,zx=0.6*Math.sin(u),zy=-0.95*Math.cos(u),lx=1.35*Math.cos(u)/d,ly=1.35*Math.sin(u)*Math.cos(u)/d;pts.push([zx+(lx-zx)*m,zy+(ly-zy)*m])}return pts};
  const o={box:art,playing:!reduce,t:reduce?4:0,hot:-1,
  layout(){const {W,H}=this.g,m=Math.min(W,H),cx=W/2,cy=H/2,n=ALL.length,hole=m*0.2,Rmax=m*0.48,cap=m*0.11;
    /* Vogel spiral: seed i sits at radius c·√(i+k0), turned by the golden angle; find the largest c that fits */
    let lo=0,hi=m,best=null;
    for(let it=0;it<40;it++){const c=(lo+hi)/2,br=Math.min(cap,c*0.62),k0=((hole+br)/c)**2,outer=c*Math.sqrt(n-1+k0)+br;if(outer<=Rmax){lo=c;best={c,br,k0}}else hi=c}
    if(!best)best={c:lo||1,br:Math.min(cap,(lo||1)*0.62),k0:((hole+Math.min(cap,(lo||1)*0.62))/(lo||1))**2};
    const spin=this.t*0.03;
    return {m,cx,cy,br:best.br,pos:ALL.map((s,i)=>{const r=best.c*Math.sqrt(i+best.k0),a=-Math.PI/2+i*GOLD+spin;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]})}},
  draw(){const g=this.g||(this.g=fit(cv)),{c,W,H}=g;c.clearRect(0,0,W,H);const {m,cx,cy,br,pos}=this.layout(),t=this.t,labels=ALL.length<=8;
    const mm=Math.max(0,Math.min(1,(Math.sin(t*0.45)*1.5+1)/2)),pts=shapeAt(mm),co=dft(pts),s=m*0.13,tt=(t/5)%1;
    c.lineJoin='round';c.lineCap='round';c.strokeStyle=P.red;c.lineWidth=Math.max(5,m*0.015);c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(cx+x*s,cy+y*s):c.moveTo(cx+x*s,cy+y*s));c.closePath();c.stroke();
    let x=cx,y=cy;for(let i=0;i<K;i++){const q=co[i],a=TAU*q.f*tt+q.ph,rr=q.amp*s;if(rr>0.8){c.strokeStyle=rgba('ink',i<4?.4:.18);c.lineWidth=1.2;c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke()}
      const nx=x+rr*Math.cos(a),ny=y+rr*Math.sin(a);c.strokeStyle=rgba('ink',.55);c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();x=nx;y=ny}
    c.fillStyle=P.ink;c.beginPath();c.arc(x,y,Math.max(5,m*0.01),0,TAU);c.fill();
    c.fillStyle=P.mute;c.font=`500 ${Math.max(13,m*0.022)}px Instrument Sans,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(mm<0.5?'0 · shunya':'∞ · anant',cx,cy+s*1.4);
    ALL.forEach((st,i)=>{const [bx,by]=pos[i],hot=this.hot===i,rr=br*(hot?1.12:1),th=theme(st);
      c.save();c.beginPath();c.arc(bx,by,rr,0,TAU);c.fillStyle=th.bg;c.fill();c.clip();c.translate(bx-rr,by-rr);
      try{C[coverOf(st)](c,2*rr,2*rr,t,{...th.k,small:true,story:st})}catch(e){}c.restore();
      c.beginPath();c.arc(bx,by,rr,0,TAU);c.strokeStyle=hot?P.ink:rgba('ink',.25);c.lineWidth=hot?2.5:1;c.stroke();
      if(labels||hot){c.font=`600 ${Math.max(12,Math.min(14,m*0.025))}px Instrument Sans,sans-serif`;c.textBaseline='top';const lw=c.measureText(st.title).width,lx=Math.min(W-lw/2-4,Math.max(lw/2+4,bx));
        if(hot&&!labels){c.fillStyle=P.bg;c.fillRect(lx-lw/2-6,by+rr+3,lw+12,22)}c.fillStyle=P.ink;c.fillText(st.title,lx,by+rr+6)}});
    if(cap)cap.textContent=this.hot>=0?ALL[this.hot].title:''},
  tick(dt){this.t+=dt/1000;this.draw()},
  hit(e){const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,{br,pos}=this.layout();return pos.findIndex(([x,y])=>Math.hypot(px-x,py-y)<br*1.1)}};
  reg(o);
  cv.addEventListener('pointermove',e=>{if(!o.g)return;const h=o.hit(e);if(h!==o.hot){o.hot=h;cv.style.cursor=h>=0?'pointer':'default';if(!o.playing)o.draw()}});
  cv.addEventListener('pointerleave',()=>{o.hot=-1;cv.style.cursor='default';if(!o.playing)o.draw()});
  cv.addEventListener('click',e=>{if(!o.g)return;const h=o.hit(e);if(h>=0)location.href=url(ALL[h].href)});
}
})();
