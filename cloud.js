/* الربط بالخادم: قراءة المحتوى المنشور للجميع، وتسجيل الدخول والرفع والنشر لصاحبة الملف.
   المفتاح أدناه عام بطبيعته ولا يمنح إلا القراءة. صلاحية التعديل تفحصها قاعدة البيانات نفسها */
const Cloud=(()=>{
const U='https://wunhpchkkxlduclfcpch.supabase.co',K='sb_publishable_lMwwg3qS-Y8t9M01Dl4UNg_s2hljMJn',MAIL='@roqaya-portfolio.invalid',KEY='portfolio-session';
let ses=null,rev=+document.getElementById('data').dataset.rev||0,fresh=false,ready,renewing;
try{ses=JSON.parse(sessionStorage.getItem(KEY))}catch{}
const keep=s=>{ses=s&&{at:s.access_token,rt:s.refresh_token,exp:Date.now()+s.expires_in*1000,user:s.user?.user_metadata?.username||ses?.user||''};try{ses?sessionStorage.setItem(KEY,JSON.stringify(ses)):sessionStorage.removeItem(KEY)}catch{}};
const norm=s=>s.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632);

async function api(path,{method='POST',body,type='application/json',token,headers={},ms=20000}={}){
 const c=new AbortController,t=setTimeout(()=>c.abort(),ms);let r,j;
 try{r=await fetch(U+path,{method,cache:'no-store',signal:c.signal,headers:{apikey:K,...(token?{authorization:'Bearer '+token}:{}),...(body!=null?{'content-type':type}:{}),...headers},body:body==null?undefined:type==='application/json'?JSON.stringify(body):body});j=await r.json().catch(()=>null)}
 catch{throw{code:'offline'}}finally{clearTimeout(t)}
 if(r.ok)return j;
 const s=+j?.statusCode||r.status,m=j?.message||j?.msg||'';
 throw{code:['conflict','not_writer','too_large'].includes(m)?m:j?.error_code||(s===413?'too_large':s===415?'unsupported_type':s===429?'rate_limited':s===401||s===403?'upstream_auth':'upstream_error'),message:m}}
const grant=(kind,body)=>api('/auth/v1/token?grant_type='+kind,{body});
/* يجدد الجلسة قبل انتهائها */
async function token(){if(!ses)throw{code:'upstream_auth'};if(ses.exp-Date.now()>60000)return ses.at;
 try{await(renewing??=grant('refresh_token',{refresh_token:ses.rt}).then(keep).finally(()=>renewing=null))}catch(e){if(e.code==='offline'||e.code==='upstream_error')throw e;keep(null);throw{code:'upstream_auth'}}return ses.at}

const enter=(user,pass)=>grant('password',{email:user.trim().toLowerCase()+MAIL,password:norm(pass)});
const latest=async()=>{const j=await api('/rest/v1/portfolio?select=rev,data&id=eq.1',{method:'GET',ms:9000});if(!j?.[0]?.data?.site)throw{code:'upstream_error'};return j[0]};

/* أول عرض: ينتظر آخر محتوى لحظة قصيرة، وإلا يعرض النسخة المحفوظة في الصفحة ثم يحدّثها */
async function start(){
 let shown=false;const paint=()=>{document.title=D.site.h1+' | '+D.site.name;render();if(!shown&&location.hash.length>1)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();shown=true};
 ready=latest().then(x=>{const n=x.rev!==rev;fresh=true;rev=x.rev;if(n)D=x.data;if(n&&shown)paint()},()=>{});
 await Promise.race([ready,new Promise(r=>setTimeout(r,700))]);if(!shown)paint()}

/* نافذة الدخول */
let box;function login(){return new Promise(done=>{
 box?.remove();box=document.createElement('dialog');box.id='login';box.setAttribute('aria-labelledby','lgT');
 box.innerHTML=`<form novalidate><h3 id="lgT">الدخول إلى لوحة التحكم</h3><label>اسم المستخدم<input name="u" type="text" dir="ltr" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label>كلمة المرور<input name="p" type="password" dir="ltr" autocomplete="current-password"></label><label class="see"><input type="checkbox" name="s">إظهار كلمة المرور</label><p class="bad" role="alert"></p><div class="go2"><button type="submit" class="btn">دخول</button><button type="button" class="no">إلغاء</button></div></form>`;
 document.body.append(box);const f=box.querySelector('form'),bad=f.querySelector('.bad'),go=f.querySelector('.btn');let ok=false;
 f.s.onchange=()=>f.p.type=f.s.checked?'text':'password';f.querySelector('.no').onclick=()=>box.close();
 box.addEventListener('close',()=>{f.p.value='';box.remove();done(ok)});
 f.onsubmit=async e=>{e.preventDefault();if(go.disabled)return;bad.textContent='';
  if(!f.u.value.trim()||!f.p.value){bad.textContent='اكتبي اسم المستخدم وكلمة المرور.';(f.u.value.trim()?f.p:f.u).focus();return}
  go.disabled=true;go.textContent='جارٍ التحقق…';
  try{keep(await enter(f.u.value,f.p.value));ok=true;box.close()}
  catch(x){bad.textContent=x.code==='offline'?'تعذّر الاتصال بالخادم. تحققي من الإنترنت ثم أعيدي المحاولة.':/rate/.test(x.code)?'محاولات كثيرة. انتظري بضع دقائق ثم أعيدي المحاولة.':x.code==='upstream_error'?'الخادم لا يستجيب الآن. أعيدي المحاولة بعد قليل.':'اسم المستخدم أو كلمة المرور غير صحيحة.';f.p.select()}
  go.disabled=false;go.textContent='دخول'};
 box.showModal();f.u.focus()})}

async function password(old,next){
 const u=ses?.user||'';keep(await enter(u,old).catch(e=>{throw e.code==='invalid_credentials'?{code:'wrong_password'}:e}));
 await api('/auth/v1/user',{method:'PUT',body:{password:norm(next)},token:ses.at});
 await api('/auth/v1/logout?scope=others',{token:ses.at}).catch(()=>{})}
async function logout(){try{await api('/auth/v1/logout?scope=local',{token:ses.at})}catch{}keep(null)}

const id=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
const R={edit:true,
 assets:{upload:async(b,{type})=>{const n=id();await api('/storage/v1/object/media/'+n,{body:b,type,token:await token(),headers:{'cache-control':'max-age=31536000'},ms:300000});return{id:n}},
  delete:async n=>api('/storage/v1/object/media/'+n,{method:'DELETE',token:await token()})},
 save:async d=>{await api('/rest/v1/rpc/publish_portfolio',{body:{new_data:d,base_rev:rev},token:await token()});location.reload()},
 downloads:{save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}},
 account:{name:()=>ses?.user||'',password,logout}};
return{start,login,on:()=>!!ses,files:U+'/storage/v1/object/public/media/',rights:async()=>{await ready;if(!fresh)throw{code:'offline'};try{await api('/auth/v1/user',{method:'GET',token:await token()})}catch(e){if(e.code!=='offline'&&e.code!=='upstream_error'){keep(null);throw{code:'upstream_auth'}}throw e}return R}}
})();
