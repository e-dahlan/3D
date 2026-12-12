import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {fontFilesForParams} from '../src/lib/font-options.js';
import {defaults} from '../src/lib/parser.js';
import {assemblySource} from '../src/lib/assembly-fit.js';
import {indexedMesh,bounds,makePrintPlan} from '../src/lib/three-mf.js';
import {defaultPreviewMode} from '../src/lib/assembly-preview.js';
import {namePreset} from '../src/models/name-studio.js';
import {stylesFor,actionPhotoForPreset,styleMatches,applyCalligraphyPreset} from '../src/models/visual-styles.js';
import {activeThickness,thicknessPresets,inspectCalligraphy,supportHull,supportMargin,stabilityAdjustment} from '../src/lib/calligraphy-inspection.js';
const source=fs.readFileSync('src/models/calligraphy_name.scad','utf8'),base=defaults(source);
const fonts=p=>Object.fromEntries(fontFilesForParams(p).map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
async function render(p,part='all',fit=false){
 const params={...base,...p,export_part:part};
 return compile(prepareSource(fit?assemblySource('calligraphy_name',source,.15):source,params),fonts(params),()=>{},true);
}
function topology(b){
 const m=indexedMesh(b),edges=new Map(),parent=m.vertices.map((_,i)=>i);
 const root=a=>{while(a!==parent[a]){parent[a]=parent[parent[a]];a=parent[a];}return a};
 for(const t of m.triangles)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);parent[root(a)]=root(b);}
 return {closed:[...edges.values()].every(n=>n===2),components:new Set(parent.map((_,i)=>root(i))).size};
}
test('editable calligraphy creates solid connected names, including both Arabic and Latin secondary names',async()=>{
 for(const p of [{},{main_name:'روح',sub_text:'خالد',secondary_font:'Aref Ruqaa:style=Bold'},{main_name:'فاطمة',show_second_name:false,width:70,height:32},{main_name:'عبدالرحمن',sub_text:'محمد',secondary_font:'Amiri:style=Bold',width:170,height:70}]){
  const b=await render({...p,display_mode:'flat'}),d=bounds([{buffer:b}]).size;
  assert.deepEqual(topology(b),{closed:true,components:1},JSON.stringify(p));
  assert.ok(d[0]>40&&d[1]>20&&d[2]>=3.99);
  if(!p.show_second_name&&p.show_second_name===false)assert.equal(await render({...p,display_mode:'flat'},'part_2'),null);
 }
});
test('separate colors have matching insertion pockets with no positive-volume intersection and print on two beds',async()=>{
 const flat={display_mode:'flat'};
 const body=await render(flat,'part_1',true),detail=await render(flat,'part_2',true);
 assert.equal(topology(body).closed,true);
 assert.equal(topology(detail).closed,true);
 assert.ok(bounds([{buffer:detail}]).min[2]<base.base_thickness-.5);
 const hit=await compile('intersection(){import("/body.stl");import("/face.stl");}',{},()=>{},true,{'body.stl':body,'face.stl':detail});
 assert.equal(hit,null);
 const groups=makePrintPlan('calligraphy_name',{...base,...flat},[{part:'part_1',buffer:body},{part:'part_2',buffer:detail}],{mode:'separate',colors:{part_1:base.base_color,part_2:base.text_color},bed:[220,215,245]});
 assert.equal(groups.length,2);assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.01));
});
test('three name content styles are independent of standing or flat orientation',()=>{
 assert.equal(base.display_mode,'stand');
 const styles=stylesFor('calligraphy_name');
 assert.deepEqual(styles.map(p=>p.key),['bilingual','arabic-pair','arabic-only']);
 for(const mode of ['stand','flat'])for(const preset of styles){
  assert.ok(!Object.hasOwn(preset.params,'display_mode'));
  const p=applyCalligraphyPreset({...base,display_mode:mode,main_name:'فاطمة'},preset);
  assert.equal(p.display_mode,mode);assert.equal(p.main_name,'فاطمة');
  assert.deepEqual(styles.filter(s=>styleMatches(s,p)).map(s=>s.key),[preset.key]);
 }
 const single=applyCalligraphyPreset({...base,sub_text:'Mariam'},styles[2]);
 assert.equal(single.sub_text,'Mariam');assert.equal(single.show_second_name,false);
 assert.equal(applyCalligraphyPreset(single,styles[0]).sub_text,'Mariam');
 assert.equal(actionPhotoForPreset('calligraphy_name',styles[0]),'previews/actions/calligraphy_name.png');
 assert.equal(actionPhotoForPreset('calligraphy_name',styles[1]),'previews/actions/calligraphy_name--arabic-pair.png');
 assert.equal(actionPhotoForPreset('calligraphy_name',styles[2]),'previews/actions/calligraphy_name--arabic-only.png');
});
test('thickness presets and geometric support checks',()=>{
 assert.equal(activeThickness(base),'balanced');
 for(const [key,patch] of Object.entries(thicknessPresets))assert.equal(activeThickness({...base,...patch}),key);
 assert.equal(activeThickness({...base,base_thickness:5}),null);
 const hull=supportHull([[0,0],[10,0],[0,8],[10,8],[5,4]]);
 assert.equal(hull.length,4);assert.equal(supportMargin(hull,[5,4]),4);assert.equal(supportMargin(hull,[12,4]),-2);
 assert.ok(stabilityAdjustment({...base,stand_thickness:10},{centerHeight:50}).stand_thickness>10);
});
test('the stand opens on the print bed without changing its freestanding geometry',()=>{
 assert.equal(defaultPreviewMode('calligraphy_name',base),'beds');
 assert.equal(defaultPreviewMode('calligraphy_name',{...base,display_mode:'flat'}),'assembled');
 assert.equal(defaultPreviewMode('keychain',base),'assembled');
});
test('Name Studio opens a personalized single name without adding a sample second name',()=>{
 const p=namePreset('calligraphy_name','فاطمة','Aref Ruqaa','F','#384B65','#ECC16D');
 assert.equal(p.main_name,'فاطمة');assert.equal(p.sub_text,'');assert.equal(p.show_second_name,false);
});

test('freestanding names use flat contact patches of their own lower strokes, without a separate base',async()=>{
 for(const change of [{},{main_name:'روح',sub_text:'خالد',secondary_font:'Aref Ruqaa:style=Bold'},{main_name:'إدريس',show_second_name:false},{main_name:'عبدالرحمن',sub_text:'محمد',secondary_font:'Amiri:style=Bold'},{main_name:'فاطمة',show_second_name:false,width:65,stand_height:45},{main_name:'نورة',show_second_name:false,arabic_font:'Cairo:style=Bold'}]){
  const p={...base,display_mode:'stand',...change},b=await render(p),d=bounds([{buffer:b}]),m=indexedMesh(b);
  assert.deepEqual(topology(b),{closed:true,components:1},p.main_name);
  const report=inspectCalligraphy([{part:'unified',buffer:b}],p);
  assert.equal(report.connected,true);assert.ok(report.margin>0,p.main_name+' center inside support hull');
  assert.ok(report.tipAngle>0&&['stable','caution'].includes(report.status));
  assert.ok(Math.abs(d.min[2])<.001&&d.size[2]>p.stand_height-1&&d.size[1]>=p.stand_thickness,p.main_name);
  // Integrate the solid's centroid and genuine floor-triangle area. Two
  // lower strokes straddle the center of mass, with full body depth.
  const floor=[],floorXs=[];let volume=0,cx=0,cy=0,floorArea=0;
  for(const tri of m.triangles){
   const [a,c,e]=tri.map(i=>m.vertices[i]);
   const v=(a[0]*(c[1]*e[2]-c[2]*e[1])+a[1]*(c[2]*e[0]-c[0]*e[2])+a[2]*(c[0]*e[1]-c[1]*e[0]))/6;
   volume+=v;cx+=v*(a[0]+c[0]+e[0])/4;cy+=v*(a[1]+c[1]+e[1])/4;
   if([a,c,e].every(q=>Math.abs(q[2])<.001)){
    floor.push(a,c,e);floorXs.push(a[0],c[0],e[0]);floorArea+=Math.abs((c[0]-a[0])*(e[1]-a[1])-(c[1]-a[1])*(e[0]-a[0]))/2;
   }
  }
  assert.ok(floorArea>p.stand_thickness*2,p.main_name+' bearing area');
  assert.ok(cx/volume>Math.min(...floorXs)&&cx/volume<Math.max(...floorXs),p.main_name+' center inside contact span');
  assert.ok(cy/volume>Math.min(...floor.map(q=>q[1]))&&cy/volume<Math.max(...floor.map(q=>q[1])),p.main_name+' center across depth');
 }
});
test('standing color geometry stays aligned when laid onto its back, and fitted text has matching pockets',async()=>{
 const p={...base,display_mode:'stand'},colors={part_1:p.base_color,part_2:p.text_color},bed=[220,215,245];
 for(const fit of [false,true]){
  const body=await render(p,'part_1',fit),detail=await render(p,'part_2',fit),meshes=[{part:'part_1',buffer:body},{part:'part_2',buffer:detail}];
  assert.deepEqual(topology(body),{closed:true,components:1});
  assert.ok(topology(detail).closed);
  const hit=await compile('intersection(){import("/body.stl");import("/face.stl");}',{},()=>{},true,{'body.stl':body,'face.stl':detail});
  assert.equal(hit,null);
  const groups=makePrintPlan('calligraphy_name',p,meshes,{mode:fit?'separate':'ams',colors,bed});
  assert.equal(groups.length,fit?2:1);
  assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.001));
  assert.ok(Math.abs(bounds(groups[0]).size[2]-(p.stand_thickness+(fit?0:p.text_height)))<.02);
  if(fit)assert.ok(bounds(groups[1]).size[2]<3);
 }
});

test('rounded edges, independent placement, and stretched secondary lettering remain printable',async()=>{
 const p={display_mode:'flat',main_name:'روح',sub_text:'خالد',secondary_font:'Aref Ruqaa:style=Bold',primary_x:-6,primary_y:4,primary_tilt:5,secondary_fit:'stretch',secondary_width:50,secondary_height:24,edge_radius:.6,...thicknessPresets.thick};
 const b=await render(p),r=inspectCalligraphy([{part:'unified',buffer:b}],p);
 assert.deepEqual(topology(b),{closed:true,components:1});assert.equal(r.status,'connected');
 assert.ok(bounds([{buffer:b}]).size[2]>=p.base_thickness);
 const sharp=await render({...p,edge_radius:0});
 assert.ok(indexedMesh(b).triangles.length>indexedMesh(sharp).triangles.length);
});

import {calligraphyEditPatch} from '../src/lib/calligraphy-edit.js';
import {calligraphyEditPreview} from '../src/lib/assembly-preview.js';
import {cleanParams} from '../src/lib/design-settings.js';
test('direct edits preserve per-name state and move the actual secondary face proportionally',async()=>{
 const p={...base,display_mode:'flat',edge_radius:0};
 const before=await render(p,'part_2'),old=bounds([{buffer:before}]);
 const patch=calligraphyEditPatch(p,'part_2',{dx:12,dy:8,ratio:1.25});
 assert.deepEqual(cleanParams(source,patch),patch);
 const after=await render({...p,...patch},'part_2'),now=bounds([{buffer:after}]);
 for(const axis of [0,1])assert.ok(Math.abs(now.size[axis]/old.size[axis]-1.25)<.002);
 assert.ok(Math.abs((now.min[0]+now.max[0]-old.min[0]-old.max[0])/2-12)<.01);
 assert.ok(Math.abs((now.min[1]+now.max[1]-old.min[1]-old.max[1])/2-8)<.01);
 assert.ok(Math.abs(now.size[2]-old.size[2])<.001);
 const rotated=bounds([{buffer:await render({...p,secondary_edit_tilt:90},'part_2')}]);
 assert.ok(Math.abs(rotated.size[0]-old.size[1])<.01&&Math.abs(rotated.size[1]-old.size[0])<.01);
});
test('stand edit preview lays the real parts flat without mutating print buffers',async()=>{
 const b=await render({},'part_1'),before=b.slice(0),m={part:'part_1',buffer:b};
 const laid=calligraphyEditPreview(base,[m]);
 const d=bounds([m]).size,e=bounds(laid).size;
 assert.deepEqual(e,[d[0],d[2],d[1]]);assert.deepEqual(new Uint8Array(b),new Uint8Array(before));
 const edited=await render({primary_edit_tilt:12,primary_edit_scale:1.1},'part_1');
 assert.ok(topology(edited).closed);
});

test('primary-only manual scale is uniform, translation is real and no secondary is created',async()=>{
 const p={display_mode:'flat',show_second_name:false,edge_radius:0},before=bounds([{buffer:await render(p,'part_1')}]);
 const after=bounds([{buffer:await render({...p,primary_edit_x:10,primary_edit_y:-7,primary_edit_scale:1.2},'part_1')}]);
 for(const axis of [0,1])assert.ok(Math.abs(after.size[axis]/before.size[axis]-1.2)<.002);
 assert.ok(Math.abs((after.min[0]+after.max[0]-before.min[0]-before.max[0])/2-10)<.01);
 assert.ok(Math.abs((after.min[1]+after.max[1]-before.min[1]-before.max[1])/2+7)<.01);
 assert.equal(await render(p,'part_2'),null);
});
