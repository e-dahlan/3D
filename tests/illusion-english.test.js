import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {defaults,parseCustomizer} from '../src/lib/parser.js';
import {fontFilesForParams,expandFontParameter,englishFamilies} from '../src/lib/font-options.js';
import {cleanSettings} from '../src/lib/design-settings.js';
import {normalizeIllusionName,illusionPairs} from '../src/lib/lab-data.js';
import {stylesFor} from '../src/models/visual-styles.js';
import {illusionViewPolygons} from '../src/lib/illusion-layout.js';
import {indexedMesh} from '../src/lib/three-mf.js';

const scad=fs.readFileSync('src/models/lab_illusion.scad','utf8'),base=defaults(scad);
const old={label:'دحلان',second_text:'إدريس',arabic_font:'Noto Kufi Arabic:style=Bold',font_name:'Cairo:style=Bold',connect_arabic_dots:true,font_size:18};
test('Dual text only offers English names, fonts and images; old links migrate safely',()=>{
 assert.equal(base.label,'DUAL');assert.equal(base.second_text,'NAME');
 assert.ok(!Object.hasOwn(base,'arabic_font')&&!Object.hasOwn(base,'connect_arabic_dots'));
 assert.equal(stylesFor('lab_illusion').length,0);
 assert.ok(stylesFor('lab_sweep').some(p=>p.key==='arabic'));
 assert.ok(stylesFor('calligraphy_name').some(p=>p.key==='arabic-only'));
 const font=expandFontParameter(parseCustomizer(scad).find(p=>p.name==='font_name'),true);
 assert.ok(font.options.every(o=>englishFamilies.includes(o.value.split(':')[0])));
 assert.deepEqual(cleanSettings(scad,{params:old}).params,{font_size:18});
 assert.deepEqual(cleanSettings(scad,{params:{label:'AHMED أحمد',second_text:'NAME'}}).params,{label:'AHMED',second_text:'NAME'});
 assert.equal(normalizeIllusionName('دحلان DUAL!'),' DUAL');
 assert.deepEqual(illusionPairs(old),[['D','N'],['U','A'],['A','M'],['L','E']]);
 const code=prepareSource(scad,{...base,...old});
 assert.match(code,/label="DUAL"/);assert.match(code,/second_text="NAME"/);
 assert.doesNotMatch(code,/\p{Script=Arabic}|illusion_continuous|arabic_font/u);
 for(const p of ['public/thumbnails','public/actions'])assert.ok(!fs.readdirSync(p).some(n=>/^lab_illusion-+arabic/.test(n)));
});
test('English model remains a watertight dual-view sculpture',async()=>{
 const fonts=Object.fromEntries(fontFilesForParams(base).map(n=>[n,fs.readFileSync('public/fonts/'+n+'.ttf')]));
 const render=p=>compile(prepareSource(scad,{...base,...p,export_part:'sculpture'}),fonts);
 const original=await render({});
 const fallback=await render({...old,font_size:base.font_size});
 assert.deepEqual(new Uint8Array(fallback),new Uint8Array(original));
 const mesh=await render({label:'NOVA',second_text:'MUSE'});
 const indexed=indexedMesh(mesh),edges=new Map();
 for(const t of indexed.triangles)for(let i=0;i<3;i++){
  const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);
  edges.set(k,(edges.get(k)||0)+1);
 }
 assert.ok([...edges.values()].every(n=>n===2));
 for(const j of [0,1])assert.ok(illusionViewPolygons(mesh,j,base.thickness+.49).length>0);
});
