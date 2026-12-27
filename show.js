// What the top page does while my song plays. 110 beats a minute, one idea per bar.
// The rows of numbers are the song itself, written down sixteenth by sixteenth: drums, hats and bass.
(()=>{
const BEAT=60/110,T0=.03,PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},fr=v=>v-Math.floor(v);
const M='13772235126615671147138513881476117813971387147712781389138813661288137812772354124722751368246612792277128623551237217901762377136522331266244312472389248725761279355823773576126823893488247712873578237735671358237924782466126935583276345513682277227724672367333233112211101010',
D='13121213121511121111111414121312141215131414111411141118131317160916071707151317131613191816181718151919181619191216131917141615151311161115112412111113141214141312151413131115111311171614161616141818281513181316131917141816181518171716161613151317161415161513111411110111',
K='02000040843484449443834384348335844384439444944493438343844483558444844494347444944373348434734584437454843474448433734433312114321021418434744483437343843473448444744484347444934373448444733584446444943474449333734384447334843374448434744583337443334422343344225400000000';
// swing into place on the beat, go a touch too far, settle. That's what makes it feel like dancing
const back=k=>{k=Math.min(1,k);const c=1.7;return 1+(c+1)*(k-1)**3+c*(k-1)**2},snap=(b,d=.46)=>Math.floor(b)+back(fr(b)/d),hit=(b,s=5)=>Math.exp(-s*fr(b)),row=(S,b,s=1.5)=>(+S[Math.floor(b*4)]||0)/9*Math.exp(-s*fr(b*4)),alt=v=>.5-.5*Math.cos(PI*v);
const R=[.205,.095,.155,.066,.056,.05,.105,.036,.03,.07,.048,.06];
// t: where the song is. w,h: the screen. g: half the logo's width and height, and where its full stop is
const frame=(t,w,h,g)=>{const b=(t-T0)/BEAT,B=Math.max(0,b),bar=B/4,s=Math.floor(bar),A=w/2,V=h/2,wide=w>h,u=Math.min(w,h*1.25)*(wide?1:1.12),E=hit(B),lo=(+K[Math.floor(B*4)]||0)/9,P=[];
let zoom=1+.018*E,rot=0,fold=0,beam=.12*Math.sin(B*.2),gain=.8+.35*E,warm=0,split=.10*row(D,B),dim=1;
const put=(i,x,y,r)=>P[i]={x,y,r:r*u*R[i]},ring=(i,n,a,rx,ry,r)=>put(i,Math.cos(a)*A*rx,Math.sin(a)*V*ry,r);
const rows=(k2,amp,rr)=>{for(let i=0;i<12;i++){const c=i%6,q=i<6?-1:1,k=alt(snap(B*k2,.62)+c);put(i,(c-2.5)/2.5*A*.83,q*V*(.52+amp*k),rr*(.82+.36*(1-k)))}};
if(b>=64){const k=sm(64,66.5,b);zoom=1+.09*Math.exp(-2.2*(b-64));gain=1.7*Math.exp(-.9*(b-64))+.55;split=.16*Math.exp(-3*(b-64));for(let i=0;i<12;i++)ring(i,12,i/12*PI*2-PI/2+(b-64)*.05,mix(.86,.80,k),mix(.86,.76,k),(1.35-.55*k)*cl(1-(b-68)/3,0,1)+.0001)}
// 1 to 3, the intro: they turn up one by one and walk round the logo like a clock
else if(s<3)for(let i=0;i<12;i++){const on=back(cl((B-i*.72)/.7,0,1));ring(i,12,i/12*PI*2-PI/2+snap(B)*PI/6,.80,.76,Math.max(0,on)*(.82+.22*E+.18*lo))}
else if(s<8){gain=1.05+.75*E;zoom=1+.034*E;warm=s%2?.75:0;beam=.34*Math.cos(PI*snap(B));
if(s===3){const o=back(cl((B-12)/.6));for(let i=0;i<12;i++){const q=i%2;ring(i,12,i/12*PI*2+(q?-1:1)*snap(B)*PI/6,(q?.90:.66)*o,(q?.86:.70)*o,1.05+.35*E)}}
else if(s===4)rows(2,.27,1.02);
else if(s===5)for(let i=0;i<12;i++)put(i,(i-5.5)/5.5*A*.93,Math.sin(i*1.05+snap(B)*PI/2)*V*.72,1+.35*row(M,B));
else if(s===6)for(let i=0;i<12;i++){const a=PI*snap(B,.7)+(i%2)*PI,q=(i>>1)/6*PI*2+B*.5,d=u*(.15+.05*E);put(i,Math.cos(a)*A*.66+Math.cos(q)*d,Math.sin(a)*V*.52+Math.sin(q)*d,.95+.25*E)}
else{const k=sm(30.6,32,B);for(let i=0;i<12;i++){const a=i*2.39996+snap(B)*PI/5,q=mix(.40+.052*i,.88,k);put(i,Math.cos(a)*A*q,Math.sin(a)*V*q*1.02,mix(1+.3*E,.5,k))}}}
// the quiet bit: one big one slides in behind the name, the rest just float. Then everything gets pulled into the full stop
else if(s<11){const k=sm(32,34.5,B),z=sm(41.6,44,B)**2;gain=mix(1.0,.72,k)+.25*Math.sin(B*.4)+z*.9;warm=sm(36,42,B)*.6;beam=.5*Math.sin(B*.16-1.2);split=.03+.12*z;zoom=1+.02*Math.sin(B*.25)+.22*z;rot=-.10*z;for(let i=0;i<12;i++){let x,y,r;if(!i){x=0;y=V*mix(.7,0,k);r=u*(wide?.335:.40)*(1+.02*Math.sin(B*.8))}else{const a=i/11*PI*2+B*.055;x=Math.cos(a)*A*(.84+.05*Math.sin(B*.3+i));y=Math.sin(a)*V*(.82+.05*Math.cos(B*.27+i*2));r=u*R[i]*(.55+.12*Math.sin(B*.5+i))}P[i]={x:mix(x,g.dx,z),y:mix(y,g.dy,z),r:r*(1-.86*z)}}}
// it comes back twice as big, with mirrors
else{gain=1.2+1.0*E;zoom=1+.05*E;beam=.5*Math.cos(PI*snap(B));warm=Math.floor(B/2)%2?.85:.1;split=.05+.14*row(D,B);
if(s===11){fold=1;const o=back(cl((B-44)/.55));for(let i=0;i<12;i++){const q=i%2;ring(i,12,i/12*PI*2+(q?-1:1)*snap(B)*PI/6,(q?.92:.60)*o,(q?.88:.72)*o,1.12+.4*E)}ring(0,1,snap(B)*PI/2,.92*o,.88*o,1.05+.3*E)}
else if(s===12){fold=2;for(let i=0;i<12;i++){const a=i/11*PI/2,k=alt(snap(B)+i),q=mix(.66,.98,k);put(i,Math.cos(a)*A*q,i?-Math.sin(a)*V*q:0,1.05+.35*(1-k))}}
else if(s===13){fold=6;rot=snap(B)*PI/6;for(let i=0;i<12;i++){const k=alt(snap(B*2,.7)+i),q=Math.max(A,V);put(i,q*(.16+.082*i)+u*.05*k,i%3===0||i===7?0:-q*(.05+.05*alt(snap(B)+i)),.95+.4*k)}}
else if(s===14){fold=8;rot=-snap(B)*PI/8;for(let i=0;i<12;i++){const k=alt(snap(B)+i*.5),q=Math.max(A,V);put(i,q*(.14+.085*i)*(1+.10*E),i%3===0||i===7?0:-q*.085*k,.85+.55*k)}}
else{fold=B<62?2:0;if(B<62)rows(2,.30,1.12);else for(let i=0;i<12;i++)ring(i,12,i/12*PI*2+snap(B*2,.7)*PI/6,.88-.10*alt(snap(B*2,.7)),.86,1.1+.35*hit(B*2))}}
return{P,zoom,rot,fold,beam,gain,warm,split,dim,E,pulse:1+(s<3?.012:s<8?.03:s<11?.006:.042)*(b<64?E:Math.exp(-2.5*(b-64))),end:b>=68.6}};
window.Show={frame,BEAT,T0};
})();
