// The top page: the light from his SoundCloud header and a few soft circles drifting behind his name.
// Nothing ever goes over the name itself.
(()=>{
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const HEAD='precision highp float;uniform vec2 R;uniform float T,K,L;';
// pass one, half size: the light and the soft circles. It's all blurry so half size is plenty
const SOFT=HEAD+`
#define N 7
uniform vec4 D[N];uniform vec4 G[N];uniform vec2 S;
// the colours of his header, turned down: wine, coral, peach, teal, blue, indigo
vec3 sp(float x){x=clamp(x,0.,1.)*5.;vec3 a=vec3(.44,.13,.19),b=vec3(.80,.34,.25),c=vec3(.93,.68,.50),d=vec3(.29,.58,.62),e=vec3(.19,.36,.76),f=vec3(.23,.18,.50);
 vec3 k=x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):x<3.?mix(c,d,x-2.):x<4.?mix(d,e,x-3.):mix(e,f,x-4.);return k*k;}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y*1.25);float asp=R.x/min(R.x,R.y*1.25);
 vec2 w=p+.10*vec2(n(p*1.7+T*.05),n(p*1.7-T*.04+9.))-.05;
 vec3 c=vec3(.0050,.0036,.0070)+vec3(.018,.005,.014)*smoothstep(.4,-.9,w.x);
 // a blue glow on the left, a warm one down the right side
 c+=vec3(.006,.013,.062)*exp(-dot((w-vec2(-asp*.42,.10))*vec2(1.,1.25),(w-vec2(-asp*.42,.10))*vec2(1.,1.25))*2.6)*K*(1.+.5*L);
 c+=vec3(.150,.030,.022)*pow(smoothstep(asp*.5-.46,asp*.5+.10,w.x+.04*sin(T*.11)),2.)*.8*K*(1.+.4*L);
 // circles, back to front. x y size blur, then two colours, how solid, which way the light comes from
 for(int i=0;i<N;i++){vec4 d=D[i],g=G[i];vec2 v=p-d.xy;float r=length(v);float a=smoothstep(d.z+d.w,d.z-d.w,r);a=a*a*(3.-2.*a);if(a<=0.)continue;
  // flat, just a quiet change of colour from one side to the other
  vec3 k=mix(sp(g.x),sp(g.y),dot(v/d.z,vec2(cos(g.w),sin(g.w)))*.5+.5);
  c=mix(c,k,a*g.z);}
 // darker behind the writing at the bottom
 c*=mix(.16,1.,smoothstep(-.02,.52,gl_FragCoord.y/R.y))*mix(1.,.30,smoothstep(.84,1.,gl_FragCoord.y/R.y));
 gl_FragColor=vec4(sqrt(max(c,0.)),1.);}`;
// pass two, full size: the film grain
const SHARP=HEAD+`
uniform sampler2D B;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 f=gl_FragCoord.xy;vec3 c=texture2D(B,f/R).rgb;float g=h(floor(f/1.3)+floor(T*12.)*vec2(3.1,7.7))-.5;
 gl_FragColor=vec4(c+g*.050*(1.-.5*dot(c,vec3(.333))),1.);}`;
const CV=document.createElement('canvas');CV.className='sky0';CV.setAttribute('aria-hidden','true');
let gl,P1,P2,FB,TX,el=null,on=false,q=1,raf=0,t0=0,last=0,lev=()=>0,w=0,H=0,dead=false;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,M={x:0,y:0,at:-1e9};
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const prog=f=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link');const u={};return{p,u:n=>u[n]??=gl.getUniformLocation(p,n)}};
const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const boot=()=>{gl=CV.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('no gl');P1=prog(SOFT);P2=prog(SHARP);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);TX=tex();FB=gl.createFramebuffer()};
// x y size depth, colours, how solid, light from
const C=[[.54,.30,.26,-.8,.10,.38,.70,2.6],[-.44,.44,.16,-.6,.98,.80,.62,2.4],[.88,-.06,.18,-.45,.94,.66,.66,2.5],[.18,.48,.080,-.2,.24,.40,.85,2.5],[.33,.16,.052,.05,.60,.76,.92,2.3],[-.82,.08,.10,-.3,.02,.22,.62,2.2],[-.06,.40,.028,.05,.22,.38,.95,2.4]];
const size=()=>{if(!el||!gl)return;w=el.clientWidth;H=el.clientHeight;CV.width=Math.round(w*q);CV.height=Math.round(H*q);gl.bindTexture(gl.TEXTURE_2D,TX);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,CV.width>>1,CV.height>>1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,FB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,TX,0)};
const ez=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)**4},DD=new Float32Array(28),GG=new Float32Array(28),px={x:0,y:0};let lv=0;
const draw=ms=>{const t=(ms-t0)/1000,dt=Math.min(.05,(ms-last)/1000||.016);last=ms;const mob=w<801,asp=w/Math.min(w,H*1.25),yh=H/Math.min(w,H*1.25),r0=el.getBoundingClientRect(),sc=Math.max(0,-r0.top)/H;
lv+=(lev()-lv)*.18;const k=calm?1:ez((t-.05)/2.6),live=!mob&&ms-M.at<2600;
// the whole thing leans a little towards the mouse, close circles more than far ones
const tx=live?(M.x/w-.5):Math.sin(t*.17)*.25,ty=live?(.5-M.y/H):Math.cos(t*.13)*.2;px.x+=(tx-px.x)*Math.min(1,dt*2.4);px.y+=(ty-px.y)*Math.min(1,dt*2.4);
C.forEach((c,i)=>{const z=c[3],n=i*1.7,kk=calm?1:ez((t-.2-i*.12)/2.6),s=mob?.78:1;let x=c[0]*asp*.98+Math.sin(t*(.10+.013*i)+n)*.045*(1+Math.abs(z)),y=(c[1]-.10)*yh*1.02+Math.cos(t*(.12+.011*i)+n*2)*.04*(1+Math.abs(z));
x+=px.x*(.05+.12*(z+1));y+=px.y*(.05+.12*(z+1))+sc*(.35+.55*(z+1));
const f=Math.abs(z-.1);DD.set([x,y,c[2]*s*(.86+.14*kk)*(1+lv*.10),.004+f*.050+(1-kk)*.10],i*4);GG.set([c[4],c[5],c[6]*kk,c[7]+Math.sin(t*.1+n)*.25],i*4)});
gl.bindFramebuffer(gl.FRAMEBUFFER,FB);gl.viewport(0,0,CV.width>>1,CV.height>>1);gl.useProgram(P1.p);gl.uniform2f(P1.u('R'),CV.width>>1,CV.height>>1);gl.uniform1f(P1.u('T'),t);gl.uniform1f(P1.u('K'),k);gl.uniform1f(P1.u('L'),lv);gl.uniform4fv(P1.u('D[0]'),DD);gl.uniform4fv(P1.u('G[0]'),GG);gl.drawArrays(gl.TRIANGLES,0,3);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,CV.width,CV.height);gl.useProgram(P2.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,TX);gl.uniform1i(P2.u('B'),0);gl.uniform2f(P2.u('R'),CV.width,CV.height);gl.uniform1f(P2.u('T'),calm?0:t);gl.drawArrays(gl.TRIANGLES,0,3)};
// if a slower computer can't keep up, draw it a bit smaller instead of stuttering
let fr=0,fa=0;const loop=ms=>{raf=requestAnimationFrame(loop);if(!el?.isConnected||document.hidden)return;const r=el.getBoundingClientRect();if(r.bottom<=0){last=ms;return}const gap=ms-last;if(gap<200){fa+=gap;if(++fr>=50){const a=fa/fr;fr=fa=0;if(a>26&&q>.7&&ms-t0>2500){q=Math.max(.7,q*.8);size()}}}draw(ms)};
const fit=()=>{if(!el||!on)return;if(Math.abs(el.clientWidth-w)<1&&Math.abs(el.clientHeight-H)<1)return;size();if(calm)draw(t0+9e3)};
CV.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;on=false;cancelAnimationFrame(raf);el?.classList.remove('gl');CV.remove()});
for(const n of['pointermove','pointerdown'])addEventListener(n,e=>{if(!el)return;const b=el.getBoundingClientRect();if(e.clientY>b.bottom)return;M.x=e.clientX-b.left;M.y=e.clientY-b.top;M.at=performance.now()},{passive:true});
window.Hero={get on(){return on},frame(t){cancelAnimationFrame(raf);t0=0;last=t*1000-16;draw(t*1000)},async mount(e,l){lev=l;const first=!gl;el=e;if(dead)return;try{if(first)boot()}catch(x){dead=true;console.warn('hero',x.message);return}
if(first)q=Math.min(devicePixelRatio||1,innerWidth<801?2:1.5);e.prepend(CV);e.classList.add('gl');on=true;w=0;size();if(first){t0=performance.now();last=t0}if(calm)draw(t0+9e3);else if(!raf)raf=requestAnimationFrame(loop);new ResizeObserver(fit).observe(e)}};
})();
