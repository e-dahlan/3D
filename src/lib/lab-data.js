// All model geometry is built locally. Data inputs are sanitized and bounded
// before appearing in a SCAD literal. No source code is accepted from the UI.
import {encodeQR} from './qr.js';
import {bidiRuns} from './arabic.js';
import {illusionLayout,normalizeIllusionName} from './illusion-symbols.js';
export {normalizeIllusionName} from './illusion-symbols.js';
export const LAB_IDS=['lab_cryptex','lab_shadow','lab_family','lab_heritage','lab_rose','lab_voice','lab_maze','lab_map','lab_sweep','lab_illusion','lab_crazy'];
export const LAB_MECHANICAL=new Set(['lab_cryptex','lab_shadow','lab_family','lab_rose','lab_maze']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clean=s=>String(s||'').normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,65);
const hash=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;};
function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function normalizeSecret(value){
 const v=String(value??'').normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\s]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660))).toUpperCase();
 return Array.from(v).filter(c=>/[\u0621-\u064aA-Z0-9]/.test(c)).slice(0,6).join('');
}
export function wheelLetters(word){
 const chars=Array.from(normalizeSecret(word));
 if(chars.length<3)throw Error('Choose a secret of 3–6 letters or digits / اختر كلمة من ٣ إلى ٦ أحرف أو أرقام');
 return chars.map((ch,i)=>{
  const alphabet=/[A-Z]/.test(ch)?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':/[0-9]/.test(ch)?'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ':'ابتثجحخدذرزسشصضطظعغفقكلمنهويءؤئ';
  const options=Array.from(alphabet).filter(x=>x!==ch),r=rng(hash(ch+i));
  for(let j=options.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[options[j],options[k]]=[options[k],options[j]];}
  return [ch,...options.slice(0,11)];
 });
}
export function familyNodes(value){
 const lines=String(value||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,18);
 if(!lines.length)throw Error('Add at least one family member / أضف فردًا واحدًا على الأقل');
 const rows=lines.map(s=>{const [name,parent='']=s.split('|');return {name:clean(name),parent:clean(parent)};});
 const byName=new Map(rows.map((r,i)=>[r.name,i]));
 if(byName.size!==rows.length||rows.some(r=>!r.name))throw Error('Use unique names (add a surname if needed) / الأسماء يجب أن تكون فريدة');
 const nodes=rows.map(r=>[r.name,0,0,r.parent?byName.get(r.parent): -1]);
 if(nodes.some(n=>n[3]===undefined))throw Error('Parent name must appear in the list / اسم الأب أو الأم غير موجود في القائمة');
 const roots=nodes.map((n,i)=>n[3]===-1?i:-1).filter(i=>i>=0);if(roots.length!==1)throw Error('Use one root, without a parent / اختر اسمًا واحدًا أساسيًا دون والد');
 let next=0,seen=new Set();
 function place(i,depth){if(seen.has(i)||depth>7)throw Error('Invalid family relationship / تحقق من العلاقات');seen.add(i);const kids=nodes.map((n,j)=>n[3]===i?j:-1).filter(j=>j>=0);nodes[i][2]=depth;nodes[i][1]=kids.length?kids.map(k=>place(k,depth+1)).reduce((a,b)=>a+b,0)/kids.length:next++;return nodes[i][1];}
 place(roots[0],0);if(seen.size!==nodes.length)throw Error('All names must connect to the root / اربط كل الأسماء بالعائلة');
 // RTL sibling ordering. Keep exact integer/half positions for consistent spacing.
 for(const n of nodes)n[1]=Math.round(((next-1)/2-n[1])*1000)/1000;
 return nodes;
}
export const petalMessages=v=>Array.from({length:6},(_,i)=>clean(String(v||'').split('|')[i]||''));
export const demoAmplitudes=()=>Array.from({length:40},(_,i)=>Math.round((.08+.85*Math.abs(Math.sin(i*1.19)*Math.cos(i*.19)))*1000)/1000);
export function decodeAudioData(v){try{const a=typeof v==='string'?JSON.parse(v):v;if(Array.isArray(a)&&a.length>=8&&a.length<=64&&a.every(x=>Number.isFinite(x)&&x>=0&&x<=1))return a;}catch{}return null;}
export function audioAmplitudes(channels,count=40){
 if(!channels?.length||!channels[0]?.length)throw Error('No samples');
 const n=channels[0].length,peaks=[];
 for(let b=0;b<count;b++){let sum=0,k=0;const lo=Math.floor(b*n/count),hi=Math.max(lo+1,Math.floor((b+1)*n/count));const step=Math.max(1,Math.floor((hi-lo)/16000));
  for(let j=lo;j<Math.min(n,hi);j+=step){let peak=0;for(const channel of channels)peak=Math.max(peak,Math.abs(channel[j]||0));sum+=peak*peak;k++;}
  peaks.push(Math.sqrt(sum/Math.max(1,k)));
 }
 const max=Math.max(.00001,...peaks);return peaks.map(p=>Math.round(clamp(p/max,0,1)*1000)/1000);
}
export async function readAudioFile(file){
 if(!file||file.size>25*1024*1024)throw Error('Audio file maximum 25 MB');
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)throw Error('Audio decoding unavailable');
 const ctx=new Audio();try{const decoded=await ctx.decodeAudioData(await file.arrayBuffer());if(decoded.duration>300)throw Error('Maximum 5 minutes');return JSON.stringify(audioAmplitudes(Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i))));}finally{await ctx.close();}
}
export function mazeData(p){
 const count=clamp(Math.floor(Number(p.maze_difficulty)||4),2,6),random=rng(hash((p.label||'')+':'+p.maze_seed)),points=[[0,1.11],[0,1-1/(count+1)]],decoys=[];
 let a=0;
 for(let i=0;i<count;i++){
  const z=1-(i+1)/(count+1),nextZ=i===count-1?0:1-(i+2)/(count+1),dir=random()<.5?-1:1;
  const next=a+dir*(55+Math.floor(random()*65));
  points.push([next,z],[next,nextZ]);
  if(i>0&&i<count-1)decoys.push([[a,z],[a-dir*35,z]]);
  a=next;
 }
 return {points,decoys};
}
// Bounded vector footprints and normalized elevation data (0..1).
export function decodeMapData(v){
 try {const d=typeof v==='string'?JSON.parse(v):v,N=d?.elevations?.length;
  if(!Number.isInteger(N)||N<2||N>18||!d.elevations.every(row=>Array.isArray(row)&&row.length===N&&row.every(z=>Number.isFinite(z)&&z>=0&&z<=1)))return null;
  if(!Array.isArray(d.buildings)||d.buildings.length>140||!d.buildings.every(b=>Array.isArray(b)&&b.length===3&&Array.isArray(b[0])&&b[0].length>=3&&b[0].length<=32&&b[0].every(v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>=0&&n<=1))&&Number.isFinite(b[1])&&b[1]>=.6&&b[1]<=30&&Number.isFinite(b[2])&&b[2]>=0&&b[2]<=1))return null;
  return {elevations:d.elevations,buildings:d.buildings,source:clean(d.source),latitude:Number(d.latitude),longitude:Number(d.longitude),elevationAvailable:!!d.elevationAvailable};
 }catch{return null;}
}
export function demoMapData(){
 const N=8,elevations=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>Math.round((.04+.38*Math.exp(-((x-6)**2+(y-6)**2)/11)+.16*Math.exp(-((x-1)**2+(y-3)**2)/9))*1000)/1000));
 const buildings=[];for(let y=0;y<5;y++)for(let x=0;x<5;x++){if((x+y)%4===0)continue;const a=.07+x*.18,b=.07+y*.18,w=.085+((x*3+y)%3)*.013,h=.095;buildings.push([[[a,b],[a+w,b],[a+w,b+h],[a,b+h]],2+((x+y*3)%5)*.52,0]);}
 return {elevations,buildings,source:'demo',elevationAvailable:false};
}
export function mapDataWithTerrain(p){
 const d=decodeMapData(p.map_data)||demoMapData(),N=d.elevations.length;
 // Begin each building at the base of the tile, so every footprint is rooted in
 // the continuous terrain, rather than floating on a single sampled vertex.
 return {...d,buildings:d.buildings.map(([shape,h])=>[shape,h,elevationUnderFootprint(d.elevations,shape)])};
}
function elevationUnderFootprint(e,shape){const n=e.length,x=shape.reduce((s,p)=>s+p[0],0)/shape.length,y=shape.reduce((s,p)=>s+p[1],0)/shape.length;return e[clamp(Math.round(y*(n-1)),0,n-1)][clamp(Math.round(x*(n-1)),0,n-1)];}
// Split only at genuine joining breaks. Diacritics stay with their base
// glyph, and a connected Arabic cluster (including lam-alef) remains a unit.
const rightJoin=/[اأإآٱٲٳٵدذرزژوؤةىٷٶڑڈڍڏڎڏڑڒڕږۇۈۉۊۋۍۏ]/u;
export function shapedTextBlocks(value){
 const out=[];for(const [run,dir] of bidiRuns(clean(value)||'كيمو')){
  const blocks=[];for(const word of run.trim().split(/\s+/).filter(Boolean)){
   const clusters=Array.from(word.normalize('NFC').matchAll(/\P{M}\p{M}*|\p{M}+/gu),m=>m[0]);
   if(dir==='rtl'){
    let cluster='';for(const g of clusters){cluster+=g;if(rightJoin.test(g[0])){blocks.push(cluster);cluster='';}}
    if(cluster)blocks.push(cluster);
   }else blocks.push(...clusters);
  }
  if(dir==='rtl')blocks.reverse();
  out.push(...blocks.map(text=>({text,dir})));
 }
 return out.length?out:[{text:'كيمو',dir:'rtl'}];
}
function mergeBlock(blocks){return blocks.every(b=>b.dir==='rtl')?blocks.slice().reverse().map(b=>b.text).join(''):blocks.map(b=>b.text).join('');}
function balancedBlocks(blocks,n){return Array.from({length:n},(_,i)=>mergeBlock(blocks.slice(Math.floor(i*blocks.length/n),Math.floor((i+1)*blocks.length/n))));}
export function illusionPairs(p){return illusionLayout(p).pairs;}
export function decodeCrazyLayout(v){
 try{const d=typeof v==='string'?JSON.parse(v):v;if(d&&typeof d.label==='string'&&d.label.length<=65&&Array.isArray(d.items)&&d.items.length<=16&&d.items.every(x=>x===null||Array.isArray(x)&&(x.length===5||x.length===6)&&x.every(Number.isFinite)&&Math.abs(x[0])<=1&&Math.abs(x[1])<=1&&x[2]>=.45&&x[2]<=1.25&&x[3]>=.5&&x[3]<=1.5&&(x[4]===0||x[4]===1)&&Math.abs(x[5]??0)<=1))return d;}catch{}return null;
}
export function crazyBlocks(p){
 const value=clean(p.label)||'KIMO',blocks=shapedTextBlocks(value),parts=balancedBlocks(blocks,Math.min(16,blocks.length));
 const weights=parts.map(x=>Math.max(1,Array.from(x).filter(c=>!/\p{M}/u.test(c)).length));
 const total=weights.reduce((a,b)=>a+b,0),random=rng(hash(value+':'+p.crazy_seed)),layout=decodeCrazyLayout(p.crazy_layout);let start=-.5;
 const mode=p.crazy_style||'wave';
 return parts.map((x,i)=>{const fraction=weights[i]/total,center=start+fraction/2;start+=fraction;const item=layout?.label===value?layout.items[i]:null;
 const dy=mode==='step'?(i%3-1)*.19:mode==='play'?(random()-.5)*.65:Math.sin(i*1.52)*.24;
 const angle=mode==='step'?(i%2?-.3:.3):mode==='play'?(random()-.5)*1.8:Math.cos(i*1.52)*.5;
 return [x,center,item?.[0]??dy,fraction,item?.[1]??angle,item?.[4]??0,item?.[2]??(mode==='play'?.9+random()*.22:1),item?.[3]??(.92+.28*(i%3)/2),item?.[5]??0];});
}
export function derivedLabData(source,p){
 let code='',strings=[];
 if(source.includes('wheel_letters=')){const wheels=wheelLetters(p.secret_word);strings=wheels.flat();const a=String(p.wheel_turns||'').split(',').map(Number);const steps=wheels.map((_,i)=>a.length===wheels.length&&Number.isFinite(a[i])?((Math.trunc(a[i])%12)+12)%12:i%3+1);code='wheel_letters='+JSON.stringify(wheels)+'; wheel_steps='+JSON.stringify(steps)+';';}
 else if(source.includes('illusion_pairs=[')){
  const layout=illusionLayout(p),a=layout.pairs;
  strings=a.flat();code='illusion_pairs='+JSON.stringify(a)+'; illusion_meta='+JSON.stringify(layout.cells.map(x=>[x.slot,x.scale,x.tilt,x.mirror,x.gap]))+';';
 }
 else if(source.includes('fusion_runs=[')){const value=clean(p.label)||'KIMO',runs=bidiRuns(value).map(([text,dir])=>[text,dir,/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/u.test(text)]);strings=runs.map(r=>r[0]);code='fusion_runs='+JSON.stringify(runs)+';';}
 else if(source.includes('crazy_blocks=[')){const b=crazyBlocks(p);strings=b.map(x=>x[0]);code='crazy_blocks='+JSON.stringify(b)+';';}
 else if(source.includes('nodes=[')){const nodes=familyNodes(p.family_members);strings=nodes.map(n=>n[0]);code='nodes='+JSON.stringify(nodes)+';';}
 else if(source.includes('messages=[')){const messages=petalMessages(p.petal_messages);strings=messages;code='messages='+JSON.stringify(messages)+';';}
 else if(source.includes('amplitudes=[')){const amplitudes=decodeAudioData(p.audio_data)||demoAmplitudes();let qr=[];if(String(p.audio_link||'').trim()){if(!/^https?:\/\//i.test(p.audio_link))throw Error('QR link must begin with https:// or http://');qr=encodeQR(p.audio_link); }code='amplitudes='+JSON.stringify(amplitudes)+'; qr_matrix='+JSON.stringify(qr)+';';}
 else if(source.includes('maze_path=')){const {points,decoys}=mazeData(p);code='maze_path='+JSON.stringify(points)+'; maze_decoys='+JSON.stringify(decoys)+';';}
 else if(source.includes('elevations=[')){const {elevations,buildings}=mapDataWithTerrain(p);code='elevations='+JSON.stringify(elevations)+'; buildings='+JSON.stringify(buildings)+';';}
 return {code,strings};
}

// Geographic credits travel with exports without becoming printable lettering.
export function mapExportCredits(params={}){
 const d=decodeMapData(params.map_data);if(!d||d.source==='demo')return '';
 return 'OpenStreetMap contributors; openstreetmap.org/copyright'+(d.elevationAvailable?'; Open-Meteo/Copernicus DEM':'');
}
