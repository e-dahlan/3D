// Compile real editable model meshes, not approximated product silhouettes.
// Run from the repository root: node scripts/compile-action-scenes.mjs [model IDs]
import fs from 'node:fs';
import path from 'node:path';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,allPartOf} from '../src/lib/parser.js';
import {visualStyles} from '../src/models/visual-styles.js';
import {bounds,indexedMesh,makePrintPlan} from '../src/lib/three-mf.js';
import {sweepPartColors} from '../src/lib/sweep-colors.js';
const root=process.env.D3_ACTION_DIR||'/tmp/d3-action';
fs.mkdirSync(root,{recursive:true});
const data=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const map={Arabic_Cake_Topper_Generator:'topper',Arabic_Calligraphy_Bookmark_Generator:'bookmark',Car_Parking_Phone_Plate_Generator:'parking',Coffee_Cocoa_Stencil_Generator:'stencil',Custom_Name_Generator:'name',Dual_Name_Keychain_Generator:'dual',FINAL_Monogram_Customizer:'monogram',Saudi_License_Plate_Generator:'plate',Snap_On_Cable_Label_Generator:'cable'};
const requested=process.argv.slice(2),variants=process.env.D3_ACTION_VARIANTS==='1';
const color=(id,p,part,i)=>{
 if(id==='lab_sweep')return sweepPartColors(p)[part];
 if(id==='plate')return ({White_Base:'#F1F1EF',Black_Details:'#202124',Strip_Color:({Commercial:'#2374cc',Public_Transport:'#f4c430',Temporary:'#9ca3af',Diplomatic:'#16803d'})[p.plate_category]||'#F1F1EF',Emblem_Color:p.absher_logo==='Palm_Swords_Black'?'#202124':'#006C35'})[part];
 const fallback={Backing_Stick:'#D7AF50',Front_Text:'#F7ECDD',Base_Plate:'#26364A',Raised_Art:'#F5C878',English_Initial:'#168F90',Arabic_Name:'#F7EEE4',Base_Tag:'#26364A',Raised_Text:'#F5C878',Stand_Body:'#252A35',Clip_Body:'#344459',Label_Text:'#F5C878'};
 return p[part+'_color']||(part==='part_1'?p.base_color:part==='part_2'?p.rim_color||p.text_color:part==='part_3'?p.strip_color||p.accent_color||p.part_3_color:part==='part_4'?p.secondary_color:part==='unified'?p.base_color||p.body_color||p.text_color:part==='body'?p.base_color:part==='decor'||part==='art'?p.text_color:null)||fallback[part]||p[i===0?'base_color':'text_color']||['#536E75','#D9AD67','#F4E9D4','#557E70'][i%4];
};
function stats(buffer){
 const m=indexedMesh(buffer),edges=new Map(),parent=m.vertices.map((_,i)=>i);
 const r=a=>{while(a!==parent[a]){parent[a]=parent[parent[a]];a=parent[a];}return a};
 for(const t of m.triangles){for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);parent[r(a)]=r(b);}}
 return {triangles:m.triangles.length,nonManifold:[...edges.values()].filter(n=>n!==2).length,components:new Set(parent.map((_,i)=>r(i))).size};
}
const files=fs.readdirSync('src/models').filter(f=>f.endsWith('.scad')).sort((a,b)=>{const pr=x=>/Plate_Generator|Parking_Phone|_plate|flip_parking/.test(x)?0:1;return pr(a)-pr(b)||a.localeCompare(b)});
const audit=[];
if(!variants&&(!requested.length||requested.includes('wall_grid'))){
 const s=fs.readFileSync('src/models/wall_grid.scad','utf8');
 const b=await compile(prepareSource(s,{...defaults(s),wall_grid_mode:'hook'}),data);
 fs.writeFileSync(path.join(root,'wall_grid-hook.stl'),Buffer.from(b));
}

for(const f of files){
 const id=map[f.slice(0,-5)]||f.slice(0,-5);
 if(requested.length&&!requested.includes(id))continue;
 const s=fs.readFileSync('src/models/'+f,'utf8'),p=defaults(s),styles=visualStyles[id]||[];
 const parts=partsOf(s).length?partsOf(s):['unified'];
 // The hero scene uses the matching first gallery preset. Open mechanisms
 // are shown in their functional preset, never altered for appearance.
 const hero={...styles[0]?.params,...(id==='lab_rose'?{open_angle:30}:id==='lab_maze'?{maze_preview:'open'}:{})};
 const presets=variants?styles.filter((style,i)=>i>0||['lab_rose','lab_maze'].includes(id)).filter(style=>!(id==='wall_grid'&&style.key==='hook')).map(style=>({output:id+'--'+style.key,params:style.params})):[{output:id,params:hero}];
 for(const preset of presets)try{
  const entries=[],meshes=[],logs=[];
  const params={...p,...preset.params},output=preset.output;
  for(const [i,part] of parts.entries()){
   const buffer=await compile(prepareSource(s,{...params,export_part:part==='unified'?allPartOf(s):part}),data,m=>{if(/WARNING:|ERROR:/.test(m))logs.push(m)},true);
   if(!buffer){if(!['Strip_Color','Emblem_Color','part_3','part_4'].includes(part))console.warn('EMPTY',id,part);continue;}
   const filename=output+'-'+part+'.stl',b=bounds([{buffer}]),stat=stats(buffer);
   fs.writeFileSync(path.join(root,filename),Buffer.from(buffer));
   meshes.push({part,buffer});
   entries.push({filename,part,color:color(id,params,part,i),min:b.min,max:b.max,size:b.size,...stat});
  }
  // Generate the example impression from the same actual stamp artwork.
  if(id==='wax_stamp'&&!variants){
   const impression=s.slice(0,s.indexOf('if(export_part==')).concat('\ndifference(){cylinder(d=diameter*1.08,h=3);translate([0,0,3-text_height])linear_extrude(text_height+.1)art();}');
   const wax=await compile(prepareSource(impression,params,data),data);
   if(wax)fs.writeFileSync(path.join(root,'wax-impression.stl'),Buffer.from(wax));
  }
  const dims=bounds(meshes);const print=makePrintPlan(id,params,meshes,{mode:'ams',colors:Object.fromEntries(entries.map(x=>[x.part,x.color])),bed:[220,215,245]}).map(g=>bounds(g).size);
  const row={id,output,params,parts:entries,bounds:dims,print,logs};
  fs.writeFileSync(path.join(root,output+'.json'),JSON.stringify(row));
  audit.push({id,parts:entries.map(({part,nonManifold,components})=>({part,nonManifold,components})),print,logs});
  console.log('HERO',output,'parts',entries.length,'dimensions',dims.size.map(n=>n.toFixed(1)).join('×'),'topology',entries.map(x=>x.nonManifold).join(','),'bed',print.every(d=>d.every((n,i)=>n<=[220.01,215.01,245.01][i]))?'OK':'oversize');
 }catch(e){console.error('FAIL',id,e.message);process.exitCode=1;}
}
fs.writeFileSync(path.join(root,variants?'variant-audit-report.json':'audit-report.json'),JSON.stringify(audit,null,2));
