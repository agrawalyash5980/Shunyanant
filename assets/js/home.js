/*
  Shunyanant home page. Two pieces, neither depends on the story list:

  1. Living letters: the word SHUNYANANT drawn on a canvas, where every
     letter is built from a real curve (a sine wave, a parabola, a
     logistic curve, a bell curve, a catenary ...). Dragging a letter
     changes the curve's parameter, its equation updates live, and a
     damped spring pulls it back into shape when let go.

  2. The dive: a long scroll section with a pinned canvas. Scrolling
     zooms into the number line towards π, from a view 10 units wide to
     one 10⁻¹² wide. Ticks show more of π's digits as you fall, and the
     dots above the line are fractions placed like Thomae's function:
     the simpler the fraction, the taller its dot.
*/
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU=Math.PI*2;
const $=s=>document.querySelector(s);
const col=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
let K={};
const readColors=()=>{K={fg:col('--fg'),dim:col('--dim'),faint:col('--faint'),hot:col('--hot'),cool:col('--cool'),bg:col('--bg')}};
readColors();
function fit(cv){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
  cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return {c,W:r.width,H:r.height}}
const fx=(v,n=2)=>{const s=v.toFixed(n);return /^-0\.?0*$/.test(s)?s.slice(1):s.replace('-','−')};
const MONO="'JetBrains Mono',ui-monospace,monospace";

/* ================= 1. living letters ================= */

const N=96;
const seg=(x0,y0,x1,y1)=>[[x0,y0],[x1,y1]];
const curve=(f,t0,t1)=>{const a=[];for(let i=0;i<=N;i++)a.push(f(t0+(t1-t0)*i/N));return a};
/* y = g(x) over [x0,x1], keeping only the parts inside the letter box 0 ≤ y ≤ 1 */
const clipped=(g,x0,x1)=>{const out=[];let cur=[];for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N,y=g(x);
  if(y>=-0.001&&y<=1.001)cur.push([x,y]);else if(cur.length){if(cur.length>1)out.push(cur);cur=[]}}
  if(cur.length>1)out.push(cur);return out};

/* Each letter: width w (in cap heights), the drag direction, the curve
   parameter as a function of the pull u (rest at u = 0), its equation,
   and its strokes in letter space (x across, y up, 0 ≤ y ≤ 1). */
const DEF={
  S:{w:.62,dir:'x',name:'a sine wave',p:u=>.26+u*.5,
     eq:p=>`x = ${fx(p)} sin 2πy`,
     s:(p,w)=>[curve(t=>{const y=.97-.94*t;return [w/2+p*Math.sin(TAU*y),y]},0,1)]},
  H:{w:.6,dir:'y',name:'a sine wave across a bar',p:u=>u*.35,
     eq:p=>`y = ½ + ${fx(p)} sin 4πx`,
     s:(p,w)=>[seg(0,0,0,1),seg(w,0,w,1),curve(x=>[x,.5+p*Math.sin(4*Math.PI*x/w)],0,w)]},
  U:{w:.62,dir:'y',name:'a parabola',p:u=>10.4*Math.exp(-u*2.2),
     eq:p=>`y = ${fx(p,1)}x²`,
     s:(p,w)=>{const r=Math.min(w*.8,Math.sqrt(1/p));return [curve(x=>[w/2+x,p*x*x],-r,r)]}},
  N1:{w:.62,dir:'x',name:'a logistic curve',p:u=>14*Math.exp(u*2.5),
     eq:p=>`y = 1 / (1 + e^(${fx(p,1)}x))`,
     s:(p,w)=>[seg(0,0,0,1),seg(w,0,w,1),curve(x=>[x,1/(1+Math.exp(p*(x-w/2)))],0,w)]},
  Y:{w:.62,dir:'y',name:'an absolute value',p:u=>1.77*Math.exp(u*1.8),
     eq:p=>`y = ${fx(p)}|x| + 0.45`,
     s:(p,w)=>{const r=Math.min(.55/p,w*.8);return [curve(x=>[w/2+x,.45+p*Math.abs(x)],-r,r),seg(w/2,0,w/2,.45)]}},
  A1:{w:.62,dir:'x',name:'a tent',p:u=>3.23*Math.exp(-u*1.6),
     eq:p=>`y = 1 − ${fx(p)}|x|`,
     s:(p,w)=>{const r=Math.min(1/p,w*.9),c=Math.min(.68/p,r);return [curve(x=>[w/2+x,1-p*Math.abs(x)],-r,r),seg(w/2-c,.32,w/2+c,.32)]}},
  N2:{w:.62,dir:'y',name:'a straight line',p:u=>-1.61+u*3,
     eq:p=>`y = ${fx(p)}x + ½`,
     s:(p,w)=>[seg(0,0,0,1),seg(w,0,w,1),...clipped(x=>.5+p*(x-w/2),0,w)]},
  A2:{w:.7,dir:'x',name:'a bell curve',p:u=>.11*Math.exp(u*1.5),
     eq:p=>`y = e^(−x² / ${fx(2*p*p,3)})`,
     s:(p,w)=>{const c=p*Math.sqrt(2*Math.log(1/.35));return [curve(x=>[w/2+x,Math.exp(-x*x/(2*p*p))],-w/2,w/2),seg(w/2-c,.35,w/2+c,.35)]}},
  N3:{w:.62,dir:'y',name:'a cubic',p:u=>16.8*Math.exp(-u*2),
     eq:p=>`y = ½ − ${fx(p,1)}x³`,
     s:(p,w)=>[seg(0,0,0,1),seg(w,0,w,1),...clipped(x=>.5-p*(x-w/2)**3,0,w)]},
  T:{w:.66,dir:'y',name:'a hanging chain (catenary)',p:u=>3*Math.exp(u*2.6),
     eq:p=>`y = ${fx(p)} cosh(x / ${fx(p)})`,
     s:(p,w)=>[curve(x=>[w/2+x,1+p-p*Math.cosh(x/p)],-w/2,w/2),seg(w/2,0,w/2,1)]}
};
const WORD=['S','H','U','N1','Y','A1','N2','A2','N3','T'].map(k=>({d:DEF[k],ch:k[0],u:0,v:0}));
const GAP=.2;

const wbox=$('#word'),wcv=$('#word-cv'),say=$('#word-say');
const W={g:null,H:0,t:reduce?99:0,hover:-1,drag:null,key:-1,demo:-1,demoT:0,demoNext:2.4,touched:false,vis:true};

function layout(){
  const width=wbox.clientWidth,rows=width<700?[[0,1,2,3,4,5],[6,7,8,9]]:[[0,1,2,3,4,5,6,7,8,9]];
  const rowW=r=>r.reduce((s,i)=>s+WORD[i].d.w,0)+GAP*(r.length-1);
  const H=Math.min(190,(width-8)/Math.max(...rows.map(rowW))*0.94);
  const pitch=H*1.62,top=H*0.34;
  rows.forEach((r,ri)=>{let x=(width-rowW(r)*H)/2;const base=top+H+ri*pitch;
    for(const i of r){WORD[i].x=x;WORD[i].base=base;x+=(WORD[i].d.w+GAP)*H}});
  W.H=H;
  const h=Math.round(top+H+(rows.length-1)*pitch+H*.62);
  if(Math.abs(wbox.clientHeight-h)>1)wbox.style.height=h+'px';
  W.g=fit(wcv);
}
function hit(px,py){const H=W.H;let best=-1,bd=1e9;
  WORD.forEach((L,i)=>{const cx=L.x+L.d.w*H/2,cy=L.base-H/2;
    if(Math.abs(py-cy)<H*.75&&Math.abs(px-cx)<(L.d.w+GAP)*H/2){const d=Math.abs(px-cx);if(d<bd){bd=d;best=i}}});
  return best}
const active=()=>W.drag?W.drag.i:W.key>=0?W.key:W.hover>=0?W.hover:W.demo;

function drawWord(){
  if(!W.g)layout();const {c,W:cw,H:ch}=W.g,H=W.H;c.clearRect(0,0,cw,ch);
  const act=active();c.lineCap='round';c.lineJoin='round';
  WORD.forEach((L,i)=>{
    const rev=Math.max(0,Math.min(1,(W.t-.12*i)/.7)),e=1-(1-rev)**3;if(e<=0)return;
    const p=L.d.p(L.u),X=x=>L.x+x*H,Y=y=>L.base-y*H,on=i===act;
    if(on){ /* graph paper behind the active letter */
      c.save();c.strokeStyle=K.faint;c.lineWidth=1;c.beginPath();
      for(let gx=-.25;gx<=L.d.w+.26;gx+=.155){c.moveTo(X(gx),Y(-.18));c.lineTo(X(gx),Y(1.18))}
      for(let gy=-.125;gy<=1.13;gy+=.125){c.moveTo(X(-.25),Y(gy));c.lineTo(X(L.d.w+.25),Y(gy))}c.stroke();
      c.strokeStyle=K.dim;c.lineWidth=1.2;c.beginPath();c.moveTo(X(-.3),Y(0));c.lineTo(X(L.d.w+.3),Y(0));c.moveTo(X(L.d.w/2),Y(-.2));c.lineTo(X(L.d.w/2),Y(1.2));c.stroke();c.restore();
    }
    c.strokeStyle=on?K.hot:K.fg;c.lineWidth=Math.max(3,H*.075);
    for(const s of L.d.s(p,L.d.w)){const n=Math.max(2,Math.ceil(s.length*e));c.beginPath();
      for(let k=0;k<n;k++){const [x,y]=s[k];k?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y))}c.stroke()}
    if(on&&e>=1){
      const fs=Math.max(12,Math.min(18,H*.13));c.font=`500 ${fs}px ${MONO}`;c.textBaseline='top';c.textAlign='left';
      const txt=L.d.eq(p),tw=c.measureText(txt).width;let tx=L.x+L.d.w*H/2-tw/2;tx=Math.max(4,Math.min(cw-tw-4,tx));
      c.fillStyle=K.hot;c.fillText(txt,tx,L.base+H*.2);
    }
  });
}
function stepWord(dt){
  W.t+=dt;
  for(const [i,L] of WORD.entries()){if(W.drag&&W.drag.i===i)continue;
    const a=-60*L.u-6.5*L.v;L.v+=a*dt;L.u+=L.v*dt;if(Math.abs(L.u)<1e-4&&Math.abs(L.v)<1e-3){L.u=0;L.v=0}}
  if(!W.touched&&!reduce&&W.t>2.2){ /* until someone touches a letter, tug one now and then to show they move */
    W.demoT+=dt;
    if(W.demoT>W.demoNext){W.demoT=0;W.demoNext=2.6;W.demo=(W.demo+3+WORD.length)%WORD.length;WORD[W.demo].v=(W.demo%2?1:-1)*6.5}
    if(W.demoT>2)W.demo=-1;
  }
  drawWord();
}
const clampU=u=>Math.max(-1.6,Math.min(1.6,u));
function stopDemo(){W.touched=true;W.demo=-1}
function announce(i){const L=WORD[i];say.textContent=`${L.ch}: ${L.d.name}, ${L.d.eq(L.d.p(L.u))}`}
wcv.addEventListener('pointerdown',e=>{const r=wcv.getBoundingClientRect(),i=hit(e.clientX-r.left,e.clientY-r.top);if(i<0)return;
  stopDemo();W.drag={i,x:e.clientX,y:e.clientY,u0:WORD[i].u,touch:e.pointerType!=='mouse'};WORD[i].v=0;wcv.setPointerCapture(e.pointerId);announce(i)});
wcv.addEventListener('pointermove',e=>{const r=wcv.getBoundingClientRect();
  if(W.drag){const L=WORD[W.drag.i],d=(W.drag.touch||L.d.dir==='x')?(e.clientX-W.drag.x)/W.H:-(e.clientY-W.drag.y)/W.H;L.u=clampU(W.drag.u0+d);L.v=0;return}
  if(e.pointerType==='mouse'){const i=hit(e.clientX-r.left,e.clientY-r.top);if(i!==W.hover){W.hover=i;if(i>=0)stopDemo()}wcv.style.cursor=i>=0?'grab':'default'}});
const endDrag=()=>{W.drag=null};
wcv.addEventListener('pointerup',endDrag);wcv.addEventListener('pointercancel',endDrag);
wcv.addEventListener('pointerleave',()=>{W.hover=-1});
wcv.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){stopDemo();W.key=W.key<0?0:(W.key+(e.key==='ArrowRight'?1:WORD.length-1))%WORD.length;announce(W.key);e.preventDefault()}
  else if((e.key==='ArrowUp'||e.key==='ArrowDown')&&W.key>=0){const L=WORD[W.key];L.u=clampU(L.u+(e.key==='ArrowUp'?.5:-.5));L.v=0;announce(W.key);e.preventDefault()}});
wcv.addEventListener('blur',()=>{W.key=-1});

/* ================= 2. the dive into the number line ================= */

const PI_S='3.14159265358979323846';
const L0=1,L1=-12; /* log10 of the view width at the top and bottom of the dive */
const dive=$('#dive'),dcv=$('#dive-cv'),caps=[...document.querySelectorAll('#dive .cap')];
const D={g:null,lw:L0,last:null,drawn:false};

/* Simplest fraction (smallest denominator) strictly inside (a, b), found
   with continued fractions. Returns [p, q] or null. */
function simplest(a,b,depth=0){
  const n=Math.floor(a);if(n+1<b)return [n+1,1];
  if(depth>40)return null;
  const fa=a-n,fb=b-n,r=simplest(1/fb,fa>0?1/fa:Infinity,depth+1);
  return r?[n*r[0]+r[1],r[0]]:null;
}
/* The simplest fractions in the view, in order of denominator: take the
   simplest fraction in each gap, always splitting the gap whose fraction
   has the smallest denominator next (a binary heap keyed on q). Gaps are
   nudged inward by a hair so that float rounding at their fraction ends
   cannot hand back the end itself. */
function fractions(a,b,max){
  const out=[],heap=[],eps=Math.max((b-a)*1e-9,Math.abs(a)*2e-15);
  const push=(x,y)=>{if(y-x<eps*4)return;const r=simplest(x,y);if(!r)return;const v=r[0]/r[1];if(!(v>x&&v<y))return;
    heap.push([r,v,x,y]);let i=heap.length-1;while(i){const j=(i-1)>>1;if(heap[j][0][1]<=heap[i][0][1])break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}};
  const pop=()=>{const top=heap[0],end=heap.pop();if(heap.length){heap[0]=end;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;
    if(l<heap.length&&heap[l][0][1]<heap[m][0][1])m=l;if(r<heap.length&&heap[r][0][1]<heap[m][0][1])m=r;if(m===i)break;[heap[i],heap[m]]=[heap[m],heap[i]];i=m}}return top};
  push(a,b);
  while(heap.length&&out.length<max){const [r,v,x,y]=pop();out.push(r);push(x,v-eps);push(v+eps,y)}
  return out;
}
/* k × 10^e written out exactly, so labels never show floating-point noise */
function decimal(k,e){
  if(e>=0)return (k<0?'−':'')+String(Math.abs(k))+(k?'0'.repeat(e):'');
  const neg=k<0;let s=String(Math.abs(k)).padStart(-e+1,'0');
  s=s.slice(0,s.length+e)+'.'+s.slice(s.length+e);return (neg?'−':'')+s;
}
const shared=s=>{let i=0;while(i<s.length&&s[i]===PI_S[i])i++;return i};

function drawDive(){
  if(!D.g)D.g=fit(dcv);const {c,W:cw,H:ch}=D.g;c.clearRect(0,0,cw,ch);
  const lw=D.lw,Wv=10**lw,a=Math.PI-Wv/2,b=Math.PI+Wv/2,X=v=>(v-a)/Wv*cw;
  const narrow=cw<640,ly=Math.round(ch*.6)+.5,fs=narrow?11:13;

  /* the line, and π's position on it */
  c.strokeStyle=K.fg;c.lineWidth=1.5;c.beginPath();c.moveTo(0,ly);c.lineTo(cw,ly);c.stroke();
  c.save();c.setLineDash([3,6]);c.strokeStyle=K.hot;c.globalAlpha=.7;c.lineWidth=1;c.beginPath();c.moveTo(cw/2,ly-ch*.36);c.lineTo(cw/2,ly+ch*.12);c.stroke();c.restore();
  c.fillStyle=K.hot;c.font=`italic 400 ${narrow?20:26}px 'Fraunces',Georgia,serif`;c.textAlign='center';c.textBaseline='bottom';c.fillText('π',cw/2,ly-ch*.36-4);

  /* ticks: majors every 10^e, minors every 10^(e−1) fading in as you fall */
  const e=Math.floor(lw),fr=lw-e;
  for(const [step,len,al] of [[e-1,7,.18+.5*(1-fr)],[e,16,.95]]){
    const s=10**step,k0=Math.ceil(a/s),k1=Math.floor(b/s);
    c.strokeStyle=K.fg;c.globalAlpha=al;c.lineWidth=1;c.beginPath();
    for(let k=k0;k<=k1;k++){const x=Math.round(X(k*s))+.5;c.moveTo(x,ly);c.lineTo(x,ly+len)}c.stroke();c.globalAlpha=1;
  }
  { /* labels on majors, thinned out when they would collide */
    const s=10**e,k0=Math.ceil(a/s),k1=Math.floor(b/s);c.font=`400 ${fs}px ${MONO}`;c.textBaseline='top';c.textAlign='left';
    const lw0=c.measureText(decimal(k1,e)).width+18,sp=s/Wv*cw,every=[1,2,5,10,20,50].find(n=>n*sp>=lw0)||100;
    for(let k=k0;k<=k1;k++){if(k%every)continue;const t=decimal(k,e),x=X(k*s),w=c.measureText(t).width,tx=x-w/2;
      if(tx<4||tx+w>cw-4)continue;const m=shared(t);
      c.fillStyle=K.hot;c.fillText(t.slice(0,m),tx,ly+22);c.fillStyle=K.dim;c.fillText(t.slice(m),tx+c.measureText(t.slice(0,m)).width,ly+22)}
  }

  /* fractions: Thomae's popcorn. Height and size grow with simplicity. */
  const fl=fractions(a,b,narrow?220:380);
  if(fl.length){
    const qmin=Math.min(...fl.map(f=>f[1])),maxH=ch*.3,taken=[];
    for(const [p,q] of [...fl].sort((u,v)=>v[1]-u[1])){const s=Math.sqrt(qmin/q),x=X(p/q),y=ly-6-maxH*s;
      c.globalAlpha=.2+.8*s;c.fillStyle=K.cool;c.beginPath();c.arc(x,y,1.2+3.6*s*s,0,TAU);c.fill()}
    c.globalAlpha=1;c.font=`400 ${fs}px ${MONO}`;c.textAlign='left';c.textBaseline='bottom';
    for(const [p,q] of [...fl].sort((u,v)=>u[1]-v[1]).slice(0,12)){const s=Math.sqrt(qmin/q);if(s<.5)break;
      const x=X(p/q),y=ly-6-maxH*s-10,ps=String(p).replace('-','−'),t=q===1?ps:`${ps}/${q}`,w=c.measureText(t).width,x0=x-w/2;
      if(x0<4||x0+w>cw-4||Math.abs(x-cw/2)<w/2+14||taken.some(([l,r])=>x0<r+10&&x0+w>l-10))continue;taken.push([x0,x0+w]);
      c.fillStyle=K.cool;c.fillText(t,x0,y)}
  }

  /* captions: each belongs to a depth and fades in and out around it */
  caps.forEach((el,i)=>{const at=+el.dataset.at,nx=i+1<caps.length?+caps[i+1].dataset.at:-99;
    const op=Math.max(0,Math.min(1,(at+.35-lw)/.35,(lw-nx-.35)/.35));el.style.opacity=op.toFixed(3);el.style.visibility=op>0?'visible':'hidden'});
  if(D.last!==Math.round(lw*20)){D.last=Math.round(lw*20);
    const dec=Math.max(0,Math.ceil(-lw)+1),known=Math.min(PI_S.length,2+dec);
    $('#d-pi').innerHTML=`<b>${PI_S.slice(0,known)}</b>${PI_S.slice(known,Math.min(PI_S.length,known+4))}…`;
    const mag=10**(L0-lw),ex=Math.floor(Math.log10(mag)+1e-9);
    const g=Math.min(4,Math.floor(ex/3));
    $('#d-mag').textContent=mag<1e6?`${Math.round(mag).toLocaleString('en-US')}×`:`${(mag/10**(3*g)).toPrecision(3)} ${['','thousand','million','billion','trillion'][g]}×`;
  }
}
function scrollDive(){const r=dive.getBoundingClientRect(),run=r.height-innerHeight,p=Math.max(0,Math.min(1,-r.top/(run||1)));
  const lw=L0+(L1-L0)*p;if(lw!==D.lw||!D.drawn){D.lw=lw;D.drawn=true;drawDive()}}

/* ================= wiring ================= */

let last=performance.now(),req=0;
function frame(now){req=0;const dt=Math.min(.05,(now-last)/1000);last=now;if(W.vis){stepWord(dt);req=requestAnimationFrame(frame)}}
const kick=()=>{if(!req){last=performance.now();req=requestAnimationFrame(frame)}};
new IntersectionObserver(es=>{W.vis=es[0].isIntersecting;if(W.vis)kick()}).observe(wbox);
new ResizeObserver(()=>{layout();drawWord()}).observe(wbox);
new ResizeObserver(()=>{D.g=null;D.drawn=false;scrollDive()}).observe(dcv);
let sreq=0;addEventListener('scroll',()=>{if(!sreq)sreq=requestAnimationFrame(()=>{sreq=0;scrollDive()})},{passive:true});
const redraw=()=>{readColors();W.g=null;layout();drawWord();D.g=null;D.drawn=false;scrollDive()};
if(document.fonts)document.fonts.ready.then(redraw);
layout();kick();scrollDive();
})();
