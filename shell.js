/* يبني ملف index.html كاملًا من بيانات الملف. تستخدمه نسخة الطباعة، والمزامنة اليومية (مع رقم النسخة rev) */
function pageHTML(D,rev){
 const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),title=e(D.site.h1+' | '+D.site.name),desc=e(D.site.role.replace(/\n/g,'، '));
 return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="claude:search" content="ملف إنجاز معلمة: سيرة ذاتية وعناصر أداء مع شواهدها ومبادرات وورش وشهادات وجدار أعمال فنية ورمز QR، مع لوحة تحكم لصاحبة الملف لإضافة المحتوى وتعديله. صفحة عربية بألوان بنفسجية، تشبه البورتفوليو أو الملف المهني. Teacher portfolio.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${title}، ${desc}">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@400..700&family=IBM+Plex+Sans+Arabic:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
</head>
<body>
<div id="page"></div>
<dialog id="dlg" aria-labelledby="dT"><header><h3 id="dT"></h3><button id="dB">السابق</button><button id="dN">التالي</button><button id="dX">إغلاق</button></header><div class="bd"><div class="date" id="dD"></div><p id="dP"></p><div class="md" id="dM"></div></div></dialog>
<!-- محتوى الملف كله هنا. يُعدَّل من لوحة التحكم -->
<script type="application/json" id="data"${rev?` data-rev="${+rev}"`:''}>${JSON.stringify(D).replace(/</g,'\\u003c')}</script>
${rev?'<script src="cloud.js"></script>\n':''}<script src="site.js"></script>
</body>
</html>
`}
if(typeof module!=='undefined')module.exports=pageHTML;
