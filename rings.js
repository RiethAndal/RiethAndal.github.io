// Sound coming out of the full stop. Flat circles inside each other, always growing away from the dot after his
// name. The mouse leans the whole thing so it feels deep, and his music travels outwards through them.
(()=>{
const CV=document.createElement('canvas'),g=CV.getContext('2d',{alpha:false}),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;CV.className='sky0';CV.setAttribute('aria-hidden','true');
let el=null,raf=0,t0=0,last=0,w=0,H=0,d=1,P=[0,0,30],pal=[],S=0,lev=()=>0,ph=0,pop=0;const M={x:0,y:0},m={x:0,y:0},A=new Float32Array(240);let ai=0;
const size=()=>{if(!el)return;w=el.clientWidth;H=el.clientHeight;d=Math.min(devicePixelRatio||1,2);CV.width=Math.round(w*d);CV.height=Math.round(H*d);const b=el.getBoundingClientRect(),o=el.querySelector('.dot')?.getBoundingClientRect();if(o)P=[o.left-b.left+o.width/2,o.top-b.top+o.height/2,o.width/2]};
const draw=(t,k)=>{const far=Math.hypot(Math.max(P[0],w-P[0]),Math.max(P[1],H-P[1]))*1.35,r0=P[2]*1.02;g.setTransform(d,0,0,d,0,0);
// every ring's edge, from the dot out to past the corners
const E=[];let u=-S+(ph%S),i=0;for(;;){const p=pal[i%pal.length];u+=p[1];const R=r0*Math.exp(u);E.push([u,p[0],R]);if(R>far*1.6||E.length>70)break;i++}
g.fillStyle=pal[0][0];g.fillRect(0,0,w,H);
for(let n=E.length-1;n>=0;n--){const[v,c,R0]=E[n];if(R0<r0*.8)continue;const x=Math.max(0,v),lag=Math.min(239,Math.round(x*22)),a=A[(ai-lag+240)%240],R=R0*k*(1+a*.17);if(R<1)continue;
const an=v*.42+t*.07,e=.085*(1-Math.exp(-x*.8));const cx=P[0]+R*(Math.cos(an)*e-m.x*.17*(1-Math.exp(-x*.55))),cy=P[1]+R*(Math.sin(an)*e*.8+m.y*.14*(1-Math.exp(-x*.55)));
g.fillStyle=c;g.beginPath();g.arc(cx,cy,R,0,7);g.fill()}};
const loop=ms=>{raf=requestAnimationFrame(loop);if(!el?.isConnected||document.hidden)return;if(el.getBoundingClientRect().bottom<=0){last=ms;return}const dt=Math.min(.05,(ms-last)/1000);last=ms;const t=(ms-t0)/1000;m.x+=(M.x-m.x)*Math.min(1,dt*2.6);m.y+=(M.y-m.y)*Math.min(1,dt*2.6);pop*=Math.exp(-dt*5);ai=(ai+1)%240;A[ai]=Math.min(1,lev()*1.1+pop);ph+=dt*(.075+lev()*.16);const k=t<2.2?1-(1-t/2.2)**4:1;draw(t,k)};
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!w)return;M.x=e.clientX/innerWidth*2-1;M.y=1-e.clientY/innerHeight*2},{passive:true});
addEventListener('pointerdown',e=>{if(e.target.closest?.('.hero'))pop=.8},{passive:true});
window.Rings={frame(t,k=1,x=0,y=0,p=t*.075,mus=0){cancelAnimationFrame(raf);m.x=x;m.y=y;ph=p;for(let i=0;i<240;i++)A[i]=mus?Math.max(0,Math.sin(i*.35))*mus:0;draw(t,k)},off(){el=null;CV.remove();cancelAnimationFrame(raf);raf=0},mount(e,l,p){el=e;lev=l;pal=p;S=p.reduce((a,b)=>a+b[1],0);e.prepend(CV);size();if(!t0)t0=last=performance.now();if(calm)draw(9,1);else if(!raf)raf=requestAnimationFrame(loop);new ResizeObserver(()=>{if(el){size();if(calm)draw(9,1)}}).observe(e);document.fonts?.ready.then(size)}};
})();
