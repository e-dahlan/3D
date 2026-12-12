import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import JSZip from 'jszip';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {illusionSymbols,illusionLayout,normalizeIllusionName,appendIllusionSymbol,illusionDecorPatch,illusionProfileSource,splitIllusionProfiles,illusionGesture,illusionStability} from '../src/lib/illusion-symbols.js';
import {cleanParams} from '../src/lib/design-settings.js';
import {bounds,makePrintPlan,exportThreeMF} from '../src/lib/three-mf.js';
import {inspectTopology,analyzeMesh} from '../src/lib/print-analysis.js';
import {stylesFor} from '../src/models/visual-styles.js';
const source=fs.readFileSync('src/models/lab_illusion.scad','utf8'),base=defaults(source),fontData=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const render=(p={},part='all',src=source)=>compile(prepareSource(src,{...base,...p,export_part:part}),fontData,()=>{},true);
const closed=(b,msg)=>{assert.ok(b,msg+' exists');const t=inspectTopology([[{buffer:b}]],1000000);assert.ok(t?.closed,msg+' '+JSON.stringify(t));};
test('paste supported emoji, manual insertion and automatic filler keep both names unchanged',()=>{
 assert.equal(normalizeIllusionName('KIMO❤️⭐🙂👑✨🦋🌙🌸⚡🎵'),'KIMO♥★☺♛✦🦋☾✿⚡♫');
 assert.equal(appendIllusionSymbol('AHMED','♥',2),'AH♥MED');
 const p={label:'AHMED',second_text:'MOHAMD',illusion_balance:'auto',illusion_balance_symbol:'heart'};
 const auto=illusionLayout(p);assert.equal(auto.pairs.length,6);assert.equal(auto.filled,1);assert.equal(auto.pairs.map(r=>r[0]).join(''),'AHMED♥');assert.equal(auto.pairs.map(r=>r[1]).join(''),'MOHAMD');assert.equal(p.label,'AHMED');
 const manual=illusionLayout({...p,label:'AHMED♥',illusion_balance:'manual'});assert.deepEqual(manual.pairs,auto.pairs);
 const mixed=illusionLayout({label:'A♥B',second_text:'ABCDEFG',illusion_balance:'off'});assert.equal(mixed.pairs.map(r=>r[0]).join(''),'A♥B');
 assert.equal(illusionLayout({...p,label:'A',illusion_balance_max:2}).filled,2);
});
test('decorative slots, locks, transforms, and visual styles preserve editable texts',()=>{
 const p={...base,label:'AHMED♥',second_text:'MOHAMD',illusion_decor_1_type:'star',illusion_decor_1_side:'left',illusion_decor_2_type:'heart',illusion_decor_2_side:'right',illusion_decor_2_locked:true};
 const x=illusionLayout(p);assert.equal(x.cells[0].slot,1);assert.equal(x.cells.at(-1).slot,2);assert.deepEqual(x.cells[0].pair,['★','★']);assert.deepEqual(x.cells.at(-1).pair,['♥','♥']);
 assert.deepEqual(illusionDecorPatch(p,2,{scale:1.3}),{});assert.equal(illusionDecorPatch(p,1,{scale:1.3}).illusion_decor_1_scale,1.3);
 assert.deepEqual(cleanParams(source,{label:p.label,illusion_decor_2_locked:true,illusion_decor_2_type:'heart'}),{label:p.label,illusion_decor_2_locked:true,illusion_decor_2_type:'heart'});
 assert.equal(stylesFor('lab_illusion').length,3);assert.ok(stylesFor('lab_illusion').every(s=>Object.keys(s.params).join(',')==='illusion_base_style'));
});
test('heart substitutes for one missing letter in actual solid, and is distinct from a normal letter',async()=>{
 const p={label:'AHMED',second_text:'MOHAMD',illusion_balance:'auto',illusion_balance_symbol:'heart'};
 const a=await render(p),b=await render({...p,illusion_balance_symbol:'star'}),manual=await render({...p,illusion_balance:'manual',label:'AHMED♥'});
 closed(a,'auto heart');closed(b,'auto star');closed(manual,'manual heart');assert.notEqual(analyzeMesh(a).volume,analyzeMesh(b).volume);assert.ok(Math.abs(analyzeMesh(a).volume-analyzeMesh(manual).volume)<.01);
 console.log('ILLUSION PAIR PASS AHMED♥ / MOHAMD');
});
test('all ten vector shapes compile as real projected profiles without font fallback',async()=>{
 for(const {glyph,id} of illusionSymbols){
  const code=prepareSource(source,{...base,label:glyph,second_text:glyph},'native'),probe=code.slice(0,code.indexOf('// LAB_ILLUSION_ROW_SCENE'))+'\nlinear_extrude(1)profileA(0);';
  const mesh=await compile(probe,fontData);closed(mesh,id+' profile');assert.ok(analyzeMesh(mesh).volume>1,id);console.log('ILLUSION VECTOR PASS',id);
 }
});
test('three base forms, decorative colors, separate beds and AMS retain closed manufacturing meshes',async()=>{
 const p={...base,label:'KIMO♥',second_text:'NAME5',illusion_decor_1_type:'heart',illusion_decor_1_side:'left',illusion_decor_1_tilt:15,illusion_decor_1_scale:.9,illusion_separate_symbols:true,illusion_decor_2_type:'star'};
 for(const style of ['rounded','square','capsule'])closed(await render({...p,illusion_base_style:style,illusion_edge_radius:.3},'base'),style);
 const meshes=[];for(const part of ['base','sculpture','symbols']){const buffer=await render(p,part);closed(buffer,part);meshes.push({part,buffer});}
 for(let i=0;i<meshes.length;i++)for(let j=i+1;j<meshes.length;j++){const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':meshes[i].buffer,'b.stl':meshes[j].buffer});const vol=hit?analyzeMesh(hit).volume:0;assert.ok(vol<.02,'intersection '+meshes[i].part+' '+meshes[j].part+': '+vol);}
 const balance=illusionStability(meshes);assert.ok(balance&&balance.stable,'center of gravity inside actual base footprint');
 const bed=[220,220,250],colors={base:'#112233',sculpture:'#AA8833',symbols:'#EE77AA'};
 for(const mode of ['ams','separate']){const groups=makePrintPlan('lab_illusion',p,meshes,{mode,bed,colors});assert.ok(groups.length>0);assert.ok(groups.every(g=>bounds(g).size.every((n,i)=>n<=bed[i]+.01)));if(mode==='separate')assert.ok(groups.every(g=>new Set(g.map(m=>colors[m.part])).size===1));const zip=await JSZip.loadAsync(await exportThreeMF({model:'lab_illusion',params:p,meshes,groups,colors,bed,printMode:mode}));assert.ok(zip.file('3D/3dmodel.model'));}
});

test('exact edit profiles preserve separate decorative IDs, and dragging updates paired-cell spacing',async()=>{
 const p={label:'AHMED♥',second_text:'MOHAMD',illusion_decor_1_type:'heart',illusion_decor_1_side:'left'};
 const m=splitIllusionProfiles(await render(p,'all',illusionProfileSource(source)));
 assert.ok(m.some(x=>x.part==='illusion_name_profiles'));const d=m.find(x=>x.part==='illusion_decor_1');assert.ok(d);closed(d.buffer,'edit decoration');
 assert.deepEqual(illusionGesture(p,'illusion_decor_1',{dx:-3,ratio:1.2,delta:30}),{illusion_decor_1_gap:3,illusion_decor_1_scale:1.2,illusion_decor_1_tilt:30});
});

// Validate the hidden anchor in manufacturing parts, not just the preview.
test('symbol roots penetrate the base for inline, auto-filled and decorative symbols',async()=>{
 const cases=[
  {label:'♥',second_text:'M',illusion_balance:'manual'},
  {label:'A',second_text:'AB',illusion_balance:'auto',illusion_balance_symbol:'heart'},
  {label:'A',second_text:'B',illusion_decor_1_type:'heart',illusion_decor_1_side:'right',illusion_separate_symbols:true},
  {label:'★',second_text:'A',thickness:.8,tilt_angle:70},
 ];
 for(const [i,changes] of cases.entries()){
  const p={...base,...changes},part=p.illusion_separate_symbols?'symbols':'sculpture';
  const art=await render(p,part),plate=await render(p,'base'),full=await render(p);
  closed(art,'reinforced '+i);closed(plate,'socket '+i);closed(full,'full '+i);
  const b=bounds([{buffer:art}]),bottom=p.thickness-Math.min(p.illusion_root_depth,Math.max(.25,p.thickness-.4));
  assert.ok(Math.abs(b.min[2]-bottom)<.025,'real root depth '+i+' '+b.min[2]+' expected '+bottom);
  assert.ok(b.min[2]>=.39,'base underside remains intact');
  const blank=await render(p,'base',source.replace('module plate(){difference(){plate_blank();symbol_roots();}}','module plate(){plate_blank();}'));
  assert.ok(analyzeMesh(blank).volume-analyzeMesh(plate).volume>.05,'socket has physical volume '+i);
  const hit=await compile('intersection(){import("/a.stl");import("/b.stl");}',{},()=>{},true,{'a.stl':art,'b.stl':plate});
  assert.ok(!hit||analyzeMesh(hit).volume<.02,'base and root must not overlap '+i);
  console.log('ILLUSION ROOT PASS',i,b.min[2],analyzeMesh(blank).volume-analyzeMesh(plate).volume);
 }
});
