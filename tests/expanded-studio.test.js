import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import JSZip from 'jszip';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf} from '../src/lib/parser.js';
import {bounds,indexedMesh,makePrintPlan,exportThreeMF,printGroups} from '../src/lib/three-mf.js';
import {decodeGrid,defaultGrid,imageMaskCode} from '../src/lib/image-models.js';
import {cleanSettings,settingsHash,readHashSettings} from '../src/lib/design-settings.js';
import {splitOversizedPlan} from '../src/lib/split-print.js';
import {analyzePlan,estimateMaterial} from '../src/lib/print-analysis.js';
import {namePreset,nameStyles} from '../src/models/name-studio.js';
const data=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync(new URL('../public/fonts/'+f+'.ttf',import.meta.url))]));
const source=id=>fs.readFileSync(new URL('../src/models/'+id+'.scad',import.meta.url),'utf8');
const closed=b=>{const m=indexedMesh(b),e=new Map();for(const t of m.triangles)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);e.set(k,(e.get(k)||0)+1);}return [...e.values()].every(n=>n===2)};
test('actual uploaded grayscale data produces closed lithophane with changing thickness and logo stamp/cutter',async()=>{
 const image_data=JSON.stringify({w:5,h:5,p:[255,255,255,255,255,255,0,0,0,255,255,0,255,0,255,255,0,0,0,255,255,255,255,255,255]});
 assert.ok(decodeGrid(image_data));assert.equal(decodeGrid('[]'),null);assert.ok(defaultGrid().p.length>500);
 const l=source('lithophane'),p={...defaults(l),image_data};
 const b=await compile(prepareSource(l,p),data);assert.ok(closed(b));const dims=bounds([{buffer:b}]).size;assert.deepEqual(dims.slice(0,2),[100,75]);assert.ok(Math.abs(dims[2]-3.2)<.01);
 const v=indexedMesh(b).vertices;assert.ok(v.some(p=>Math.abs(p[2]-.8)<.01)&&v.some(p=>Math.abs(p[2]-3.2)<.01));
 for(const tool_mode of ['stamp','cutter']){const code=source('logo_cookie'),q={...defaults(code),image_data,tool_mode};assert.ok(closed(await compile(prepareSource(code,q),data)),tool_mode);}
});
test('print plan packs multiple name variants and preserves colors and exported build beds',async()=>{
 const s=source('keychain'),p=defaults(s),meshes=[];
 for(const [copyIndex,label] of ['دحلان','محمد','سالم'].entries())for(const part of partsOf(s)){
  meshes.push({part,copyIndex,buffer:await compile(prepareSource(s,{...p,label,export_part:part}),data)});
 }
 const colors={part_1:'#ffffff',part_2:'#000000'},bed=[220,215,245];
 const group=makePrintPlan('keychain',p,meshes,{mode:'ams',colors,bed});
 assert.equal(group.length,1);assert.equal(group[0].length,6);assert.ok(bounds(group[0]).size.every((n,i)=>n<=bed[i]));
 const zip=await JSZip.loadAsync(await exportThreeMF({model:'keychain',meshes,params:p,colors,bed,groups:group}));
 const xml=await zip.file('Metadata/model_settings.config').async('string');assert.equal((xml.match(/<plate>/g)||[]).length,1);
 const single=meshes.filter(m=>m.copyIndex===0);
 const repeated=makePrintPlan('keychain',p,single,{mode:'ams',colors,bed,copies:4});assert.ok(repeated.flat().length===8);
 const separate=makePrintPlan('keychain',p,meshes,{mode:'separate',colors,bed});assert.ok(separate.every(g=>new Set(g.map(m=>colors[m.part])).size===1));
});
test('exact oversized CSG cut preserves closed pieces and creates paired dowel sockets',async()=>{
 const buffer=await compile('cube([100,24,5]);',{});
 const plan=await splitOversizedPlan([[{part:'unified',buffer}]],[60,60,60],.2);
 assert.equal(plan.joined,1);assert.equal(plan.plain,0);assert.equal(plan.groups.length,3);assert.ok(plan.groups.flat().some(m=>m.joiner));
 assert.ok(plan.groups.every(g=>bounds(g).size.every((n,i)=>n<=[60,60,60][i]+.01)));
 for(const m of plan.groups.flat())assert.ok(closed(m.buffer));
});
test('geometry-based weight/cost and private link settings',async()=>{
 const buffer=await compile('cube([10,10,10]);',{}),stats=analyzePlan([[{part:'unified',buffer}]]);
 assert.ok(Math.abs(stats.volume-1000)<.001);assert.equal(stats.overhang,0);assert.ok(stats.thin>9.9);
 const cost=estimateMaterial(stats,1.24,100,100);assert.ok(Math.abs(cost.grams-1.24)<.001);assert.ok(Math.abs(cost.cost-.124)<.001);
 const s=source('keychain'),settings={params:{label:'محمد',width:1000,image_data:'private',wifi_password:'secret'},colors:{part_1:'#123456',bad:'bad'},copies:3,names:['أحمد'],printMode:'ams'};
 const hash=settingsHash('keychain',settings);assert.ok(!hash.includes('secret')&&!hash.includes('private'));
 const clean=cleanSettings(s,readHashSettings(hash));assert.equal(clean.params.label,'محمد');assert.equal(clean.params.width,120);assert.equal(clean.copies,3);assert.equal(clean.colors.bad,undefined);
});
test('Name Studio forwards eight name presets and physically detachable models retain separate beds',async()=>{
 assert.equal(nameStyles.length,8);assert.equal(namePreset('keychain','خالد','Cairo','K','#123456','#ffffff').label,'خالد');
 assert.equal(namePreset('monogram','خالد','Cairo','K','#123456','#ffffff').initial_letter,'K');
 assert.equal(namePreset('topper','Sarah','Liberation Sans','S','#123456','#ffffff').language,'English');
 for(const id of ['lightbox','flip_parking','modular_drawer','wax_stamp','ramadan_lantern']){
  const s=source(id),p=defaults(s),meshes=[];
  for(const part of partsOf(s)){const buffer=await compile(prepareSource(s,{...p,export_part:part}),data);assert.ok(closed(buffer),id+part);meshes.push({part,buffer});}
  assert.equal(printGroups(id,p,meshes).length,2,id);
 }
});

test('installed preview positions lids and stamp handle at their actual sockets without mutating print geometry',async()=>{
 const {assemblyPreview}=await import('../src/lib/assembly-preview.js');
 for(const id of ['electronics','silica','wax_stamp']){
  const s=source(id),p=defaults(s),meshes=[];
  for(const part of partsOf(s))meshes.push({part,buffer:await compile(prepareSource(s,{...p,export_part:part}),data)});
  const before=meshes.map(m=>m.buffer.slice(0)),placed=assemblyPreview(id,p,meshes);
  assert.equal(placed.length,meshes.length);
  assert.ok(bounds(placed).size[0]<bounds(meshes).size[0]-.5,id+' assembled, not side by side');
  assert.ok(placed.every(m=>closed(m.buffer)),id+' watertight');
  for(let i=0;i<meshes.length;i++)assert.deepEqual(new Uint8Array(meshes[i].buffer),new Uint8Array(before[i]),id+' original print mesh preserved');
  const a=bounds([placed[0]]),b=bounds([placed[1]]);
  assert.ok(b.max[2]>a.max[2],id+' upper part in installed position');
  assert.ok(b.min[2]<a.max[2],id+' peg enters receiving part');
  assert.ok(Math.abs((b.min[0]+b.max[0]-a.min[0]-a.max[0])/2)<.01,id+' concentric');
  const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':placed[0].buffer,'b.stl':placed[1].buffer});
  if(hit)assert.ok(analyzePlan([[{part:'overlap',buffer:hit}]]).volume<.025,id+' no positive-volume collision');
 }
});
test('wall organizer hook has a connected compliant plug with tapered pressure ribs in the matching cell',async()=>{
 const s=source('wall_grid'),defaults0=defaults(s);
 for(const [cell_diameter,thickness,assembly_clearance] of [[16,3,.2],[23,5,.3],[32,9,.8]]){
  const p={...defaults0,cell_diameter,thickness,assembly_clearance,wall_grid_mode:'hook'};
  const b=await compile(prepareSource(s,p),data),m=indexedMesh(b);
  assert.ok(closed(b));
  const inserted=m.vertices.filter(v=>v[2]>thickness*.25&&v[2]<thickness*.85);
  assert.ok(inserted.some(v=>Math.abs(v[0])>cell_diameter/2), 'small interference rib');
  assert.ok(inserted.every(v=>Math.abs(v[0])<=cell_diameter/2+.17),'bounded rib preload');
  assert.ok(m.vertices.some(v=>v[2]<.01&&Math.abs(v[0])<1),'split plug can flex');
 }
});
