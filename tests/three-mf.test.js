import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {readFileSync} from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf} from '../src/lib/parser.js';
import {exportThreeMF,printGroups,fitsPrintBed,indexedMesh} from '../src/lib/three-mf.js';
import {egyptPlateColors,normalizeEgyptDigits} from '../src/lib/egypt-plate.js';
const data=Object.fromEntries(fonts.map(f=>[f,readFileSync(new URL('../public/fonts/'+f+'.ttf',import.meta.url))]));
const source=name=>readFileSync(new URL('../src/models/'+name+'.scad',import.meta.url),'utf8');
async function readArchive(buf){
 const zip=await JSZip.loadAsync(buf);
 for(const p of ['[Content_Types].xml','_rels/.rels','3D/3dmodel.model','Metadata/model_settings.config','Metadata/project_settings.config'])assert.ok(zip.file(p),p);
 return {
  model:await zip.file('3D/3dmodel.model').async('string'),
  conf:await zip.file('Metadata/model_settings.config').async('string'),
  settings:JSON.parse(await zip.file('Metadata/project_settings.config').async('string'))
 };
}
const renderParts=async(file,params={})=>{
 const s=source(file),p={...defaults(s),...params},result=[];
 for(const part of partsOf(s))result.push({part,buffer:await compile(prepareSource(s,{...p,export_part:part}),data)});
 return result;
};
test('three-color Egypt plate is one aligned build item with exact filament slots and dimensions',async()=>{
 const meshes=await renderParts('egypt_plate');
 assert.equal(meshes.length,3);
 const colors={part_1:'#ffffff',part_2:'#202124',part_3:'#439DC7'};
 const a=await readArchive(await exportThreeMF({model:'egypt_plate',meshes,colors,bed:[220,215,245],name:'Egypt & Arabic'}));
 assert.equal((a.model.match(/<item /g)||[]).length,1);
 assert.equal((a.model.match(/<component /g)||[]).length,3);
 assert.equal((a.conf.match(/<plate>/g)||[]).length,1);
 assert.deepEqual(a.settings.filament_colour,['#FFFFFF','#202124','#439DC7']);
 assert.deepEqual(a.settings.printable_area,['0x0','220x0','220x215','0x215']);
 assert.deepEqual([...a.conf.matchAll(/<part .*?<metadata key="extruder" value="(\d+)"/g)].map(m=>+m[1]),[1,2,3]);
 assert.match(a.model,/Egypt &amp; Arabic/);
 assert.match(a.model,/displaycolor="#439DC7FF"/);
 assert.equal(printGroups('egypt_plate',{},meshes).length,1);
});
test('body and lid use distinct plates centered on selected bed without scaling each mesh',async()=>{
 const meshes=await renderParts('electronics');
 const a=await readArchive(await exportThreeMF({model:'electronics',meshes,colors:{part_1:'#123456',part_2:'#abcdef'},bed:[220,215,245]}));
 assert.equal(printGroups('electronics',{},meshes).length,2);
 assert.equal((a.conf.match(/<plate>/g)||[]).length,2);
 const transforms=[...a.model.matchAll(/<item objectid="\d+" transform="([^"]+)"/g)].map(m=>m[1].split(' ').map(Number));
 assert.equal(transforms.length,2);
 for(const [i,mesh] of meshes.entries()){
  const m=indexedMesh(mesh.buffer),t=transforms[i];
  assert.deepEqual(t.slice(0,9),[1,0,0,0,1,0,0,0,1]);
  assert.ok(Math.abs((m.min[0]+m.max[0])/2+t[9]-(110+i*264))<.00001);
  assert.ok(Math.abs(m.min[2]+t[11])<.00001);
 }
 assert.ok(fitsPrintBed('electronics',{},meshes,[100,100,100]));
 assert.equal(fitsPrintBed('electronics',{},meshes,[40,40,40]),false);
});
test('physically separate unified STL shells are split, color layers are not',async()=>{
 const buffer=await compile('cube([10,10,10]);translate([20,0,0])cube([5,5,5]);',data);
 const meshes=[{part:'unified',buffer}];
 const groups=printGroups('ready-example',{},meshes);
 assert.equal(groups.length,2);
 assert.ok(groups.every(g=>g.length===1&&g[0].componentCount===2));
 const a=await readArchive(await exportThreeMF({model:'ready-example',meshes,colors:{unified:'#ff0000'}}));
 assert.equal((a.conf.match(/<plate>/g)||[]).length,2);
 assert.deepEqual(a.settings.filament_colour,['#FF0000']);
 assert.equal(printGroups('plaque',{},[{part:'part_1',buffer},{part:'part_2',buffer}]).length,1);
});
test('snap-fit mode exports independent pieces, preserving source sockets',async()=>{
 const s=source('FINAL_Monogram_Customizer'),p=defaults(s),meshes=[];
 for(const part of ['SnapFit_Initial','SnapFit_Name']){
  const buffer=await compile(prepareSource(s,{...p,export_part:part}),data);meshes.push({part,buffer});
 }
 const groups=printGroups('monogram',{export_part:'Side_By_Side_SnapFit'},meshes);
 assert.equal(groups.length,2);assert.ok(groups.every(g=>g.length===1));
 assert.equal(groups[0][0].buffer,meshes[0].buffer);assert.equal(groups[1][0].buffer,meshes[1].buffer);
 const a=await readArchive(await exportThreeMF({model:'monogram',params:{export_part:'Side_By_Side_SnapFit'},meshes,colors:{SnapFit_Initial:'#1B9AAA',SnapFit_Name:'#F8F9FA'}}));
 assert.equal((a.conf.match(/<plate>/g)||[]).length,groups.length);
 assert.deepEqual(a.settings.filament_colour,['#1B9AAA','#F8F9FA']);
});
test('Geographic mainland SVG is retained proportionally and Egyptian input preserves Arabic digits and all 6 categories',()=>{
 const s=source('national_address');
 const poly=JSON.parse(s.match(/module saudi_shape\(\)\{\s*polygon\((\[.*?\])\);/s)[1]);
 const svg=readFileSync(new URL('../src/models/assets/saudi-outline.svg',import.meta.url),'utf8');
 const path=svg.match(/points="([^"]+)"/)[1].trim().split(/\s+/).map(v=>v.split(",").map(Number));
 assert.ok(poly.length>=70);
 assert.equal(poly.length,path.length);
 for(let i=0;i<poly.length;i++){
  assert.ok(Math.abs(poly[i][0]-path[i][0])<.00001);
  assert.ok(Math.abs(poly[i][1]+path[i][1])<.00001);
 }
 assert.equal(normalizeEgyptDigits('٠۰٣٩'),'0039');
 assert.equal(Object.keys(egyptPlateColors).length,6);
 const p=defaults(source("egypt_plate"));
 assert.deepEqual([p.letter_1,p.letter_2,p.letter_3],["M","C","R"]);
 assert.deepEqual([p.digit_1,p.digit_2,p.digit_3,p.digit_4],[2,0,3,0]);
 assert.equal(Object.hasOwn(egyptPlateColors,"police"),false);
 assert.doesNotMatch(source("egypt_plate"),/police|الشرطة/i);
});

test('regional catalog sources support independent designs, safe input and one aligned color build plate',async()=>{
 const {regionalPlateIds,serialLimit,normalizePlateNumbers,normalizePlateCode,validRegionalPlate}=await import('../src/lib/regional-plates.js');
 assert.equal(regionalPlateIds.length,5);
 assert.equal(normalizePlateNumbers('٠۰١٢٣٤٥',5),'00123');
 assert.equal(normalizePlateCode('a-b!'),'AB');
 for(const id of regionalPlateIds){
  const p=defaults(source(id));
  assert.doesNotMatch(source(id),/DAHL(?:AN)?[\s·.]+DECOR/i,id+' no branded footer');
  assert.equal(validRegionalPlate(id,p),true);
  assert.equal(validRegionalPlate(id,{...p,plate_serial:'1'.repeat(serialLimit(id)+1)}),false);
  assert.equal(validRegionalPlate(id,{...p,plate_serial:'001'}),true);
  const meshes=await renderParts(id);
  const colors={part_1:p.base_color,part_2:p.text_color,...(p.accent_color?{part_3:p.accent_color}:{}),...(p.secondary_color?{part_4:p.secondary_color}:{})};
  const a=await readArchive(await exportThreeMF({model:id,params:p,meshes,colors,bed:[220,215,245]}));
  assert.equal((a.conf.match(/<plate>/g)||[]).length,1,id);
  assert.equal((a.model.match(/<component /g)||[]).length,meshes.length,id);
  assert.deepEqual(a.settings.filament_colour,Object.values(colors).map(x=>x.toUpperCase()),id);
 }
 const uae=defaults(source('uae_plate'));
 assert.equal(validRegionalPlate('uae_plate',{...uae,emirate_code:'AA'}),true);
 assert.equal(validRegionalPlate('uae_plate',{...uae,emirate_code:''}),false);
 assert.equal(uae.emirate,'Dubai');
 assert.equal(uae.plate_format,'Wide');
 assert.equal(validRegionalPlate('uae_plate',{...uae,emirate:'AbuDhabi',region_number:'07',emirate_code:''}),true);
 assert.equal(validRegionalPlate('uae_plate',{...uae,emirate:'AbuDhabi',region_number:'AA'}),false);
 assert.equal(Object.hasOwn(defaults(source('kuwait_plate')),'accent_color'),false);
 assert.equal(Object.hasOwn(defaults(source('jordan_plate')),'accent_color'),false);
 for(const id of regionalPlateIds){
  assert.match(source(id),/body_bottom=bottom;/,id+' equal upper and lower margins');
  assert.doesNotMatch(source(id),/bottom_margin|footer_h/);
 }
 assert.match(source('uae_plate'),/module dubai_blue\(\)/);
 assert.match(source('uae_plate'),/module dubai_pink\(\)/);
 assert.equal(uae.accent_color,'#0090D7');
 assert.equal(uae.secondary_color,'#BA2C87');
 assert.match(source('qatar_plate'),/module qatar_emblem\(\)/);
 assert.equal(defaults(source('qatar_plate')).accent_color,'#89153D');

});

test('separate-by-color export groups all same-color pieces, lays side lettering flat, and packs them without collisions',async()=>{
 const meshes=await renderParts('bin',{label:'TOOLS'});
 const colors={part_1:'#406fbc',part_2:'#ff9a45'},bed=[220,215,245],opts={mode:'separate',colors,bed};
 const groups=printGroups('bin',{},meshes,opts);
 assert.equal(groups.length,2);
 assert.ok(groups.every(g=>g.every(m=>Math.abs(indexedMesh(m.buffer).min[2])<.081)));
 assert.ok(fitsPrintBed('bin',{},meshes,bed,opts));
 assert.equal(groups[1].length>2,true,'rim plus disconnected lettering');
 const a=await readArchive(await exportThreeMF({model:'bin',meshes,colors,bed,printMode:'separate'}));
 assert.equal((a.conf.match(/<plate>/g)||[]).length,2);
 assert.deepEqual(a.settings.filament_colour,['#406FBC','#FF9A45']);
 const same={part_1:'#abc123',part_2:'#ABC123'};
 const b=await readArchive(await exportThreeMF({model:'bin',meshes,colors:same,bed,printMode:'separate'}));
 assert.equal((b.conf.match(/<plate>/g)||[]).length,1);
 assert.deepEqual(b.settings.filament_colour,['#ABC123']);
 assert.ok(fitsPrintBed('bin',{},meshes,bed,{mode:'separate',colors:same}));
 const assembly=printGroups('bin',{},meshes,{mode:'ams',colors,bed});
 assert.equal(assembly.length,1);
 assert.equal(assembly[0][1].buffer,meshes[1].buffer);
});
test('Abu Dhabi long and compact layouts retain four colors, including the supplied logo',async()=>{
 for(const plate_format of ['Wide','Compact']){
  const meshes=await renderParts('uae_plate',{emirate:'AbuDhabi',plate_format,region_number:'07',plate_serial:'123'});
  const colors={part_1:'#F3F4F6',part_2:'#202124',part_3:'#4C4C4E',part_4:'#C32032'};
  const a=await readArchive(await exportThreeMF({model:'uae_plate',meshes,colors,printMode:'separate'}));
  assert.equal((a.conf.match(/<plate>/g)||[]).length,4);
  assert.deepEqual(a.settings.filament_colour,Object.values(colors));
 }
});

test('Saudi decorative plate hanging loops are exclusively base filament in every mounting position',async()=>{
 const s=source('Saudi_License_Plate_Generator'),p=defaults(s);
 for(const [plate_layout,plate_category] of [['Long_Euro','Private'],['Standard_Short','Commercial']]){
  const render=async (keychain_mode,export_part)=>indexedMesh(await compile(prepareSource(s,{...p,plate_layout,plate_category,keychain_mode,export_part}),data));
  const bare=await render('None','White_Base');
  for(const keychain_mode of ['Left_Ear','Right_Ear','Top_Loop','Top_Dual_Loops']){
   const base=await render(keychain_mode,'White_Base'),details=await render(keychain_mode,'Black_Details');
   assert.ok(base.min[0]<bare.min[0]-.1||base.max[0]>bare.max[0]+.1||base.max[1]>bare.max[1]+.1,keychain_mode);
   for(let axis=0;axis<2;axis++){
    assert.ok(details.min[axis]>=bare.min[axis]-.01,keychain_mode);
    assert.ok(details.max[axis]<=bare.max[axis]+.01,keychain_mode);
   }
   if(plate_category==='Commercial'){
    const strip=await render(keychain_mode,'Strip_Color');
    assert.ok(strip.min[0]>=bare.min[0]-.01&&strip.max[0]<=bare.max[0]+.01&&strip.min[1]>=bare.min[1]-.01&&strip.max[1]<=bare.max[1]+.01);
   }
  }
 }
});


test('Complete Saudi country word fits within every plate strip and stays disconnected from the frame',async()=>{
 const s=source('Saudi_License_Plate_Generator'),p=defaults(s);
 const probe=s.slice(0,s.lastIndexOf('if (terms_agreement == "Agree") {'));
 const withoutLabel=probe.replace(/\n[ \t]+strip_saudi_word_2d\(\);/g,'');
 assert.notEqual(probe,withoutLabel);
 for(const [plate_layout,width] of [['Long_Euro',122],['Standard_Short',84],['Absher_Special',128]]){
  for(const custom_width_mm of [40,80,250]){
   const values={...p,plate_layout,size_preset:'Custom',custom_width_mm,keychain_mode:'None'};
   const sc=prepareSource(withoutLabel,values);
   const word=await compile(sc+'\nlinear_extrude(1)strip_saudi_word_2d();',data);
   const mesh=indexedMesh(word),scale=custom_width_mm/width;
   const left=plate_layout==='Long_Euro'?-6.75+.55:width/2-(plate_layout==='Standard_Short'?12:10)+.55;
   const right=plate_layout==='Long_Euro'?6.75-.55:width/2-1.3-.22/scale;
   assert.ok(mesh.min[0]>left+.3,plate_layout+' '+custom_width_mm+' left gap');
   assert.ok(mesh.max[0]<right-.3,plate_layout+' '+custom_width_mm+' right gap');
   assert.ok(mesh.max[0]-mesh.min[0]>5,plate_layout+' word preserved');
   const overlap=await compile(sc+'\nlinear_extrude(1)intersection(){strip_saudi_word_2d();black_borders_and_text_2d();}',data,()=>{},true);
   assert.equal(overlap,null,plate_layout+' country word must not touch the frame or other letters');
  }
 }
 let first;
 for(const absher_logo of ['Vision_2030','Palm_Swords_Green','Palm_Swords_Black']){
  const v={...p,plate_layout:'Absher_Special',absher_logo,export_part:'Black_Details'};
  const black=await compile(prepareSource(s,v),data);
  if(first)assert.deepEqual(new Uint8Array(black),new Uint8Array(first),'all emblems retain the complete Saudi word');
  else first=black;
  const full=await compile(prepareSource(s,{...v,export_part:'All'}),data);
  assert.ok(full.byteLength>84);
 }
});
