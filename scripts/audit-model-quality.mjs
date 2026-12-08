// Reproducible default + single boundary parameter audit of every published source.
import fs from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,parseCustomizer,allPartOf} from '../src/lib/parser.js';
import {inspectTopology,analyzePlan} from '../src/lib/print-analysis.js';
import {bounds} from '../src/lib/three-mf.js';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom',configFile:false});
const {catalog,samples}=await server.ssrLoadModule('/src/models/catalog.js');await server.close();
const ids=catalog.map(m=>m.id);
const fontData=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const wanted=process.argv.slice(2),results=[];
for(const id of ids){
 if(wanted.length&&!wanted.includes(id))continue;
 const source=samples[id];if(!source)continue;const p=defaults(source);
 const field=parseCustomizer(source).find(x=>!x.hidden&&x.type==='range'&&/^(width|height|depth|length|diameter|inner_width|outer_width|stand_height|base_thickness|text_size|name_size|font_size|custom_width_mm|plate_width|wall|thickness|grid_x|rows|columns)$/.test(x.name))||parseCustomizer(source).find(x=>!x.hidden&&x.type==='range');
 for(const [caseName,override] of [['default',{}],...(field?[['min '+field.name,{[field.name]:field.min}],['max '+field.name,{[field.name]:field.max}]]:[])]){
  try{
   const buffer=await compile(prepareSource(source,{...p,...override,export_part:allPartOf(source)}),fontData,()=>{});
   const plan=[[{buffer}]],topology=inspectTopology(plan,500000),stats=analyzePlan(plan),size=bounds(plan[0]).size;
   const pass=size.every(n=>Number.isFinite(n)&&n>0)&&stats.volume>0&&topology?.closed===true;
   const record={id,case:caseName,pass,triangles:stats.triangles,size:size.map(x=>+x.toFixed(2)),overhang:+stats.overhang.toFixed(2),topology};results.push(record);console.log(JSON.stringify(record));
  }catch(e){const r={id,case:caseName,pass:false,error:e.message.slice(-500)};results.push(r);console.log(JSON.stringify(r))}
 }
}
console.log('SUMMARY',results.length,'cases',new Set(results.map(r=>r.id)).size,'models',results.filter(r=>!r.pass).length,'flagged');process.exitCode=results.some(r=>!r.pass)?1:0;
