import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import JSZip from 'jszip';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,parseCustomizer} from '../src/lib/parser.js';
import {bounds,makePrintPlan,exportThreeMF,splitIndependentMesh} from '../src/lib/three-mf.js';
import {inspectTopology,analyzeMesh} from '../src/lib/print-analysis.js';
import {caps} from '../src/lib/direct-name.js';
import {stylesFor} from '../src/models/visual-styles.js';
import {labModels} from '../src/models/lab-meta.js';
import {cleanParams} from '../src/lib/design-settings.js';
import {fusionFonts,fusionEffectiveParams,chooseFusionStyle} from '../src/lib/fusion-style.js';
const source=fs.readFileSync('src/models/lab_crazy.scad','utf8'),base={...defaults(source),fusion_use:'plaque'},fontData=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const render=(p={},part='all',s=source)=>compile(prepareSource(s,{...base,...p,export_part:part}),fontData,()=>{},true);
const mesh=buffer=>({buffer});
const closed=(b,tag)=>{assert.ok(b,tag);const t=inspectTopology([[mesh(b)]],1000000);assert.ok(t?.closed,tag+' '+JSON.stringify(t));};
test('old random styles removed and existing name links preserved',()=>{
 assert.equal(labModels.find(m=>m.id==='lab_crazy') .en,'Creative Names');
 assert.deepEqual(stylesFor('lab_crazy').map(s=>s.key),['fusion','playful','graffiti']);
 assert.ok(!parseCustomizer(source).some(p=>['crazy_seed','crazy_style','crazy_layout','connect_art','letter_overlap'].includes(p.name)));
 assert.deepEqual(cleanParams(source,{label:'KIMO',crazy_icon:'robot',crazy_style:'wave',connect_art:true}),{label:'KIMO',crazy_icon:'robot'});
 assert.deepEqual(partsOf(source),['body','face']);
});
test('native letter layout and actual outlines: English, Arabic, mixed, dots, optional icon',async()=>{
 for(const p of [{label:'KIMO'},{label:'AHMED'},{label:'كيمو'},{label:'إدريس'},{label:'دحلان'},{label:'أحمد 2026'},{label:'KIMO',crazy_icon:'robot'},{label:'ليان',crazy_icon:'heart',fusion_icon_side:'left',fusion_icon_tilt:15}]){
  const all=await render(p),body=await render(p,'body'),face=await render(p,'face');
  closed(all,p.label+' all');closed(body,p.label+' body');closed(face,p.label+' face');
  assert.equal(splitIndependentMesh(mesh(all)).length,1,p.label+' solid');
  assert.equal(splitIndependentMesh(mesh(body)).length,1,p.label+' continuous contour');
  assert.ok(bounds([mesh(face)]).min[2]>=base.relief_height-.001);
  console.log('FUSION SOLID PASS',p.label,p.crazy_icon||'none',bounds([mesh(all)]).size);
 }
});
test('face exact final width scales both color parts together',async()=>{
 const p={label:'KIMO',total_width:130,crazy_icon:'heart'};
 const b=await render(p,'body'),f=await render(p,'face'),all=await render(p);
 const bb=bounds([mesh(b)]),fb=bounds([mesh(f)]),ab=bounds([mesh(all)]);
 assert.ok(Math.abs(bb.size[0]-130)<.02);assert.ok(Math.abs(ab.size[0]-130)<.02);
 for(const k of [0,1])assert.ok(fb.min[k]>=bb.min[k]-.001&&fb.max[k]<=bb.max[k]+.001);
 const natural=await render({...p,total_width:0},'face');
 const n=bounds([mesh(natural)]);assert.ok(Math.abs(fb.size[0]/n.size[0]-fb.size[1]/n.size[1])<.001);
 closed(all,'scaled solid');
});
test('AMS and separated color 3MF contain real complementary closed parts',async()=>{
 const p={...base,label:'كيمو',crazy_icon:'heart'},meshes=[];
 for(const part of partsOf(source)){const buffer=await render(p,part);closed(buffer,part);meshes.push({part,buffer});}
 const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':meshes[0].buffer,'b.stl':meshes[1].buffer});
 assert.ok(!hit||analyzeMesh(hit).volume<.01);
 const bed=[220,220,250],colors={body:'#284E62',face:'#EACB91'};
 for(const mode of ['ams','separate']){
  const groups=makePrintPlan('lab_crazy',p,meshes,{mode,bed,colors});assert.ok(groups.length>0);
  if(mode==='separate')assert.ok(groups.every(g=>new Set(g.map(m=>colors[m.part])).size===1));
  assert.ok(groups.every(g=>bounds(g).size.every((x,i)=>x<=bed[i]+.01)));
  const zip=await JSZip.loadAsync(await exportThreeMF({model:'lab_crazy',params:p,meshes,groups,colors,bed,printMode:mode}));assert.ok(zip.file('3D/3dmodel.model'));
 }
});
test('three styles retain readable native lettering and all keyrings are a single closed body',async()=>{
 const volumes=[];
 for(const style of ['fusion','playful','graffiti']){
  for(const label of ['KIMO','كيمو']){
   const p={label,fusion_style:style,fusion_use:'keychain',crazy_icon:'none',total_width:55};console.log('FUSION KEYCHAIN CASE',style,label);
   const b=await render(p,'body'),all=await render(p),face=await render(p,'face');
   closed(b,style+' '+label+' body');closed(all,style+' '+label+' full');closed(face,style+' '+label+' face');
   assert.equal(splitIndependentMesh(mesh(b)).length,1,style+' ring connected');
   assert.equal(splitIndependentMesh(mesh(all)).length,1,style+' all connected');
   const plaque=await render({...p,fusion_use:'plaque'},'body'),bb=bounds([mesh(b)]),pb=bounds([mesh(plaque)]);
   assert.ok(bb.size[0]>pb.size[0]+6,style+' actual keyring extension');
   if(label==='KIMO')volumes.push(analyzeMesh(plaque).volume);
  }
 }
 assert.equal(new Set(volumes.map(v=>Math.round(v))).size,3);
});
test('physical keyring extension, single solid and through bore on all three positions',async()=>{
 for(const [side,width] of [['left',40],['right',80],['top',55]]){
  const p={label:'KIMO',fusion_use:'keychain',fusion_loop_side:side,total_width:width};
  const b=await render(p,'body'),plain=await render({...p,fusion_use:'plaque'},'body');
  closed(b,side);assert.equal(splitIndependentMesh(mesh(b)).length,1);
  const bb=bounds([mesh(b)]),pb=bounds([mesh(plain)]),axis=side==='top'?1:0;
  assert.ok(bb.size[axis]>pb.size[axis]+6);
  const groups=caps(b,0);assert.equal(groups.length,1);
  // Ring bore: 64-sided circle of radius 2.25, distinct from letter holes.
  const edges=groups[0].edges,edge=side==='left'?bb.min[0]:bb.max[axis],center=side==='left'?edge+4.25:edge-4.25;
  const ringEdges=edges.filter(([a,b])=>Math.abs(a[axis]-center)<=2.26&&Math.abs(b[axis]-center)<=2.26&&Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-2*2.25*Math.sin(Math.PI/64))<.006);
  assert.ok(ringEdges.length>=60,'actual unscaled 4.5 mm bore '+side);
  const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':b,'b.stl':await render(p,'face')});
  assert.ok(!hit||analyzeMesh(hit).volume<.02,'face and body disjoint');
 }
});

test('style selection installs its own fonts and preserves saved names, colors, keyring and size',()=>{
 const original={...base,label:'Ahmed',font_name:'Montserrat:style=Bold',base_color:'#112233',total_width:55,fusion_loop_side:'top'};
 for(const style of ['fusion','playful','graffiti']){
  const p=chooseFusionStyle(original,style);
  assert.equal(p.label,original.label);assert.equal(p.base_color,original.base_color);assert.equal(p.total_width,55);assert.equal(p.fusion_loop_side,'top');
  assert.equal(p.font_name,fusionFonts[style].font_name);assert.equal(p.arabic_font,fusionFonts[style].arabic_font);
  const prepared=prepareSource(source,{...original,fusion_style:style});
  assert.ok(prepared.includes('font_name='+JSON.stringify(fusionFonts[style].font_name)));
  assert.ok(prepared.includes('arabic_font='+JSON.stringify(fusionFonts[style].arabic_font)));
 }
 assert.equal(fusionEffectiveParams({...original,fusion_style:'graffiti',fusion_font_mode:'custom'}).font_name,original.font_name);
});
test('face meshes use actual distinct fonts even without manual font overrides',async()=>{
 const faces=[];
 for(const style of ['fusion','playful','graffiti']){
  const face=await render({label:'KIMO',fusion_style:style},'face');closed(face,style+' font');
  faces.push(analyzeMesh(face).volume);
 }
 assert.ok(Math.min(...faces.map((v,i)=>Math.min(...faces.filter((_,j)=>i!==j).map(w=>Math.abs(w-v)))))>1);
});
