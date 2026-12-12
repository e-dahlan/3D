import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {cleanParams} from '../src/lib/design-settings.js';
import {stylesFor} from '../src/models/visual-styles.js';
import {bounds,makePrintPlan,exportThreeMF} from '../src/lib/three-mf.js';
import {assemblySource} from '../src/lib/assembly-fit.js';
import {inspectTopology,analyzeMesh} from '../src/lib/print-analysis.js';
import {sweepActiveParts,sweepEditPatch,sweepVisible,sweepMagnetCheck,sweepProfileSource,splitSweepProfiles,sweepQuality} from '../src/lib/sweep-edit.js';
import JSZip from 'jszip';
const source=fs.readFileSync('src/models/lab_sweep.scad','utf8'),base=defaults(source),fontData=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const render=(p={},part='all',src=source)=>compile(prepareSource(src,{...base,...p,export_part:part},'native'),fontData,()=>{},true);
const profiles=async p=>splitSweepProfiles(await render(p,'all',sweepProfileSource(source)));
const close=b=>inspectTopology([[{buffer:b}]],1000000)?.closed;
const near=(a,b,t=.025)=>Math.abs(a-b)<t;
test('all six style choices preserve custom text, fonts and colors and show a single selected style',()=>{
 const custom={...base,label:'أحمد',caption:'Ahmed',third_text:'2026',sweep_main_color:'#123456'};
 const styles=stylesFor('lab_sweep');assert.equal(styles.length,6);
 for(const style of styles){
  assert.deepEqual(Object.keys(style.params),['sweep_style']);
  const p={...custom,...style.params};for(const k of ['label','caption','third_text','sweep_main_color','font_name'])assert.equal(p[k],custom[k]);
 }
});
test('visible controls follow active output and magnet settings; locks and transforms survive save',()=>{
 assert.equal(sweepVisible('magnet_spacing',base),false);assert.equal(sweepVisible('magnet_spacing',{...base,magnettype:'Cylinder8x3'}),true);
 assert.equal(sweepVisible('sweep_angle',{...base,part_to_generate:'text_caps'}),false);
 assert.deepEqual(sweepActiveParts({...base,show_line_2:false,third_text:'2026',sweep_symbol_3_type:'heart'}),['sweep_line_1','sweep_line_3','sweep_symbol_3']);
 const p={...base,sweep_line_2_locked:true};assert.deepEqual(sweepEditPatch(p,'sweep_line_2',{dx:5,ratio:2}),{});
 const patch=sweepEditPatch(base,'sweep_symbol_2',{dx:3.5,dy:-4,ratio:1.2,delta:45});
 assert.deepEqual(cleanParams(source,patch),patch);
 const mag=sweepMagnetCheck({...base,magnettype:'Cylinder8x1c7'});
 assert.equal(mag.depth,2.1);assert.equal(mag.required,3);assert.equal(mag.thin,true);
});
test('exact flat profile uses stable per-line slots, scale, rotation, translation and four distinct symbols',async()=>{
 const p={label:'STUDIO',caption:'CREATE',third_text:'DESIGN',side_icon:'left',sweep_symbol_2_type:'star',sweep_symbol_3_type:'heart',sweep_symbol_4_type:'book'};
 const original=await profiles(p),m=original.find(x=>x.part==='sweep_line_2'),b=bounds([m]);
 assert.equal(original.length,8);assert.ok(original.every(x=>close(x.buffer)));
 const edited=await profiles({...p,sweep_line_2_x:8,sweep_line_2_y:6,sweep_line_2_scale:1.25});
 const c=bounds([edited.find(x=>x.part===m.part)]);
 for(const k of [0,1])assert.ok(near(c.size[k]/b.size[k],1.25,.004));
 assert.ok(near((c.min[0]+c.max[0]-b.min[0]-b.max[0])/2,8));
 assert.ok(near((c.min[1]+c.max[1]-b.min[1]-b.max[1])/2,6));
 const wider=bounds([(await profiles({...p,letter_spacing:1.3})).find(x=>x.part===m.part)]);
 assert.ok(wider.size[0]>b.size[0]+1);
 const aligned=await profiles({...p,sweep_line_2_align:'left'});
 const right=await profiles({...p,sweep_line_2_align:'right'});
 assert.ok(bounds([aligned.find(x=>x.part===m.part)]).min[0]<bounds([right.find(x=>x.part===m.part)]).min[0]);
 const rotated=bounds([(await profiles({...p,sweep_line_2_tilt:90})).find(x=>x.part===m.part)]);
 assert.ok(near(rotated.size[0],b.size[1])&&near(rotated.size[1],b.size[0]));
 const sb=bounds([original.find(x=>x.part==='sweep_symbol_2')]);
 const iconEdited=await profiles({...p,sweep_symbol_2_scale:1.4,sweep_symbol_2_x:6,sweep_symbol_2_tilt:90});
 const se=bounds([iconEdited.find(x=>x.part==='sweep_symbol_2')]);
 assert.ok(near(se.size[0],sb.size[1]*1.4)&&near(se.size[1],sb.size[0]*1.4));
 assert.ok(near(bounds([iconEdited.find(x=>x.part===m.part)]).size[0],b.size[0]));
 const hidden=await profiles({...p,show_line_2:false});
 assert.ok(!hidden.some(x=>x.part==='sweep_line_2')&&hidden.some(x=>x.part==='sweep_line_3'));
});
test('all six styles produce closed printable solids and optional edge finishing removes material',async()=>{
 for(const {params} of stylesFor('lab_sweep')){
  const b=await render({...params,label:'STUDIO',caption:'CREATE'});
  assert.ok(b&&close(b),params.sweep_style);
  console.log('SWEEP STYLE PASS',params.sweep_style,bounds([{buffer:b}]).size);
 }
 const edge=await render({sweep_style:'fan',base_edge_radius:.5},'base');
 assert.ok(edge&&close(edge));
});
test('manual Arabic and Latin text and symbol edits retain closed color parts, aligned AMS and separate-bed 3MF',async()=>{
 const p={...base,label:'كيمو',caption:'DESIGN',sweep_line_2_x:3,sweep_line_2_tilt:7,sweep_line_2_scale:.9,side_icon:'right',sweep_symbol_2_type:'star',sweep_symbol_2_x:-4,sweep_symbol_2_y:-6,sweep_style:'pedestal',sweep_color_mode:'all'};
 const colors={base:p.base_color,lettering:p.lettering_color,caps:p.caps_color},bed=[220,220,250];
 for(const fit of [false,true]){
  const src=fit?assemblySource('lab_sweep',source,.15):source,meshes=[];
  for(const part of ['base','lettering','caps']){
   const buffer=await render(p,part,src);assert.ok(buffer,part+' exists');const topology=inspectTopology([[{buffer}]],1000000);assert.ok(topology?.closed,part+' fit='+fit+' '+JSON.stringify(topology));
   meshes.push({part,buffer});
  }
  const report=sweepQuality(meshes,p);assert.ok(report&&report.baseShells>=1);
  for(let i=0;i<meshes.length;i++)for(let j=i+1;j<meshes.length;j++){
   const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':meshes[i].buffer,'b.stl':meshes[j].buffer});
   // Binary STL roundoff can produce a near-zero-volume sheet at a
   // coincident material boundary. Measure actual material intersection.
   const volume=hit?analyzeMesh(hit).volume:0;
   assert.ok(volume<.01,'positive-volume collision '+meshes[i].part+' / '+meshes[j].part+': '+volume+' mm³ (fit='+fit+')');
  }
  const groups=makePrintPlan('lab_sweep',p,meshes,{mode:fit?'separate':'ams',colors,bed});
  assert.ok(groups.length>0&&groups.every(g=>Math.abs(bounds(g).min[2])<.001));
  const zip=await JSZip.loadAsync(await exportThreeMF({model:'lab_sweep',params:p,meshes,groups,colors,bed,printMode:fit?'separate':'ams'}));
  assert.ok(zip.file('3D/3dmodel.model'));
 }
});
