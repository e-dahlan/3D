import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCustomizer,defaults,partsOf,rewriteSource,allPartOf} from '../src/lib/parser.js';
import {visualArabic,bidiRuns,contextual} from '../src/lib/arabic.js';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {dimensionsFor,fitsBed,printers} from '../src/lib/printers.js';
import {binarySTL,meshDimensions} from '../src/lib/mesh.js';
const data=Object.fromEntries(fonts.map(f=>[f,readFileSync(new URL('../public/fonts/'+f+'.ttf',import.meta.url))]));
const sample=name=>readFileSync(new URL('../src/models/'+name+'.scad',import.meta.url),'utf8');
function stlCount(b){const n=new DataView(b).getUint32(80,true);assert.ok(n>0);assert.equal(b.byteLength,84+50*n);return n;}
test('SCAD customizer: ranges, options, escapes, booleans, color, nested locals and hidden',()=>{
 const s='/* [Dimensions] */\nwidth=60; // [20:150]\nheight=50; // [10:5:100]\nshape="round"; // ["round","hex","square"]\nadd_hole=true;\nlabel="دحلان \\"A\\"";\nbase_color="#222222";\nmodule local(){ secret=12; }\n/* [Hidden] */\nexport_part="all"; // ["all","part_1","part_2"]';
 const p=parseCustomizer(s);assert.equal(p.length,7);assert.equal(p[0].type,'range');assert.equal(p[0].min,20);assert.equal(p[0].max,150);assert.equal(p[1].step,5);assert.equal(p[2].options.length,3);assert.equal(p[3].type,'boolean');assert.equal(p[4].value,'دحلان "A"');assert.equal(p[5].type,'color');assert.equal(p[6].hidden,true);assert.deepEqual(partsOf(s),['part_1','part_2']);assert.equal(defaults(rewriteSource(s,{label:'مُحَمَّد "X"',width:92})).width,92);assert.equal(defaults(rewriteSource(s,{label:'مُحَمَّد "X"'})).label,'مُحَمَّد "X"');
});
test('Arabic contextual and Unicode bidi preserve English and numbers',()=>{
 assert.match(contextual('سلام'),/[\uFE70-\uFEFF]/);assert.match(visualArabic('دحلان 123 ABC'),/ABC 123/);assert.equal(visualArabic('Dahlan 123'),'Dahlan 123');
 const r=bidiRuns('دحلان 123 ABC');assert.equal(r[0][0],'ABC');assert.ok(r.some(x=>x[0]==='123'&&x[1]==='ltr'));assert.ok(r.some(x=>x[0].includes('دحلان')&&x[1]==='rtl'));
});
test('custom SCAD compiles and exports a binary STL',async()=>{
 const b=await compile('cube([12,34,56]);',data);assert.equal(stlCount(b),12);assert.equal(stlCount(binarySTL(b).buffer),12);
});
test('both sample models produce 2 nonempty aligned parts and a unified STL',async()=>{
 for(const model of ['keychain','bin']){
  const s=sample(model),p=defaults(s);assert.equal(partsOf(s).length,2);
  for(const part of ['part_1','part_2','all']){
   const b=await compile(prepareSource(s,{...p,export_part:part}),data);stlCount(b);stlCount(binarySTL(b).buffer);
  }
 }
});
test('Arabic extrusion with all three Arabic fonts and mixed-script layout',async()=>{
 for(const font of ['Cairo','Amiri','Tajawal']){
   const b=await compile('linear_extrude(1) text("السلام عليكم",font="'+font+'",size=10,direction="rtl");',data);stlCount(b);
 }
 const s=sample('keychain'),p=defaults(s);const b=await compile(prepareSource(s,{...p,label:'دحلان 123 ABC',export_part:'part_2'}),data);stlCount(b);
});

test('named export parts, uppercase All and fontconfig option parsing',()=>{
 const s=sample('Custom_Name_Generator'); const p=parseCustomizer(s);
 assert.equal(p.find(p=>p.name==='initial_letter')?.value,'K');
 assert.equal(p.find(p=>p.name==='arabic_font_preset')?.type,'select');
 assert.equal(allPartOf(s),'All');assert.deepEqual(partsOf(s),['English_Initial','Arabic_Name']);
 const monogram=sample('FINAL_Monogram_Customizer');assert.deepEqual(partsOf(monogram),['English_Initial','Arabic_Name',...Array.from({length:12},(_,i)=>'Decor_'+(i+1))]);
 assert.equal(parseCustomizer(monogram).find(p=>p.name==='export_part').hidden,true);
});
test('all nine supplied templates generate actual unified and separated STL meshes',async()=>{
 for(const name of ['Arabic_Cake_Topper_Generator','Arabic_Calligraphy_Bookmark_Generator','Car_Parking_Phone_Plate_Generator','Coffee_Cocoa_Stencil_Generator','Custom_Name_Generator','Dual_Name_Keychain_Generator','FINAL_Monogram_Customizer','Saudi_License_Plate_Generator','Snap_On_Cable_Label_Generator']){
  const s=sample(name),p=defaults(s),parts=partsOf(s);
  const b=await compile(prepareSource(s,{...p,export_part:allPartOf(s)}),data);stlCount(b);
  for(const part of parts){const optionalOrnament=name==='FINAL_Monogram_Customizer'&&/^Decor_\d+$/.test(part);
   if(optionalOrnament)continue; // Dedicated geometry tests enable and compile repeated ornaments.
   const result=await compile(prepareSource(s,{...p,export_part:part}),data,()=>{},name==='Saudi_License_Plate_Generator');if(result)stlCount(result);else assert.ok(['Strip_Color','Emblem_Color'].includes(part));}
  if(name==='FINAL_Monogram_Customizer'){const off=await compile(prepareSource(s,{...p,export_part:'Decor_1'}),data,()=>{},true);assert.equal(off,null);}
 }
});
test('printer presets and exact STL geometry dimensions, including non-square bed and oversize detection',async()=>{
 assert.ok(printers.length>=25);
 assert.deepEqual(dimensionsFor('k2se',[1,1,1]),[220,215,245]);
 assert.deepEqual(dimensionsFor('custom',[100,120,140]),[100,120,140]);
 const b=await compile('translate([10,-20,4])cube([40,50,60]);',data);
 const dims=meshDimensions([{buffer:b}]);assert.deepEqual(dims,[40,50,60]);
 assert.ok(fitsBed(dims,[40,50,60]));assert.ok(!fitsBed(dims,[39,50,60]));assert.ok(!fitsBed(dims,[40,50,59]));
});
test('Personalized examples stay intact and browser icons use MeshMakery branding',()=>{
 for(const [file,field,value] of [
   ['keychain','label','كيمو'],
   ['Dual_Name_Keychain_Generator','main_name','خالد'],
   ['FINAL_Monogram_Customizer','arabic_name','كيمو'],
   ['FINAL_Monogram_Customizer','initial_letter','K'],
   ['desk_sign','main_name','أحمد'],
   ['house_sign','label','منزل العائلة'],
   ['luggage','main_name','OMAR'],
 ])assert.equal(defaults(sample(file))[field],value);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.ok(html.includes('MeshMakery'));assert.ok(html.includes('https://meshmakery.com/'));
 assert.ok(html.includes('favicon.svg'));assert.ok(readFileSync(new URL('../public/favicon.svg',import.meta.url)).length>0);
 assert.ok(html.includes('icons/apple-touch-icon.png'));
 const manifest=JSON.parse(readFileSync(new URL('../public/manifest.webmanifest',import.meta.url),'utf8'));assert.equal(manifest.name,'MeshMakery');assert.equal(manifest.short_name,'MeshMakery');
 // Generated PNG icons are checked after production build by check-site-build.mjs.
});

test('short address normalizes four letters and digits without dropping leading zeros',async()=>{
 const {normalizeAddressLetters,normalizeAddressDigits,validShortAddress}=await import('../src/lib/address.js');
 assert.equal(normalizeAddressLetters('ab cD!'),'ABCD');
 assert.equal(normalizeAddressDigits('٠۰٣٩'),'0039');
 assert.equal(validShortAddress({short_letters:'ABCD',short_digits:'0039'}),true);
 assert.equal(validShortAddress({short_letters:'ABC',short_digits:'0039'}),false);
 assert.equal(validShortAddress({short_letters:'ABCD',short_digits:'039'}),false);
});
test('all additional fonts are registered, selectable and render distinct native glyph geometry',async()=>{
 const {extraFonts,expandFontParameter,fontFilesForParams}=await import('../src/lib/font-options.js');
 const {createHash}=await import('node:crypto');
 const parameter=parseCustomizer(sample('keychain')).find(p=>p.name==='font_name');
 const options=expandFontParameter(parameter).options;
 const sigs=new Set();
 for(const f of extraFonts){
  assert.ok(options.some(o=>o.value===f.family),f.family);
  const files=fontFilesForParams({font_name:f.family});
  assert.ok(files.includes(f.file),f.family);
  assert.equal(files.filter(n=>extraFonts.some(e=>e.file===n)).length,1);
  const selected=Object.fromEntries(files.map(file=>[file,data[file]]));
  const b=await compile('linear_extrude(1) text("'+(f.arabic?'دحلان':'DAHL 2030')+'",font="'+f.family+':style=Bold",size=10,direction="'+(f.arabic?'rtl':'ltr')+'");',selected);
  stlCount(b);
  const sig=createHash('sha256').update(Buffer.from(b).subarray(84)).digest('hex');
  assert.ok(!sigs.has(sig),f.family+' distinct geometry');sigs.add(sig);
 }
});
test('house plaque fits each mixed-script field independently, preserving number 41',async()=>{
 const s=sample('house_sign'),p=defaults(s);
 const code=prepareSource(s,{...p,house_number:'عمارة 3',label:'شقة رقم 41'});
 assert.match(code,/"41","ltr",false/);
 assert.match(code,/"3","ltr",false/);
 const b=await compile(code,data);stlCount(b);
});

test('one national address model exposes five visual styles, preserving entered address and text on selection',async()=>{
 const {nationalAddressModel,nationalAddressPresets,findAddressPreset,applyAddressPreset}=await import('../src/models/national-address-presets.js');
 assert.equal(nationalAddressModel.id,'national_address');
 const params={...defaults(sample('national_address')),short_letters:'WXYZ',short_digits:'0039',caption:'منزل دحلان 41',font_name:'Amiri',thickness:5};
 assert.equal(nationalAddressPresets.length,5);
 for(const preset of nationalAddressPresets){
  const next=applyAddressPreset(params,preset.style);
  assert.equal(next.address_style,preset.style);
  assert.equal(next.width,preset.width);
  assert.equal(next.height,preset.height);
  assert.equal(next.base_color,preset.base);
  assert.equal(next.text_color,preset.text);
  assert.equal(next.mount_type,preset.mount);
  assert.equal(next.short_letters,'WXYZ');
  assert.equal(next.short_digits,'0039');
  assert.equal(next.caption,'منزل دحلان 41');
  assert.equal(next.font_name,'Amiri');
  assert.equal(next.thickness,5);
  assert.equal(findAddressPreset(preset.id),preset);
  assert.deepEqual(applyAddressPreset(params,preset.id),next);
 }
});
test('Saudi emblem is embedded from the supplied SVG with proportional path contours',()=>{
 const s=sample('national_address');
 assert.match(s,/BEGIN supplied palm-and-swords SVG geometry/);
 assert.match(s,/scale\(\[sz\/864,sz\/864\]\)/);
 const block=s.split('// BEGIN supplied palm-and-swords SVG geometry')[1].split('// END supplied palm-and-swords SVG geometry')[0];
 const polygons=[...block.matchAll(/polygon\((\[.*\])\);/g)].map(m=>JSON.parse(m[1]));
 assert.deepEqual(polygons.map(p=>p.length),[280,304]);
 const pts=polygons.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 assert.ok(Math.abs(Math.max(...xs)-Math.min(...xs)-780)<1);
 assert.ok(Math.abs(Math.max(...ys)-Math.min(...ys)-864)<1);
});
