/* عرض الملف من البيانات المخزنة في index.html (العنصر #data) */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),br=s=>esc(s).replace(/\n/g,'<br>'),color=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#43207a';
let D=JSON.parse($('data').textContent);

/* الوسائط: اسم ملف في مجلد media، أو كائن مرفوع {a:رقم الملف, v:1 للفيديو, p:رقم صورة الغلاف} */
const blob=i=>/^[\w-]+$/.test(i||'')?(typeof Cloud==='undefined'?'/_blob/':Cloud.files)+i:'';
function med(x){if(typeof x==='string'){const v=x.endsWith('.mp4');return{v,src:'media/'+esc(x),pic:'media/'+esc(v?x.replace('.mp4','.jpg'):x)}}return{v:!!x?.v,src:x?.d||blob(x?.a),pic:x?.v?blob(x.p):x?.d||blob(x?.a)}}
const pic=m=>m&&m.length?med(m[0]).pic:'';
const has=k=>D.items.filter(e=>e.k.includes(k)),of=a=>D.items.filter(e=>e.ax.includes(a)),axis=i=>D.axes.find(a=>a.id===i);
const auto=v=>({'auto:all':D.items.length,'auto:gave':has('gave').length,'auto:took':has('took').length,'auto:card':has('card').length,'auto:certs':D.certs.length,'auto:wall':D.wall.length}[v]??v);
const morph=f=>document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(f):f();
if(self!==top)document.documentElement.classList.add('framed');

/* توزيع البطاقات العريضة حتى تكتمل صفوف الشبكة مهما كان العدد */
const wides=n=>{const w=(4-n%4)%4;return n<2?[]:n===2?[0,1]:n===5?[0,1,2]:[0,5,6].slice(0,w)};
const thumb=(e,cls)=>{const p=pic(e.m);return p?`<img loading="lazy" class="${cls||''}" src="${p}" alt="">`:''};

const VIEW={
numbers:s=>`<section id="numbers"><div class="wrap"><h2>${esc(s.title)}</h2><div class="nums" style="--n:${Math.max(2,D.nums.length)}">${D.nums.map(n=>`<div><b style="color:${color(n.c)}">${esc(auto(n.v))}</b>${esc(n.t)}</div>`).join('')}</div></div></section>`,
cv:s=>`<section id="cv" class="lilac"><div class="wrap"><h2>${esc(s.title)}</h2><div class="cv"><p class="lead">${br(D.cv.lead)}</p>${D.cv.groups.map(g=>`<div><h3>${esc(g.t)}</h3><ul>${g.l.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>`,
axes:s=>{const l=D.axes;return`<section id="axes"><div class="wrap"><h2>${esc(s.title)}</h2><div class="tin"><div class="pans" id="pans" style="--n:${l.length>6?Math.ceil(l.length/2):l.length}" role="tablist" aria-label="${esc(s.title)}">${l.map((a,n)=>`<button class="pan" role="tab" id="p-${esc(a.id)}" aria-controls="m-${esc(a.id)}" aria-selected="${!n}" data-ax="${esc(a.id)}" style="--c:${color(a.c)}"><span>${esc(a.t)}</span><b>${of(a.id).length} <small>شواهد</small></b></button>`).join('')}</div><div>${l.map((a,n)=>`<div class="mix" role="tabpanel" id="m-${esc(a.id)}" aria-labelledby="p-${esc(a.id)}" style="--c:${color(a.c)}" ${n?'hidden':''}><h3>${esc(a.t)}</h3><div>${of(a.id).map(e=>`<button data-open="${esc(e.id)}">${thumb(e)}<span>${esc(e.t)}<small>${esc(e.d)}</small></span></button>`).join('')||'لم تُضف شواهد بعد.'}</div></div>`).join('')}</div></div></div></section>`},
init:s=>{const C=has('card'),w=wides(C.length);return`<section id="init"><div class="wrap"><h2>${esc(s.title)}</h2><div class="chips" id="chips"><button data-f="" aria-pressed="true">الكل (${C.length})</button>${D.axes.map(a=>[a,C.filter(e=>e.ax.includes(a.id)).length]).filter(x=>x[1]).map(([a,n])=>`<button data-f="${esc(a.id)}" aria-pressed="false" style="--c:${color(a.c)}">${esc(a.t)} (${n})</button>`).join('')}</div><div class="cards all" id="cards">${C.map((e,i)=>{const p=pic(e.m),v=p&&med(e.m[0]).v,id=esc(e.id);return`<article class="card${w.includes(i)?' wide':''}" data-k="${esc(e.ax.join(' '))}">${p||e.m.length?`<button class="ph ${v||(!p&&e.m.length)?'play':''}" data-open="${id}" aria-label="عرض ${esc(e.t)}">${p?`<img loading="lazy" src="${p}" alt="">`:''}</button>`:`<div class="ph no" style="--c:${color(axis(e.ax[0])?.c)}"></div>`}<h3><button data-open="${id}">${esc(e.t)}</button></h3><div class="date">${esc(e.d)}</div><p>${br(e.p)}</p><div class="tags">${e.ax.map(axis).filter(Boolean).map(a=>`<span style="--c:${color(a.c)}">${esc(a.t)}</span>`).join('')}</div></article>`}).join('')}</div></div></section>`},
dev:s=>`<section id="dev" class="teal"><div class="wrap"><h2>${esc(s.title)}</h2><div class="dev">${['gave','took'].map(k=>`<div><h3>${esc(D.site[k])}</h3><ul>${has(k).map(e=>`<li>${thumb(e)||'<span></span>'}<div><h4><button data-open="${esc(e.id)}">${esc(e.t)}</button></h4><div class="date">${esc(e.d)}</div><p>${br(e.p)}</p></div></li>`).join('')}</ul></div>`).join('')}</div></div></section>`,
certs:s=>`<section id="certs"><div class="wrap"><h2>${esc(s.title)}</h2><div class="certs">${D.certs.map((c,i)=>`<button data-cert="${i}"><span class="f">${pic(c.m)?`<img src="${pic(c.m)}" alt="${esc(c.t)}">`:''}</span><span><h3>${esc(c.t)}</h3>${br(c.p)}</span></button>`).join('')}</div></div></section>`,
wall:s=>`<section id="wall" class="dark"><div class="wrap bar"><h2>${esc(s.title)}</h2><div class="arr"><button data-slide="1" aria-label="السابق"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><button data-slide="-1" aria-label="التالي"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></div></div><div class="wall" id="wallBox" tabindex="0" role="region" aria-label="${esc(s.title)}">${D.wall.map((w,i)=>`<button data-pic="${i}"><img loading="lazy" src="${pic(w.m)}" alt="${esc(w.t)}"><span>${esc(w.t)}</span></button>`).join('')}</div></section>`,
qr:s=>{const u=D.site.url||(/^https?:$/.test(location.protocol)?location.origin+location.pathname:D.site.link);return`<section id="qr"><div class="wrap qr"><div><h2>${esc(s.title)}</h2><p>${br(D.site.qrP)}</p><p class="u">${esc(u)}</p><button class="btn" data-print>طباعة الملف</button></div><div id="qrBox">${qr(u)}</div></div></section>`},
free:(s,cls)=>`<section id="${esc(s.id)}" class="free ${cls}"><div class="wrap"><h2>${esc(s.title)}</h2>${s.p?`<p>${esc(s.p)}</p>`:''}<div class="pics">${(s.m||[]).map((m,i)=>{const x=med(m);return`<button data-free="${esc(s.id)}" data-i="${i}" class="${x.v?'play':''}" aria-label="عرض ${esc(s.title)} ${i+1}">${x.pic?`<img loading="lazy" src="${x.pic}" alt="">`:''}</button>`}).join('')}</div></div></section>`
};
let io;
function render(){
 const S=D.site,on=D.sections.filter(s=>s.on),count={axes:D.items.length+' شاهدًا',init:has('card').length+' فعالية',dev:has('gave').length+has('took').length+' مشاركات',certs:D.certs.length+' شهادات',wall:D.wall.length+' أعمال'};
 let last='';const body=on.map(s=>{if(VIEW[s.id]&&s.id!=='free'){last=s.id==='cv'?'lilac':'';return VIEW[s.id](s)}last=last?'':'lilac';return VIEW.free(s,last)}).join('');
 $('page').innerHTML=`<nav aria-label="أقسام الملف"><div class="wrap"><b>${esc(S.brand)}</b><ul id="menu">${on.map(s=>`<li><a href="#${esc(s.id)}">${esc(s.menu)}</a></li>`).join('')}</ul><button class="btn" data-print>طباعة الملف</button></div></nav>
<header class="cover" id="top"><div class="wrap top"><div class="say"><h1>${esc(S.h1)}</h1><strong>${esc(S.name)}</strong><p class="role">${br(S.role)}</p><p>${br(S.intro)}</p>${on.some(s=>s.id==='axes')?`<a class="btn" href="#axes">${esc(S.btn)}</a>`:''}</div>${pic(S.photo)?`<img src="${pic(S.photo)}" alt="${esc(S.name)}">`:''}</div>
<div class="toc"><div class="wrap"><ol aria-label="الفهرس">${on.map(s=>`<li><a href="#${esc(s.id)}">${esc(s.menu)}<small>${count[s.id]||''}</small></a></li>`).join('')}</ol></div></div></header>
<main>${body}</main>
<footer id="end"><div class="wrap"><div><h2>${esc(S.footT)}</h2><p>${br(S.foot)}</p></div><p>${/^https:\/\//.test(S.link)?`<a href="${esc(S.link)}" target="_blank" rel="noopener">${esc(S.linkT)}</a><br>`:''}${typeof Cloud==='undefined'?`<a class="adm" href="${esc(S.url)}#manage" target="_blank" rel="noopener">إدارة الملف</a>`:'<button class="adm" data-dash>إدارة الملف</button>'}</p></div></footer>`;
 io?.disconnect();io=new IntersectionObserver(x=>x.forEach(e=>{if(e.isIntersecting)document.querySelectorAll('#menu a').forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50%'});on.forEach(s=>$(s.id)&&io.observe($(s.id)));
}
const pick=k=>morph(()=>D.axes.forEach(a=>{$('p-'+a.id).ariaSelected=a.id===k;$('m-'+a.id).hidden=a.id!==k}));
const filter=k=>morph(()=>{document.querySelectorAll('#chips button').forEach(b=>b.ariaPressed=b.dataset.f===k);$('cards')?.classList.toggle('all',!k);document.querySelectorAll('.card').forEach(c=>c.hidden=!!k&&!c.dataset.k.split(' ').includes(k))});

const dlg=$('dlg');let list=[],at=0;
function show(l,i){if(!l.length)return;list=l;at=(i+l.length)%l.length;const x=l[at];$('dT').textContent=x.t;$('dD').textContent=x.d||'';$('dP').innerHTML=br(x.p||'');$('dM').innerHTML=(x.m||[]).map(f=>{const m=med(f);return m.v?`<video controls playsinline preload="metadata" ${m.pic?`poster="${m.pic}"`:''} src="${m.src}"></video>`:`<img src="${m.src}" alt="${esc(x.t)}">`}).join('');if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function cert(i){const c=D.certs[i],r=D.items.findIndex(e=>e.id===c.ref);if(r>=0)show(D.items,r);else show(D.certs,i)}
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
 if(b=q('[data-open]'))show(D.items,D.items.findIndex(x=>x.id===b.dataset.open));
 else if(b=q('[data-cert]'))cert(+b.dataset.cert);
 else if(b=q('[data-pic]'))show(D.wall,+b.dataset.pic);
 else if(b=q('[data-free]')){const s=D.sections.find(x=>x.id===b.dataset.free);show(s.m.map(m=>({t:s.title,m:[m]})),+b.dataset.i)}
 else if(b=q('[data-ax]'))pick(b.dataset.ax);
 else if(b=q('[data-f]'))filter(b.dataset.f);
 else if(b=q('[data-slide]'))$('wallBox').scrollBy({left:b.dataset.slide*innerWidth*.6,behavior:'smooth'});
 else if(q('[data-print]'))print();
 else if(q('[data-dash]'))openDash();
 else if(e.target===dlg)dlg.close()});
$('dX').onclick=()=>dlg.close();$('dN').onclick=()=>show(list,at+1);$('dB').onclick=()=>show(list,at-1);dlg.addEventListener('close',()=>$('dM').innerHTML='');
document.addEventListener('keydown',e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(!d)return;
 if(dlg.open){if(e.target.tagName!=='VIDEO')show(list,at+d)}
 else if(e.target.dataset?.ax){const n=D.axes.length,k=D.axes[(D.axes.findIndex(a=>a.id===e.target.dataset.ax)+d+n)%n].id;$('p-'+k).focus();pick(k)}});
addEventListener('beforeprint',()=>{$('cards')?.classList.remove('all');document.querySelectorAll('img').forEach(i=>i.loading='eager')});addEventListener('afterprint',()=>filter(''));

/* لوحة التحكم: خلف شاشة الدخول، وتُحمَّل عند الحاجة فقط. تعمل حيث يوجد cloud.js */
const add=(t,p)=>new Promise((ok,no)=>document.head.append(Object.assign(document.createElement(t),p,{onload:ok,onerror:no})));
let loaded;async function openDash(){
 if(!Cloud.on()&&!await Cloud.login())return;dashButton();
 loaded??=Promise.all([add('link',{rel:'stylesheet',href:'admin.css'}),add('script',{src:'shell.js'})]).then(()=>add('script',{src:'admin.js'}));
 try{const r=await Cloud.rights();await loaded;Dash.open(r)}catch(e){if(e?.code==='upstream_auth')return openDash();loaded=null;show([{t:'تعذّر فتح لوحة التحكم',p:'تحققي من الاتصال بالإنترنت، ثم أعيدي تحميل الصفحة وحاولي مرة أخرى.',m:[]}],0)}}
function dashButton(){const b=document.querySelector('.open-dash');if(!Cloud.on())return b?.remove();if(b)return;const n=Object.assign(document.createElement('button'),{className:'open-dash',textContent:'لوحة التحكم'});n.dataset.dash='';document.body.append(n)}

/* رمز QR: ترميز بايت، مستوى M، الإصدارات 1-10 */
function qr(text){
 const D=[...new TextEncoder().encode(text)],T=[[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27],[18,4,31],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44]],P=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
 let v=0,cap;for(;v<10;v++){const t=T[v];cap=t[1]*t[2]+(t[3]||0)*(t[4]||0);if(D.length+(v<9?2:3)<=cap)break}if(v>9)return'';
 let b='0100'+D.length.toString(2).padStart(v<9?8:16,'0')+D.map(x=>x.toString(2).padStart(8,'0')).join('');b+='0'.repeat(Math.min(4,cap*8-b.length));b+='0'.repeat((8-b.length%8)%8);
 const C=b.match(/.{8}/g).map(x=>parseInt(x,2));for(let i=0;C.length<cap;i++)C.push(i%2?17:236);
 const X=[],L=[];for(let i=0,x=1;i<255;i++){X[i]=x;L[x]=i;x*=2;if(x>255)x^=285}const mul=(a,c)=>a&&c?X[(L[a]+L[c])%255]:0;
 const n=T[v][0];let g=[1];for(let i=0;i<n;i++){const r=Array(g.length+1).fill(0);g.forEach((c,j)=>{r[j]^=c;r[j+1]^=mul(c,X[i])});g=r}
 const B=[],R=[];let o=0;for(let s=1;s<T[v].length;s+=2)for(let i=0;i<T[v][s];i++){const d=C.slice(o,o+=T[v][s+1]);B.push(d);const r=d.concat(Array(n).fill(0));for(let j=0;j<d.length;j++){const c=r[j];g.forEach((q,z)=>r[j+z]^=mul(q,c))}R.push(r.slice(d.length))}
 const out=[];for(let i=0;i<50;i++)B.forEach(d=>i<d.length&&out.push(d[i]));for(let i=0;i<n;i++)R.forEach(d=>out.push(d[i]));
 const N=21+4*v,M=Array.from({length:N},()=>Array(N).fill(null)),set=(y,x,c)=>{if(y>=0&&x>=0&&y<N&&x<N)M[y][x]=c?1:0};
 for(const[y,x]of[[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const q=Math.max(Math.abs(i-3),Math.abs(j-3));set(y+i,x+j,q!==2&&q<4)}
 const p=P[v];for(const y of p)for(const x of p)if(!((y===6&&(x===6||x===N-7))||(x===6&&y===N-7)))for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)set(y+i,x+j,Math.max(Math.abs(i),Math.abs(j))!==1);
 for(let i=8;i<N-8;i++){M[6][i]=M[i][6]=1-i%2}
 let f=0;let r=f;for(let i=0;i<10;i++)r=(r<<1)^((r>>9)*1335);const F=((f<<10)|r)^21522,fb=i=>(F>>i)&1;
 for(let i=0;i<=5;i++)set(i,8,fb(i));set(7,8,fb(6));set(8,8,fb(7));set(8,7,fb(8));for(let i=9;i<15;i++)set(8,14-i,fb(i));for(let i=0;i<8;i++)set(8,N-1-i,fb(i));for(let i=8;i<15;i++)set(N-15+i,8,fb(i));set(N-8,8,1);
 if(v>=6){let q=v+1;for(let i=0;i<12;i++)q=(q<<1)^((q>>11)*7973);const V=((v+1)<<12)|q;for(let i=0;i<18;i++){const c=(V>>i)&1,a=N-11+i%3,e=Math.floor(i/3);set(e,a,c);set(a,e,c)}}
 let k=0,up=true;for(let x=N-1;x>0;x-=2){if(x===6)x--;for(let i=0;i<N;i++){const y=up?N-1-i:i;for(const c of[x,x-1])if(M[y][c]===null){const bit=k<out.length*8?(out[k>>3]>>(7-k%8))&1:0;k++;M[y][c]=bit^((y+c)%2===0?1:0)}}up=!up}
 let s='';M.forEach((row,y)=>row.forEach((c,x)=>{if(c)s+=`M${x+4} ${y+4}h1v1h-1z`}));return`<svg viewBox="0 0 ${N+8} ${N+8}" role="img" aria-label="رمز QR" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${N+8}v${N+8}H0z"/><path fill="#241038" d="${s}"/></svg>`}
if(typeof Cloud==='undefined')render();
else Cloud.start().then(()=>{dashButton();let back;try{back=sessionStorage.getItem('dash')}catch{}const ask=location.hash==='#manage';if(ask)history.replaceState(null,'',location.pathname+location.search);if((back&&Cloud.on())||ask)openDash()});
