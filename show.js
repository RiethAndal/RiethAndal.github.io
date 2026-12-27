// What the top page does while my song plays. 110 beats a minute.
// It's the same nine circles the whole way through. They leave their places on the first screen, dance round the name,
// then the whole picture folds into mirrors, light and all, and they tumble round inside it. It unfolds and they float home.
(()=>{
const BEAT=60/110,T0=.03,PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*v*(v*(v*6-15)+10)};
const glide=b=>b-.6*Math.sin(2*PI*b)/(2*PI),beat=b=>Math.exp(2.4*(Math.cos(2*PI*b)-1)),lerp=(x,y,k)=>[mix(x[0],y[0],k),mix(x[1],y[1],k)];
// inside the kaleidoscope: how far out each circle tumbles, how big it is, and how it wanders
const BEAD=[[.30,.185,0],[.62,.085,1.1],[.47,.130,2.3],[.76,.060,3.2],[.16,.055,4.1],[.88,.070,5.0],[.70,.105,.6],[.36,.030,1.9],[.55,.040,3.7]];
let hk='',slot=[],b0=0;
// everyone takes the spot on the circle that's closest to where they already are
const seats=H=>{const k=H.map(o=>(o.x|0)+','+(o.y|0)).join();if(k===hk)return;hk=k;const n=H.length,a=H.map((o,i)=>[Math.atan2(o.y,o.x),i]).sort((p,q)=>p[0]-q[0]);slot=[];a.forEach(([,i],j)=>slot[i]=j);let x=0,y=0;a.forEach(([v],j)=>{x+=Math.cos(v-j/n*2*PI);y+=Math.sin(v-j/n*2*PI)});b0=Math.atan2(y,x)};
// t: where the song is. w,h: the screen. g.home: where the circles live on the first screen
const frame=(t,w,h,g)=>{const b=(t-T0)/BEAT,B=Math.max(0,b),A=w/2,V=h/2,wide=w>h,G=glide(B),S=Math.min(w*1.15,h),H=g.home,n=H.length;seats(H);
const e=sm(11,13,B)*(1-sm(30.5,34,B))+sm(43.4,45,B)*(1-sm(64.5,69,B)),p=beat(B)*(B<65?1:Math.exp(-(B-65)));
const calm=sm(29.5,33.5,B)*(1-sm(36,40,B)),kal=sm(35.4,39.4,B)*(1-sm(61.4,67,B)),fold=sm(38.2,41,B)*(1-sm(59.8,62.4,B)),near=1-.62*(1-sm(39.4,43.9,B))-.62*sm(56.8,60.2,B),drop=sm(43.6,44.6,B)*(1-sm(58,62,B));
const out=sm(0,6,B)*(1-sm(56,60,B)),base=(wide?148:98)*PI/180;
const P=[];
for(let i=0;i<n;i++){const o=H[i],j=slot[i];
 // round the name, breathing in and out
 const a=b0+j/n*PI*2+G*PI/16,sw=1+.07*Math.sin(j*2.1+B*PI/8);let q=[Math.cos(a)*A*.80*sw,Math.sin(a)*V*.76*sw],r=o.r*(1+(.05+.07*e)*p);
 // the quiet bit, the big one slides in behind the name
 if(!i){q=lerp(q,[0,0],calm);r=mix(r,S*(wide?.40:.36),calm)}else r*=1-.18*calm;
 q=lerp([o.x,o.y],q,out);
 // the kaleidoscope. They drift in and out and across the mirrors, that's what keeps changing the pattern
 const z=BEAD[i]||BEAD[8],d=S*(z[0]*mix(.92,1.06,drop)+.055*Math.sin(G*PI/16*(1+i%3*.35)+z[2]*2)),v=base+PI/12+.42*Math.sin(G*PI/20*(i%2?1:-1)*(1+i%4*.22)+z[2]);
 const X=mix(q[0],Math.cos(v)*d*near,kal),Y=mix(q[1],-Math.sin(v)*d*near,kal),W=mix(r,z[1]*S*(.35+.65*near)*(1+.10*drop)*(1+(.03+.06*e)*p),kal);
 P.push({x:X,y:Y,r:W})}
return{P,kal,fold,zoom:1+(.004+.016*e)*p,spin:base+(G-38)*PI/72,base,beam:.24*Math.sin(B*PI/16),gain:.85+.35*e+(.08+.30*e)*p+(B>=62?.45*sm(62,64.2,B)*Math.exp(-Math.max(0,B-64.2)*.6):0),warm:.35-.35*Math.cos(B*PI/8),split:.015+.025*e,E:p,pulse:1+.012*e*p,end:b>=68.6}};
window.Show={frame,BEAT,T0};
})();
