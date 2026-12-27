// What the top page does while my song plays. 110 beats a minute.
// It's the same nine circles the whole way through. They leave their places on the first screen, dance round the name,
// then each one splits into six and they become a kaleidoscope. At the end every piece is a whole circle again,
// the copies slide back onto the one they came from, and it goes home.
(()=>{
const BEAT=60/110,T0=.03,PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*v*(v*(v*6-15)+10)};
const glide=b=>b-.6*Math.sin(2*PI*b)/(2*PI),beat=b=>Math.exp(2.4*(Math.cos(2*PI*b)-1)),lerp=(x,y,k)=>[mix(x[0],y[0],k),mix(x[1],y[1],k)];
// inside the kaleidoscope: how far out each circle sits, how big it is, how fast it wanders, and which mirror line it starts on
const BEAD=[[.36,.176,1,0],[.62,.085,1.35,1],[.52,.125,.8,1],[.78,.055,1.6,0],[.17,.055,1.2,1],[.88,.070,.9,1],[.70,.105,1.1,0],[.31,.028,1.7,1],[.93,.042,1.4,0]],near6=(a,t)=>a+Math.round((t-a)/(PI/3))*PI/3;
let hk='',slot=[],b0=0;
// everyone takes the spot on the circle that's closest to where they already are
const seats=H=>{const k=H.map(o=>(o.x|0)+','+(o.y|0)).join();if(k===hk)return;hk=k;const n=H.length,a=H.map((o,i)=>[Math.atan2(o.y,o.x),i]).sort((p,q)=>p[0]-q[0]);slot=[];a.forEach(([,i],j)=>slot[i]=j);let x=0,y=0;a.forEach(([v],j)=>{x+=Math.cos(v-j/n*2*PI);y+=Math.sin(v-j/n*2*PI)});b0=Math.atan2(y,x)};
// t: where the song is. w,h: the screen. g.home: where the circles live on the first screen
const frame=(t,w,h,g)=>{const b=(t-T0)/BEAT,B=Math.max(0,b),A=w/2,V=h/2,wide=w>h,G=glide(B),S=Math.min(w*1.15,h),H=g.home,n=H.length;seats(H);
const e=sm(11,13,B)*(1-sm(30.5,34,B))+sm(43.4,45,B)*(1-sm(64.5,69,B)),p=beat(B)*(B<65?1:Math.exp(-(B-65)));
const calm=sm(29.5,33.5,B)*(1-sm(36,40,B)),kal=sm(35.8,41.4,B)*(1-sm(59.6,66,B)),fan=sm(38.4,41.9,B)*(1-sm(58.9,63,B)),fold=sm(42,42.7,B)*(1-sm(58.1,58.8,B)),bk=sm(39,42.5,B)*(1-sm(58.6,63,B)),amp=sm(42.3,46,B)*(1-sm(54.6,58,B)),drop=sm(43.6,44.6,B)*(1-sm(56,58,B));
const out=sm(0,6,B)*(1-sm(50,51,B)),base=(wide?148:98)*PI/180;
const P=[],F=[],spin=b=>base+(glide(Math.min(b,66))-38)*PI/72,sp=spin(B);
for(let i=0;i<n;i++){const o=H[i],j=slot[i];
 // round the name, breathing in and out
 const a=b0+j/n*PI*2+G*PI/16,sw=1+.07*Math.sin(j*2.1+B*PI/8);let q=[Math.cos(a)*A*.80*sw,Math.sin(a)*V*.76*sw],r=o.r*(1+(.05+.07*e)*p);
 // the quiet bit, the big one slides in behind the name
 const ring=Math.atan2(-Math.sin(b0+j/n*PI*2+glide(40)*PI/16)*V,Math.cos(b0+j/n*PI*2+glide(40)*PI/16)*A);if(!i){q=lerp(q,[0,0],calm);r=mix(r,S*(wide?.40:.36),calm)}else r*=1-.18*calm;
 q=lerp([o.x,o.y],q,out);
 // the kaleidoscope. On the screen it's a whole circle sitting on a mirror line, picked so it has the shortest way there and back
 const z=BEAD[i]||BEAD[8],d=S*z[0]*(1+.05*drop+.05*amp*Math.sin((B-42)*PI/12*z[2]+i)),kr=z[1]*S*(1+(.03+.06*e)*p),ax=z[3]*PI/6,to=B<50?near6(spin(40)+ax,ring)-spin(40):near6(spin(62)+ax,Math.atan2(-o.y,o.x))-spin(62),v=sp+to;
 P.push({x:mix(q[0],Math.cos(v)*d,kal),y:mix(q[1],-Math.sin(v)*d,kal),r:mix(r,kr,kal),a:v});
 // and inside the mirrors it wanders from one line to the other, that's what keeps changing the pattern
 const w=amp*PI/6*(.5-.5*Math.cos((B-42.3)*PI/9*z[2])),u=base+(z[3]?PI/6-w:w);F.push({x:Math.cos(u)*d,y:-Math.sin(u)*d,r:kr})}
return{P,F,kal,fan,fold,bk,zoom:1+(.004+.016*e)*p,spin:sp,base,beam:.24*Math.sin(B*PI/16),gain:.85+.35*e+(.08+.30*e)*p+(B>=62?.45*sm(62,64.2,B)*Math.exp(-Math.max(0,B-64.2)*.6):0),warm:.35-.35*Math.cos(B*PI/8),split:.015+.025*e,E:p,pulse:1+.012*e*p,end:b>=68.6}};
window.Show={frame,BEAT,T0};
})();
