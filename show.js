// What the top page does while my song plays. 110 beats a minute.
// Nothing ever jumps: the circles keep gliding, slow down a little as each beat lands, and melt from one shape into the next.
(()=>{
const BEAT=60/110,T0=.03,PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*v*(v*(v*6-15)+10)};
const R=[.205,.095,.155,.066,.056,.05,.105,.036,.03,.07,.048,.06];
// who stands where, big ones next to small ones. The last two only come out for the second drop
const ORD=[0,3,6,5,2,4,1,9,7],MAIN=7;
const glide=b=>b-.6*Math.sin(2*PI*b)/(2*PI),beat=b=>Math.exp(2.4*(Math.cos(2*PI*b)-1));
// t: where the song is. w,h: the screen. g: half the logo's width and height, and where its full stop is
const frame=(t,w,h,g)=>{const b=(t-T0)/BEAT,B=Math.max(0,b),A=w/2,V=h/2,wide=w>h,u=Math.min(w,h*1.25)*(wide?1:1.12),G=glide(Math.min(B,64))+(B>64?1.6*(1-Math.exp(-(B-64)*.5)):0);
// how much energy the song has right now
const e=sm(11,13,B)*(1-sm(30.5,34,B))+sm(43.4,44.6,B)*(1-sm(64.5,69,B)),p=beat(B)*(B<65?1:Math.exp(-(B-65))),two=sm(44,46.5,B);
const ring=(j,n,v,rx,ry)=>{const a=j/n*PI*2-PI/2+v;return[Math.cos(a)*A*rx,Math.sin(a)*V*ry]};
const wave=(j,n)=>{const q=(j-(n-1)/2)/((n-1)/2),s=Math.sin(j*1.15+G*PI/8);return wide?[q*A*.84,s*V*.66]:[s*A*.66,q*V*.84]};
const eight=(j,n)=>{const a=j/n*PI*2+G*PI/12;return wide?[Math.cos(a)*A*.80,Math.sin(a*2)*V*.62]:[Math.sin(a*2)*A*.62,Math.cos(a)*V*.80]};
const big=(j,n)=>{if(!j)return[0,V*.55*(1-sm(31,36,B))];const a=(j-1)/(n-1)*PI*2+B*.07;return[Math.cos(a)*A*(.82+.03*Math.sin(B*.3+j)),Math.sin(a)*V*(.80+.03*Math.cos(B*.27+j*2))]};
const lerp=(x,y,k)=>[mix(x[0],y[0],k),mix(x[1],y[1],k)],P=Array.from({length:12},()=>({x:0,y:0,r:0}));
const pull=sm(39.5,44,B)**1.5,ox=Math.max(0,B-43.9)*2.1,out=1-(1+ox)*Math.exp(-ox),calm=sm(30.5,35,B);
// where each circle sits in the kaleidoscope. They stay on the mirror lines, so what you see is always whole circles.
// Only the two in the middle lean out past the line, and that's what makes the petals open and close
const base=(wide?150:95)*PI/180;const op=.5-.5*Math.cos((B-44)*PI/8),ax=(d,k)=>[Math.cos(k*PI/6+base)*d*u,-Math.sin(k*PI/6+base)*d*u];
const FL=i=>i===0?[...ax(.035+.085*op,0),.205]:i===2?[...ax(.13+.09*op,1),.165]:i===6?[...ax(.56-.07*op,0),.062]:i===3?[...ax(.47+.08*op,1),.046]:i===9?[...ax(.76-.05*op,1),.085]:i===5?[...ax(.80+.06*op,0),.05]:[0,0,0];
ORD.forEach((i,j)=>{const n1=MAIN,late=j>=MAIN;let q,r=u*R[i]*(1+(.05+.07*e)*p);
if(B<44){if(late){P[i]={x:g.dx,y:g.dy,r:0};return}
 q=ring(j,n1,G*PI/14,.78,.74);
 q=lerp(q,wave(j,n1),sm(18,22,B));
 q=lerp(q,big(j,n1),calm);
 r*=sm(j*1.1,j*1.1+2.4,B);                                   // the intro, one at a time
 r=mix(r,j?u*R[i]*.62:u*(wide?.32:.40),calm);
 q=lerp(q,[g.dx,g.dy],pull);r*=1-pull}
else{const n=ORD.length,shut=1-sm(59.3,62.4,B),hx=Math.max(0,B-62.7)*2.3,burst=1-(1+hx)*Math.exp(-hx),home=B>=62.5;q=ring(j,n,G*PI/11,.82,.78);const f=FL(i);q=home?[q[0]*burst,q[1]*burst]:[f[0]*out*shut,f[1]*out*shut];r=(home?r*1.08*burst:f[2]*u*(1+.09*p)*out*shut)*(1+.18*sm(63.4,64.2,B)*(1-sm(64.4,69,B)))}
P[i]={x:q[0],y:q[1],r}});
const zoom=1+(.004+.010*e+.006*two*e)*p+.10*(B<44?pull:(1+(B-44)*1.6)*Math.exp(-(B-44)*1.6));
return{P,zoom,rot:(G-44)*PI/64+base,mir:sm(43.3,44.3,B)*(1-sm(61.6,62.8,B)),base,beam:.24*Math.sin(B*PI/16),gain:.85+.35*e+(.08+.30*e)*p+.5*(B<44?pull:Math.exp(-(B-44)))+(B>=63?.4*sm(63,64.4,B)*Math.exp(-Math.max(0,B-64.4)*.6):0),warm:.35-.35*Math.cos(B*PI/8),split:.015+.025*e,E:p,pulse:1+.012*e*p,end:b>=68.6}};
window.Show={frame,BEAT,T0};
})();
