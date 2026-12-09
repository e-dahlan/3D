import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDesign} from '../src/lib/design-generators.js';
import {bounds} from '../src/lib/three-mf.js';
import {requireClosed,independentSolids,signedVolume} from '../src/lib/advanced-geometry.js';
test('relief is closed and has specified base and depth',async()=>{
 const b=await generateDesign({operation:'relief',artGrid:{w:3,h:2,p:[0,128,255,255,128,0]},artWidth:60,artBase:2,artDepth:4});
 requireClosed(b);assert.deepEqual(bounds([{buffer:b}]).size,[60,40,6]);
});
test('box preserves internal compartments and separately printable lid',async()=>{
 const boxSettings={inner:[20,15,12],wall:2,bottom:3,columns:2,rows:2,lid:false,clearance:.3};
 const b=await generateDesign({operation:'box',boxSettings});
 requireClosed(b);assert.deepEqual(bounds([{buffer:b}]).size,[46,36,15]);
 assert.ok(Math.abs(signedVolume(b)-(46*36*15-4*20*15*12))<.01);
 const lid=await generateDesign({operation:'box',boxSettings:{...boxSettings,lid:true}});
 assert.equal(independentSolids(lid).length,2);
});
test('mounting bracket with holes and reinforcing ribs is closed',async()=>{
 const b=await generateDesign({operation:'bracket',bracketSettings:{width:50,depth:35,height:40,wall:4,hole:4,holes:2,gusset:true}});
 requireClosed(b);assert.deepEqual(bounds([{buffer:b}]).size,[50,35,40]);
});
test('SVG extrusion is real geometry at requested dimensions',async()=>{
 const b=await generateDesign({operation:'svg',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20"><rect width="40" height="20"/></svg>',artWidth:80,artDepth:3});
 requireClosed(b);const size=bounds([{buffer:b}]).size;
 assert.ok(Math.abs(size[0]-80)<.02&&Math.abs(size[1]-40)<.02&&Math.abs(size[2]-3)<.02);
});
test('SVG external references are rejected',async()=>{await assert.rejects(generateDesign({operation:'svg',svg:'<svg><image href="https://example.com/a.png"/></svg>',artWidth:50,artDepth:3}),/invalid-svg/);});
