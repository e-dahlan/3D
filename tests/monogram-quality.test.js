import test from 'node:test';
import assert from 'node:assert/strict';
import {compile} from '../src/lib/compiler.js';
import {monogramQuality} from '../src/lib/monogram-quality.js';
import {newOrnament,monogramLocked} from '../src/lib/monogram-controls.js';
import {cleanParams} from '../src/lib/design-settings.js';
import fs from 'node:fs';
test('locked and mirrored decoration state survives project restoration and duplication',()=>{
 const s=fs.readFileSync('src/models/FINAL_Monogram_Customizer.scad','utf8');
 const p={name_drag_scale:1.6,name_locked:true,decoration_type:'Star',decoration_mirror_x:true,decoration_locked:true};
 const q=cleanParams(s,p);assert.equal(q.name_drag_scale,1.6);assert.ok(monogramLocked(q,'Arabic_Name'));assert.ok(monogramLocked(q,'Decor_1'));assert.equal(q.decoration_mirror_x,true);
 const d=newOrnament(q,'Star',1);assert.equal(d.patch.decoration_2_mirror_x,true);assert.equal(d.patch.decoration_2_locked,false);
});
test('warn about detached foreground only and estimate standing balance',async()=>{
 const mesh=async(part,s)=>({part,buffer:await compile(s,{})});
 const main=await mesh('English_Initial','cube([20,30,8]);'),attached=await mesh('Arabic_Name','translate([5,10,8])cube([5,5,2]);'),loose=await mesh('Decor_1','translate([30,10,8])cube([5,5,2]);');
 const q=monogramQuality([main,attached,loose],{hanging_loop:'None'});
 assert.deepEqual(q.warnings,{Decor_1:1});assert.ok(q.stability.stable);
});

import {prepareSource} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {fontFilesForParams} from '../src/lib/font-options.js';
import {assemblySource} from '../src/lib/assembly-fit.js';
import {bounds,makePrintPlan,exportThreeMF} from '../src/lib/three-mf.js';
import {inspectTopology,analyzeMesh} from '../src/lib/print-analysis.js';
import JSZip from 'jszip';
test('optional edge finishing produces closed printable geometry without changing the original flat default',async()=>{
 const s=fs.readFileSync('src/models/FINAL_Monogram_Customizer.scad','utf8'),p={...defaults(s),initial_letter:'L',arabic_name:'',show_name_backing:false,initial_size:50,edge_radius:.5,export_part:'English_Initial'};
 const fonts=Object.fromEntries(fontFilesForParams(p).map(n=>[n,fs.readFileSync('public/fonts/'+n+'.ttf')]));
 const render=edge_finish=>compile(prepareSource(s,{...p,edge_finish}),fonts);
 const flat=await render('Flat'),vol=analyzeMesh(flat).volume;
 for(const finish of ['Chamfer','Fillet']){
  const b=await render(finish);
  assert.ok(inspectTopology([[{buffer:b}]],500000)?.closed,finish+' mesh closed');
  assert.ok(analyzeMesh(b).volume<vol,finish+' removes edge material');
  assert.ok(Math.abs(bounds([{buffer:b}]).size[2]-p.initial_thickness)<.12,finish+' thickness');
 }
});
test('mirrored ornament preserves size and separate inserts retain actual color metadata and clearance',async()=>{
 const s=fs.readFileSync('src/models/FINAL_Monogram_Customizer.scad','utf8'),p={...defaults(s),initial_letter:'L',arabic_name:'',show_name_backing:false,decoration_type:'Crown',decoration_size:10,decoration_x:-8,decoration_y:-12};
 const fonts=Object.fromEntries(fontFilesForParams(p).map(n=>[n,fs.readFileSync('public/fonts/'+n+'.ttf')]));
 const make=(part,patch={},source=s)=>compile(prepareSource(source,{...p,...patch,export_part:part}),fonts);
 const original=await make('Decor_1'),mirrored=await make('Decor_1',{decoration_mirror_y:true});
 assert.ok(Math.abs(analyzeMesh(original).volume-analyzeMesh(mirrored).volume)<.01);
 assert.ok(bounds([{buffer:original}]).size.every((n,i)=>Math.abs(n-bounds([{buffer:mirrored}]).size[i])<.01));
 const settings={...p,arabic_name:'KIMO',show_name_backing:true,decoration_type:'None'};
 const fit=assemblySource('monogram',s,.2);
 const makeFit=(part,source)=>compile(prepareSource(source,{...settings,export_part:part}),fonts);
 const a=await makeFit('English_Initial',s),base=await makeFit('English_Initial',fit),name=await makeFit('Arabic_Name',fit);
 assert.ok(analyzeMesh(base).volume<analyzeMesh(a).volume);
 assert.ok(inspectTopology([[{buffer:base},{buffer:name}]],500000)?.closed);
 const hit=await compile('intersection(){import("/base.stl");import("/name.stl");}',{},()=>{},true,{'base.stl':base,'name.stl':name});assert.ok(!hit||analyzeMesh(hit).volume<.01);
 const meshes=[{part:'English_Initial',buffer:base},{part:'Arabic_Name',buffer:name}],colors={English_Initial:'#AABBCC',Arabic_Name:'#112233'},bed=[220,220,250];
 const groups=makePrintPlan('monogram',settings,meshes,{mode:'separate',colors,bed});
 assert.equal(groups.length,2);assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.01));
 const zip=await JSZip.loadAsync(await exportThreeMF({model:'monogram',params:settings,meshes,groups,colors,bed,printMode:'separate'}));
 assert.deepEqual(JSON.parse(await zip.file('Metadata/project_settings.config').async('string')).filament_colour,Object.values(colors));
 assert.equal(((await zip.file('Metadata/model_settings.config').async('string')).match(/<plate>/g)||[]).length,2);
});
