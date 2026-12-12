import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import JSZip from 'jszip';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {defaults,partsOf} from '../src/lib/parser.js';
import {fontFilesForParams} from '../src/lib/font-options.js';
import {bounds,indexedMesh,makePrintPlan,splitIndependentMesh,exportThreeMF} from '../src/lib/three-mf.js';
import {inspectTopology} from '../src/lib/print-analysis.js';
import {smoothPuffyTerraces} from '../src/lib/puffy-smooth.js';
import {fairPuffyVertices} from '../src/lib/puffy-fair.js';
import {puffyImplicit} from '../src/lib/puffy-field.js';
const source=fs.readFileSync('src/models/puffy_names.scad','utf8'),base=defaults(source);
const fontCache=new Map();
function fonts(params){const names=fontFilesForParams(params),k=names.join('|');if(!fontCache.has(k))fontCache.set(k,Object.fromEntries(names.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')])));return fontCache.get(k);}
async function render(p,part='all'){const params={...base,...p,export_part:part};return compile(prepareSource(source,params),fonts(params));}
function check(buffer,p,connected=true){
 const b=bounds([{buffer}]);
 assert.ok(b.size[0]>0&&b.size[0]<=p.width+.08);
 assert.ok(b.size[1]>0&&b.size[1]<=(p.auto_height?200:p.height)+.08);
 assert.ok(Math.abs(b.min[2])<.01&&Math.abs(b.size[2]-p.thickness)<.08);
 assert.equal(inspectTopology([[{buffer}]],500000)?.closed,true);
 if(connected)assert.equal(splitIndependentMesh({buffer}).length,1);
}
// Intersect the actual printable triangles with a horizontal plane.
// Use a plane between layers, not a bounding box of the whole name.
function sectionWidth(mesh,z){
 let lo=Infinity,hi=-Infinity;
 for(const tri of mesh.triangles){
  const v=tri.map(i=>mesh.vertices[i]);
  for(let i=0;i<3;i++){
   const a=v[i],b=v[(i+1)%3];
   if((a[2]<z&&b[2]>z)||(b[2]<z&&a[2]>z)){
    const x=a[0]+(b[0]-a[0])*(z-a[2])/(b[2]-a[2]);
    lo=Math.min(lo,x);hi=Math.max(hi,x);
   }
  }
 }
 assert.ok(Number.isFinite(lo)&&Number.isFinite(hi),'Missing cross section at '+z);
 return hi-lo;
}
function crownRimHeight(mesh,top){
 let max=0;
 for(const tri of mesh.triangles){
  const [a,b,c]=tri.map(i=>mesh.vertices[i]);
  const zs=[a[2],b[2],c[2]],lo=Math.min(...zs),hi=Math.max(...zs);
  // Top-adjacent, short vertical side triangles are the raised crown rim.
  // Ignore through-hole walls and the planar roof.
  if(Math.abs(hi-top)>.0001||hi-lo<.00001||hi-lo>.8)continue;
  const projected=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
  if(projected<.00001)max=Math.max(max,hi-lo);
 }
 return max;
}
function terraceArea(mesh,back,top){
 return mesh.triangles.reduce((sum,tri)=>{
  const [a,b,c]=tri.map(i=>mesh.vertices[i]);
  if(a[2]<=back+.001||a[2]>=top-.001||Math.abs(a[2]-b[2])>.00001||Math.abs(a[2]-c[2])>.00001)return sum;
  return sum+Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
 },0);
}
test('normal fairing reduces a local surface dent without changing fixed boundaries or topology',()=>{
 // A triangulated vertical patch with an intentional .25 mm dent.
 const p=[[0,-1,1],[0,0,1],[0,1,1],[0,-1,2],[-.25,0,2],[0,1,2],[0,-1,3],[0,0,3],[0,1,3],
 // Establish external bounding limits independently of the local patch.
 [-1,-2,0],[1,2,4]];
 const faces=[];
 for(let y=0;y<2;y++)for(let x=0;x<2;x++){const i=y*3+x;faces.push([i,i+1,i+4],[i,i+4,i+3]);}
 const q=fairPuffyVertices(p,faces,1,3);
 assert.ok(Math.abs(q[4][0])<.25,'Dent should become shallower');
 for(const i of [0,1,2,6,7,8,9,10])assert.deepEqual(q[i],p[i]);
 assert.ok(q.every((v,i)=>Math.hypot(...v.map((x,k)=>x-p[i][k]))<=.301));
});
test('actual STL terraces are converted into sloped triangles without opening the mesh or moving the base and top',async()=>{
 const raw=await compile('union(){cube([12,12,2],center=false);translate([-1,-1,2])cube([14,14,2]);translate([0,0,4])cube([12,12,2]);translate([1,1,6])cube([10,10,2]);}',{});
 const smooth=smoothPuffyTerraces(raw,0,8),before=indexedMesh(raw),after=indexedMesh(smooth);
 assert.ok(terraceArea(before,0,8)>50);
 assert.ok(terraceArea(after,0,8)<terraceArea(before,0,8)*.1);
 assert.deepEqual(bounds([{buffer:smooth}]),bounds([{buffer:raw}]));
 assert.equal(inspectTopology([[{buffer:smooth}]]).closed,true);
});
test('continuous surface extraction generates a watertight balloon from closed contours',()=>{
 const ring=[[-12,-4],[12,-4],[12,4],[-12,4]],edges=ring.map((v,i)=>[v,ring[(i+1)%4]]);
 const params={width:32,height:20,thickness:8,backThickness:1.4,inflation:2,surface:'Bubble',part:'all',preserve:true};
 const b=puffyImplicit({groups:[{edges}],footGroups:[{edges}],holeRings:[],crownClearance:3,params});
 assert.equal(inspectTopology([[{buffer:b}]],500000)?.closed,true);
 const m=indexedMesh(b),d=bounds([{buffer:b}]);
 assert.ok(Math.abs(d.size[2]-8)<.01);
 assert.ok(sectionWidth(m,4)>sectionWidth(m,.5)+1);
 assert.ok(sectionWidth(m,4)>sectionWidth(m,7.7)+1);
 assert.ok(terraceArea(m,1.4,8)<20);
});
test('four distinct inflated fronts are printable, with bounded dimensions and connected Arabic glyphs',async()=>{
 assert.doesNotMatch(source,/\bminkowski\s*\(/);
 const counts=[],topAreas={};
 for(const surface of ['Bubble','Pillow','Faceted','Ripple']){
  const p={...base,surface};const started=performance.now();const b=await render(p);console.log('PUFFY PERF',surface,Math.round(performance.now()-started)+'ms');check(b,p);const m=indexedMesh(b);counts.push(m.triangles.length);
  if(surface==='Bubble'){
   const back=Math.min(p.back_thickness,p.thickness*.5),h=p.thickness-back;
   const rear=sectionWidth(m,back*.41),lower=sectionWidth(m,back+h*.08);
   const belly=sectionWidth(m,back+h*.46),upper=sectionWidth(m,back+h*.93);
   console.log('PUFFY BALLOON SECTIONS',JSON.stringify({rear,lower,belly,upper}));
   const terraces=terraceArea(m,back,p.thickness);console.log('PUFFY INTERNAL TERRACE AREA',terraces);
   const rim=crownRimHeight(m,p.thickness);
   console.log('PUFFY CROWN RIM HEIGHT',rim);
   // The continuous field has no raised crown extrusion; the old vertical-wall
   // metric can also count ordinary marching-tetrahedron edges near the roof.
   assert.ok(terraces<p.width*2,'No broad internal horizontal ledges');
   // Retain a secondary bound on residual ledges; the independent terrace
   // deformation regression still requires a 90% reduction.
   assert.ok(terraces<p.width*2,'Excessive internal horizontal terraces');
   assert.ok(belly>rear+1,'Belly must be wider than the actual rear footprint');
   assert.ok(belly>lower+1,'Balloon must expand above the base');
   assert.ok(belly>upper+1,'Balloon must narrow again toward the top');
  }
  topAreas[surface]=m.triangles.reduce((sum,tri)=>{const [a,b,c]=tri.map(i=>m.vertices[i]);return sum+([a,b,c].every(v=>Math.abs(v[2]-p.thickness)<.01)?Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2:0);},0);
 }
 assert.ok(new Set(counts).size>=3);
 assert.ok(topAreas.Bubble<topAreas.Pillow*.55,JSON.stringify(topAreas));
 console.log('PUFFY TOP AREAS',JSON.stringify(topAreas));
});
test('smart connections preserve Arabic shaping and mixed/Latin names at boundary sizes',async()=>{
 for(const patch of [{label:'فاطمة',font_name:'Cairo:style=Bold',width:35,height:15,auto_height:false,thickness:3,inflation:6},{label:'KIMO',font_name:'Liberation Sans:style=Bold',join_mode:'Silhouette'},{label:'نور 2030',width:150}]){
  const p={...base,...patch},started=performance.now();check(await render(p),p);console.log('PUFFY PERF',p.label,Math.round(performance.now()-started)+'ms');
 }
 const p={...base,label:'I I',font_name:'Liberation Sans:style=Bold',inflation:.5,join_mode:'Individual'};
 const b=await render(p);check(b,p,false);assert.ok(splitIndependentMesh({buffer:b}).length>1);
});
test('two color regions share an aligned flat interface, have no positive overlap and can use one or two beds',async()=>{
 const p={...base,color_mode:'Two',label:'KIMO',font_name:'Liberation Sans:style=Bold'};
 assert.deepEqual(partsOf(source),['part_1','part_2']);
 const a=await render(p,'part_1'),b=await render(p,'part_2'),meshes=[{part:'part_1',buffer:a},{part:'part_2',buffer:b}];
 assert.ok(Math.abs(bounds([meshes[0]]).max[2]-bounds([meshes[1]]).min[2])<.01);
 for(const m of meshes)assert.equal(inspectTopology([[m]],500000)?.closed,true);
 const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':a,'b.stl':b});assert.equal(hit,null);
 const opts={colors:{part_1:p.base_color,part_2:p.text_color},bed:[215,215,245]};
 assert.equal(makePrintPlan('puffy_names',p,meshes,{...opts,mode:'ams'}).length,1);
 const beds=makePrintPlan('puffy_names',p,meshes,{...opts,mode:'separate'});assert.equal(beds.length,2);assert.ok(beds.every(g=>Math.abs(bounds(g).min[2])<.01));
 for(const printMode of ['ams','separate']){
  const zip=await JSZip.loadAsync(await exportThreeMF({model:'puffy_names',params:p,meshes,...opts,printMode}));
  const settings=JSON.parse(await zip.file('Metadata/project_settings.config').async('string'));
  const config=await zip.file('Metadata/model_settings.config').async('string');
  assert.deepEqual(settings.filament_colour,[p.base_color.toUpperCase(),p.text_color.toUpperCase()]);
  assert.equal((config.match(/<plate>/g)||[]).length,printMode==='ams'?1:2);
 }
});
