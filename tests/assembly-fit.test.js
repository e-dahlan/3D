import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf} from '../src/lib/parser.js';
import {assemblySource,fittedModels,existingFitModels,flatBondingModels,fitPrintRotation} from '../src/lib/assembly-fit.js';
import {bounds,indexedMesh,makePrintPlan,exportThreeMF} from '../src/lib/three-mf.js';
import {cleanSettings} from '../src/lib/design-settings.js';
import JSZip from 'jszip';
const data=Object.fromEntries(fonts.map(f=>[f,readFileSync(new URL('../public/fonts/'+f+'.ttf',import.meta.url))]));
const fileMap={dual:'Dual_Name_Keychain_Generator',bookmark:'Arabic_Calligraphy_Bookmark_Generator',topper:'Arabic_Cake_Topper_Generator',cable:'Snap_On_Cable_Label_Generator',parking:'Car_Parking_Phone_Plate_Generator',name:'Custom_Name_Generator',monogram:'FINAL_Monogram_Customizer',plate:'Saudi_License_Plate_Generator'};
const source=id=>readFileSync(new URL('../src/models/'+(fileMap[id]||id)+'.scad',import.meta.url),'utf8');
const closed=b=>{const m=indexedMesh(b),edges=new Map();for(const t of m.triangles)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);}return [...edges.values()].every(n=>n===2)};
function volume(buffer){
 const {vertices,triangles}=indexedMesh(buffer);let n=0;
 for(const [i,j,k] of triangles){const a=vertices[i],b=vertices[j],c=vertices[k];n+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);}
 return Math.abs(n/6);
}
async function mesh(id,params={},clearance=.15,fit=true){
 const s=source(id),p={...defaults(s),...params},src=fit?assemblySource(id,s,clearance):s,out=[];
 for(const part of partsOf(s)){
  const buffer=await compile(prepareSource(src,{...p,export_part:part}),data,()=>{},true);
  if(buffer)out.push({part,buffer,printRotationX:fit?fitPrintRotation(id,part,p):null});
 }
 return {p,out};
}
test('every multi-part catalog SCAD is classified as matched pockets, an existing mechanical fit, or a documented flat-bonded assembly',()=>{
 const reverse=Object.fromEntries(Object.entries(fileMap).map(([id,file])=>[file,id]));
 for(const f of readdirSync(new URL('../src/models/',import.meta.url)).filter(s=>s.endsWith('.scad'))){
  const file=f.slice(0,-5),id=reverse[file]||file;
  if(partsOf(source(id)).length>1)assert.ok(fittedModels.has(id)||existingFitModels.has(id)||flatBondingModels.has(id),id);
 }
});
test('every fitted model creates exact, individually printable parts and removes material from its receiving base',async()=>{
 for(const id of fittedModels){
  const {out}=await mesh(id),{out:original}=await mesh(id,{},.15,false);
  assert.equal(out.length,original.length,id+' part count');
  for(const m of out)assert.ok(closed(m.buffer),id+' '+m.part+' closed');
  const receiving=['lightbox','flip_parking'].includes(id)?1:0;
  const delta=volume(original[receiving].buffer)-volume(out[receiving].buffer);
  if(id==='lightbox')assert.ok(delta<0,id+' blind socket retains diffuser floor');
  else assert.ok(delta>.005,id+' material removed: '+delta);
  if(['cable','parking','desk_sign','nozzle_organizer','screw_organizer'].includes(id)){
   // Structural feet, clip and supports must remain: only the pocket is cut.
   assert.ok(delta<volume(original[0].buffer)*.18,id+' structural material retained');
   const a=bounds([original[0]]),b=bounds([out[0]]);
   assert.ok(a.min.every((n,i)=>Math.abs(n-b.min[i])<.01)&&a.max.every((n,i)=>Math.abs(n-b.max[i])<.01),id+' original body dimensions preserved');
  }
  if(['keychain','dual','bookmark','topper','cable','house_sign','national_address','luggage','qr_sign','office_sign','name_magnet','flip_parking'].includes(id)){
   const before=bounds([original.at(-1)]),after=bounds([out.at(-1)]);
   assert.ok(after.min[2]<before.min[2]-.04||id==='office_sign',id+' actual projecting insertion profile');
   assert.ok(Math.abs(after.max[2]-before.max[2])<.005,id+' visible height unchanged');
  }
  console.log('FIT PASS',id,'base volume delta',delta.toFixed(2));
 }
});
test('fit clearance changes the receiving cavity, not the raised name; 3MF uses exactly the fitted parts',async()=>{
 const a=await mesh('keychain',{label:'خالد'},.1),b=await mesh('keychain',{label:'خالد'},.3),orig=await mesh('keychain',{label:'خالد'},.15,false);
 assert.ok(volume(b.out[0].buffer)<volume(a.out[0].buffer));
 assert.ok(Math.abs(volume(a.out[1].buffer)-volume(b.out[1].buffer))<.01);
 assert.ok(volume(a.out[0].buffer)<volume(orig.out[0].buffer));
 const colors={part_1:'#ffffff',part_2:'#000000'},bed=[220,215,245];
 const groups=makePrintPlan('keychain',a.p,a.out,{mode:'separate',colors,bed});
 assert.equal(groups.length,2);assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.01));
 const zip=await JSZip.loadAsync(await exportThreeMF({model:'keychain',params:a.p,meshes:a.out,groups,colors,bed,printMode:'separate'}));
 assert.equal(((await zip.file('Metadata/model_settings.config').async('string')).match(/<plate>/g)||[]).length,2);
 assert.equal(cleanSettings(source('keychain'),{fitClearance:.25}).fitClearance,.25);
});
test('side, tilted and reverse face inserts print flat on their insertion backs',async()=>{
 for(const [id,params] of [['desk_sign',{}],['parking',{}],['nozzle_organizer',{}],['screw_organizer',{}],['flip_parking',{privacy_mode:true}]]){
  const {p,out}=await mesh(id,params),colors=Object.fromEntries(out.map((m,i)=>[m.part,['#000000','#FFFFFF','#FF0000'][i]]));
  const groups=makePrintPlan(id,p,out,{mode:'separate',colors,bed:[220,215,245]});
  assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.01),id+' grounded');
  const d=bounds(groups.at(-1)).size;
  assert.ok(d[2]<Math.min(d[0],d[1]),id+' flat');
  console.log('FLAT PASS',id,d);
 }
});

test('mating pockets accept the unchanged visible design without positive-volume collisions',async()=>{
 const collisions=[];
 for(const id of ['keychain','dual','bin','gridfinity','cable','parking','desk_sign','name','monogram','national_address','egypt_plate','uae_plate','lightbox','flip_parking']){
  const {out}=await mesh(id,id==='flip_parking'?{privacy_mode:true}:{});
  const base=['lightbox','flip_parking'].includes(id)?out[1]:out[0];
  for(const other of out.slice(base===out[0]?1:2)){
   const hit=await compile('intersection(){import("/base.stl");import("/detail.stl");}',{},()=>{},true,{'base.stl':base.buffer,'detail.stl':other.buffer});
   if(hit&&volume(hit)>=.01)collisions.push(id+' '+other.part+' overlap '+volume(hit));
  }
 }
 assert.deepEqual(collisions,[]);
});
test('thin bookmark and narrow organizer walls retain a socket floor; raised detail remains at original height',async()=>{
 for(const [id,params] of [['bookmark',{base_thickness:.6}],['bin',{wall:1.2}],['gridfinity',{wall:1.2}],['name_magnet',{name_surface:'Inlay'}]]){
  const {out}=await mesh(id,params,.35),{out:original}=await mesh(id,params,.15,false);
  assert.ok(out.every(m=>closed(m.buffer)),id+' min wall topology');
  assert.ok(volume(out[0].buffer)<volume(original[0].buffer),id+' cavity retained');
 }
});

test('curved sculpture has matching root and face sockets without overlap and fits three separate beds',async()=>{
 for(const params of [{label:'STUDIO',caption:'DAHLAN'},{label:'خالد',caption:'دحلان',sweep_direction:'down',sweep_style:'pedestal',magnettype:'Cylinder8x3'}]){
  const {p,out}=await mesh('lab_sweep',params),{out:original}=await mesh('lab_sweep',params,.15,false);
  assert.equal(out.length,3);
  assert.ok(out.every(m=>closed(m.buffer)),'closed fitted meshes');
  const [base,body,face]=out;
  assert.ok(volume(original[0].buffer)-volume(base.buffer)>1,'base has blind root recesses');
  assert.ok(bounds([body]).min[2]<bounds([original[1]]).min[2]-.1,'root tongues project into base');
  assert.ok(volume(face.buffer)-volume(original[2].buffer)>1,'face has insertion tongues');
  for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){
   const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':out[i].buffer,'b.stl':out[j].buffer});
   assert.ok(!hit||volume(hit)<.015,'no collision: '+out[i].part+' / '+out[j].part+' ('+(hit?volume(hit):0)+')');
  }
  const before=bounds(original),after=bounds(out);
  assert.ok(before.min.every((n,i)=>Math.abs(n-after.min[i])<.005)&&before.max.every((n,i)=>Math.abs(n-after.max[i])<.005),'exterior unchanged');
  const colors={base:'#40322D',lettering:'#9E5832',caps:'#E5AD78'},bed=[220,215,245];
  const groups=makePrintPlan('lab_sweep',p,out,{mode:'separate',colors,bed});
  assert.equal(groups.length,3);
  assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.01),'all three beds grounded');
  assert.ok(bounds(groups[2]).size[2]<p.letter_caps_thickness+1,'faces print flat with insertion tongue upward');
  const zip=await JSZip.loadAsync(await exportThreeMF({model:'lab_sweep',params:p,meshes:out,groups,colors,bed,printMode:'separate'}));
  assert.equal(((await zip.file('Metadata/model_settings.config').async('string')).match(/<plate>/g)||[]).length,3);
 }
});

test('Saudi category color is entirely inside the front frame, and the white sidewall remains intact',async()=>{
 const s=source('plate'),p=defaults(s);
 for(const [plate_layout,plate_category] of [['Long_Euro','Commercial'],['Standard_Short','Public_Transport']]){
  for(const custom_width_mm of [40,80,250]){
   const params={...p,plate_layout,plate_category,size_preset:'Custom',custom_width_mm,keychain_mode:'None'};
   const render=async (sc,part)=>await compile(prepareSource(sc,{...params,export_part:part}),data,()=>{},true);
   const normal=await render(s,'White_Base'),strip=await render(s,'Strip_Color');
   assert.ok(closed(await render(s,'All')),plate_layout+' solid unified STL');
   const b=bounds([{buffer:normal}]),c=bounds([{buffer:strip}]);
   for(let i=0;i<2;i++){
    assert.ok(c.min[i]>b.min[i]+.22,plate_layout+' inset min '+i);
    assert.ok(c.max[i]<b.max[i]-.22,plate_layout+' inset max '+i);
   }
   assert.ok(c.min[2]>0,'strip is only inlaid near the face');
   // Probe a perimeter band just inside the rectangular outline at the
   // deepest recess, even using the maximum selectable clearance.
   const fitted=assemblySource('plate',s,.4);
   const scene=fitted.slice(0,fitted.lastIndexOf('if (terms_agreement == "Agree") {'));
   const wallProbe=prepareSource(scene,params)+'\ntranslate([0,0,base_thickness-.09])linear_extrude(.04)scale([active_scale,active_scale])difference(){offset(r=-.035/active_scale)base_rect_2d();offset(r=-.09/active_scale)base_rect_2d();}';
   const wall=await compile(wallProbe,data);
   for(const sc of [s,fitted]){
    const base=await render(sc,'White_Base');
    const missing=await compile('difference(){import("/wall.stl");import("/base.stl");}',{},()=>{},true,{'wall.stl':wall,'base.stl':base});
    assert.ok(!missing||volume(missing)<.002,plate_layout+' uninterrupted white sidewall');
   }
  }
 }
});
