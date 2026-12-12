import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fitMonogramName} from '../src/lib/monogram-fit.js';
import {caps,contains} from '../src/lib/direct-name.js';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {fontFilesForParams} from '../src/lib/font-options.js';
const poly=points=>({points,edges:points.map((p,i)=>[p,points[(i+1)%points.length]]),box:[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))]});
const rect=(x,y,w,h)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
test('large centered word with detached marks fits on actual E crossbar',()=>{
 const E=poly([[0,0],[42,0],[42,8],[12,8],[12,16],[37,16],[37,27],[12,27],[12,35],[42,35],[42,44],[0,44]]);
 const glyphs=[rect(-12,-2,7,4),rect(-4,-2,7,4),rect(4,-2,7,4),rect(-10,-5,2,2)];
 const layout=fitMonogramName([E],glyphs,{fraction:.72});
 assert.ok(layout.percent>=60,JSON.stringify(layout));
 const a=layout.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 assert.ok(glyphs.every(g=>g.points.every(([x,y])=>contains([(c*x-s*y)*layout.scale+layout.shift[0],(s*x+c*y)*layout.scale+layout.shift[1]],E))));
});
test('automatic placement respects real enclosed counters and user requested width',()=>{
 const outer=rect(0,0,60,40),hole=rect(20,10,20,20);outer.edges.push(...hole.edges);outer.points.push(...hole.points);
 const r=fitMonogramName([outer],[rect(-10,-3,20,6)],{fraction:.65});
 assert.ok(r.percent<=65.001&&r.percent>20);
});
test('actual Arabic name fits inside the real initial, manual position remains editable',async()=>{
 const src=fs.readFileSync('src/models/FINAL_Monogram_Customizer.scad','utf8'),base=defaults(src);
 for(const [initial_letter,arabic_name] of [['E','كيمو'],['K','نور']]){
  const p={...base,initial_letter,arabic_name},fonts=Object.fromEntries(fontFilesForParams(p).map(n=>[n,fs.readFileSync('public/fonts/'+n+'.ttf')]));
  const render=patch=>compile(prepareSource(src,{...p,...patch}),fonts);
  const core=caps(await render({export_part:'English_Initial'}),0),face=caps(await render({export_part:'Arabic_Name'}),p.initial_thickness+p.name_protrusion);
  assert.ok(face.length&&core.length);
  assert.ok(face.every(g=>g.points.every(v=>core.some(c=>contains(v,c)))),'No unsupported name points: '+initial_letter);
 }
});
