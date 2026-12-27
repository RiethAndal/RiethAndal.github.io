// What the top page does while my song plays. 110 beats a minute.
// It's the same nine circles the whole way through. They leave their places on the first screen, dance round the name,
// come together, slide apart into their own reflections to make a kaleidoscope, fold back into one and float home.
(()=>{
const BEAT=60/110,T0=.03,PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*v*(v*(v*6-15)+10)};
const glide=b=>b-.6*Math.sin(2*PI*b)/(2*PI),beat=b=>Math.exp(2.4*(Math.cos(2*PI*b)-1)),lerp=(x,y,k)=>[mix(x[0],y[0],k),mix(x[1],y[1],k)];
// the three layers of the kaleidoscope, and who's in them: blue in the middle, red round it, the light ones outside
const GRP=[0,2,1,0,1,0,1,2,2],MEM=[0,0,0,1,2,2,1,1,2];
let hk='',slot=[],b0=0;
// everyone takes the spot on the circle that's closest to where they already are
const seats=H=>{const k=H.map(o=>(o.x|0)+','+(o.y|0)).join();if(k===hk)return;hk=k;const n=H.length,a=H.map((o,i)=>[Math.atan2(o.y,o.x),i]).sort((p,q)=>p[0]-q[0]);slot=[];a.forEach(([,i],j)=>slot[i]=j);let x=0,y=0;a.forEach(([v],j)=>{x+=Math.cos(v-j/n*2*PI);y+=Math.sin(v-j/n*2*PI)});b0=Math.atan2(y,x)};
// t: where the song is. w,h: the screen. g.home: where the circles live on the first screen
const frame=(t,w,h,g)=>{const b=(t-T0)/BEAT,B=Math.max(0,b),A=w/2,V=h/2,wide=w>h,G=glide(B),S=Math.min(w*1.15,h),H=g.home,n=H.length;seats(H);
const e=sm(11,13,B)*(1-sm(30.5,34,B))+sm(43.4,45,B)*(1-sm(64.5,69,B)),p=beat(B)*(B<65?1:Math.exp(-(B-65)));
const calm=sm(30.5,35.5,B)*(1-sm(39.5,43.5,B)),kal=sm(39,43.6,B)*(1-sm(60,66,B)),ox=Math.max(0,B-43.8)*1.35,open=(1-(1+ox)*Math.exp(-ox))*(1-sm(58,62.5,B)),fan=sm(43.9,47.6,B)*(1-sm(57,61.5,B));
const out=sm(0,6,B)*(1-sm(60,67.5,B)),turn=(G-44)*PI/32,w1=.5-.5*Math.cos((B-44)*PI/6);
const P=[],Q=[];
for(let i=0;i<n;i++){const o=H[i],j=slot[i];
 // round the name, breathing in and out
 const a=b0+j/n*PI*2+G*PI/16,sw=1+.07*Math.sin(j*2.1+B*PI/8);let q=[Math.cos(a)*A*.80*sw,Math.sin(a)*V*.76*sw],r=o.r*(1+(.05+.07*e)*p);
 // the quiet bit, the big one slides in behind the name
 if(!i){q=lerp(q,[0,0],calm);r=mix(r,S*(wide?.40:.36),calm)}else r*=1-.18*calm;
 q=lerp([o.x,o.y],q,out);
 // the kaleidoscope. Blue and red swap places as it turns, one layer each way
 const L=GRP[i]??2,m=(MEM[i]??0)*PI*2/3,at=s=>{const dir=[1,-1,.6][L],v=m+[0,PI/6,PI/6][L]+turn*dir+s*PI/3,d=[mix(.05,mix(.17,.235,w1),open),mix(.10,mix(.475,.515,w1),open),mix(.22,mix(.655,.60,w1),open)][L]*S;
  return{x:Math.cos(v)*d*(wide?[1,1.12,1.22][L]:1),y:Math.sin(v)*d*(wide?1:[1,1.12,1.22][L]),v}};
 const kr=[mix(.15,mix(.215,.20,w1),open),mix(.11,mix(.135,.115,w1),open),mix(.04,mix(.05,.066,w1),open)][L]*S*(1+(.03+.05*e)*p),c=at(0),d=at(fan);
 const X=mix(q[0],c.x,kal),Y=mix(q[1],c.y,kal),W=mix(r,kr,kal);
 P.push({x:X,y:Y,r:W,g:L,w:Math.atan2(-Math.cos(c.v),Math.sin(c.v))});
 // its reflection starts out right on top of it and slides away
 Q.push({x:mix(X,d.x,sm(0,.12,fan)*1),y:mix(Y,d.y,sm(0,.12,fan)*1),r:W,g:L,w:Math.atan2(-Math.cos(d.v),Math.sin(d.v)),al:sm(.02,.30,fan)*kal})}
return{P,Q,kal,zoom:1+(.004+.012*e)*p,spin:turn*.6,base:(wide?150:95)*PI/180,beam:.24*Math.sin(B*PI/16),gain:.85+.35*e+(.08+.30*e)*p+(B>=62?.45*sm(62,64.2,B)*Math.exp(-Math.max(0,B-64.2)*.6):0),warm:.35-.35*Math.cos(B*PI/8),split:.015+.025*e,E:p,pulse:1+.012*e*p,end:b>=68.6}};
window.Show={frame,BEAT,T0};
})();
