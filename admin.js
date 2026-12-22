/* لوحة التحكم: تعدّل نسخة مسودة من بيانات الملف، ثم تنشرها داخل الصفحة نفسها */
const Dash=(()=>{
const KEY='portfolio-draft',copy=x=>JSON.parse(JSON.stringify(x)),J=JSON.stringify,PUB=J(D),uid=p=>p+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
let R,draft=copy(D),last=PUB,hist=[],tab='items',opened=null,busy=0,note='';
const store=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}},sess=(k,v)=>{try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}},read=(s,k)=>{try{return s().getItem(k)}catch{return null}};
const h=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){const v=p[a];if(a==='css')e.style.cssText=v;else if(a.startsWith('on'))e[a]=v;else if(a in e&&typeof v!=='string'||a==='value'||a==='className'||a==='type')e[a]=v;else e.setAttribute(a,v)}e.append(...k.flat().filter(x=>x!=null));return e};
const I={up:'M12 19V5M6 11l6-6 6 6',down:'M12 5v14M6 13l6 6 6-6',edit:'M4 20h4L19 9l-4-4L4 16z',del:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'};
const ic=(n,label,onclick,x={})=>{const b=h('button',{type:'button',className:'ic '+n,'aria-label':label,title:label,onclick,...x});b.innerHTML=`<svg viewBox="0 0 24 24"><path d="${I[n]}"/></svg>`;return b};
const dirty=()=>J(draft)!==PUB;

const el=h('dialog',{id:'dash','aria-label':'لوحة التحكم'}),st=h('div',{className:'st',role:'status'}),nav=h('div',{className:'tabs',role:'navigation','aria-label':'أقسام اللوحة'}),ed=h('div',{className:'ed'});
const bU=h('button',{type:'button',className:'b',onclick:undo},'تراجع'),bV=h('button',{type:'button',className:'b',onclick:preview},'معاينة'),bP=h('button',{type:'button',className:'b go',onclick:publish},'نشر التعديلات'),bX=h('button',{type:'button',className:'b',onclick:close},'إغلاق');
el.append(h('div',{className:'bar1'},h('h2',{},'لوحة التحكم'),st,bU,bV,bP,bX),nav,ed);document.body.append(el);
el.addEventListener('cancel',e=>{e.preventDefault();close()});

function status(){const d=dirty();st.textContent=note||(busy?'جارٍ الرفع…':d?'لديك تعديلات محفوظة على هذا الجهاز ولم تُنشر بعد.':'كل التعديلات منشورة.');bU.disabled=!hist.length||!!busy;bP.disabled=!d||!!busy;bV.disabled=!!busy}
/* تُستدعى بعد كل تعديل مكتمل: تحفظ المسودة وتتيح التراجع */
function commit(redraw){const n=J(draft);if(n!==last){hist.push(last);if(hist.length>60)hist.shift();last=n;store(KEY,J({base:PUB,draft}));note=''}status();if(redraw)paint()}
function undo(){if(!hist.length)return;last=hist.pop();draft=JSON.parse(last);store(KEY,J({base:PUB,draft}));note='';paint()}
const live=()=>{note='';status()};

/* ===== حقول عامة ===== */
const text=(o,k,label,{area,hint,ph}={})=>h('label',{},label,hint?h('small',{},hint):null,h(area?'textarea':'input',{...(area?{}:{type:'text'}),value:o[k]??'',placeholder:ph||'',oninput:e=>{o[k]=e.target.value;live()},onchange:()=>commit()}));
const lines=(o,k,label,hint)=>h('label',{},label,h('small',{},hint),h('textarea',{value:o[k].join('\n'),oninput:e=>{o[k]=e.target.value.split('\n').map(s=>s.trim()).filter(Boolean);live()},onchange:()=>commit()}));
const checks=(o,k,label,opts)=>h('fieldset',{},h('legend',{},label),h('div',{className:'ck'},opts.map(([v,t])=>h('label',{},h('input',{type:'checkbox',checked:o[k].includes(v),onchange:e=>{o[k]=opts.map(x=>x[0]).filter(x=>x===v?e.target.checked:o[k].includes(x));commit()}}),t))));
const COL=[['#0c7681','فيروزي'],['#c22a5e','وردي'],['#c4481b','برتقالي'],['#2a5bc0','أزرق'],['#8a6200','ذهبي داكن'],['#6d3cb8','بنفسجي'],['#43207a','بنفسجي غامق'],['#2f6f3a','أخضر'],['#8c2f2f','عنابي'],['#4a4458','رمادي']];
const swatch=o=>h('fieldset',{},h('legend',{},'اللون'),h('div',{className:'sw'},COL.map(([c,n])=>h('button',{type:'button',css:'--c:'+c,'aria-label':n,title:n,'aria-pressed':String(o.c===c),onclick:()=>{o.c=c;commit(true)}}))));

/* ===== الصور والفيديو ===== */
const canvasBlob=(src,w,hh,max)=>new Promise((ok,no)=>{const s=Math.min(1,max/Math.max(w,hh)),c=h('canvas');c.width=Math.round(w*s);c.height=Math.round(hh*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(Error('img')),'image/jpeg',.86)});
async function shrink(f){const u=URL.createObjectURL(f);try{const i=new Image;i.src=u;await i.decode();return await canvasBlob(i,i.naturalWidth,i.naturalHeight,1800)}finally{URL.revokeObjectURL(u)}}
async function poster(f){const u=URL.createObjectURL(f),v=h('video',{muted:true,playsInline:true,preload:'auto'});try{return await Promise.race([new Promise((ok,no)=>{v.onerror=()=>no(Error('v'));v.onloadeddata=()=>{v.currentTime=Math.min(1,(v.duration||2)/3)};v.onseeked=()=>canvasBlob(v,v.videoWidth,v.videoHeight,1200).then(ok,no);v.src=u}),new Promise((_,no)=>setTimeout(no,12000,Error('t')))])}catch{return null}finally{URL.revokeObjectURL(u)}}
const MB=32*1048576,why=e=>({too_large:'حجم الملف أكبر من 32 ميجابايت.',unsupported_type:'نوع الملف غير مدعوم. '+(e?.message||''),quota_or_state:'مساحة التخزين ممتلئة أو غير متاحة الآن.',rate_limited:'طلبات كثيرة متتابعة. انتظري دقيقة ثم أعيدي المحاولة.',upstream_auth:'انتهت جلسة الدخول. أعيدي تحميل الصفحة وسجّلي الدخول، وتعديلاتك محفوظة.'}[e?.code]||'تعذّر الرفع. تحققي من الاتصال ثم أعيدي المحاولة.');
async function put(f){
 if(!R.assets)throw{msg:'الرفع غير متاح لهذا الحساب.'};
 if(f.type.startsWith('video/')||/\.(mp4|webm|mov)$/i.test(f.name)){
  if(!/^video\/(mp4|webm)$/.test(f.type))throw{msg:'صيغة الفيديو غير مدعومة. أرسليه لنفسك في واتساب ثم احفظيه وارفعيه، فيتحول إلى MP4.'};
  if(f.size>MB)throw{msg:'الفيديو أكبر من 32 ميجابايت. قصّيه أو أرسليه لنفسك في واتساب ليصغر حجمه.'};
  const p=await poster(f),a=await R.assets.upload(f,{type:f.type});let pid='';if(p)try{pid=(await R.assets.upload(p,{type:'image/jpeg'})).id}catch{}
  return{a:a.id,v:1,p:pid}}
 let b;try{b=await shrink(f)}catch{throw{msg:'تعذّرت قراءة الصورة. استخدمي JPG أو PNG.'}}
 return{a:(await R.assets.upload(b,{type:'image/jpeg'})).id}}
function media(o,k,label,{one,video=true}={}){
 const box=h('div',{className:'mds'}),err=h('div',{className:'err',role:'alert',hidden:true});
 const draw=()=>{const l=o[k];box.replaceChildren(...l.map((m,i)=>{const x=med(m);return h('div',{className:'md1'},x.pic?h('img',{src:x.pic,alt:'ملف '+(i+1)}):h('div',{className:'vid'},'فيديو'),h('div',{},i?ic('up','تقديم',()=>{l.splice(i-1,0,l.splice(i,1)[0]);commit();draw()}):h('span'),ic('del','إزالة',()=>{l.splice(i,1);commit();draw()})))}),h('label',{className:'drop'},h('span',{},one&&l.length?'تغيير الصورة':video?'إضافة صور أو فيديو':'إضافة صورة'),h('input',{type:'file',multiple:!one,accept:video?'image/*,video/mp4,video/webm,video/quicktime':'image/*',onchange:e=>go([...e.target.files])})))};
 async function go(fs){if(!fs.length||busy)return;err.hidden=true;const bad=[],sp=box.querySelector('.drop span');busy++;status();
  for(const [i,f] of fs.entries()){sp.textContent=`جارٍ رفع ${i+1} من ${fs.length}…`;try{const m=await put(f);if(one)o[k]=[m];else o[k].push(m)}catch(e){bad.push(`${f.name}: ${e.msg||why(e)}`)}}
  busy--;commit();draw();if(bad.length){err.textContent=bad.join('\n');err.hidden=false}}
 draw();return h('fieldset',{},h('legend',{},label),err,box)}

/* ===== قائمة عناصر: إضافة وتعديل وحذف وترتيب ===== */
function listed(arr,{name,sub,img,form,make,add,top,can=()=>true,max,find}){
 const wrap=h('div'),rows=h('div');let q='';
 const mv=(i,d)=>{arr.splice(i+d,0,arr.splice(i,1)[0]);commit(true)};
 const draw=()=>rows.replaceChildren(...arr.map((o,i)=>{if(q&&!(name(o)+' '+(sub?.(o)||'')).includes(q))return null;const is=opened===o,p=img?.(o);
  const del=ic('del','حذف',()=>{if(del.classList.contains('sure')){arr.splice(i,1);opened=null;commit(true)}else{del.classList.add('sure');del.textContent='تأكيد الحذف';setTimeout(()=>{if(del.isConnected&&del.classList.contains('sure')&&document.activeElement!==del)paint()},6000)}});
  return h('div',{className:'row'},h('div',{className:'hd'},img?p?h('img',{src:p,alt:''}):h('i'):null,h('button',{type:'button',className:'nm','aria-expanded':String(is),onclick:()=>toggle(o)},name(o)||'بلا عنوان',sub?h('small',{},sub(o)):null),ic('edit','تعديل '+name(o),()=>toggle(o)),ic('up','تحريك لأعلى',()=>mv(i,-1),{disabled:!i||!!q}),ic('down','تحريك لأسفل',()=>mv(i,1),{disabled:i===arr.length-1||!!q}),can(o)?del:null),is?h('div',{className:'in'},form(o)):null)}).filter(Boolean));
 const toggle=o=>{opened=opened===o?null:o;draw()};
 if(make&&!(max&&arr.length>=max))wrap.append(h('button',{type:'button',className:'add',onclick:()=>{const o=make();top?arr.unshift(o):arr.push(o);opened=o;q='';commit(true);const f=ed.querySelector('.in input,.in textarea');f?.focus();f?.scrollIntoView({block:'center'})}},add));
 if(find)wrap.append(h('label',{},'بحث',h('input',{type:'text',placeholder:'اكتبي جزءًا من العنوان أو التاريخ',oninput:e=>{q=e.target.value.trim();draw()}})));
 draw();wrap.append(rows);return wrap}

const LOC=[['card','المبادرات والفعاليات'],['gave','التطوير المهني: ورش قدّمتها'],['took','التطوير المهني: شاركت فيها']];
const axName=i=>draft.axes.find(a=>a.id===i)?.t;
const TABS={
items:['الإنجازات والشواهد','أضيفي إنجازًا جديدًا، ثم حددي أين يظهر في الملف وتحت أي عنصر أداء.',()=>[listed(draft.items,{top:true,find:true,add:'إضافة إنجاز جديد',name:o=>o.t,sub:o=>[o.d,...LOC.filter(l=>o.k.includes(l[0])).map(l=>l[1])].filter(Boolean).join('، '),img:o=>pic(o.m),make:()=>({id:uid('i'),t:'',d:'',p:'',m:[],ax:[],k:['card']}),
 form:o=>[text(o,'t','العنوان',{ph:'مثال: ورشة الخط العربي'}),text(o,'d','التاريخ',{ph:'مثال: 12 يناير 2027'}),text(o,'p','الوصف',{area:1}),media(o,'m','الصور والفيديو (الأول هو صورة الغلاف)'),checks(o,'k','يظهر في',LOC),checks(o,'ax','عناصر الأداء',draft.axes.map(a=>[a.id,a.t]))]})]],
certs:['الشهادات والتكريم','تظهر الشهادات بهذا الترتيب.',()=>[listed(draft.certs,{top:true,add:'إضافة شهادة',name:o=>o.t,sub:o=>o.p,img:o=>pic(o.m),make:()=>({t:'',p:'',m:[]}),form:o=>[text(o,'t','اسم الشهادة'),text(o,'p','الجهة والتاريخ',{area:1}),media(o,'m','صورة الشهادة',{one:1,video:false})]})]],
wall:['جدار المعرض','لوحات وأعمال فنية تُعرض بالتمرير الأفقي.',()=>[listed(draft.wall,{top:true,add:'إضافة عمل فني',name:o=>o.t,img:o=>pic(o.m),make:()=>({t:'',m:[]}),form:o=>[text(o,'t','عنوان العمل'),media(o,'m','صورة العمل',{one:1,video:false})]})]],
site:['الغلاف والتذييل','البيانات التي تظهر في أول الملف وآخره.',()=>{const s=draft.site;return[media(s,'photo','صورة الغلاف',{one:1,video:false}),text(s,'name','الاسم'),text(s,'brand','الاسم المختصر في الشريط العلوي'),text(s,'h1','عنوان الملف'),text(s,'role','الوظيفة والمدرسة والعام الدراسي',{area:1}),text(s,'intro','نبذة الغلاف',{area:1}),text(s,'btn','نص زر الغلاف'),text(s,'footT','عنوان التذييل'),text(s,'foot','نص التذييل',{area:1}),text(s,'linkT','اسم الرابط الخارجي'),text(s,'link','الرابط الخارجي',{hint:'يبدأ بـ https://'}),text(s,'qrP','النص المجاور لرمز QR',{area:1})]}],
cv:['السيرة الذاتية','النبذة ومجموعات البيانات تحتها.',()=>[text(draft.cv,'lead','النبذة',{area:1}),listed(draft.cv.groups,{add:'إضافة مجموعة',name:o=>o.t,sub:o=>o.l.join('، '),make:()=>({t:'',l:[]}),form:o=>[text(o,'t','عنوان المجموعة',{ph:'مثال: الدورات واللغات'}),lines(o,'l','البنود','كل بند في سطر')]})]],
axes:['عناصر الأداء','لكل عنصر لون يظهر على شواهده. تُربط الشواهد بالعناصر من صفحة «الإنجازات والشواهد».',()=>[listed(draft.axes,{max:12,add:'إضافة عنصر أداء',name:o=>o.t,sub:o=>'الشواهد: '+draft.items.filter(e=>e.ax.includes(o.id)).length,make:()=>({id:uid('a'),t:'',c:COL[draft.axes.length%COL.length][0]}),form:o=>[text(o,'t','اسم العنصر'),swatch(o)]})]],
nums:['الأرقام','العدد التلقائي يتغير وحده كلما أضفتِ إنجازًا أو شهادة.',()=>[listed(draft.nums,{max:6,add:'إضافة رقم',name:o=>o.t,sub:o=>String(o.v).startsWith('auto:')?'عدد تلقائي':'الرقم: '+o.v,make:()=>({v:'1',t:'',c:COL[0][0]}),
 form:o=>{const A=String(o.v).startsWith('auto:');return[h('label',{},'طريقة العد',h('select',{onchange:e=>{o.v=e.target.value||'1';commit(true)}},[['','رقم أكتبه بنفسي'],['auto:all','كل الشواهد'],['auto:card','المبادرات والفعاليات'],['auto:gave','الورش التي قدّمتها'],['auto:took','المشاركات الخارجية'],['auto:certs','الشهادات'],['auto:wall','أعمال جدار المعرض']].map(([v,t])=>h('option',{value:v,selected:A?o.v===v:!v},t)))),A?null:text(o,'v','الرقم'),text(o,'t','الوصف تحت الرقم'),swatch(o)].filter(Boolean)}})]],
sections:['أقسام الملف','غيّري ترتيب الأقسام وعناوينها، أو أخفي قسمًا، أو أضيفي قسمًا جديدًا بنص وصور.',()=>[listed(draft.sections,{add:'إضافة قسم جديد',can:o=>o.free,name:o=>o.title,sub:o=>(o.on?'ظاهر':'مخفي')+(o.free?'، قسم مضاف':''),make:()=>({id:uid('s'),free:1,menu:'',title:'',on:true,p:'',m:[]}),
 form:o=>[text(o,'title','عنوان القسم'),text(o,'menu','الاسم في القائمة والفهرس'),h('div',{className:'ck',css:'margin-bottom:18px'},h('label',{},h('input',{type:'checkbox',checked:o.on,onchange:e=>{o.on=e.target.checked;commit(true)}}),'إظهار القسم في الملف')),...(o.id==='dev'?[text(draft.site,'gave','عنوان العمود الأول'),text(draft.site,'took','عنوان العمود الثاني')]:[]),...(o.free?[text(o,'p','النص',{area:1}),media(o,'m','الصور والفيديو')]:[])]})]]
};
function paint(){const y=ed.scrollTop;if(opened){const all=[draft.items,draft.certs,draft.wall,draft.cv.groups,draft.axes,draft.nums,draft.sections];if(!all.some(a=>a.includes(opened)))opened=null}
 nav.replaceChildren(...Object.entries(TABS).filter(([k])=>k!=='print'||R.downloads).map(([k,t])=>h('button',{type:'button','aria-current':String(k===tab),onclick:e=>{tab=k;opened=null;paint();ed.scrollTop=0;nav.querySelector('[aria-current=true]').scrollIntoView({block:'nearest',inline:'center'})}},t[0])));
 ed.replaceChildren(h('h3',{},TABS[tab][0]),h('p',{className:'hint'},TABS[tab][1]),...TABS[tab][2]());ed.scrollTop=y;status()}

/* نسخة للطباعة: ملف HTML واحد يحمل الصور داخله، يُفتح في المتصفح ويُطبع أو يُحفظ PDF */
const dataURL=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);const b=await r.blob();return new Promise((ok,no)=>{const f=new FileReader;f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)})};
async function printable(){const d=JSON.parse(PUB),memo={},inl=async m=>{const p=med(m).pic;return p?{d:memo[p]??=await dataURL(p)}:null},all=async o=>{o.m=(await Promise.all((o.m||[]).slice(0,o.id&&!o.free?1:99).map(inl))).filter(Boolean)};
 d.site.photo=(await Promise.all(d.site.photo.map(inl))).filter(Boolean);await Promise.all([...d.items,...d.certs,...d.wall,...d.sections].map(all));
 const[css,js]=await Promise.all(['site.css','site.js'].map(f=>fetch(f).then(r=>r.text())));
 return pageHTML(d).replace('<link rel="stylesheet" href="site.css">',()=>`<style>${css}</style>`).replace('<script src="site.js"></script>',()=>`<script>${js}</script>`)}
TABS.print=['نسخة للطباعة','ملف واحد بآخر محتوى منشور. نزّليه، ثم افتحيه في المتصفح واضغطي «طباعة الملف» لطباعته أو حفظه PDF.',()=>{const m=h('p',{role:'status'}),b=h('button',{type:'button',className:'add',onclick:async()=>{b.disabled=true;m.textContent='جارٍ تجهيز الملف…';try{const t=await printable();await R.downloads.save({filename:'ملف الإنجاز للطباعة.html',data:new Blob([t],{type:'text/html'})});m.textContent='جُهّز الملف وبدأ تنزيله.'}catch(e){m.textContent='لم يكتمل التنزيل. أعيدي المحاولة.';console.warn('print copy',e?.code||e)}b.disabled=false}},'تنزيل نسخة الطباعة');return[b,m]}];
TABS.help=['مساعدة','خطوات العمل على الملف.',()=>{const m=h('p',{role:'status',css:'white-space:pre-line'}),b=h('button',{type:'button',className:'add',onclick:async()=>{b.disabled=true;const out=[];const one=async(n,f)=>{m.textContent=[...out,'جارٍ فحص '+n+'…'].join('\n');let r;try{const x=await put(await f()),ids=[x.a,x.p].filter(Boolean);try{await dataURL(blob(x.a));r='يعمل'}catch{r='رُفع الملف ولم يظهر بعد'}for(const i of ids)await R.assets.delete(i).catch(()=>{})}catch(e){r=e.msg||why(e);console.warn('check',e?.code||e)}out.push(`${n}: ${r}`)};
 const c=h('canvas',{width:60,height:60});c.getContext('2d').fillRect(9,9,30,30);await one('رفع الصور',()=>new Promise(r=>c.toBlob(x=>r(new File([x],'t.png',{type:'image/png'})))));
 await one('رفع الفيديو',async()=>{const r=await fetch('media/live-drawing.mp4');return new File([await r.blob()],'t.mp4',{type:'video/mp4'})});
 m.textContent=out.join('\n')+'\nحُذفت ملفات الفحص، ولم يتغير شيء في الملف.';b.disabled=false}},'فحص الرفع');
 return[h('div',{className:'steps'},['لإضافة إنجاز: افتحي «الإنجازات والشواهد»، ثم «إضافة إنجاز جديد»، واكتبي بياناته وارفعي صوره.','تُحفظ تعديلاتك على هذا الجهاز أثناء العمل، ولا يراها الزوار قبل الضغط على «نشر التعديلات».','«معاينة» تعرض الملف بعد التعديل قبل نشره، و«تراجع» يعيد آخر خطوة.','تُصغَّر الصور تلقائيًا. أقصى حجم للفيديو 32 ميجابايت، بصيغة MP4.','لإخفاء قسم كامل دون حذفه: افتحي «أقسام الملف» وألغي «إظهار القسم في الملف».','رابط الملف ورمز QR لا يتغيران بعد النشر، ويعرضان آخر ما نشرتِه.'].map(t=>h('p',{},t))),h('p',{className:'hint'},'للتأكد من أن رفع الصور والفيديو يعمل:'),b,m]}];
TABS.account=['الحساب وكلمة المرور','غيّري كلمة المرور متى شئتِ. بعد تغييرها تُغلق الجلسات المفتوحة على الأجهزة الأخرى.',()=>{
 const m=h('p',{role:'status',className:'pwm'}),F=(l,ac,hint)=>{const i=h('input',{type:'password',dir:'ltr',autocomplete:ac});return[i,h('label',{},l,hint?h('small',{},hint):null,i)]};
 const[a,la]=F('كلمة المرور الحالية','current-password'),[b,lb]=F('كلمة المرور الجديدة','new-password','8 خانات على الأقل. اخلطي حروفًا وأرقامًا، ولا تستخدمي رقم هاتفك.'),[c,lc]=F('تأكيد كلمة المرور الجديدة','new-password'),go=h('button',{type:'submit',className:'add'},'تغيير كلمة المرور');
 const say=(t,bad)=>{m.textContent=t;m.classList.toggle('no',!!bad)};
 const f=h('form',{onsubmit:async e=>{e.preventDefault();if(go.disabled)return;
  if(!a.value)return say('اكتبي كلمة المرور الحالية.',1),a.focus();if([...b.value].length<8)return say('كلمة المرور الجديدة أقصر من 8 خانات.',1),b.focus();if(b.value!==c.value)return say('كلمتا المرور الجديدتان غير متطابقتين.',1),c.focus();if(a.value===b.value)return say('اختاري كلمة مرور مختلفة عن الحالية.',1),b.focus();
  go.disabled=true;say('جارٍ التغيير…');try{await R.account.password(a.value,b.value);a.value=b.value=c.value='';say('تم تغيير كلمة المرور. استخدمي الكلمة الجديدة من الآن.')}
  catch(x){say({wrong_password:'كلمة المرور الحالية غير صحيحة.',same_password:'اختاري كلمة مرور مختلفة عن الحالية.',weak_password:'كلمة المرور ضعيفة. اختاري كلمة أطول.',offline:'لا يوجد اتصال بالخادم. أعيدي المحاولة.'}[x?.code]||(/rate/.test(x?.code)?'محاولات كثيرة. انتظري بضع دقائق ثم أعيدي المحاولة.':'لم تتغير كلمة المرور. أعيدي المحاولة.'),1)}go.disabled=false}},h('input',{type:'text',autocomplete:'username',value:R.account.name(),hidden:true}),la,lb,lc,m,go);
 return[h('p',{css:'margin-bottom:18px'},'اسم المستخدم: ',h('b',{dir:'ltr'},R.account.name())),f,h('button',{type:'button',className:'add out',onclick:async()=>{await R.account.logout();sess('dash',null);location.reload()}},'تسجيل الخروج')]}];
/* ===== معاينة ونشر ===== */
let bar;function site(d){D=d;render()}
function preview(){clean();el.close();site(copy(draft));scrollTo(0,0);bar=h('div',{className:'pv'},'معاينة قبل النشر، ولا يراها الزوار.',h('button',{type:'button',onclick:()=>{bar.remove();bar=null;site(JSON.parse(PUB));show1()}},'العودة إلى اللوحة'));document.body.append(bar)}
const show1=()=>{paint();if(!el.open)el.showModal()};
function clean(){for(const s of draft.sections)if(s.free&&!s.menu)s.menu=s.title;const ids=draft.axes.map(a=>a.id);for(const e of draft.items)e.ax=e.ax.filter(a=>ids.includes(a))}
function problem(){const c=(l,f,t,m)=>{const o=l.find(f);if(o){tab=t;opened=o;return m}};return c(draft.items,o=>!o.t.trim(),'items','اكتبي عنوان الإنجاز قبل النشر.')||c(draft.certs,o=>!o.t.trim()||!o.m.length,'certs','أكملي اسم الشهادة وصورتها قبل النشر.')||c(draft.wall,o=>!o.m.length,'wall','أضيفي صورة العمل الفني قبل النشر.')||c(draft.axes,o=>!o.t.trim(),'axes','اكتبي اسم عنصر الأداء قبل النشر.')||c(draft.sections,o=>!o.title.trim(),'sections','اكتبي عنوان القسم قبل النشر.')}
async function publish(){if(busy||!dirty())return;const p=problem();if(p){note=p;paint();return}clean();busy++;note='جارٍ النشر…';status();store(KEY,J({base:PUB,draft}));sess('dash',J({tab,ok:J(draft)}));
 try{await R.save(draft);note='تم النشر. يُعاد تحميل الصفحة…'}
 catch(e){sess('dash',null);if(e?.code==='upstream_auth'){busy--;note='انتهت جلسة الدخول، ومسودتك محفوظة. سجّلي الدخول لإكمال النشر.';status();if(await Cloud.login())return publish();return}
  if(e?.code==='conflict')setTimeout(()=>location.reload(),4000);note={conflict:'نُشرت نسخة أحدث من جهاز آخر. مسودتك محفوظة، وستُحمَّل النسخة الأحدث الآن.',not_writer:'هذا الحساب لا يملك صلاحية النشر.',offline:'لا يوجد اتصال بالخادم، ومسودتك محفوظة. أعيدي المحاولة.',too_large:'حجم المحتوى أكبر من المسموح.',rate_limited:'نشر متكرر خلال وقت قصير. انتظري دقيقة ثم أعيدي المحاولة.'}[e?.code]||'لم يكتمل النشر، ومسودتك محفوظة. أعيدي المحاولة.'}
 busy--;status()}
function close(){sess('dash',null);el.close()}
return{open(r){R=r;if(bar)return;const b=read(()=>sessionStorage,'dash');sess('dash',null);
 if(b)try{const x=JSON.parse(b);tab=TABS[x.tab]?x.tab:tab;if(x.ok===PUB){store(KEY,null);note='تم النشر، والتعديلات ظاهرة للزوار الآن.'}}catch{}
 else if(!hist.length&&!dirty())try{const x=JSON.parse(read(()=>localStorage,KEY));if(x&&J(x.draft)!==PUB){hist=[PUB];draft=x.draft;last=J(draft);note=x.base===PUB?'استُعيدت مسودتك غير المنشورة.':'استُعيدت مسودة أقدم من النسخة المنشورة. راجعيها قبل النشر، أو اضغطي «تراجع» لتجاهلها.'}}catch{}
 show1()}}
})();
