import JSZip from 'jszip';
import {printCost,money} from './workshop-calculators.js';
const nn=n=>Number.isFinite(+n)?Math.max(0,+n):0;
export const newMaterial=()=>({name:'PLA',grams:0,spoolPrice:70,spoolGrams:1000,waste:0});
export const newJob=()=>({name:'',copies:1,hours:0,extras:0,materials:[newMaterial()]});
export function jobCost(jobs,operating={}){
 const lines=jobs.map(j=>{
  const count=Math.max(1,Math.floor(nn(j.copies))),materials=j.materials.map(m=>({...m,...printCost({...m,copies:1})})),filament=materials.reduce((a,m)=>a+m.filament,0),weight=materials.reduce((a,m)=>a+m.weight,0);
  const run=printCost({...operating,grams:0,hours:j.hours,extras:j.extras,copies:count}),unit=filament+run.unit,total=unit*count;
  return {name:j.name,count,materials,filament:filament*count,weight:weight*count,hours:nn(j.hours)*count,electricity:run.electricity*count,machine:run.machine*count,other:run.other*count,kwh:run.kwh*count,unit,total,quote:total*(1+nn(operating.markup)/100)};
 });
 const sum=k=>lines.reduce((s,l)=>s+l[k],0),subtotal=sum('quote'),tax=subtotal*nn(operating.tax)/100;
 return {lines,total:sum('total'),subtotal,tax,quote:subtotal+tax,filament:sum('filament'),electricity:sum('electricity'),machine:sum('machine'),other:sum('other'),weight:sum('weight'),hours:sum('hours'),kwh:sum('kwh')};
}
export function durationSeconds(value){
 const s=String(value).trim();if(/^\d+(?:\.\d+)?$/.test(s))return +s;
 if(/^\d+:\d{2}:\d{2}$/.test(s)){const [h,m,sec]=s.split(':').map(Number);return h*3600+m*60+sec;}
 const re=/(\d+(?:\.\d+)?)\s*(d(?:ays?)?|h(?:ours?)?|m(?:in(?:utes?)?)?|s(?:ec(?:onds?)?)?)\b/gi;let n=0,count=0;for(const m of s.matchAll(re)){n+=+m[1]*({d:86400,h:3600,m:60,s:1}[m[2][0].toLowerCase()]);count++;}return count?n:null;
}
const values=s=>{const parts=s.split(/[,;]/).map(x=>x.trim());if(parts.some(x=>!x||!/^\d+(?:\.\d+)?$/.test(x)))throw Error('invalid-estimates');return parts.map(Number);};
export function parseGcodeEstimate(text,{density=1.24,diameter=1.75}={}){
 const lines=String(text).split(/\r?\n/),meta=new Map();
 for(const raw of lines){const m=raw.match(/^\s*;\s*([^=:]+?)\s*[:=]\s*(.+?)\s*$/);if(m)meta.set(m[1].trim().toLowerCase(),m[2].trim());}
 const time=meta.get('estimated printing time (normal mode)')||meta.get('total estimated time')||meta.get('estimated printing time')||meta.get('time');
 const seconds=time==null?null:durationSeconds(time);
 let weights=[],converted=false,materialWeights=meta.get('filament used [g]')||meta.get('filament used [gram]')||meta.get('filament weight [g]'),totalWeight=meta.get('total filament used [g]')||meta.get('total filament weight [g]');
 if(materialWeights)weights=values(materialWeights);
 else if(totalWeight)weights=values(totalWeight);
 else {
  const mm=meta.get('filament used [mm]'),m=meta.get('filament used');
  if(mm||m){const lengths=mm?values(mm).map(x=>x/1000):m.split(',').map(x=>x.trim().match(/^(\d+(?:\.\d+)?)\s*m$/i)).filter(Boolean).map(x=>+x[1]);if(lengths.length&&density>0&&diameter>0){weights=lengths.map(x=>x*Math.PI*(diameter/2)**2*density);converted=true;}}
 }
 if(seconds===null||!Number.isFinite(seconds)||seconds<=0||!weights.length||weights.reduce((s,v)=>s+v,0)<=0)throw Error('missing-estimates');
 if(weights.length>32||weights.some(x=>x>10000000)||seconds>360000000)throw Error('invalid-estimates');
 return {hours:seconds/3600,weights,converted};
}
function attributes(s){return Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(m=>[m[1],m[2]]));}
export function parseSliceInfo(text,{density=1.24,diameter=1.75}={}){
 const plates=[];
 for(const p of String(text).matchAll(/<plate(?:\s[^>]*)?>([\s\S]*?)<\/plate>/gi)){
  const meta=Object.fromEntries([...p[1].matchAll(/<metadata\s+([^>]*?)\/?\s*>/gi)].map(m=>attributes(m[1])).map(a=>[a.key,a.value])),seconds=durationSeconds(meta.prediction||meta.print_time||'');
  const weights=[];let converted=false;
  for(const m of p[1].matchAll(/<filament\s+([^>]*?)\/?\s*>/gi)){
   const a=attributes(m[1]);if(a.used_g!==undefined&&Number.isFinite(+a.used_g)&&+a.used_g>=0)weights.push(+a.used_g);
   else if(a.used_m!==undefined&&Number.isFinite(+a.used_m)&&+a.used_m>=0){weights.push(+a.used_m*Math.PI*(diameter/2)**2*density);converted=true;}
  }
  if(seconds>0&&weights.length&&weights.reduce((s,x)=>s+x,0)>0)plates.push({hours:seconds/3600,weights,converted});
  else throw Error('missing-estimates');
 }
 if(!plates.length)throw Error('missing-estimates');
 return plates;
}
export async function slicerEstimates(file,opts={}){
 if(!file||file.size>100*1024*1024)throw Error('slicer-size');
 if(/\.3mf$/i.test(file.name)){
  const zip=await JSZip.loadAsync(await file.arrayBuffer()),meta=zip.file('Metadata/slice_info.config');
  if(meta&&meta._data?.uncompressedSize<2*1024*1024){try{return parseSliceInfo(await meta.async('string'),opts)}catch{}}
  const entries=Object.values(zip.files).filter(e=>!e.dir&&/\.gcode$/i.test(e.name)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(!entries.length||entries.length>36||entries.reduce((s,e)=>s+(e._data?.uncompressedSize||0),0)>100*1024*1024)throw Error('missing-estimates');
  return Promise.all(entries.map(async e=>parseGcodeEstimate(await e.async('string'),opts)));
 }
 if(!/\.(gcode|gco|g)$/i.test(file.name))throw Error('slicer-type');
 const cap=4*1024*1024,contents=file.size<=cap*2?await file.text():await file.slice(0,cap).text()+'\n'+await file.slice(-cap).text();
 return [parseGcodeEstimate(contents,opts)];
}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function quoteDocument({customer='',project='',notes='',currency='SAR',lang='en',jobs,operating,issued=new Date()}){
 const ar=lang==='ar',t=(a,b)=>ar?a:b,c=jobCost(jobs,operating),m=x=>esc(money(x,currency));
 return '<!doctype html><html lang="'+lang+'" dir="'+(ar?'rtl':'ltr')+'"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+t('عرض سعر','Quotation')+'</title><style>body{font:16px system-ui;max-width:800px;margin:40px auto;padding:24px;color:#182231}h1{font-size:30px}table{border-collapse:collapse;width:100%;margin:24px 0}td,th{padding:12px;border-bottom:1px solid #ddd;text-align:start}tfoot td{font-weight:bold}small{color:#555}button{padding:10px 16px}@media print{button{display:none}body{margin:0}}</style><h1>'+t('عرض سعر الطباعة ثلاثية الأبعاد','3D printing quotation')+'</h1><p>'+t('العميل','Customer')+': '+esc(customer)+'</p><p>'+t('المشروع','Project')+': '+esc(project)+'</p><small>'+esc(issued.toLocaleDateString(lang))+' · '+esc(currency)+'</small><table><thead><tr><th>'+t('القطعة','Item')+'</th><th>'+t('العدد','Qty')+'</th><th>'+t('سعر الوحدة','Unit price')+'</th><th>'+t('الإجمالي','Total')+'</th></tr></thead><tbody>'+c.lines.map((l,i)=>'<tr><td>'+esc(l.name||t('قطعة','Item')+' '+(i+1))+'</td><td>'+l.count+'</td><td>'+m(l.quote/l.count)+'</td><td>'+m(l.quote)+'</td></tr>').join('')+'</tbody><tfoot><tr><td colspan="3">'+t('المجموع قبل الضريبة','Subtotal')+'</td><td>'+m(c.subtotal)+'</td></tr><tr><td colspan="3">'+t('ضريبة / رسوم','Tax / fees')+' ('+nn(operating.tax)+'%)</td><td>'+m(c.tax)+'</td></tr><tr><td colspan="3">'+t('الإجمالي','Total')+'</td><td>'+m(c.quote)+'</td></tr></tfoot></table><p style="white-space:pre-wrap">'+esc(notes)+'</p><button onclick="window.print()">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></html>';
}
