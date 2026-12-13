/*
  Home page: a journey from zero towards infinity along a logarithmic spiral.

  A number x sits at turn log10(x): every full turn is ten times bigger than
  the one before, so 1, 10, 100, 1000 … all line up on the same ray at the top.
  Its distance from the centre is R/2 · RHO^(log10(x) − k), an equiangular
  (logarithmic) spiral: the number 10^k being passed sits halfway out, smaller
  numbers wind ever tighter into the zero, bigger ones arrive from the edge.
*/
(()=>{
const {$,TAU,reduce,fit,reg}=MV;
const box=$('#spiral');if(!box)return;
const cv=$('canvas',box),out=$('#depth'),nextEl=$('#next');
const INK='#17140f',WHITE='#ffffff',GOLD='#f7c325';
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup=n=>String(n).split('').map(d=>SUP[+d]).join('');
const pow10=n=>n<=6?(10**n).toLocaleString('en-US'):'10'+sup(n);
const NAMES=['thousand','million','billion','trillion','quadrillion','quintillion','sextillion','septillion','octillion','nonillion','decillion'];
const words=L=>{if(L<3)return (10**L).toPrecision(3).replace(/\.?0+$/,'');const g=Math.floor(L/3),r=10**(L-3*g);if(g<=NAMES.length)return `${r<10?r.toFixed(1):Math.round(r)} ${NAMES[g-1]}`;return `10${sup(Math.floor(L))}`};
/* landmarks: value, label, note */
const LM=[
 [1,'1','where counting starts'],[2,'2','the only even prime'],[Math.E,'e','the number of growth'],[Math.PI,'π','the circle number'],
 [6,'6','the first perfect number'],[28,'28','the second perfect number'],[60,'60','the Babylonians counted in sixties'],[360,'360','degrees in a full turn'],
 [1729,'1729',"Ramanujan's taxicab number"],[65537,'65,537','the largest known Fermat prime'],[1e6,'a million','about 12 days, counted in seconds'],
 [2147483647,'2³¹ − 1','a prime Euler proved in 1772'],[8.1e9,'8 billion','people on Earth'],[6.02214076e23,'6.02 × 10²³','atoms in 12 grams of carbon'],
 [2e11,'200 billion','stars in the Milky Way, roughly'],[3.7e13,'37 trillion','cells in a human body'],[4.35e17,'4 × 10¹⁷','seconds since the Big Bang'],
 [7.5e18,'7.5 × 10¹⁸','grains of sand on Earth, by one estimate'],[4.3252e19,'4.3 × 10¹⁹',"positions of a Rubik's cube"],[5.97e24,'6 × 10²⁴','kilograms in the Earth'],
 [8.8e26,'9 × 10²⁶','metres across the visible universe'],[2e30,'2 × 10³⁰','kilograms in the Sun'],[3.4e38,'2¹²⁸','possible internet (IPv6) addresses'],
 [1.33e50,'10⁵⁰','atoms in the Earth'],[1e57,'10⁵⁷','atoms in the Sun'],[8.07e67,'52!','ways to shuffle a deck of cards'],
 [1e80,'10⁸⁰','roughly the atoms in the visible universe'],[1e89,'10⁸⁹','photons in the visible universe, roughly'],[1e100,'10¹⁰⁰','a googol']].map(([v,n,t])=>({L:Math.log10(v),n,t}));
const RHO=1.8,OUT=Math.log(2)/Math.log(RHO),END=100.2;
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const o={box,k:reduce?2.4:0,speed:1,playing:!reduce,msg:0,
draw(){
  const g=this.g||(this.g=fit(cv)),{c,W,H}=g;c.clearRect(0,0,W,H);
  const cx=W/2,cy=H/2,R=Math.min(W,H)/2-16,k=this.k,toR=L=>R*0.5*RHO**(L-k),ang=L=>TAU*L-Math.PI/2,small=W<560,lo=k-Math.log(R/1.5)/Math.log(RHO),hi=k+OUT;
  const at=L=>{const r=toR(L),a=ang(L);return [cx+r*Math.cos(a),cy+r*Math.sin(a),r,a]};
  const halo=getComputedStyle(box.closest('.sky')||box).backgroundColor;
  const say=(t,x,y)=>{c.lineWidth=5;c.strokeStyle=halo;c.lineJoin='round';c.strokeText(t,x,y);c.fillText(t,x,y)};
  c.lineCap='round';c.lineJoin='round';
  /* the ray where every power of ten lands */
  c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;c.setLineDash([3,6]);c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,cy-R);c.stroke();c.setLineDash([]);
  /* edge: infinity */
  c.strokeStyle='rgba(255,255,255,.22)';c.setLineDash([2,7]);c.beginPath();c.arc(cx,cy,R+6,0,TAU);c.stroke();c.setLineDash([]);
  /* spiral, thickening outwards */
  const step=0.003;let prev=null;
  for(let L=lo;L<=hi;L+=step){const p=at(L);if(prev){c.strokeStyle=WHITE;c.globalAlpha=0.35+0.65*sstep(0,0.25,p[2]/R);c.lineWidth=0.8+3.2*p[2]/R;c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(p[0],p[1]);c.stroke()}prev=p}
  c.globalAlpha=1;
  /* ticks for 1..9 × 10^n, labels on each power of ten */
  for(let n=Math.floor(lo);n<=Math.ceil(hi);n++)for(let m=1;m<=9;m++){const L=n+Math.log10(m);if(L<lo||L>hi)continue;const [x,y,r,a]=at(L),f=r/R,len=(m===1?9:4)*(0.4+f);
    c.strokeStyle=WHITE;c.globalAlpha=0.3+0.7*sstep(0.05,0.3,f);c.lineWidth=m===1?2:1;c.beginPath();c.moveTo(x-Math.cos(a)*len,y-Math.sin(a)*len);c.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);c.stroke();
    if(m===1&&f>0.2&&!LM.some(l=>Math.abs(l.L-n)<0.02)){c.fillStyle=WHITE;c.font=`600 ${Math.round(11+5*f)}px Instrument Sans,sans-serif`;c.textAlign='left';c.textBaseline='middle';say(pow10(n),x+8,y-8)}}
  c.globalAlpha=1;
  /* landmarks */
  let next=null;
  for(const l of LM){if(l.L>k&&!next)next=l;if(l.L<lo||l.L>hi)continue;const [x,y,r,a]=at(l.L),f=r/R,al=sstep(0.1,0.28,f);if(al<=0)continue;
    c.globalAlpha=al;c.fillStyle=GOLD;c.beginPath();c.arc(x,y,3+5*f,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=1.5;c.stroke();
    const ca=Math.cos(a),sa=Math.sin(a),lx=x+ca*(12+6*f),ly=y+sa*(12+6*f);c.textAlign=ca>0.25?'left':ca<-0.25?'right':'center';c.textBaseline=sa>0.4?'top':sa<-0.4?'bottom':'middle';
    c.fillStyle=GOLD;c.font=`400 ${Math.round(16+12*f)}px Libre Caslon Display,Georgia,serif`;say(l.n,lx,ly);
    if(f>0.42&&!small){c.fillStyle=WHITE;c.font=`500 ${Math.round(12+2*f)}px Instrument Sans,sans-serif`;say(l.t,lx,ly+(c.textBaseline==='bottom'?-(18+12*f):(18+12*f)*(c.textBaseline==='middle'?0.75:1)))}}
  c.globalAlpha=1;
  /* centre: zero swallows everything we have passed */
  const zr=Math.max(22,R*0.075);c.fillStyle=INK;c.beginPath();c.arc(cx,cy,zr,0,TAU);c.fill();
  c.fillStyle=WHITE;c.font=`400 ${zr*1.35}px Libre Caslon Display,Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('0',cx,cy+zr*0.08);
  if(out)out.textContent=this.msg>0?'That was a googol, and infinity is no closer. Back to zero.':`Passing ${words(Math.max(0,k))}`;
  if(nextEl)nextEl.textContent=next?`Next landmark: ${next.n}, ${next.t}`:'Next landmark: infinity, which never arrives';
},
tick(dt){if(this.msg>0){this.msg-=dt;if(this.msg<=0)this.k=0}else{this.k+=dt/1000*0.3*this.speed;if(this.k>END){this.k=END;this.msg=3200}}this.draw()}};
reg(o);
/* controls */
const pb=$('#sp-play'),sb=$('#sp-speed');
const setPlay=v=>{o.playing=v;pb.textContent=v?'Pause':'Play';pb.setAttribute('aria-pressed',String(!v))};
pb.onclick=()=>setPlay(!o.playing);setPlay(o.playing);
sb.onclick=()=>{o.speed=o.speed===1?5:o.speed===5?25:1;sb.textContent=`Speed ×${o.speed}`};
$('#sp-zero').onclick=()=>{o.msg=0;o.k=0;o.draw()};
/* drag sideways (or use arrow keys) to travel */
let dragX=null;
cv.addEventListener('pointerdown',e=>{dragX=e.clientX;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(dragX===null)return;const d=(e.clientX-dragX)/Math.max(200,cv.clientWidth)*-6;dragX=e.clientX;o.msg=0;o.k=Math.max(0,Math.min(END,o.k+d));o.draw()});
const end=()=>{dragX=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
cv.addEventListener('keydown',e=>{const d={ArrowRight:0.25,ArrowUp:0.25,ArrowLeft:-0.25,ArrowDown:-0.25}[e.key];if(d===undefined)return;e.preventDefault();o.msg=0;o.k=Math.max(0,Math.min(END,o.k+d));o.draw()});
})();
