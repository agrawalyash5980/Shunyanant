(()=>{
const {TAU,fit,reg,reduce,PI_LONG,$$}=MV;

/* Fourier helpers, shared with the Fourier story */
const norm=pts=>{let a=1/0,b=-1/0,c=1/0,d=-1/0;for(const [x,y] of pts){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}const cx=(a+b)/2,cy=(c+d)/2,s=Math.max(b-a,d-c)/2||1;return pts.map(([x,y])=>[(x-cx)/s,(y-cy)/s])};
function resample(p,N){const q=p.concat([p[0]]),L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const tot=L[L.length-1],out=[];let j=0;for(let i=0;i<N;i++){const d=tot*i/N;while(j<L.length-2&&L[j+1]<d)j++;const u=(d-L[j])/((L[j+1]-L[j])||1);out.push([q[j][0]+(q[j+1][0]-q[j][0])*u,q[j][1]+(q[j+1][1]-q[j][1])*u])}return out}
function dft(z){const N=z.length,out=[];for(let k=0;k<N;k++){let re=0,im=0;for(let n=0;n<N;n++){const a=-TAU*k*n/N,ca=Math.cos(a),sa=Math.sin(a);re+=z[n][0]*ca-z[n][1]*sa;im+=z[n][0]*sa+z[n][1]*ca}re/=N;im/=N;out.push({f:k<=N/2?k:k-N,amp:Math.hypot(re,im),ph:Math.atan2(im,re)})}return out.sort((a,b)=>b.amp-a.amp)}
const posAt=(coef,K,t)=>{let x=0,y=0;for(let i=0;i<K;i++){const c=coef[i],a=TAU*c.f*t+c.ph;x+=c.amp*Math.cos(a);y+=c.amp*Math.sin(a)}return [x,y]};
const shapes={
 pi(){const f=[[-1.05,-0.42],[-0.92,-0.6],[-0.72,-0.66],[1.02,-0.66],[0.36,-0.66],[0.33,0.1],[0.38,0.55],[0.5,0.8],[0.68,0.82],[0.8,0.72],[0.5,0.8],[0.38,0.55],[0.33,0.1],[0.36,-0.66],[-0.4,-0.66],[-0.44,-0.1],[-0.55,0.45],[-0.72,0.82]];return f.concat(f.slice(1,-1).reverse())},
 heart(){const p=[];for(let i=0;i<200;i++){const t=TAU*i/200;p.push([16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))])}return p},
 star(){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?0.42:1;p.push([r*Math.cos(a),r*Math.sin(a)])}return p},
 square(){return [[-1,-1],[1,-1],[1,1],[-1,1]]},
 inf(){const p=[];for(let i=0;i<200;i++){const t=TAU*i/200,d=1+Math.sin(t)**2;p.push([Math.cos(t)/d,Math.sin(t)*Math.cos(t)/d])}return p}};
MV.F={norm,resample,dft,posAt,shapes};
MV.sieve=L=>{const comp=new Uint8Array(L+1);comp[0]=comp[1]=1;for(let i=2;i*i<=L;i++)if(!comp[i])for(let j=i*i;j<=L;j+=i)comp[j]=1;const primes=[];for(let i=2;i<=L;i++)if(!comp[i])primes.push(i);return {comp,primes}};

let fc=null,cp=null;
const C={
pi(c,W,H,t,k){
  const cx=W/2,cy=H/2,m=Math.min(W,H),R=m*0.3,R2=m*0.44;
  const cnt=Math.max(44,Math.floor(TAU*R2/(m*0.045))),fs=TAU*R2/cnt*0.92;
  c.font=`600 ${fs}px JetBrains Mono,monospace`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=k.fg;
  for(let i=0;i<cnt;i++){const a=-Math.PI/2+TAU*i/cnt-t*0.05;c.save();c.translate(cx+R2*Math.cos(a),cy+R2*Math.sin(a));c.rotate(a+Math.PI/2);c.globalAlpha=0.2+0.8*(1-i/cnt);c.fillText(PI_LONG[i],0,0);c.restore()}
  c.globalAlpha=1;
  const seq=[3,4,5,6,8,10,12,16,24,32,48,96],n=seq[Math.floor(t/1.4)%seq.length],off=t*0.12-Math.PI/2,co=Math.cos(Math.PI/n);
  c.lineJoin='round';
  c.beginPath();for(let i=0;i<n;i++){const a=off+TAU*i/n+Math.PI/n,r=R/co;i?c.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a)):c.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a))}c.closePath();
  c.globalAlpha=0.28;c.fillStyle=k.c1;c.fill();c.globalAlpha=1;c.strokeStyle=k.c1;c.lineWidth=3;c.stroke();
  c.beginPath();c.arc(cx,cy,R,0,TAU);c.strokeStyle=k.fg;c.lineWidth=4;c.stroke();
  c.beginPath();for(let i=0;i<n;i++){const a=off+TAU*i/n;i?c.lineTo(cx+R*Math.cos(a),cy+R*Math.sin(a)):c.moveTo(cx+R*Math.cos(a),cy+R*Math.sin(a))}c.closePath();
  c.globalAlpha=0.22;c.fillStyle=k.fg;c.fill();c.globalAlpha=1;c.lineWidth=2;c.stroke();
  c.font=`600 ${Math.max(14,m*0.035)}px Instrument Sans,sans-serif`;c.fillStyle=k.fg;if(!k.small)c.fillText(`${n} sides`,cx,cy);
},
fourier(c,W,H,t,k){
  if(!fc)fc=dft(resample(norm(shapes.pi()),128));
  const K=60,s=Math.min(W,H)*0.38,cx=W/2,cy=H/2,tt=(t/10)%1;
  c.lineCap='round';c.lineJoin='round';
  for(let seg=0;seg<12;seg++){c.beginPath();for(let i=0;i<=20;i++){const u=tt-0.985+(seg*20+i)/240*0.985,p=posAt(fc,K,((u%1)+1)%1);i?c.lineTo(cx+p[0]*s,cy+p[1]*s):c.moveTo(cx+p[0]*s,cy+p[1]*s)}c.globalAlpha=0.15+0.85*seg/11;c.strokeStyle=k.c1;c.lineWidth=4;c.stroke()}
  let x=cx,y=cy;
  for(let i=0;i<K;i++){const q=fc[i],a=TAU*q.f*tt+q.ph,r=q.amp*s;if(r>0.8){c.globalAlpha=i<5?0.55:0.28;c.strokeStyle=k.fg;c.lineWidth=i<5?1.6:1;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
    const nx=x+r*Math.cos(a),ny=y+r*Math.sin(a);c.globalAlpha=0.8;c.lineWidth=1.3;c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();x=nx;y=ny}
  c.globalAlpha=1;c.fillStyle=k.c1;c.beginPath();c.arc(x,y,6,0,TAU);c.fill();
},
sunflower(c,W,H,t,k){
  const n=Math.min(1100,Math.floor(80+t*420)),R=Math.min(W,H)/2-10,kk=R/Math.sqrt(1100),a=(137.50776+0.45*Math.sin(t*0.2)**3)*Math.PI/180,cx=W/2,cy=H/2;
  for(let i=1;i<=n;i++){const r=kk*Math.sqrt(i),f=i/1100;c.fillStyle=f<0.5?k.fg:f<0.85?k.c1:k.c2;c.beginPath();c.arc(cx+r*Math.cos(i*a),cy+r*Math.sin(i*a),kk*(0.34+0.16*Math.min(1,f*3)),0,TAU);c.fill()}
},
e(c,W,H,t,k){
  const steps=8,idx=Math.floor(t/1.3)%(steps+1),n=2**idx,m={l:W*0.1,r:W*0.1,t:H*0.16,b:H*0.12},X=u=>m.l+u*(W-m.l-m.r),Y=v=>H-m.b-(v-1)/1.8*(H-m.t-m.b);
  const st=nn=>{c.beginPath();c.moveTo(X(0),Y(1));for(let j=1;j<=nn;j++){c.lineTo(X(j/nn),Y(Math.pow(1+1/nn,j-1)));c.lineTo(X(j/nn),Y(Math.pow(1+1/nn,j)))}};
  c.lineJoin='round';
  for(let j=0;j<idx;j++){st(2**j);c.globalAlpha=0.28;c.strokeStyle=k.fg;c.lineWidth=1.5;c.stroke()}
  st(n);c.lineTo(X(1),Y(1));c.closePath();c.globalAlpha=0.22;c.fillStyle=k.c1;c.fill();
  st(n);c.globalAlpha=1;c.strokeStyle=k.c1;c.lineWidth=4;c.stroke();
  c.beginPath();for(let i=0;i<=80;i++){const u=i/80;i?c.lineTo(X(u),Y(Math.exp(u))):c.moveTo(X(u),Y(1))}c.setLineDash([8,7]);c.strokeStyle=k.c2;c.lineWidth=3;c.stroke();c.setLineDash([]);
  const v=Math.pow(1+1/n,n),fs=Math.max(15,Math.min(W,H)*0.055);
  if(k.small)return;
  c.fillStyle=k.fg;c.font=`${fs}px JetBrains Mono,monospace`;c.textAlign='left';c.textBaseline='alphabetic';
  c.fillText(`(1 + 1/${n})^${n}`,m.l,m.t*0.62);c.font=`700 ${fs}px JetBrains Mono,monospace`;c.fillText(`= ${v.toFixed(5)}`,m.l,m.t*0.62+fs*1.25);
},
spiro(c,W,H,t,k){
  /* default cover: a hypotrochoid whose shape is seeded by the story id, with the story's symbol at its heart */
  const st=k.story||{},key=String(st.id||st.title||'shunyanant');let h=2166136261;for(const ch of key){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
  const rnd=()=>{h=Math.imul(h^(h>>>15),2246822507)>>>0;h=Math.imul(h^(h>>>13),3266489909)>>>0;return ((h^=h>>>16)>>>0)/4294967296};
  const q=3+Math.floor(rnd()*7);let p=1+Math.floor(rnd()*(q-1));const g=(a,b)=>b?g(b,a%b):a;while(g(p,q)!==1)p=p%(q-1)+1;
  const r=p/q,d=r*(0.45+rnd()*0.5),ext=(1-r)+d,sc=Math.min(W,H)*0.42/ext,cx=W/2,cy=H/2,turns=TAU*p,steps=Math.max(400,p*260);
  const pt=th=>[cx+sc*((1-r)*Math.cos(th)+d*Math.cos((1-r)/r*th)),cy+sc*((1-r)*Math.sin(th)-d*Math.sin((1-r)/r*th))];
  const cyc=(t*0.12)%1.25,done=Math.min(1,cyc);
  c.lineJoin='round';c.lineCap='round';
  c.globalAlpha=0.16;c.strokeStyle=k.fg;c.lineWidth=1.2;c.beginPath();for(let i=0;i<=steps;i++){const [x,y]=pt(turns*i/steps);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  c.globalAlpha=1;c.strokeStyle=k.c1;c.lineWidth=Math.max(2,Math.min(W,H)*0.008);c.beginPath();const n=Math.floor(steps*done);for(let i=0;i<=n;i++){const [x,y]=pt(turns*i/steps);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  const [px,py]=pt(turns*done);c.fillStyle=k.c2;c.beginPath();c.arc(px,py,Math.max(3,Math.min(W,H)*0.014),0,TAU);c.fill();
  if(st.symbol){c.fillStyle=k.fg;c.font=`400 ${Math.min(W,H)*(k.small?0.42:0.26)}px Libre Caslon Display,Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(st.symbol,cx,cy)}
},
primes(c,W,H,t,k){
  if(!cp)cp=MV.sieve(200000).primes;
  const u=(1-Math.cos(t*0.16))/2,z=10**(2.3+2.9*u),R=Math.min(W,H)/2-8,kk=R/z,d=Math.max(1.5,Math.min(8,kk*0.95)),cx=W/2,cy=H/2;
  for(const p of cp){if(p>z)break;c.fillStyle=p%6===1?k.c1:p%6===5?k.c2:k.fg;c.fillRect(cx+p*Math.cos(p)*kk-d/2,cy-p*Math.sin(p)*kk-d/2,d,d)}
}};
MV.covers=C;
const STILL={pi:15.5,fourier:9.4,sunflower:3,e:10,primes:9,spiro:6};
MV.cover=(box,name,story)=>{if(!C[name])name='spiro';const cv=box.querySelector('canvas');const o={box,playing:!reduce,t:reduce?STILL[name]:0,
  draw(){const g=this.g||(this.g=fit(cv)),s=getComputedStyle(box),k={fg:s.color,c1:s.getPropertyValue('--c1').trim()||s.color,c2:s.getPropertyValue('--c2').trim()||s.color,story};g.c.clearRect(0,0,g.W,g.H);if(g.W<24||g.H<24)return;g.c.save();C[name](g.c,g.W,g.H,this.t,k);g.c.restore()},
  tick(dt){this.t+=dt/1000;this.draw()}};return reg(o)};
/* data-cover="auto" is filled in by site.js from the story registry */
$$('[data-cover]').forEach(b=>{if(b.dataset.cover!=='auto')MV.cover(b,b.dataset.cover)});
})();
