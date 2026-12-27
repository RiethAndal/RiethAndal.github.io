// The light on the first screen, made in code. White light goes through a slanted piece of glass and every
// colour bends by its own amount, so the middle stays bright and only the edges split. Then it's put on film.
(()=>{
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',HEAD='precision highp float;uniform vec2 R;uniform float T,K,L;uniform vec2 M;uniform vec4 FX;';
const LIGHT=HEAD+`
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
// what each colour of light looks like, 0 red to 1 violet. They add up to a warm white
vec3 wl(float x){vec3 c=vec3(exp(-pow((x-.13)/.20,2.))+.16*exp(-pow((x-.98)/.10,2.)),exp(-pow((x-.44)/.17,2.)),exp(-pow((x-.78)/.19,2.)));return c;}
void main(){
 float mn=min(R.x,R.y*1.5);vec2 p=(gl_FragCoord.xy-.5*R)/mn;vec2 A=.5*R/mn;
 float tall=smoothstep(1.1,.7,R.x/R.y);
 // the glass isn't perfect, it bends things a little and slowly
 vec2 w=p+(vec2(fb(p*1.6+vec2(T*.031,-T*.02)),fb(p*1.6+vec2(5.-T*.024,T*.028)))-.5)*.16;
 vec3 c=vec3(0.);
 // where the light comes in, and which way it leans
 vec2 S=vec2(A.x*mix(.42,.55,tall),A.y*1.30)+vec2(M.x*.05,M.y*.04);vec2 v=w-S;float r=length(v);
 float th=atan(v.x,-v.y)+mix(.62,.42,tall)+M.x*.16+.06*sin(T*.16)-(1.-K)*.7+FX.x;
 float grain=.72+.56*n(vec2(th*21.+T*.05,r*.7))*n(vec2(th*57.,r*1.1+2.));
 float reach=smoothstep(.05,.40,r)*exp(-pow(max(r-.30,0.)/.70,2.));
 // the second one, a long streak along the top
 vec2 B=vec2(-A.x*.06,A.y*mix(.74,.80,tall))-M*.04;float ca=cos(.37+M.y*.10),sa=sin(.37+M.y*.10);vec2 q=w-B;q=vec2(q.x*ca+q.y*sa,-q.x*sa+q.y*ca);q.y+=q.x*q.x*.22-.02*sin(T*.12);
 float run=exp(-pow((q.x-.12)/.56,2.))*(.75+.5*n(vec2(q.x*2.-T*.04,q.y*16.)));
 for(int i=0;i<14;i++){float x=(float(i)+.5)/14.;vec3 k=wl(x);
  // one side of the beam is sharp, the other just fades, like the edge of a prism
  float d=th-mix(-.085,.085,x);float fan=d>0.?exp(-d*d*26.):exp(-d*d*9.);
  c+=k*fan*reach*grain*mix(vec3(.17,.44,1.0),vec3(1.05,.40,.26),FX.z)*(.062+.050*FX.w*FX.y);
  float e=q.y-mix(-.075,.085,x);float st=e>0.?exp(-e*e*42.):exp(-e*e*260.);
  c+=k*st*run*mix(vec3(.16,.34,1.),vec3(1.,.42,.30),1.-FX.z)*.085*FX.w*max(0.,FX.y-.75)*K;}
 c*=(.86+.8*L);
 // where it's brightest it burns towards white, the way film does
 float lum=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(lum)*vec3(1.12,1.,.86),smoothstep(.25,1.3,lum)*.55);
 // old film is never fully black, a bit of plum on the left and warmth leaking in on the right
 c+=vec3(.0022,.0045,.0065)+vec3(.024,.010,.020)*smoothstep(.5,-.9,w.x/A.x)*(.6+.8*fb(p*2.+T*.02));
 float ed=smoothstep(A.x*.62,A.x*1.10,-w.x*.8-w.y*.6+.05*sin(T*.1)+.10*(fb(vec2(p.y*2.,T*.05))-.5));c+=vec3(.235,.050,.036)*ed*ed*K*(1.+.6*L);
 // keep it quiet behind the menu and the writing
 float y=gl_FragCoord.y/R.y;c*=mix(mix(1.,.45,smoothstep(.86,1.,y)),1.,FX.w)*mix(mix(.62,1.,FX.w),1.,smoothstep(-.05,mix(.30,.46,tall),y));
 gl_FragColor=vec4(sqrt(c/(1.+c*.75)),1.);}`;
const FILM=(N,S)=>HEAD+`
#define N ${N}
#define S ${S}
uniform sampler2D B;uniform vec4 D[N];uniform float U[N];uniform vec4 P[9],Q[9];uniform vec4 CA,LG;uniform float BK;
// the circles are clear glass with a colour running through them. Going from the front one to the back one, each adds its
// colour and then bends where we look next, so you see the light and the other circles through it, squeezed at the edge
// the mirrors: six of them, slowly turning
vec2 mir(vec2 f){vec2 c=.5*R,p=f-c;float g=1.0471976,t=atan(p.y,p.x)-CA.y;t=abs(mod(t+g*.5,g)-g*.5)+LG.w;return c+length(p)*vec2(cos(t),sin(t));}
vec3 back(vec2 p){vec3 c=texture2D(B,clamp(p/R,0.,1.)).rgb;if(CA.z>.5)return c*1.48;if(BK>0.)c=mix(c,1.48*texture2D(B,clamp(mir(p)/R,0.,1.)).rgb,BK);return c;}
vec3 look(vec2 p,float k){vec3 o=vec3(0.);float tr=1.;
 for(int i=0;i<N;i++){vec4 d=D[i];if(d.z<1.)continue;vec2 v=(p-d.xy)/d.z;float r=length(v);if(r>=1.)continue;
  float a=(1.-smoothstep(1.-1.6/d.z,1.,r))*U[i],rim=smoothstep(.76,1.,r);rim*=rim;
  float tc=cos(d.w),ts=sin(d.w);vec2 lv=vec2(v.x*tc+v.y*ts,-v.x*ts+v.y*tc);float g=smoothstep(-.95,.95,dot(lv,vec2(sin(Q[i/S].w),cos(Q[i/S].w))));
  vec3 c=mix(P[i/S].rgb,Q[i/S].rgb,g);float op=P[i/S].a*mix(1.,.34,g);
  // reflections: what's opposite shows faintly in the edge, a wide soft sheen, and a thin line where the light hits
  vec3 rf=texture2D(B,clamp((d.xy-v*d.z*2.2)/R,.02,.98)).rgb;vec2 l=normalize(vec2(.55,.83)+M*.35);float q=dot(lv,l);
  float sh=smoothstep(-.1,1.1,q)*smoothstep(30.,140.,d.z);
  float ln=smoothstep(1.-5./(d.z+20.),1.-1.5/d.z,r)*(pow(max(q,0.),3.)*.50+pow(max(-q,0.),6.)*.16);
  o+=tr*a*(c*op+rf*rim*.30+vec3(.92,.97,1.)*(sh*.055+ln));tr*=1.-a*op;
  p=mix(p,d.xy+v*d.z*(.94-k*rim),a);}
 return o+tr*back(p);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float g(vec2 f,float s){return h(f+s)+h(f+s+17.3)-1.;}
// the colours only split at the edge of a circle, so everywhere else looking once is enough. That keeps phones quick
bool edge(vec2 p){for(int i=0;i<N;i++){vec4 d=D[i];if(d.z<1.)continue;float r=length(p-d.xy)/d.z;if(r>.74&&r<1.)return true;}return false;}
vec3 see(vec2 e){vec3 c=look(e,.56);if(edge(e)){c.r=look(e,.50-CA.w).r;c.b=look(e,.62+CA.w).b;}return c;}
void main(){float fr=floor(T*13.);vec2 weave=vec2(h(vec2(fr,1.))-.5,h(vec2(fr,2.))-.5)*1.4*step(.01,T)*(1.-FX.w);vec2 f=gl_FragCoord.xy+weave;vec2 e=CA.x==0.?f:.5*R+(f-.5*R)/CA.x;if(CA.z>.5)e=mir(e);vec3 c=see(e);if(LG.z>0.){vec2 u=max(abs(f-.5*R)-LG.xy*.85,0.)/(LG.y*1.1);c*=1.-LG.z*exp(-dot(u,u));}
 // grain, bigger clumps plus a fine one, a little different in each colour like real film
 vec2 a=floor(f/1.6),b=floor(f*.95);float s=mod(fr,97.)*3.17;float l=dot(c,vec3(.33));vec3 gr=vec3(g(a,s),g(a,s+5.),g(a,s+9.))*.55+g(b,s+31.)*.75;
 c+=gr*mix(.052,.030,l);
 // a speck of dust now and then
 for(int i=0;i<3;i++){float k=floor(T*2.6+float(i)*.37)+float(i)*41.;vec2 o=vec2(h(vec2(k,3.)),h(vec2(k,7.)))*R;float z=(1.+2.2*h(vec2(k,11.)))*step(.62,h(vec2(k,13.)));vec2 d=f-o;d.x*=.45+h(vec2(k,17.));if(z>.5&&FX.w<.5)c+=(1.-smoothstep(z*.3,z,length(d)))*.30;}
 c*=1.+(.03*h(vec2(fr,5.))-.015)*(1.-FX.w);
 gl_FragColor=vec4(c,1.);}`;
const CV=document.createElement('canvas');CV.className='sky0';CV.setAttribute('aria-hidden','true');const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let gl,P1,P2,TX,FB,el=null,raf=0,t0=0,last=0,q=1,dead=false,lev=()=>0,lv=0,w=0,H=0,bw=0,bh=0;const M={x:0,y:0},m={x:0,y:0};
const prog=f=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};return{p,u:k=>u[k]??=gl.getUniformLocation(p,k)}};
const boot=()=>{gl=CV.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl');P1=prog(LIGHT);P2=prog(FILM(9,1));gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);TX=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TX);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);FB=gl.createFramebuffer()};
// the light is soft so it's worked out small and scaled up, the grain is full size
const size=()=>{if(!el||!gl)return;w=el.clientWidth;H=el.clientHeight;const d=Math.min(devicePixelRatio||1,1.75,Math.sqrt(2.3e6/(w*H||1)))*Math.max(.6,q);CV.width=Math.round(w*d);CV.height=Math.round(H*d);bw=Math.max(2,Math.round(w*.5*q));bh=Math.max(2,Math.round(H*.5*q));gl.bindTexture(gl.TEXTURE_2D,TX);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,bw,bh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,FB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,TX,0)};
let P3=null;const DU=new Float32Array(54),DD=new Float32Array(216),DP=new Float32Array(36),DQ=new Float32Array(36);
const pass=(P,W,h,t,k,V,fold=0)=>{gl.viewport(0,0,W,h);gl.useProgram(P.p);gl.uniform2f(P.u('R'),W,h);gl.uniform1f(P.u('T'),t);gl.uniform1f(P.u('K'),k);gl.uniform1f(P.u('L'),lv);gl.uniform2f(P.u('M'),m.x,m.y);const X=window.Hero?.fx;gl.uniform4f(P.u('FX'),X?X.beam*X.z:0,X?X.gain:0,X?X.warm*X.z:0,X?X.z:0);if(V){const s=CV.width/(el?.clientWidth||w),n=P===P3?54:9,O=V.A;DD.fill(0);DU.fill(1);V.L.slice(0,n).forEach((b,i)=>{DD.set([b.x*s,CV.height-b.y*s,b.r*s,b.w||0],i*4);DU[i]=b.al??1});O.slice(0,9).forEach((b,i)=>{DP.set(b.a,i*4);DQ.set(b.b,i*4)});gl.uniform4fv(P.u('D'),DD.subarray(0,n*4));gl.uniform1fv(P.u('U'),DU.subarray(0,n));gl.uniform4fv(P.u('P'),DP);gl.uniform4fv(P.u('Q'),DQ);gl.uniform1f(P.u('BK'),X?X.bk||0:0);gl.uniform4f(P.u('CA'),X?X.zoom:0,X?X.spin||0:0,fold,X?X.split*X.z:0);gl.uniform4f(P.u('LG'),X?X.hw*s:1,X?X.hh*s:1,X?X.z*.40:0,X?X.base||0:0)}gl.drawArrays(gl.TRIANGLES,0,3)};
const draw=(t,k)=>{gl.bindTexture(gl.TEXTURE_2D,TX);gl.bindFramebuffer(gl.FRAMEBUFFER,FB);pass(P1,bw,bh,t,k);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const V=window.Hero?.lists?.()||{A:[]},o=window.Hero?.fx?.fold||0,T=calm?0:t,W=CV.width,h=CV.height;if(V.C&&!P3)more();
if(!V.F||o<.998){if(V.C&&P3)pass(P3,W,h,T,k,{A:V.A,L:V.C});else pass(P2,W,h,T,k,{A:V.A,L:V.A})}
if(V.F){if(o<.998){gl.enable(gl.BLEND);gl.blendColor(0,0,0,o);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA)}pass(P2,W,h,T,k,{A:V.A,L:V.F},1);gl.disable(gl.BLEND)}};
// the version that can draw 54 circles is only needed for the show, so it's made once the page has settled
const more=()=>{if(P3||!gl||dead)return;try{P3=prog(FILM(54,6))}catch(e){console.warn('light',e.message)}};
let fr=0,fa=0;const loop=ms=>{raf=requestAnimationFrame(loop);if(!el?.isConnected||document.hidden)return;if(el.getBoundingClientRect().bottom<=0){last=ms;return}const gap=ms-last,dt=Math.min(.05,gap/1000);last=ms;if(gap<200){fa+=gap;if(++fr>=(window.Hero?.fx?24:50)){if(fa/fr>(window.Hero?.fx?20:26)&&q>.5&&ms-t0>2500){q*=.75;size()}fr=fa=0}}lv+=(lev()-lv)*.14;m.x+=(M.x-m.x)*Math.min(1,dt*1.8);m.y+=(M.y-m.y)*Math.min(1,dt*1.8);const t=(ms-t0)/1000,k=1-(1-Math.min(1,t/2.4))**3;draw(t+20,k)};
CV.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;cancelAnimationFrame(raf);CV.remove();el?.classList.remove('glass')});
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!w)return;M.x=e.clientX/innerWidth*2-1;M.y=1-e.clientY/innerHeight*2},{passive:true});
window.Light={get ok(){return !!gl&&!dead},still(){if(this.ok&&calm)draw(24,1)},frame(t,k=1){cancelAnimationFrame(raf);draw(t,k)},off(){el=null;CV.remove();cancelAnimationFrame(raf);raf=0},mount(e,l){lev=l;el=e;if(dead)return;try{if(!gl)boot()}catch(x){dead=true;console.warn('light',x.message);return}e.prepend(CV);size();if(!t0)t0=last=performance.now();if(!calm)setTimeout(()=>(window.requestIdleCallback||setTimeout)(more),3500);if(calm)draw(24,1);else if(!raf)raf=requestAnimationFrame(loop);new ResizeObserver(()=>{if(el&&(Math.abs(el.clientWidth-w)>1||Math.abs(el.clientHeight-H)>1)){size();if(calm)draw(24,1)}}).observe(e)}};
})();
