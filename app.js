{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const S=window.site={C:JSON.parse($('#content').textContent),blobs:new Map()};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const web=u=>/^https:\/\//.test(u||'')?u:'';
const src=S.src=p=>S.blobs.get(p)||p||'';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=()=>innerWidth<801;
// YouTube can't run inside a claude.ai page, so there the videos open on YouTube instead
const EMBED=!window.claude&&/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname);
const I={play:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 2.5v19l16-9.5z"/></svg>',pause:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3h6v18H4zM14 3h6v18h-6z"/></svg>'};
const cover=S.cover=t=>`<img src="${esc(src(t.img))}" alt="" loading="lazy" style="object-position:${+t.ox}% ${+t.oy}%">`+(t.show?`<b class="${esc(t.ty)}" style="--sz:${+t.sz};color:${esc(t.tc)}">${esc(t.t)}</b>`:'');
const face=r=>r.img?`<img class="fc" src="${esc(src(r.img))}" alt="" loading="lazy">`:`<span class="fc" aria-hidden="true">${esc((r.n||'?').replace('@','')[0].toUpperCase())}</span>`;
const fit=S.fit=r=>$$('.cov b',r||document).forEach(b=>{b.style.fontSize='';const w=b.clientWidth,s=b.scrollWidth;if(w&&s>w+1)b.style.fontSize=parseFloat(getComputedStyle(b).fontSize)*w/s*.985/b.parentNode.clientWidth*100+'cqw'});
const live=S.live=()=>S.C.tracks.filter(t=>t.au&&!t.hide),has=id=>live().find(t=>t.id===id);

/* ---------- songs: two players, so one melts into the next ---------- */
const A=[new Audio(),new Audio()];let ai=0,cur=null,fr;A.forEach(a=>a.preload='none');
const au=()=>A[ai],playing=()=>!au().paused;
const start=t=>{if(!t)return;hush();const o=au();if(cur!==t){cur=t;const was=!o.paused;ai^=1;const n=au();n.src=src(t.au);n.volume=was&&!calm?0:1;if(was){const t0=performance.now();cancelAnimationFrame(fr);const f=()=>{const k=cl((performance.now()-t0)/700);n.volume=k;o.volume=1-k;if(k<1&&n===au())fr=requestAnimationFrame(f);else o.pause()};f()}}
au().play().catch(()=>{});paint()};
const stop=()=>{A.forEach(a=>a.pause());paint()};
const toggle=t=>t&&t!==cur?start(t):playing()?stop():start(cur||t||has(S.C.start)||live()[0]);
const step=n=>{const L=live();start(L[(L.indexOf(cur)+n+L.length)%L.length])};
// some hosts can't skip inside a file that is still streaming, so fetch it whole and carry on
const jump=async t=>{const a=au(),c=cur;if(!a.readyState)await new Promise(r=>a.addEventListener('loadedmetadata',r,{once:true}));const s=a.seekable;if(s.length&&s.end(0)>=t){a.currentTime=t;return}const p=!a.paused;try{const u=URL.createObjectURL(await(await fetch(src(c.au))).blob());if(cur!==c)return;a.src=u;a.addEventListener('loadedmetadata',()=>{a.currentTime=t;p&&a.play()},{once:true});a.load()}catch{}};
A.forEach(a=>{a.addEventListener('play',()=>paint());a.addEventListener('pause',()=>paint());a.addEventListener('ended',()=>a===au()&&step(1))});
const at=()=>cur?au().currentTime/(au().duration||cur.d||1):0,level=()=>cur&&playing()&&cur.w?.length?(cur.w[Math.floor(at()*cur.w.length)]||0)/99:0;

/* ---------- videos ---------- */
let P=[],api;const ytAPI=()=>api??=new Promise(r=>{window.onYouTubeIframeAPIReady=r;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.append(s)});
const vid=(o,name,img,id='')=>o.mp4?`<div class="vid"><video src="${esc(src(o.mp4))}" controls playsinline preload="none" ${img?`poster="${esc(src(img))}"`:''}></video></div>`:!o.y?'':EMBED?`<div class="vid"><iframe ${id&&`id="${id}"`} title="${esc(name)}" loading="lazy" src="https://www.youtube.com/embed/${encodeURIComponent(o.y)}?enablejsapi=1&playsinline=1&rel=0&start=${+o.s||0}&origin=${encodeURIComponent(location.origin)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`:`<div class="vid"><a href="https://www.youtube.com/watch?v=${encodeURIComponent(o.y)}${o.s?'&t='+o.s+'s':''}" target="_blank" rel="noopener">${img?`<img src="${esc(src(img))}" alt="">`:''}<em>${esc(o.vt||name)}${o.vc?`<small>${esc(o.vc)}</small>`:''}</em><span>${I.play}Watch on YouTube</span></a></div>`;
const hush=k=>{P.forEach(p=>{if(p!==k)try{p.pauseVideo()}catch{}});$$('.vid video').forEach(v=>v!==k&&v.pause())};
const wire=()=>{P=[];if(EMBED&&$('.vid iframe'))ytAPI().then(()=>$$('.vid iframe').forEach(f=>{const p=new YT.Player(f,{events:{onStateChange:e=>{if(e.data===1){stop();hush(p);if(f.id==='tvp')tv.live=true}}}});P.push(p);if(f.id==='tvp')tv.p=p}));$$('.vid video').forEach(v=>v.addEventListener('play',()=>{stop();hush(v)}))};

/* ---------- the page ---------- */
const tv={p:null,live:false,t:0,n:-1,L:[]};let R=0,G0;
const img=id=>S.C.tracks.find(t=>t.id===id)?.img||'',hear=(id,l)=>has(id)?`<button class="hear" data-play="${esc(id)}" data-l="${esc(l)}"></button>`:'';
S.render=()=>{const C=S.C,V=C.tv,M=C.maj,H=C.heart,G=C.grav,[a,b]=M.t.split(/ vs\.? /i);Object.assign(tv,{p:null,live:false,n:-1});
const who=o=>`<div class="by">${o.qi?face({img:o.qi}):''}<span>${esc(o.qn)}</span></div>`;
const row=(o,h,extra='')=>`<div class="intro"><h2>${esc(h||o.t)}</h2><div><p class="d">${esc(o.d)}</p>${extra}</div></div>`,go=u=>/^#[\w-]+$/.test(u||'')?`href="${u}"`:web(u)?`href="${esc(web(u))}" target="_blank" rel="noopener"`:'';
$('#app').innerHTML=`
<section class="hero" id="top" data-c="#ffffff"><h1 class="word" aria-label="${esc(C.word)}">${[...C.word].map(c=>`<span aria-hidden="true">${esc(c)}</span>`).join('')}<button class="dot" data-play="" aria-label="Play a song"></button></h1><div class="tagl"><p class="tag">${esc(C.tag)}</p><div><p class="d">${esc(C.intro)}</p><a class="hear" href="#order">Get a song made</a></div></div></section>
<section class="about" id="about" data-c="#ffffff" data-nav="About"><div><h2>${esc(C.about.t)}</h2>${C.about.p.filter(Boolean).map(p=>`<p class="d">${esc(p)}</p>`).join('')}</div>${C.about.mp4?`<video class="logo" src="${esc(src(C.about.mp4))}" poster="img/v-logo.jpg" muted loop playsinline preload="metadata" aria-label="My name spinning in 3D"></video>`:''}</section>
<section class="proud" id="proud" data-c="#ffffff" data-nav="Proud of"><h2>${esc(C.proudT)}</h2><div>${C.proud.map(o=>`<a ${go(o.u)}><b>${esc(o.n)}</b><span>${esc(o.x)}</span></a>`).join('')}</div></section>
<section class="feat tvi" id="tvoff" data-c="#000000" data-nav="${esc(V.t)}">${row(V,'',hear(V.track,'Hear the whole song')||(web(C.tracks.find(t=>t.id===V.track)?.link||C.tracks.find(t=>t.id===V.track)?.vid)?`<a class="hear" target="_blank" rel="noopener" href="${esc(web(C.tracks.find(t=>t.id===V.track).link||C.tracks.find(t=>t.id===V.track).vid))}">${I.play}Hear the whole song</a>`:''))}</section>
<section class="tv" data-c="#000000" data-in="tvoff"><div class="pin">${vid(V,V.t,'','tvp')}<div class="side"><div class="chat"><ol>${V.moments.map((m,i)=>`<li class="t" data-m="${i}">${esc(m.t)}</li>`+m.c.map(c=>`<li>${face(c)}<div><small>${esc(c.n)}</small><p>${esc(c.x)}</p></div></li>`).join('')).join('')}</ol></div></div>
<div class="line" role="group" aria-label="Moments in the video">${V.moments.map((m,i)=>`<button data-m="${i}"><b>${esc(m.t)}</b>${esc(m.n)}</button>`).join('')}<i></i></div></div></section>
<section class="maj" id="majula" data-c="#8b9197" data-nav="${esc(a)}"><div class="pin"><h2 aria-label="${esc(M.t)}"><span class="w" aria-hidden="true">${esc(a)}</span>${b?`<span class="w" aria-hidden="true">${esc(b)}</span>`:''}</h2><div class="mt"><p class="d">${esc(M.d)}</p><div>${hear(M.track,'Play it')||(M.soon?`<p class="d">${esc(M.soon)}</p>`:'')}</div></div></div></section>
<section class="feat" id="heart" data-c="#17452c" data-nav="My Heart">${row(H,'',hear(H.track,'Hear just the orchestra'))}${vid(H,H.t,img(H.track))}<div class="quo"><p class="q">“${esc(H.q)}”</p>${who(H)}</div></section>
<section class="feat" id="gravity" data-c="#cfeeda" data-nav="${esc(G.t)}">${row(G,'',hear(G.track,'Hear just the orchestra'))}${vid(G,G.t,img(G.track))}<div class="quo"><p class="q">“${esc(G.q)}”</p>${who(G)}</div></section>
<section class="feat" id="videos" data-c="#000000" data-nav="Videos"><h2>${esc(C.moreT)}</h2><div class="more">${C.more.map(o=>`<div>${vid(o,o.n,o.img||'')}<h3>${esc(o.n)}</h3><p>${esc(o.d)}</p></div>`).join('')}</div></section>
<section class="songs" id="songs" data-c="#ffffff" data-nav="Songs"><div class="tabs" role="group" aria-label="Kind of music">${C.genres.map(g=>`<button data-g="${esc(g.id)}">${esc(g.name)}</button>`).join('')}</div><div class="grid" id="grid"></div>${(L=>L.length?`<div class="also"><h3>${esc(C.alsoT)}</h3><p>${L.map(t=>esc(t.t)).join(', ')}.</p></div>`:'')(C.tracks.filter(t=>!t.au&&!t.hide&&t.id!==M.track&&t.id!==V.track))}</section>
<section class="uses" id="uses" data-c="#dfe6f5" data-nav="What it's for"><h2>${esc(C.usesT)}</h2><div>${C.uses.map(o=>`<div><h3>${esc(o.n)}</h3><p class="d">${esc(o.x)}</p>${o.q?`<p class="uq">“${esc(o.q)}”<small>${esc(o.qn)}</small></p>`:''}</div>`).join('')}</div></section>
<section class="rev" id="reviews" data-c="#dfe6f5" data-nav="Reviews"><div class="rh"><h2>${esc(C.rev)}</h2><button class="pz" id="pz"></button></div><div class="say"><blockquote id="rq"></blockquote><div class="by" id="rn"></div></div><div class="faces">${C.reviews.map((r,i)=>C.reviews.findIndex(o=>o.n===r.n)<i?'':`<button data-n="${esc(r.n)}" aria-label="Read what ${esc(r.n)} said">${face(r)}</button>`).join('')}</div></section>
<section class="ord" id="order" data-c="#f2b705" data-nav="Order"><ol class="steps">${C.steps.map(o=>`<li><h3>${esc(o.n)}</h3><p>${esc(o.x)}</p></li>`).join('')}</ol><h2 class="mad">I want <select id="oW" aria-label="What you want">${C.services.map((s,i)=>`<option value="${i}">${esc(s.w)}</option>`).join('')}</select> for <select id="oF" aria-label="What it's for">${C.forWhat.map(f=>`<option>${esc(f)}</option>`).join('')}</select>. The song is <input id="oS" aria-label="The song" placeholder="any song" autocomplete="off">.</h2><div class="pay"><b id="oP"></b><a class="hear" id="oG" href="${esc(web(C.fiverr))}" target="_blank" rel="noopener">Copy this and open Fiverr</a><span id="oC" role="status"></span></div></section>
<footer>${C.links.map(l=>`<a href="${esc(web(l.u))}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join('')}</footer>`;
$('.top')?.remove();const top=document.createElement('header');top.className='top';top.innerHTML=`<a class="home" href="#top">${esc(C.word)}.</a><nav aria-label="Main">${$$('[data-nav]').map(s=>`<a href="#${s.id}">${esc(s.dataset.nav)}</a>`).join('')}</nav>`;document.body.prepend(top);
if(!$('.bar')){const d=document.createElement('div');d.className='bar';d.innerHTML='<button class="pp"></button><p></p><canvas role="slider" tabindex="0" aria-label="Position in the song" aria-valuemin="0" aria-valuemax="100"></canvas><button class="nx">Next song</button>';document.body.append(d)}
tv.L=[];$$('.chat li').forEach(e=>{if(e.dataset.m!==undefined){tv.i=+e.dataset.m;tv.k=0}const m=V.moments[tv.i],n=m.c.length+.4,end=V.moments[tv.i+1]?.at??m.at+34;tv.L.push({e,at:m.at+(end-m.at)*tv.k++/n})});
const s0=V.moments[0].at,s1=V.moments.at(-1).at+34;tv.s0=s0;tv.s1=s1;$$('.line button').forEach((e,i)=>e.style.left=(V.moments[i].at-s0)/(s1-s0)*100+'%');
grid(G0||C.genres[0].id);R=C.reviews[R]?R:0;if(!S.said)R=Math.max(0,C.reviews.findIndex(r=>r.img&&r.x.length>50&&r.x.length<130));review(R);order();wire();spread();paint();hue=null;at0='-';S.onrender?.()};

const grid=g=>{G0=g;$$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===g));const go=()=>{$('#grid').innerHTML=live().filter(t=>t.g===g).map(t=>`<button class="song" data-play="${esc(t.id)}"><span class="cov">${cover(t)}<span class="pb"></span></span><p>${esc(t.t)}<small>${esc(t.s)}</small></p>${t.a?`<p class="sa">${esc(t.a)}</p>`:''}</button>`).join('');fit($('#grid'));paint()};go()};
let hold=false,until=0,span=1;const secs=r=>calm?1e9:Math.min(11e3,3600+r.x.length*30);
const review=i=>{R=i;const r=S.C.reviews[i];if(!r)return;const n=r.x.length,q=$('#rq');q.style.setProperty('--fs',n<140?'5vw':n<280?'3.3vw':'2.3vw');q.innerHTML=r.x.split(/\s+/).map((w,k)=>`<span style="animation-delay:${Math.min(k*14,500)}ms">${esc(w)}</span>`).join(' ');$('#rn').innerHTML=`${face(r)}<span>${esc(r.n)}${r.w?', '+esc(r.w):''}${(m=>m>1?`<small>${m} reviews. Press the face again for the next one.</small>`:'')(S.C.reviews.filter(o=>o.n===r.n).length)}</span>`;$$('.faces button').forEach(b=>b.classList.toggle('on',b.dataset.n===r.n));span=secs(r);until=performance.now()+span;pz()};
const pz=()=>{const b=$('#pz');if(b){b.hidden=calm;b.innerHTML=(hold?I.play:I.pause)+(hold?'Keep playing':'Pause')}};
let left=0,wasOn=false;const turn=ms=>{const s=$('#reviews');if(!s||calm)return;const r=s.getBoundingClientRect(),on=!hold&&!document.hidden&&r.top<innerHeight*.75&&r.bottom>innerHeight*.25&&!$('.stu:not([hidden])');if(on&&!wasOn)until=ms+(left||span);if(!on&&wasOn)left=Math.max(900,until-ms);wasOn=on;if(on){left=0;const f=$('.faces .on');f&&f.style.setProperty('--t',cl(1-(until-ms)/span));if(ms>=until)review((R+1)%S.C.reviews.length)}};
const order=()=>{const s=S.C.services[+$('#oW').value]||S.C.services[0];$('#oP').textContent=s?.p||'';$('#oG').href=web(s?.u)||web(S.C.fiverr);$('#oC').textContent='';if(!CSS.supports('field-sizing','content'))$$('.mad select').forEach(e=>{const m=document.createElement('span');m.style.cssText='position:absolute;visibility:hidden;white-space:pre';m.textContent=e.selectedOptions[0].text;e.parentNode.append(m);e.style.width=m.offsetWidth+4+'px';m.remove()})};
const letter=()=>S.C.msg.replace('{want}',S.C.services[+$('#oW').value]?.w||'a remake').replace('{for}',$('#oF').value).replace('{song}',$('#oS').value||'(paste a link)');
const paint=()=>{const on=playing();$$('[data-play]').forEach(b=>{const me=on&&(b.dataset.play?b.dataset.play===cur?.id:true),i=me?I.pause:I.play;if(b.matches('.dot')){b.innerHTML=i;b.setAttribute('aria-label',me?'Pause':'Play a song')}else if(b.matches('.hear'))b.innerHTML=i+esc(me?'Pause':b.dataset.l);else{b.classList.toggle('on',b.dataset.play===cur?.id);$('.pb',b).innerHTML=i}});
const bar=$('.bar');if(!bar)return;if(on||cur){bar.classList.add('up');document.documentElement.style.setProperty('--bar','68px')}$('.pp',bar).innerHTML=on?I.pause:I.play;$('.pp',bar).setAttribute('aria-label',on?'Pause':'Play');$('p',bar).textContent=cur?.t||''};

/* ---------- things that move: letters, videos, comments, page colour ---------- */
let at0='';const place=()=>{let id='';for(const s of $$('[data-nav],[data-in]'))if(s.getBoundingClientRect().top<innerHeight*.45)id=s.dataset.in||s.id;if(id===at0)return;at0=id;$$('.top nav a').forEach(a=>{const on=a.hash==='#'+id;a.classList.toggle('on',on);if(on){a.setAttribute('aria-current','true');const n=a.parentNode;n.scrollTo({left:a.offsetLeft-n.clientWidth/2+a.offsetWidth/2,behavior:calm?'auto':'smooth'})}else a.removeAttribute('aria-current')});const v=$('.logo');if(v&&!calm)id==='about'||id==='proud'||!id?v.play().catch(()=>{}):v.pause()};
let hue=null,mx=-1e4,my=-1e4,W=[];addEventListener('pointermove',e=>{mx=e.pointerType==='touch'?-1e4:e.clientX;my=e.clientY});
// Majula and Valkyrie always fill the same width; scrolling hands the weight from one to the other
const spread=()=>{const w=$$('.maj .w'),full=innerWidth-parseFloat(getComputedStyle($('.maj')).paddingLeft)*2;W=w.map(e=>{const m=(wd,wg)=>{e.style.fontSize='100px';e.style.fontVariationSettings=`"wdth" ${wd},"wght" ${wg}`;return e.offsetWidth/100};const big=m(125,850);return{e,fs:Math.min(full/big,innerHeight*(phone()?.2:.25))}});W.forEach(o=>o.e.style.fontSize=o.fs+'px')};
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
const chat=t=>{let n=0;while(n<tv.L.length&&tv.L[n].at<=t)n++;n=Math.max(n,phone()?3:4);if(n===tv.n)return;tv.n=n;tv.L.forEach((o,i)=>o.e.classList.toggle('off',i>=n));const ol=$('.chat ol'),last=tv.L[n-1].e;ol.style.transform=`translateY(${ol.offsetHeight-last.offsetTop-last.offsetHeight}px)`};
const loop=ms=>{requestAnimationFrame(loop);const h=innerHeight,mid=h*.5;if(!$('.hero'))return;
let c;for(const s of $$('[data-c]')){const r=s.getBoundingClientRect();if(r.top<=mid)c=s.dataset.c}c??='#ffffff';if(c!==hue){hue=c;const d=document.documentElement.style,k=lum(c)>.5?'#000000':'#ffffff';d.setProperty('--bg',c);d.setProperty('--ink',k)}
const L=level(),hr=$('.hero').getBoundingClientRect();if(hr.bottom>0&&!calm){$$('.word span').forEach((e,i)=>{const r=e.getBoundingClientRect(),d=Math.hypot(mx-r.left-r.width/2,(my-r.top-r.height/2)*.7),n=sm(innerWidth*.26,0,d);const v=playing()?cl(L*(.65+.35*Math.sin(ms/210+i*1.3))):0;const q=mix(e.v??0,Math.max(n,v*.8),.12);if(Math.abs(q-(e.v??-1))>.001){e.v=q;e.style.fontVariationSettings=`"wdth" ${mix(100,phone()?84:78,q)},"wght" ${mix(700,900,q)}`}})}
if(!calm)$$('.vid').forEach(v=>{const r=(v.o??=v.parentNode).getBoundingClientRect(),q=v.closest('.pin')?1:sm(h,h*.35,v.getBoundingClientRect().top);v.style.transform=q<1?`scale(${mix(.86,1,q)})`:''});
turn(ms);place();const t=$('.tv').getBoundingClientRect();if(t.top<h&&t.bottom>0){let n;if(tv.live&&tv.p?.getCurrentTime)n=tv.p.getCurrentTime();else n=mix(tv.s0,tv.s1,cl(-t.top/(t.height-h)));tv.t=n;chat(n);$('.line i').style.transform=`scaleX(${cl((n-tv.s0)/(tv.s1-tv.s0))})`;const M=S.C.tv.moments;let k=0;M.forEach((m,i)=>{if(n>=m.at-.3)k=i});$$('.line button').forEach((b,i)=>b.classList.toggle('on',i===k))}
const m=$('.maj').getBoundingClientRect();if(m.top<h&&m.bottom>0&&W.length){const k=calm?.5:sm(.1,.9,cl((h*.35-m.top)/(m.height-h*.9)));W.forEach((o,i)=>{const q=i?k:1-k;o.e.style.fontVariationSettings=`"wdth" ${mix(62,125,q)},"wght" ${mix(200,850,q)}`})}
if(cur){$$('.song.on .cov').forEach(e=>e.style.setProperty('--p',at()));wave()}};
let wk='';const wave=()=>{const cv=$('.bar canvas'),d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,f=at(),k=[cur.id,w,Math.round(f*w*2),hue].join();if(k===wk||!w)return;wk=k;cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.scale(d,d);g.fillStyle=getComputedStyle(cv).color;const n=Math.floor(w/5),S0=cur.w||[];for(let i=0;i<n;i++){const v=(S0[Math.floor(i/n*S0.length)]||20)/99*h*.92+2;g.globalAlpha=i/n<f?1:.28;g.fillRect(i*5,(h-v)/2,3,v)}cv.setAttribute('aria-valuenow',Math.round(f*100))};

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{const q=s=>e.target.closest?.(s);let x;if(q('.ed'))return;
if(x=q('[data-play]')){const id=x.dataset.play;toggle(id?has(id):null)}
else if(x=q('.line button')){const m=S.C.tv.moments[+x.dataset.m];if(tv.p?.seekTo){stop();tv.p.seekTo(Math.max(0,m.at-1),true);tv.p.playVideo();tv.live=true}else{const s=$('.tv');scrollTo({top:s.offsetTop+(s.offsetHeight-innerHeight)*((m.at-tv.s0)/(tv.s1-tv.s0)+.012)});const a=$('.tv .vid a');if(a)a.href=`https://www.youtube.com/watch?v=${encodeURIComponent(S.C.tv.y)}&t=${m.at}s`}}
else if(q('.bar .pp'))toggle();else if(q('.bar .nx'))step(1);
else if(x=q('.tabs button'))grid(x.dataset.g);else if(q('#pz')){hold=!hold;left=0;pz()}else if(x=q('.faces button')){S.said=true;const V=S.C.reviews,m=V.map((r,i)=>r.n===x.dataset.n?i:-1).filter(i=>i>=0);review(m[(m.indexOf(R)+1)%m.length])}
else if(q('#oG'))navigator.clipboard?.writeText(letter()).then(()=>$('#oC').textContent='Copied. Paste it into the message box.').catch(()=>{})});
document.addEventListener('input',e=>{if(e.target.closest?.('.mad'))order()});
let sk=false;const seek=e=>{const r=$('.bar canvas').getBoundingClientRect();jump(cl((e.clientX-r.left)/r.width)*(au().duration||cur.d))};
addEventListener('pointerdown',e=>{if(cur&&e.target.closest?.('.bar canvas')){sk=true;seek(e)}});addEventListener('pointermove',e=>sk&&seek(e));addEventListener('pointerup',()=>sk=false);
addEventListener('keydown',e=>{if(!cur||e.target.closest?.('input,textarea,select,.ed'))return;if(e.target.matches?.('.bar canvas')&&/Arrow(Left|Right)/.test(e.key)){e.preventDefault();jump(cl(au().currentTime+(e.key==='ArrowRight'?5:-5),0,(au().duration||cur.d)-1))}else if(e.code==='Space'&&!e.target.closest?.('button,a')){e.preventDefault();toggle()}});
const re=()=>{fit();spread();tv.n=-1};addEventListener('resize',re);document.fonts?.ready.then(re);
S.render();requestAnimationFrame(loop);
// only people who can change this page get the editor
(async()=>{try{const a=await window.claude?.use?.('artifact'),b=a&&await window.claude.use('assets');if(a&&b)S.art=a;else if(location.hash!=='#edit')return;const s=document.createElement('script');s.src='edit.js';document.body.append(s)}catch{}})();
}
