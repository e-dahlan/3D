// Stable binary cut paths identify pieces even when a different seam is edited.
import {bounds} from './three-mf.js';
export const pieceIds=(groups,path)=>groups.flatMap((g,i)=>g.some(m=>!m.joiner&&m.piecePath?.startsWith(path))?[i+1]:[]);
export function assemblySteps(result){
 return [...result.jointDetails].reverse().map(s=>({...s,lower:pieceIds(result.groups,s.path+'.0'),upper:pieceIds(result.groups,s.path+'.1'),pinBeds:result.groups.flatMap((g,i)=>g.some(m=>m.joiner&&m.seamPath===s.path)?[i+1]:[])}));
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const palette=['#db8a54','#67a4d6','#81bf9e','#d5bf73','#ab93d8','#d99cac','#a9b7c6'];
// Isometric bounding-box diagram, not a misleading rendered model. Piece
// labels and cut tree map to the numbered STL beds, including separate pins.
export function assemblyDiagram(result){
 const pieces=result.groups.flatMap((g,i)=>g.some(m=>!m.joiner)?[{n:i+1,b:bounds(g),color:palette[i%palette.length]}]:[]);
 if(!pieces.length)return '';
 const p=(x,y,z)=>[x-y*.55,-z+(x+y)*.27],pts=pieces.flatMap(({b})=>[b.min[0],b.max[0]].flatMap(x=>[b.min[1],b.max[1]].flatMap(y=>[b.min[2],b.max[2]].map(z=>p(x,y,z))))),lo=[0,1].map(k=>Math.min(...pts.map(v=>v[k]))),hi=[0,1].map(k=>Math.max(...pts.map(v=>v[k]))),f=Math.min(480/Math.max(1,hi[0]-lo[0]),260/Math.max(1,hi[1]-lo[1]));
 const to=(v)=>[(v[0]-(lo[0]+hi[0])/2)*f+260,(v[1]-(lo[1]+hi[1])/2)*f+150];
 const poly=(arr,c,opacity)=>'<polygon points="'+arr.map(v=>to(p(...v)).map(n=>n.toFixed(1)).join(',')).join(' ')+'" fill="'+c+'" fill-opacity="'+opacity+'" stroke="#edf2f7" stroke-width="1"/>';
 const body=pieces.sort((a,b)=>a.b.min[0]+a.b.min[1]-b.b.min[0]-b.b.min[1]).map(({n,b,color})=>{
  const [[x,y,z],[X,Y,Z]]=[b.min,b.max],c=to(p((x+X)/2,(y+Y)/2,Z));
  return poly([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],color,.78)+poly([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],color,.48)+poly([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],color,.9)+'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="13" fill="#1d2837" stroke="white"/><text x="'+c[0]+'" y="'+(c[1]+4)+'" text-anchor="middle" font-family="sans-serif" font-size="12" fill="white">'+n+'</text>';
 }).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" width="520" height="300"><rect width="520" height="300" fill="#17212e" rx="10"/>'+body+'</svg>';
}
export function assemblyGuide(result,lang='en',name='model'){
 const ar=lang==='ar',steps=assemblySteps(result),label=ar?'سرير':'Bed';
 const rows=steps.map(s=>'<tr><td>'+s.step+'</td><td>'+s.lower.map(n=>label+' '+n).join(', ')+'</td><td>'+s.upper.map(n=>label+' '+n).join(', ')+'</td><td>'+s.joints.map(j=>esc(j.type+' '+j.w+' × '+j.h+' × '+(2*j.depth-.36).toFixed(2)+' mm')).join('<br>')+'</td><td>'+s.pinBeds.join(', ')+(s.mount!=='separate'?' · '+esc(s.mount):'')+'</td><td>'+(s.marked?'✓':'—')+'</td></tr>').join('');
 return '<!doctype html><html lang="'+lang+'" dir="'+(ar?'rtl':'ltr')+'"><meta charset="utf-8"><title>'+esc(name)+'</title><style>body{font:16px system-ui;max-width:900px;margin:24px auto;padding:0 18px}svg{max-width:100%;height:auto}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border:1px solid #aaa;padding:8px;text-align:start}th{background:#eef2f6}</style><h1>'+esc(ar?'دليل التركيب':'Assembly guide')+' — '+esc(name)+'</h1><p>'+esc(ar?'المخطط يوضح حدود القطع التقريبية بأرقام ملفات STL. اتبع الصفوف بالترتيب؛ جرّب الوصلات قبل اللصق. عند وجود حفر، يشير الخط الواحد للطرف A والخطان للطرف B.':'Schematic bounds show the numbered STL beds. Follow the rows in order; dry-fit before bonding. Engraved seam numbers use one dash for side A and two for side B.')+'</p>'+assemblyDiagram(result)+'<table><thead><tr>'+ (ar?['القطع','الطرف A','الطرف B','الوصلات ومقاساتها','سرير الوصلات','حفر رقم القطع']:['Seam','Side A','Side B','Joint sizes','Pin beds','Seam mark']).map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></html>';
}
