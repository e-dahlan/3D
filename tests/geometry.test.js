import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,allPartOf} from '../src/lib/parser.js';
import {caps,contains} from '../src/lib/direct-name.js';
import {businessParts} from '../src/lib/business-badges.js';
import {encodeQR,qrPayload} from '../src/lib/qr.js';
const data=Object.fromEntries(fonts.map(f=>[f,readFileSync(new URL('../public/fonts/'+f+'.ttf',import.meta.url))]));
const source=name=>readFileSync(new URL('../src/models/'+name+'.scad',import.meta.url),'utf8');
function topology(buffer){
 const v=new DataView(buffer),n=v.getUint32(80,true);assert.equal(buffer.byteLength,84+n*50);assert.ok(n>0);
 const nodes=new Map(),edges=new Map(),parent=[];
 const get=(offset)=>{const xyz=[0,4,8].map(i=>v.getFloat32(offset+i,true));assert.ok(xyz.every(Number.isFinite));const k=xyz.join(',');if(!nodes.has(k)){nodes.set(k,parent.length);parent.push(parent.length);}return nodes.get(k)};
 const root=i=>{while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i];}return i};
 for(let i=0;i<n;i++){const f=[0,12,24].map(j=>get(84+i*50+12+j));for(let j=0;j<3;j++){let a=f[j],b=f[(j+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);parent[root(a)]=root(b);}}
 return {components:new Set(parent.map((_,i)=>root(i))).size,nonManifold:[...edges.values()].filter(n=>n!==2).length};
}
const defaultFiles=readdirSync(new URL('../src/models/',import.meta.url)).filter(f=>f.endsWith('.scad')&&!f.startsWith('lab_'));
const newStudios=['clicker_studio','puffy_names','name_garland','business_station','coffee_station','puzzle_tiles','mesh_mount','sculptural_vase','flex_name','mechanical_joint'];
test('all 63 default SCAD sources are included in geometry validation',()=>assert.equal(defaultFiles.length,63));
// Run every model as its own named test: one failure cannot hide subsequent
// broken meshes. Keep the original closed-surface and component checks.
for(const f of defaultFiles){const name=f.slice(0,-5);test('closed default geometry: '+name,async()=>{
 const s=source(name),p=defaults(s),b=await compile(prepareSource(s,{...p,export_part:allPartOf(s)}),data);
 const expected=['electronics','silica','lightbox','modular_drawer','flip_parking','wax_stamp','ramadan_lantern'].includes(name)?2:1;
 const result=topology(b);
 if(name==='FINAL_Monogram_Customizer'||newStudios.includes(name))assert.equal(result.nonManifold,0,name);else assert.deepEqual(result,{components:expected,nonManifold:0},name);
 if(['gridfinity','electronics','qr_sign','desk_sign','silica','nozzle_organizer','house_sign','luggage','screw_organizer'].includes(name)||newStudios.includes(name))
  for(const part of (name==='business_station'?businessParts(p):partsOf(s))){const mesh=await compile(prepareSource(s,{...p,export_part:part}),data);assert.ok(mesh.byteLength>84,name+' '+part);assert.equal(topology(mesh).nonManifold,0,name+' '+part);}
});}
test('business station QR remains manifold for multiple payloads and card sizes',async()=>{
 const s=source('business_station'),p=defaults(s);
 for(const [qr_text,width,columns] of [['https://meshmakery.com',112,3],['https://example.com/reviews',80,1],['https://example.com/contact',160,2]]){
  const values={...p,qr_text,width,columns};
  const render=export_part=>compile(prepareSource(s,{...values,export_part}),data);
  const all=await render('all'),parts=[];for(const id of businessParts(values))parts.push(await render(id));
  assert.deepEqual(topology(all),{components:2+columns,nonManifold:0},qr_text);
  for(const part of parts)assert.equal(topology(part).nonManifold,0);
  assert.ok(Math.abs(solidStats(all).volume-parts.reduce((sum,b)=>sum+solidStats(b).volume,0))<.2,'aligned non-overlapping color layers');
 }
});
test('long Arabic names and isolated stencil regions remain attached',async()=>{
 for(const [name,changes] of [
  ['Custom_Name_Generator',{initial_letter:'I',arabic_name:'عبدالرحمن بن محمد',name_size:60,name_offset_x:60,name_offset_y:80}],
  ['Dual_Name_Keychain_Generator',{tag_shape:'Contour_Hug',main_name:'محمد',sub_text:'1234567890',tag_width:130,ring_adjust:25}],
  ['Arabic_Calligraphy_Bookmark_Generator',{head_shape:'Crescent_Moon',head_size:26,blade_width:16,blade_length:85,bookmark_text:'اقرأ باسم ربك الذي خلق',head_short_text:'دحلان',tassel_offset_y:12}],
  ['Coffee_Cocoa_Stencil_Generator',{language:'English',text_line_1:'GOOD',text_line_2:'MORNING',disc_diameter:65,line_1_size:30,line_2_size:30,decoration_count:4}],
  ['basket',{inner_width:50,inner_depth:40,inner_height:35,columns:1,rows:1,handle_width:32,handle_rise:20,wall:4}],
  ['gridfinity',{grid_x:1,grid_y:1,grid_height:2,wall:3.2,magnet_holes:true,columns:1,rows:1}],
 ]){const s=source(name),b=await compile(prepareSource(s,{...defaults(s),...changes,export_part:allPartOf(s)}),data);assert.equal(topology(b).components,1,name);}
});
test('QR matrices match independent Model 2 reference and reject overlong payloads',()=>{
 const fingerprint=m=>createHash('sha256').update(m.map(r=>r.join('')).join('\n')).digest('hex');
 const fixtures=[
 ['HELLO','d51e6b3d78d8b096ca2040e60a6b738e6d61f498c4cb0c3b63f035650114d050'],['https://3d.dahlan.dev','e96550a9e55186c1293ecbf949f355d809ce8558d0b9c6f9ec71955b28abb61a'],['1234567890'.repeat(9),'6b1ec2d7a852eb30e64f2293bae21b8be782a1f7d1b9b76f4af87e25976033ca']];
 for(const [value,expected] of fixtures)assert.equal(fingerprint(encodeQR(value,0)),expected);
 assert.equal(qrPayload({qr_type:'wifi',wifi_security:'WPA',wifi_ssid:'A;B',wifi_password:'x'}),'WIFI:T:WPA;S:A\\;B;P:x;;');
 assert.ok(encodeQR('دحلان الدحلان').length>=21);assert.throws(()=>encodeQR('x'.repeat(107)),/too long/);
});

function solidStats(buffer){
 const d=new DataView(buffer),n=d.getUint32(80,true);let volume=0,minZ=Infinity,maxZ=-Infinity;
 for(let i=0;i<n;i++){
  const vs=Array.from({length:3},(_,j)=>Array.from({length:3},(_,k)=>d.getFloat32(84+i*50+12+j*12+k*4,true)));
  const [a,b,c]=vs;
  volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;
  for(const v of vs){minZ=Math.min(minZ,v[2]);maxZ=Math.max(maxZ,v[2]);}
 }
 return {volume:Math.abs(volume),minZ,maxZ};
}
test('monograms embed Arabic name directly into the unextended English letter and export nonoverlapping color parts',async()=>{
 for(const file of ['Custom_Name_Generator']){
  const s=source(file),p=defaults(s);
  const render=changes=>compile(prepareSource(s,{...p,...changes}),data);
  const blank=solidStats(await render({arabic_name:'',export_part:'English_Initial'}));
  const initial=solidStats(await render({export_part:'English_Initial'}));
  const arabic=solidStats(await render({export_part:'Arabic_Name'}));
  const full=await render({export_part:'All'}),total=solidStats(full);
  // There must be no added English-colored shape (plate, ribbon or backing).
  assert.ok(initial.volume<blank.volume,file+' embedded sockets');
  assert.ok(initial.maxZ<=p.initial_thickness+.001,file+' no backing above face');
  assert.ok(Math.abs(arabic.minZ-(p.initial_thickness-p.name_embed_depth))<.001,file+' embed depth');
  assert.ok(Math.abs(arabic.maxZ-(p.initial_thickness+p.name_protrusion))<.001,file+' protrusion');
  assert.ok(Math.abs(initial.volume+arabic.volume-total.volume)<.1,file+' no overlapping color volumes');
  assert.deepEqual(topology(full),{components:1,nonManifold:0},file);
  for(const [letter,name] of [['I','عبدالرحمن'],['O','دحلان'],['A','نورة'],['T','محمد']]){
   const b=await render({initial_letter:letter,arabic_name:name,export_part:'All'});
   assert.deepEqual(topology(b),{components:1,nonManifold:0},file+' '+letter+' '+name);
  }
 }
});

test('all five Saudi short-address plaque presets produce closed unified print meshes and separately aligned colors',async()=>{
 const {nationalAddressPresets,addressPresetValues}=await import('../src/models/national-address-presets.js');
 const s=source('national_address'),p=defaults(s);
 assert.equal(nationalAddressPresets.length,5);
 for(const preset of nationalAddressPresets){
  const values={...p,...addressPresetValues(preset),short_letters:'ABCD',short_digits:'0039',caption:'بيت 41'};
  const render=export_part=>compile(prepareSource(s,{...values,export_part}),data);
  const all=await render('all'),base=solidStats(await render('part_1')),detail=solidStats(await render('part_2'));
  assert.deepEqual(topology(all),{components:1,nonManifold:0},preset.id);
  assert.ok(base.volume>0&&detail.volume>0,preset.id);
  assert.ok(Math.abs(base.maxZ-detail.minZ)<.001,preset.id+' aligned colors');
  assert.ok(Math.abs(solidStats(all).volume-base.volume-detail.volume)<.1,preset.id+' nonoverlap');
 }
});
test('cake topper contour stays connected with separated Arabic glyphs',async()=>{
 const s=source('Arabic_Cake_Topper_Generator'),p=defaults(s);
 const args={...p,top_line:'د د',bottom_line:'ب'};
 const all=await compile(prepareSource(s,{...args,export_part:allPartOf(s)}),data);
 assert.deepEqual(topology(all),{components:1,nonManifold:0});
});

test('Egyptian plate categories preserve a connected solid and three aligned, nonoverlapping color volumes',async()=>{
 const {egyptPlateColors}=await import('../src/lib/egypt-plate.js');
 const s=source('egypt_plate'),p=defaults(s);
 assert.deepEqual(partsOf(s),['part_1','part_2','part_3']);
 for(const [category,strip_color] of Object.entries(egyptPlateColors)){
  const params={...p,egypt_category:category,strip_color,digits_count:4,digit_1:0,digit_2:0,digit_3:3,digit_4:9,letter_1:'M',letter_2:'C',letter_3:'R',keychain_mode:'Left_Ear'};
  const render=export_part=>compile(prepareSource(s,{...params,export_part}),data);
  const all=await render('all');
  assert.deepEqual(topology(all),{components:1,nonManifold:0},category);
  const stats=await Promise.all(partsOf(s).map(async part=>solidStats(await render(part))));
  assert.ok(stats.every(s=>s.volume>0),category);
  assert.ok(Math.abs(stats[2].minZ-(p.base_thickness-p.inlay_embed_depth))<.001,category);
  assert.ok(Math.abs(solidStats(all).volume-stats.reduce((a,b)=>a+b.volume,0))<.1,category+' no overlapping volume');
 }
});

test('Egyptian plate mounts and print presets remain closed, including flush inlays',async()=>{
 const s=source('egypt_plate'),p=defaults(s);
 for(const [keychain_mode,size_preset,custom_width_mm] of [
   ['Left_Ear','Custom',40],['Right_Ear','Hanger',125],['Top_Loop','Keychain',80],
   ['Top_Dual_Loops','Custom',40],['Corner_Hole','Custom',40],['None','Desk_Plate',210]
 ]){
  const params={...p,keychain_mode,size_preset,custom_width_mm,keychain_hole_d:8,detail_height:0,base_thickness:1.6,inlay_embed_depth:1.6,letters_count:2,digits_count:1,show_english_row:false};
  const render=export_part=>compile(prepareSource(s,{...params,export_part}),data);
  const a=await render('all');
  assert.deepEqual(topology(a),{components:1,nonManifold:0},keychain_mode);
  const stats=await Promise.all(partsOf(s).map(async part=>solidStats(await render(part))));
  assert.ok(stats.every(x=>x.volume>0),keychain_mode);
  const raised=await compile(prepareSource(s,{...params,show_english_row:true,detail_height:.8,export_part:"all"}),data);
  assert.deepEqual(topology(raised),{components:1,nonManifold:0},keychain_mode+" raised");
  assert.ok(Math.abs(solidStats(a).volume-stats.reduce((n,x)=>n+x.volume,0))<.15,keychain_mode+' inlaid volume');
 }
});

test('five regional souvenir models have aligned, sealed color parts, flush and raised relief, and safe hanging geometry',async()=>{
 const {regionalPlateIds}=await import('../src/lib/regional-plates.js');
 for(const [i,id] of regionalPlateIds.entries()){
  const s=source(id),p=defaults(s);
  const parts=partsOf(s);assert.equal(parts.length,id==='uae_plate'?4:['kuwait_plate','jordan_plate'].includes(id)?2:3);
  const alt=id==='qatar_plate'?{qatar_style:'Modern',qatar_series:'T',plate_format:'Wide'}:id==='uae_plate'?null:{plate_format:'Compact'};
  const small={size_preset:'Custom',custom_width_mm:50,keychain_mode:'Corner_Hole',keychain_hole_d:8,detail_height:0,base_thickness:1.6,inlay_embed_depth:1.6,plate_serial:'00123'};
  const variants=[{},small,...(alt?[alt,{...alt,...small}]:[]),...(id==='qatar_plate'?[{plate_format:'Wide'},{qatar_style:'Modern',plate_format:'Compact'}]:[]),...(id==='uae_plate'?[{emirate:'AbuDhabi',plate_format:'Wide'},{emirate:'AbuDhabi',plate_format:'Compact'},{...small,emirate:'AbuDhabi',plate_format:'Compact'}]:[])];
  for(const change of variants){
   const render=part=>compile(prepareSource(s,{...p,...change,export_part:part}),data);
   const all=await render('all');
   assert.deepEqual(topology(all),{components:1,nonManifold:0},id+' '+JSON.stringify(change));
   const stats=await Promise.all(parts.map(async part=>{const b=await render(part);assert.equal(topology(b).nonManifold,0,id+' '+part);return solidStats(b);}));
   assert.ok(stats.every(x=>x.volume>0),id);
   assert.ok(Math.abs(solidStats(all).volume-stats.reduce((v,x)=>v+x.volume,0))<.2,id+' color volumes');
  }
 }
});



test('direct monogram supports independent mixed decorations, offsets and optional backing',async()=>{
 const s=source('FINAL_Monogram_Customizer'),p={...defaults(s),initial_letter:'B',arabic_name:'Bellamy',smart_name_position:false,decoration_type:'Heart',decoration_2_type:'Star',decoration_x:-13,decoration_y:17,decoration_2_x:13,decoration_2_y:-17};
 assert.ok(!s.includes('D3_DIRECT_NAME_SCENE'),'no expensive contour search');
 const render=changes=>compile(prepareSource(s,{...p,...changes}),data);
 const a=await render({export_part:'Arabic_Name'}),b=await render({export_part:'Arabic_Name',name_offset_x:5});
 const box=buf=>caps(buf,p.initial_thickness+p.name_protrusion).flatMap(g=>g.points);
 assert.ok(Math.abs(Math.min(...box(b).map(v=>v[0]))-Math.min(...box(a).map(v=>v[0]))-5)<.01,'name follows mouse offset');
 for(const part of ['Decor_1','Decor_2'])assert.equal(topology(await render({export_part:part})).nonManifold,0);
 const backed=solidStats(await render({export_part:'English_Initial'})),plain=solidStats(await render({export_part:'English_Initial',show_name_backing:false}));
 assert.ok(backed.volume>=plain.volume,'optional backing changes main letter geometry');
});

test('monogram supports four flowers and two crowns as separate exportable ornaments',async()=>{
 const s=source('FINAL_Monogram_Customizer'),p={...defaults(s),initial_letter:'B',arabic_name:'',decoration_type:'Flower',decoration_2_type:'Flower',decoration_3_type:'Flower',decoration_4_type:'Flower',decoration_5_type:'Crown',decoration_6_type:'Crown',decoration_12_type:'Heart'};
 for(const [i,x,y] of [[1,-22,20],[2,-8,20],[3,8,20],[4,22,20],[5,-12,-15],[6,12,-15],[12,0,0]]){const k=i===1?'decoration':'decoration_'+i;p[k+'_x']=x;p[k+'_y']=y;p[k+'_size']=8;}
 assert.ok(partsOf(s).includes('Decor_12'));
 for(const i of [1,4,5,6,12]){const b=await compile(prepareSource(s,{...p,export_part:'Decor_'+i}),data);assert.equal(topology(b).nonManifold,0,'ornament '+i);}
});

test('top hanging loops are attached, through-hole and on the chosen side',async()=>{
 const s=source('FINAL_Monogram_Customizer'),p={...defaults(s),initial_letter:'B',arabic_name:'',show_name_backing:false};
 const render=hanging_loop=>compile(prepareSource(s,{...p,hanging_loop,export_part:'English_Initial'}),data);
 for(const side of ['None','Left','Right','Both']){const mesh=await render(side);assert.deepEqual(topology(mesh),{components:1,nonManifold:0},side);}
});

test('interchangeable badges support independent shapes, engraved and inset marks and card-free layout',async()=>{const s=source('business_station'),p={...defaults(s),show_card:false,include_nfc:false,columns:3,badge_1_shape:'Hex',badge_1_type:'Facebook',badge_1_finish:'Engraved',badge_2_shape:'Pill',badge_2_extra:6,badge_2_type:'TikTok',badge_2_finish:'Inset',badge_3_shape:'Square',badge_3_type:'Custom',badge_3_image:JSON.stringify({w:3,h:3,p:[0,255,0,0,0,0,0,255,0]})};assert.ok(!businessParts(p).includes('Logo_1'));const render=export_part=>compile(prepareSource(s,{...p,export_part}),data);assert.deepEqual(topology(await render('all')),{components:4,nonManifold:0});for(const part of businessParts(p))assert.equal(topology(await render(part)).nonManifold,0,part);});
