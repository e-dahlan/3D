import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCustomizer,defaults,partsOf,rewriteSource} from '../src/lib/parser.js';
import {visualArabic,bidiRuns,contextual} from '../src/lib/arabic.js';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {binarySTL} from '../src/lib/mesh.js';
const data=Object.fromEntries(fonts.map(f=>[f,readFileSync(new URL('../public/fonts/'+f+'.ttf',import.meta.url))]));
const sample=name=>readFileSync(new URL('../src/models/'+name+'.scad',import.meta.url),'utf8');
function stlCount(b){const n=new DataView(b).getUint32(80,true);assert.ok(n>0);assert.equal(b.byteLength,84+50*n);return n;}
test('SCAD customizer: ranges, options, escapes, booleans, color, nested locals and hidden',()=>{
 const s='/* [Dimensions] */\nwidth=60; // [20:150]\nheight=50; // [10:5:100]\nshape="round"; // ["round","hex","square"]\nadd_hole=true;\nlabel="إدريس \\"A\\"";\nbase_color="#222222";\nmodule local(){ secret=12; }\n/* [Hidden] */\nexport_part="all"; // ["all","part_1","part_2"]';
 const p=parseCustomizer(s);assert.equal(p.length,7);assert.equal(p[0].type,'range');assert.equal(p[0].min,20);assert.equal(p[0].max,150);assert.equal(p[1].step,5);assert.equal(p[2].options.length,3);assert.equal(p[3].type,'boolean');assert.equal(p[4].value,'إدريس "A"');assert.equal(p[5].type,'color');assert.equal(p[6].hidden,true);assert.deepEqual(partsOf(s),['part_1','part_2']);assert.equal(defaults(rewriteSource(s,{label:'مُحَمَّد "X"',width:92})).width,92);assert.equal(defaults(rewriteSource(s,{label:'مُحَمَّد "X"'})).label,'مُحَمَّد "X"');
});
test('Arabic contextual and Unicode bidi preserve English and numbers',()=>{
 assert.match(contextual('سلام'),/[\uFE70-\uFEFF]/);assert.match(visualArabic('إدريس 123 ABC'),/ABC 123/);assert.equal(visualArabic('Edrees 123'),'Edrees 123');
 const r=bidiRuns('إدريس 123 ABC');assert.equal(r[0][0],'ABC');assert.ok(r.some(x=>x[0]==='123'&&x[1]==='ltr'));assert.ok(r.some(x=>x[0].includes('إدريس')&&x[1]==='rtl'));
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
 const s=sample('keychain'),p=defaults(s);const b=await compile(prepareSource(s,{...p,label:'إدريس 123 ABC',export_part:'part_2'}),data);stlCount(b);
});
