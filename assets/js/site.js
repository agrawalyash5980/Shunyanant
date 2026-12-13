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
  const slot=$('#site-next');
  if(slot&&nx){slot.innerHTML=`<a class="next ${theme(nx).cls}" href="${url(nx.href)}"><div class="ct"><span>Next story</span><h2>${esc(nx.title)}</h2><p>${esc(nx.blurb)}</p></div><div class="fig"><canvas></canvas></div></a>`;MV.cover($('.fig',slot),coverOf(nx),nx)}
}

})();
