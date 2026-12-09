import {mkdir,readFile,writeFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {toolPages} from '../src/models/tool-pages.js';
import {catalog as allCatalog} from '../src/models/catalog-meta.js';
import {librarySections,sectionFor,displayTitle,isPublicModel} from '../src/models/library.js';
const catalog=allCatalog.filter(m=>isPublicModel(m.id));
import {renderTechnicalPreviews} from './render-technical-previews.mjs';
import {generateIcons} from './pwa-icons.mjs';
await generateIcons();
import {renderRefreshedPreviews} from './render-refreshed-previews.mjs';
await renderTechnicalPreviews();
await renderRefreshedPreviews();
const root='dist',origin='https://meshmakery.com',esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),urls=[origin+'/'];
const css=':root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#11151b;color:#ecf0f6;font-family:system-ui,sans-serif;line-height:1.7}main{max-width:1050px;padding:30px 20px;margin:auto}nav{display:flex;flex-wrap:wrap;align-items:center;gap:16px;margin-bottom:30px}a{color:#f3aa79;text-decoration:none}a:hover{text-decoration:underline}h1{font-size:clamp(25px,4vw,42px);line-height:1.35;margin:15px 0}h2{font-size:20px}p{color:#b7c1ce}img{max-width:100%;height:auto;border-radius:13px;background:#252b33}.hero{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center}.cta{display:inline-block;background:#f18e55;color:#14171b;font-weight:bold;padding:10px 20px;border-radius:8px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:20px 0}.tile{display:block;background:#1c222b;border:1px solid #384252;border-radius:12px;padding:12px}.tile img{width:100%;aspect-ratio:4/3;object-fit:cover}.tile strong{display:block;color:#e7eef5}.tile small{display:block;color:#b7c1ce;font-size:12px}footer{border-top:1px solid #384252;padding-top:22px;color:#a5b0be;margin-top:35px} @media(max-width:650px){.hero{grid-template-columns:1fr}.cards{grid-template-columns:repeat(2,minmax(0,1fr))}}';
const pathFor=(lang,type,id)=> (lang==='en'?'en/':'')+type+'/'+id+'/';
const rootRelative=path=>'../'.repeat(path.split('/').filter(Boolean).length);
function head({lang,title,description,path,image,alternate,type='website'}){
 const canonical=origin+'/'+path,alternateUrl=origin+'/'+alternate,other=lang==='ar'?'en':'ar';
 return '<!doctype html><html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#11151b"><title>'+esc(title)+' | MeshMakery</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+canonical+'"><link rel="alternate" hreflang="'+lang+'" href="'+canonical+'"><link rel="alternate" hreflang="'+other+'" href="'+alternateUrl+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+canonical+'"><meta property="og:site_name" content="MeshMakery"><meta property="og:type" content="'+type+'"><meta property="og:locale" content="'+(lang==='ar'?'ar_SA':'en_US')+'"><meta property="og:image" content="'+origin+'/'+image+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(description)+'"><meta name="twitter:image" content="'+origin+'/'+image+'"><link rel="icon" href="'+rootRelative(path)+'favicon.svg"><style>'+css+'</style></head>';
}
const title=(m,l)=>displayTitle(m,l),desc=(m,l)=>m[l==='ar'?'descAr':'descEn'];
const tile=(m,l,r)=>'<a class="tile" href="'+r+pathFor(l,'models',m.id)+'"><img src="'+r+m.thumbnail+'" alt="'+esc(title(m,l))+'" loading="lazy" decoding="async"><strong>'+esc(title(m,l))+'</strong><small>'+esc(desc(m,l))+'</small></a>';
async function page(path,content){await mkdir(join(root,path),{recursive:true});await writeFile(join(root,path,'index.html'),content);urls.push(origin+'/'+path);}
for(const lang of ['ar','en']){
 const ar=lang==='ar',other=ar?'en':'ar',t=(a,b)=>ar?a:b;
 const hub=pathFor(lang,'tools','').replace(/\/\/$/,'/'),hubAlt=pathFor(other,'tools','').replace(/\/\/$/,'/'),hubR=rootRelative(hub);
 await page(hub,head({lang,title:t('أدوات الطباعة ثلاثية الأبعاد','3D print tools'),description:t('أدوات تجهيز وتعديل ومعايرة مجسمات الطباعة','Prepare, edit and calibrate 3D printing models'),path:hub,image:'previews/thumbnails/calligraphy_name.png',alternate:hubAlt})+'<body><main><nav><a href="'+hubR+'#/">MeshMakery</a><a href="'+hubR+hubAlt+'">'+t('English','العربية')+'</a></nav><h1>'+t('أدوات الطباعة ثلاثية الأبعاد','3D print tools')+'</h1><div class="cards">'+toolPages.map(x=>'<a class="tile" href="'+hubR+pathFor(lang,'tools',x.id)+'"><strong>'+esc(x[lang])+'</strong><small>'+esc(x[ar?'descAr':'descEn'])+'</small></a>').join('')+'</div></main></body></html>');
 for(const x of toolPages){const path=pathFor(lang,'tools',x.id),r=rootRelative(path),alternate=pathFor(other,'tools',x.id),description=x[ar?'descAr':'descEn'];await page(path,head({lang,title:x[lang],description,path,image:'previews/thumbnails/calligraphy_name.png',alternate})+'<body><main><nav><a href="'+r+'#/">MeshMakery</a><a href="'+r+hub+'">'+t('أدوات الطباعة','Print tools')+'</a><a href="'+r+alternate+'">'+t('English','العربية')+'</a></nav><h1>'+esc(x[lang])+'</h1><p>'+esc(description)+'</p><ol>'+x[ar?'stepsAr':'stepsEn'].map(v=>'<li>'+esc(v)+'</li>').join('')+'</ol><p>'+t('الملفات غير مقطعة إلى طبقات؛ تحقق من إعدادات الطباعة في السلايسر.','Files are unsliced; verify printing settings in your slicer.')+'</p><a class="cta" href="'+r+'?tool='+x.id+'#/tools" onclick="try{localStorage.setItem(\'formforge-lang\',\''+lang+'\')}catch{}">'+t('افتح الأداة','Open tool')+'</a></main></body></html>');}
 for(const m of catalog){
  const path=pathFor(lang,'models',m.id),r=rootRelative(path),folder=sectionFor(m.id),alternate=pathFor(other,'models',m.id),related=catalog.filter(x=>x.id!==m.id&&sectionFor(x.id)?.id===folder?.id).slice(0,6);
  const name=title(m,lang),description=desc(m,lang),json=JSON.stringify({'@context':'https://schema.org','@type':'CreativeWork',name,description,inLanguage:lang,url:origin+'/'+path,image:origin+'/'+m.thumbnail,isAccessibleForFree:true,isPartOf:{'@type':'WebSite',name:'MeshMakery',url:origin}}).replaceAll('<','\\u003c');
  await page(path,head({lang,title:name,description,path,image:m.thumbnail,alternate})+'<body><main><nav><a href="'+r+'#/" aria-label="MeshMakery">MeshMakery</a>'+(folder?'<a href="'+r+pathFor(lang,'categories',folder.id)+'">'+esc(folder[lang])+'</a>':'')+'<a href="'+r+alternate+'">'+t('English','العربية')+'</a></nav><section class="hero"><img src="'+r+m.thumbnail+'" alt="'+esc(name)+'" fetchpriority="high"><div><h1>'+esc(name)+'</h1><p>'+esc(description)+'</p><p>'+t('خصص المقاسات والتفاصيل، وعاين المجسم قبل تنزيل ملفات الطباعة.','Customize dimensions and details, preview the model, and download print files.')+'</p><a class="cta" href="'+r+'#/model/'+m.id+'" onclick="try{localStorage.setItem(\'formforge-lang\',\''+lang+'\')}catch{}">'+t('خصص التصميم','Customize model')+'</a></div></section>'+(related.length?'<h2>'+t('نماذج من نفس التصنيف','More in this category')+'</h2><div class="cards">'+related.map(x=>tile(x,lang,r)).join('')+'</div>':'')+'<footer><a href="'+r+'#/tools">'+t('أدوات الطباعة ثلاثية الأبعاد','3D print tools')+'</a> · <a href="'+r+'#/" >'+t('مكتبة النماذج','Model library')+'</a></footer><script type="application/ld+json">'+json+'</script></main></body></html>');
 }
 for(const folder of librarySections){
  const list=catalog.filter(m=>sectionFor(m.id)?.id===folder.id);if(!list.length)continue;const path=pathFor(lang,'categories',folder.id),alternate=pathFor(other,'categories',folder.id),r=rootRelative(path),cover=catalog.find(m=>m.id===folder.cover)||list[0];
  await page(path,head({lang,title:folder[lang],description:folder[ar?'descAr':'descEn'],path,image:cover.thumbnail,alternate})+'<body><main><nav><a href="'+r+'#/">MeshMakery</a><a href="'+r+alternate+'">'+t('English','العربية')+'</a></nav><h1>'+esc(folder[lang])+'</h1><p>'+esc(folder[ar?'descAr':'descEn'])+'</p><div class="cards">'+list.map(m=>tile(m,lang,r)).join('')+'</div><footer><a href="'+r+'#/tools">'+t('أدوات الطباعة','Print tools')+'</a> · <a href="'+r+'#/">'+t('مكتبة النماذج','Model library')+'</a></footer></main></body></html>');
 }
}
await writeFile(join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>');
await writeFile(join(root,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
let index=await readFile(join(root,'index.html'),'utf8');
index=index.replace('</body>','<noscript><main style="max-width:900px;margin:auto;padding:30px;color:#e7eaf0"><h1>مكتبة النماذج ثلاثية الأبعاد | 3D Model Library</h1><p>Browse customizable printable models by category.</p><ul>'+librarySections.map(s=>'<li><a href="./categories/'+s.id+'/">'+esc(s.ar)+'</a> · <a href="./en/categories/'+s.id+'/">'+esc(s.en)+'</a></li>').join('')+'</ul><p><a href="./tools/">أدوات الطباعة</a> · <a href="./en/tools/">3D print tools</a></p></main></noscript></body>');
await writeFile(join(root,'index.html'),index);
// Keep the old worker URL as a one-time retirement script so existing
// browsers can update and release the stale offline cache automatically.
const workerSource=await readFile('scripts/service-worker.txt','utf8');
await writeFile(join(root,'sw.js'),workerSource);
const version=createHash('sha256').update(index).update(workerSource).digest('hex').slice(0,12);
await writeFile(join(root,'version.json'),JSON.stringify({version,commit:process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA||null,offline:false,printerPicker:true,bedDimensions:true})+'\n');
console.log('Generated '+(urls.length-1)+' localized model/category pages; offline mode disabled.');
