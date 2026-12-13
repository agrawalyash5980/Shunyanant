window.MV=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TAU=Math.PI*2,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PI_LONG='3.14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651328230664709384460955058223172535940812848111745028410270193852110555964462294895493038196';
const PI_S=PI_LONG.slice(0,52),E_S='2.71828182845904523536028747135266249775724709369995';
const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
const P={},A={};
const arr=c=>(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number);
function readP(){for(const k of ['bg','ink','mute','line','panel','red','yellow','blue']){probe.style.color=`var(--${k})`;P[k]=getComputedStyle(probe).color;A[k]=arr(P[k])}}
readP();
const rgbaA=(a,al)=>`rgba(${a[0]},${a[1]},${a[2]},${al})`;
const rgba=(k,al)=>rgbaA(A[k],al);
const mixA=(a,b,t)=>`rgb(${a[0]+(b[0]-a[0])*t|0},${a[1]+(b[1]-a[1])*t|0},${a[2]+(b[2]-a[2])*t|0})`;
const hl=(s,ref)=>{let i=0;while(i<s.length&&s[i]===ref[i])i++;return `<b>${s.slice(0,i)}</b>${s.slice(i)}`};
const fmt=n=>Math.round(n).toLocaleString('en-US');
function fit(cv){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return {c,W:r.width,H:r.height,d}}
const V=[];
function reg(o){o.vis=true;V.push(o);const ro=new ResizeObserver(()=>{o.g=null;try{o.draw()}catch(e){console.error(e)}});ro.observe(o.box);const io=new IntersectionObserver(es=>{o.vis=es[0].isIntersecting});io.observe(o.box);return o}
function playBtn(btn,o,on,off){o.setPlay=v=>{o.playing=v;btn.textContent=v?off:on;btn.classList.toggle('on',v)};btn.onclick=()=>{if(!o.playing&&o.onPlay)o.onPlay();o.setPlay(!o.playing)}}
const svgT=(x,y,t,a='start',fill='var(--ink)',ex='')=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="${fill}" font-size="13" ${ex}>${t}</text>`;
let last=performance.now();
function loop(now){const dt=Math.min(50,now-last);last=now;for(const o of V){if(o.vis&&(o.playing||o.growing)&&o.tick){try{o.tick(dt)}catch(e){console.error(e);o.playing=false}}}requestAnimationFrame(loop)}
requestAnimationFrame(loop);
function retheme(){readP();for(const o of V){o.g=null;try{o.draw()}catch(e){}}}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',retheme);
const mo=new MutationObserver(retheme);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
if(document.fonts)document.fonts.ready.then(retheme);
const up=()=>{const pb=$('.progress');if(!pb)return;const h=document.documentElement;pb.style.transform=`scaleX(${Math.min(1,h.scrollTop/((h.scrollHeight-h.clientHeight)||1))})`};
addEventListener('scroll',up,{passive:true});setTimeout(up,0);
return {$,$$,TAU,reduce,PI_S,PI_LONG,E_S,P,A,arr,rgba,rgbaA,mixA,hl,fmt,fit,reg,playBtn,svgT,V};
})();
