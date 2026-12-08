import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import JSZip from 'jszip';
import Pbf from 'pbf';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,parseCustomizer} from '../src/lib/parser.js';
import {LAB_IDS,LAB_MECHANICAL,crazyBlocks,decodeCrazyLayout,illusionPairs,shapedTextBlocks,normalizeSecret,wheelLetters,familyNodes,audioAmplitudes,decodeAudioData,mazeData,decodeMapData,demoMapData,mapExportCredits} from '../src/lib/lab-data.js';
import {mercator,unmercator,footprints,areaBounds,fetchLocationData,tileRange,vectorElements} from '../src/lib/lab-map.js';
import {bounds,indexedMesh,makePrintPlan,exportThreeMF,stlFromPrintPlan} from '../src/lib/three-mf.js';
import {binarySTL} from '../src/lib/mesh.js';
import {settingsHash,readHashSettings,cleanSettings} from '../src/lib/design-settings.js';
import {sweepColorKeys,sweepColorField,sweepPartColors,sweepColorControlVisible,migrateSweepParams} from '../src/lib/sweep-colors.js';
const fontData=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const source=id=>fs.readFileSync('src/models/'+id+'.scad','utf8');
const bed=[220,215,245];
const colors={};
function stats(buffer){
 const {vertices,triangles}=indexedMesh(buffer),edges=new Map(),parent=vertices.map((_,i)=>i);let volume=0;
 function r(a){while(a!==parent[a]){parent[a]=parent[parent[a]];a=parent[a];}return a;}
 for(const [a,b,c] of triangles){for(const [x,y] of [[a,b],[b,c],[c,a]]){let k=Math.min(x,y)+','+Math.max(x,y);edges.set(k,(edges.get(k)||0)+1);}parent[r(b)]=r(a);parent[r(c)]=r(a);const [p,q,s]=[vertices[a],vertices[b],vertices[c]];volume+=p[0]*(q[1]*s[2]-q[2]*s[1])+p[1]*(q[2]*s[0]-q[0]*s[2])+p[2]*(q[0]*s[1]-q[1]*s[0]);}
 return {components:new Set(parent.map((_,i)=>r(i))).size,closed:[...edges.values()].every(n=>n===2),volume:Math.abs(volume)/6};
}
async function render(id,changes={}){
 const s=source(id),params={...defaults(s),...changes},out=[];
 for(const part of partsOf(s).length?partsOf(s):['unified']){const b=await compile(prepareSource(s,{...params,export_part:part}),fontData,()=>{},true);if(b)out.push({part,buffer:b});}
 return {params,out};
}
const fixtures={
 lab_cryptex:{housing:1,wheels:5,core:1,retainer:1},
 lab_shadow:{stand:1,mask:1},lab_family:{branches:3,plaques:6},
 lab_rose:{flower_base:1,cam:1,guide:1,petals:6},
 lab_maze:{maze_body:1,maze_cap:1},lab_map:{frame:1,map_tile:1},lab_illusion:{base:1,sculpture:1}
};
test('Lab input algorithms preserve Arabic letters, family relationships, local audio and real geodata',()=>{
 assert.equal(normalizeSecret('أب ١٢'), 'اب12');const w=wheelLetters('دحلان');assert.equal(w.length,5);assert.equal(w.map(a=>a[0]).join(''),'دحلان');assert.ok(w.every(a=>new Set(a).size===12));
 const crazy=crazyBlocks({label:'أهلاً دحلان',crazy_seed:7});assert.deepEqual(crazy.map(x=>x[0]),['ن','حلا','د','هلاً','أ']);assert.deepEqual(shapedTextBlocks('دحلان').map(x=>x.text),['ن','حلا','د']);assert.equal(illusionPairs({label:'DAHLAN',second_text:'EDREES'}).length,6);assert.deepEqual(illusionPairs({label:'دحلان',second_text:'إدريس'}),[['D','N'],['U','A'],['A','M'],['L','E']]);assert.equal(crazyBlocks({label:'HELLO',crazy_seed:7}).length,5);assert.ok(decodeCrazyLayout(JSON.stringify({label:'HELLO',items:[[0,0,1,1,1]]})));
 const n=familyNodes('الجد\nالأب | الجد\nالابن | الأب\nالبنت | الأب');assert.deepEqual(n.map(v=>v[2]),[0,1,2,2]);assert.throws(()=>familyNodes('س | ص\nص | س'));
 const a=audioAmplitudes([Float32Array.from({length:400},(_,i)=>i<200?.15:.9)]);assert.ok(decodeAudioData(JSON.stringify(a)));assert.ok(a.slice(0,20).every(v=>v<.2));assert.ok(a.slice(20).every(v=>v>.99));
 const m=mazeData({label:'محمد',maze_seed:4,maze_difficulty:4});assert.deepEqual(m,mazeData({label:'محمد',maze_seed:4,maze_difficulty:4}));assert.notDeepEqual(m,mazeData({label:'محمد',maze_seed:5,maze_difficulty:4}));assert.equal(m.points.at(-1)[1],0);
 const xy=mercator(26.42,50.08,16),ll=unmercator(...xy,16);assert.ok(Math.abs(ll[0]-26.42)<1e-7&&Math.abs(ll[1]-50.08)<1e-7);
 const box=areaBounds(26.42,50.08,550),[s,wlon,nlat,e]=box;
 const buildings=footprints([{type:'way',tags:{height:'10'},geometry:[{lat:s+.0001,lon:wlon+.0001},{lat:s+.0001,lon:wlon+.0005},{lat:s+.0005,lon:wlon+.0005},{lat:s+.0005,lon:wlon+.0001},{lat:s+.0001,lon:wlon+.0001}]}],box,550,140);assert.equal(buildings.length,1);assert.ok(decodeMapData({...demoMapData(),buildings}));
 const settings={params:{secret_word:'خاص',audio_data:'private audio',map_data:'private map',family_members:'الجد'},colors:{},copies:1};const link=settingsHash('lab_cryptex',settings);assert.ok(!/private|secret_word|audio_data|map_data/.test(link));
 assert.ok(cleanSettings(source('lab_voice'),{params:{audio_data:JSON.stringify(a)}}).params.audio_data);
});
test('eleven Lab models: watertight parts, matching geometry, no positive solid intersections, grounded colored 3MF beds',async()=>{
 for(const id of LAB_IDS){
  const {params,out}=await render(id),palette=Object.fromEntries(out.map((m,i)=>[m.part,['#334455','#DDAA88','#FAF0DA','#4B6F55'][i]]));
  for(const part of out){const st=stats(part.buffer);assert.ok(st.closed,id+' '+part.part+' closed');assert.ok(st.volume>.1,id+' volume');if(fixtures[id]?.[part.part])assert.equal(st.components,fixtures[id][part.part],id+' '+part.part+' components');}
  for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':out[i].buffer,'b.stl':out[j].buffer});if(hit)assert.ok(stats(hit).volume<.03,id+' '+out[i].part+' vs '+out[j].part);}
  for(const mode of ['ams','separate']){
   const groups=makePrintPlan(id,params,out,{mode,colors:palette,bed});
   assert.ok(groups.length>0,id+' print groups');assert.ok(groups.every(g=>bounds(g).size.every((n,i)=>n<=bed[i]+.02)),id+' fits default K2 SE');
   if(mode==='separate'||LAB_MECHANICAL.has(id))assert.ok(groups.every(g=>new Set(g.map(m=>palette[m.part])).size===1),id+' color grouping');
   if(LAB_MECHANICAL.has(id))assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.01),id+' grounded');
   const zip=await JSZip.loadAsync(await exportThreeMF({model:id,params,meshes:out,groups,colors:palette,bed,printMode:mode}));
   const metadata=await zip.file('Metadata/model_settings.config').async('string');assert.equal((metadata.match(/<plate>/g)||[]).length,groups.length,id+' plate metadata');
   if(LAB_MECHANICAL.has(id)){const st=stats(stlFromPrintPlan(groups,bed));assert.ok(st.closed,id+' merged STL remains closed');}
  }
  console.log('LAB PASS',id);
 }
});
test('moving geometries remain distinct in alternate positions, and map/voice respond to actual inputs',async()=>{
 for(const [id,changes] of [
  ['lab_crazy',{label:'HELLO',crazy_style:'play',crazy_icon:'heart'}],['lab_illusion',{label:'NOVA',second_text:'MUSE'}],['lab_sweep',{caption:'عربي',third_text:'2026',underside_text:'ذكرى',sweep_icon:'heart',sweep_style:'fan',sweep_angle:69}],
 ['lab_rose',{open_angle:30,flower_diameter:90}],['lab_rose',{open_angle:15,flower_diameter:128}],
  ['lab_cryptex',{secret_word:'أمل',locked_preview:false,compartment_diameter:18,wheel_width:11}],
  ['lab_maze',{maze_preview:'open',height:48,maze_difficulty:6}],
  ['lab_shadow',{shadow_style:'moon',label:'محمد عبدالله',width:65,height:42}],
  ['lab_heritage',{heritage_style:'hejazi'}],['lab_heritage',{heritage_style:'asiri'}],
  ['lab_voice',{wave_style:'ribbon',audio_data:JSON.stringify(Array.from({length:40},(_,i)=>.1+(i%7)/8)),audio_link:'https://example.com'}],
  ['lab_map',{map_data:JSON.stringify({...demoMapData(),source:'OpenStreetMap / Open-Meteo',elevationAvailable:true})}],
 ]){const {out}=await render(id,changes);for(const m of out)assert.ok(stats(m.buffer).closed,id+' custom '+m.part);
  if(id==='lab_rose'){assert.equal(stats(out.find(m=>m.part==='petals').buffer).components,6);for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':out[i].buffer,'b.stl':out[j].buffer});if(hit)assert.ok(stats(hit).volume<.03,id+' alternate overlap');}}
  console.log('LAB VARIANT',id);
 }
});

test('New text artworks are distinct, watertight and grow with font controls',async()=>{
 const previous={lab_sweep:[84.642,42.545,36.447],lab_illusion:[37,7.111,7.485],lab_crazy:[103.169,32.132,8.4]};
 const icons=parseCustomizer(source('lab_crazy')).find(p=>p.name==='crazy_icon').options;
 assert.equal(icons.length,37);assert.equal(icons.find(o=>o.value==='robot').label,'Robot (روبوت)');
 assert.ok(icons.every(o=>/[\u0600-\u06ff]/.test(o.label)&&!/^[a-f][1-6]$/.test(o.value)));
 for(const id of Object.keys(previous)){
  const s=source(id),p=defaults(s),original=await compile(prepareSource(s,p),fontData),size=bounds([{buffer:original}]).size;
  assert.ok(size.some((n,i)=>Math.abs(n-previous[id][i])>2),id+' distinct dimensions '+size);
  assert.ok(stats(original).closed,id+' default is watertight');
  if(id==='lab_illusion')assert.ok(size[0]>size[1]*2.5,'dual-view cells must form one rail, not a square word lattice');
  if(id==='lab_sweep')assert.equal(stats(original).components,1,'swept letters and contour base must form one piece');
  const larger=id==='lab_sweep'?{top_font_size:30,bottom_font_size:30}:{font_size:id==='lab_illusion'?20:35};
  const bigger=await compile(prepareSource(s,{...p,...larger}),fontData),newSize=bounds([{buffer:bigger}]).size;
  assert.ok(newSize[0]>size[0]*1.25,id+' real font enlargement');
  if(id==='lab_illusion')continue;
  const ar=id==='lab_sweep'?{label:'إدريس',caption:'دحلان'}:{label:'دحلان',crazy_icon:'none',connect_art:true};
  const arabic=await compile(prepareSource(s,{...p,...ar}),fontData);assert.ok(stats(arabic).closed,id+' Arabic mesh closed');if(id==='lab_sweep')assert.equal(stats(arabic).components,1,id+' Arabic letters and base remain connected');
 }
});


test('Sweep color modes expose only relevant controls and preserve independent settings',()=>{
 const params={...defaults(source('lab_sweep')),sweep_main_color:'#112233',base_color:'#AA1111',lettering_color:'#11AA11',caps_color:'#1111AA'};
 const cases={
  single:[['#112233','#112233','#112233'],['sweep_color_mode','sweep_main_color']],
  face:[['#112233','#112233','#1111AA'],['sweep_color_mode','sweep_main_color','caps_color']],
  base:[['#AA1111','#112233','#112233'],['sweep_color_mode','sweep_main_color','base_color']],
  body:[['#112233','#11AA11','#112233'],['sweep_color_mode','sweep_main_color','lettering_color']],
  all:[['#AA1111','#11AA11','#1111AA'],['sweep_color_mode','base_color','lettering_color','caps_color']]
 };
 for(const [mode,[colors,fields]] of Object.entries(cases)){
  const p={...params,sweep_color_mode:mode};
  assert.deepEqual(Object.values(sweepPartColors(p)),colors);
  assert.deepEqual(sweepColorKeys.filter(key=>sweepColorControlVisible(key,p)),fields);
  const saved=cleanSettings(source('lab_sweep'),{params:p});
  assert.equal(saved.params.sweep_color_mode,mode);
  assert.deepEqual(sweepPartColors(saved.params),sweepPartColors(p));
  for(const part of ['base','lettering','caps']){
   const next={...p,[sweepColorField(part,p)]:'#DDAACC'};
   assert.equal(sweepPartColors(next)[part],'#DDAACC');
  }
 }
 assert.deepEqual(sweepPartColors({...params,part_to_generate:'text_caps'}),{caps:'#1111AA'});
 assert.deepEqual(migrateSweepParams({base_color:'#123456'}),{base_color:'#123456',sweep_color_mode:'single',sweep_main_color:'#123456'});
 assert.equal(migrateSweepParams({base_color:'#123456'},{unified:'#ABCDEF'}).sweep_main_color,'#ABCDEF');
});

test('Swept sculpture has independently colored base, letter bodies and exact terminal face caps',async()=>{
 const id='lab_sweep',s=source(id);
 assert.deepEqual(partsOf(s),['base','lettering','caps']);
 const palette={base:'#14213D',lettering:'#C88149',caps:'#F7E7CE'};
 for(const changes of [{},{label:'إدريس',caption:'دحلان',third_text:'2026',sweep_direction:'down',sweep_style:'pedestal',sweep_angle:45,letter_caps_thickness:1.8}]){
  const {params,out}=await render(id,changes);
  assert.equal(out.length,3);
  for(const mesh of out){const st=stats(mesh.buffer);assert.ok(st.closed,mesh.part+' closed');assert.ok(st.volume>1,mesh.part+' volume');}
  const unified=await compile(prepareSource(s,{...params,export_part:'all'}),fontData);
  const whole=stats(unified);assert.ok(whole.closed);assert.equal(whole.components,1);
  assert.ok(Math.abs(whole.volume-out.reduce((v,m)=>v+stats(m.buffer).volume,0))<.12,'the color volumes partition the original sculpture');
  assert.deepEqual(bounds(out).size.map(n=>n.toFixed(3)),bounds([{buffer:unified}]).size.map(n=>n.toFixed(3)));
  // The aligned 3MF contains the actual three selected filaments in one assembly.
  const ams=makePrintPlan(id,params,out,{colors:palette,mode:'ams',bed});
  assert.equal(ams.length,1);assert.equal(ams[0].length,3);
  const zip=await JSZip.loadAsync(await exportThreeMF({model:id,params,meshes:out,groups:ams,colors:palette,bed,printMode:'ams'}));
  const config=JSON.parse(await zip.file('Metadata/project_settings.config').async('string'));
  assert.deepEqual(config.filament_colour,Object.values(palette));
  if(!Object.keys(changes).length)for(const mode of ['single','face','base','body','all']){
   const settings={...params,sweep_color_mode:mode,sweep_main_color:'#334455',base_color:palette.base,lettering_color:palette.lettering,caps_color:palette.caps};
   const mapped=sweepPartColors(settings);
   const archive=await JSZip.loadAsync(await exportThreeMF({model:id,params:settings,meshes:out,colors:mapped,bed,printMode:'ams'}));
   const config=JSON.parse(await archive.file('Metadata/project_settings.config').async('string'));
   assert.equal(config.filament_colour.length,mode==='single'?1:mode==='all'?3:2,mode+' filament count');
   assert.deepEqual(config.filament_colour,[...new Set(Object.values(mapped))]);
  }
  const separate=makePrintPlan(id,params,out,{colors:palette,mode:'separate',bed});
  assert.equal(separate.length,3,'one bed per color');
  const faceBed=separate.find(g=>g.every(m=>m.part==='caps'));
  const b=bounds(faceBed);
  assert.ok(Math.abs(b.min[2])<.001);
  assert.ok(Math.abs(b.size[2]-params.letter_caps_thickness)<.002,'face thickness preserved and caps laid flat');
  const paramsWithColors={...params,base_color:palette.base,lettering_color:palette.lettering,caps_color:palette.caps};
  const saved=cleanSettings(s,{params:paramsWithColors});
  assert.deepEqual([saved.params.base_color,saved.params.lettering_color,saved.params.caps_color],Object.values(palette));
 }
 const {params,out}=await render(id,{part_to_generate:'text_caps',letter_caps_thickness:2});
 assert.deepEqual(out.map(m=>m.part),['caps']);
 assert.ok(Math.abs(bounds(out).size[2]-2)<.0001);
 const flat=makePrintPlan(id,params,out,{colors:palette,mode:'separate',bed});
 assert.ok(flat.every(g=>Math.abs(bounds(g).size[2]-2)<.0001));
});

test('Location source credits remain in exports without appearing in printable geometry',async()=>{
 const id='lab_map',s=source(id),map_data=JSON.stringify({...demoMapData(),source:'OpenStreetMap / Open-Meteo',elevationAvailable:true}),params={...defaults(s),map_data};
 const code=prepareSource(s,{...params,export_part:'map_text'});assert.ok(!code.includes('map_attribution'));assert.ok(!code.includes('© OSM'));
 const actual=await compile(code,fontData);const demo=await compile(prepareSource(s,{...params,map_data:'',export_part:'map_text'}),fontData);assert.deepEqual(new Uint8Array(actual),new Uint8Array(demo));
 const header=mapExportCredits(params);assert.ok(header.includes('openstreetmap.org/copyright'));assert.ok(header.includes('Copernicus DEM'));assert.equal(mapExportCredits({map_data:''}),'');
 const stl=binarySTL(actual,header);assert.ok(new TextDecoder().decode(new Uint8Array(stl.buffer,stl.byteOffset,80)).includes('openstreetmap.org/copyright'));
 const zip=await JSZip.loadAsync(await exportThreeMF({model:id,params,meshes:[{part:'map_text',buffer:actual}],groups:[[{part:'map_text',buffer:actual}]],bed}));
 assert.match(await zip.file('3D/3dmodel.model').async('string'),/Map data: OpenStreetMap contributors; openstreetmap.org\/copyright/);
});


test('Map generation uses visible building data and never silently replaces a relief after provider failure',async()=>{
 const z=14,x=10470,y=6945,[lat,lon]=unmercator((x+.5)*256,(y+.5)*256,z),selected=areaBounds(lat,lon,250);
 assert.deepEqual(tileRange(selected,z),[{x,y,z}]);
 const pbf=new Pbf();
 const writeFeature=(_,p)=>{p.writeVarintField(1,7);p.writePackedVarint(2,[0,0]);p.writeVarintField(3,3);p.writePackedVarint(4,[9,4036,4036,26,120,0,0,120,119,0,15]);};
 const writeLayer=(_,p)=>{p.writeStringField(1,'building');p.writeMessage(2,writeFeature,null);p.writeStringField(3,'render_height');p.writeMessage(4,(_,q)=>q.writeVarintField(5,12),null);p.writeVarintField(5,4096);p.writeVarintField(15,2);};
 pbf.writeMessage(3,writeLayer,null);const tile=pbf.finish();
 const realFetch=globalThis.fetch,requests=[];let fail=false;
 globalThis.fetch=async(url)=>{requests.push(url);if(url.includes('open-meteo'))return new Response(JSON.stringify({elevation:Array(64).fill(1)}));if(!fail&&url.endsWith('/planet'))return new Response(JSON.stringify({maxzoom:14,tiles:['https://tiles.openfreemap.org/test/{z}/{x}/{y}.pbf']}));if(!fail&&url.endsWith('.pbf'))return new Response(tile);throw Error('offline');};
 try{
  const r=await fetchLocationData(lat,lon,250,140);assert.equal(r.buildingSource,'OpenFreeMap');assert.equal(r.data.buildings.length,1);assert.ok(r.data.buildings[0][1]>3);assert.ok(r.complete);assert.ok(!requests.some(u=>u.includes('overpass-api')));
  fail=true;await assert.rejects(fetchLocationData(lat,lon,250,140),/BUILDINGS_UNAVAILABLE/);
  const [s,w,n,e]=selected,poly=[[w+(e-w)*.4,s+(n-s)*.4],[w+(e-w)*.6,s+(n-s)*.4],[w+(e-w)*.6,s+(n-s)*.6],[w+(e-w)*.4,s+(n-s)*.6],[w+(e-w)*.4,s+(n-s)*.4]];
  const cached=[{type:'Feature',geometry:{type:'Polygon',coordinates:[poly]},properties:{render_height:9}}];
  const f=await fetchLocationData(lat,lon,250,140,undefined,cached);assert.equal(f.data.buildings.length,1);assert.equal(f.complete,false);assert.ok(f.osm);
 }finally{globalThis.fetch=realFetch;}
});
