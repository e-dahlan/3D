import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {nameScale,radialResize} from '../src/lib/monogram-resize.js';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {fontFilesForParams} from '../src/lib/font-options.js';
import {bounds} from '../src/lib/three-mf.js';
test('direct drag scales proportionally and cannot flip or collapse the name',()=>{
 assert.equal(radialResize([10,5],[15,7.5],1),1.5);
 assert.equal(radialResize([10,5],[20,10],2),1.5);
 assert.equal(radialResize([10,5],[-10,-5],1),.25);
 assert.equal(nameScale(undefined),1);
 assert.equal(nameScale(2,2),3);
});
test('manual drag factor preserves original Arabic and Latin contours, rotation and Z thickness',async()=>{
 const s=fs.readFileSync('src/models/FINAL_Monogram_Customizer.scad','utf8'),base=defaults(s);
 assert.ok(!s.includes('smart_name_position'));
 for(const label of ['كيمو','KIMO']){
  const p={...base,arabic_name:label,name_tilt_angle:13,export_part:'Arabic_Name'};
  const fonts=Object.fromEntries(fontFilesForParams(p).map(n=>[n,fs.readFileSync('public/fonts/'+n+'.ttf')]));
  const a=bounds([{buffer:await compile(prepareSource(s,p),fonts)}]);
  const b=bounds([{buffer:await compile(prepareSource(s,{...p,name_drag_scale:1.25}),fonts)}]);
  for(const axis of [0,1])assert.ok(Math.abs(b.size[axis]/a.size[axis]-1.25)<.005,JSON.stringify({label,a,b}));
  assert.ok(Math.abs(a.size[2]-b.size[2])<.001);
 }
});
