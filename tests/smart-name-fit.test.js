import test from 'node:test';import assert from 'node:assert/strict';
import {smartNameFit,adaptiveNameFit,decorMonogramLayout,contains} from '../src/lib/direct-name.js';
const poly=points=>({points,edges:points.map((p,i)=>[p,points[(i+1)%points.length]]),box:[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))]});
const rect=(x,y,w,h)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
const transform=(p,r)=>p.map((v,i)=>v*r.scale+r.shift[i]);
test('smart placement fits entire name and separate dots without bridges or clipping',()=>{
 const core=poly([[0,0],[12,0],[12,8],[28,8],[28,17],[12,17],[12,30],[0,30]]);
 const glyphs=[rect(-7,12,10,6),rect(5,12,10,6),rect(8,5,2,2)];
 const r=smartNameFit([core],glyphs);
 assert.ok(r.scale>0&&r.scale<=1);assert.equal(r.links,'');
 assert.ok(glyphs.every(g=>g.points.every(p=>contains(transform(p,r),core))));
});
test('a hole cannot be enclosed by a name even if its corners fit',()=>{
 const core=rect(0,0,30,30),hole=rect(10,10,10,10);
 core.edges.push(...hole.edges);core.points.push(...hole.points);
 const r=smartNameFit([core],[rect(5,5,20,20)]);
 assert.ok(r.scale<1);assert.equal(r.links,'');
 const points=rect(5,5,20,20).points.map(p=>transform(p,r));assert.ok(points.every(p=>contains(p,core)));
});
test('already supported name stays untouched',()=>{const r=smartNameFit([rect(0,0,40,30)],[rect(5,5,10,5)]);assert.deepEqual(r,{shift:[0,0],scale:1,links:''});});

test('adaptive layout uses the middle crossbar of an E, rather than shrinking the word into a corner',()=>{
 const E=poly([[0,0],[40,0],[40,7],[12,7],[12,16],[36,16],[36,25],[12,25],[12,34],[40,34],[40,41],[0,41]]);
 const glyphs=[rect(1,17,8,5),rect(10,17,10,5),rect(21,17,9,5),rect(4,13,2,2),rect(7,13,2,2)];
 const r=adaptiveNameFit([E],glyphs,{requestedTilt:0});
 assert.ok(r.scale>=.9,'large readable word');assert.ok(r.center[1]>13&&r.center[1]<28,'middle bar');assert.equal(r.links,'');
 const angle=r.angle*Math.PI/180;
 for(const [i,g] of glyphs.entries())for(const [x,y] of g.points){
  const off=r.markShifts?.[i]||[0,0],p=[(Math.cos(angle)*x-Math.sin(angle)*y*(r.ratio??1))*r.scale+r.shift[0]+off[0],(Math.sin(angle)*x+Math.cos(angle)*y*(r.ratio??1))*r.scale+r.shift[1]+off[1]];
  assert.ok(contains(p,E),'supported '+i);
 }
});

test('a disconnected word may adapt its baseline while keeping the initial unchanged and every glyph supported',()=>{
 const core=poly([[0,0],[50,0],[50,8],[13,8],[13,21],[43,21],[43,33],[13,33],[13,45],[50,45],[50,53],[0,53]]);
 const glyphs=[rect(0,19,9,13),rect(11,23,8,6),rect(21,24,8,6),rect(31,24,7,7),rect(3,15,2,2)];
 const r=adaptiveNameFit([core],glyphs,{requestedTilt:0});
 assert.ok(r.wordWidth>0);assert.equal(r.links,'');
 const a=(r.angle||0)*Math.PI/180;
 for(const [i,g] of glyphs.entries())for(const [x,y] of g.points){
  const off=r.markShifts?.[i]||[0,0],q=r.ratio??1;
  assert.ok(contains([(Math.cos(a)*x-Math.sin(a)*y*q)*r.scale+r.shift[0]+off[0],(Math.sin(a)*x+Math.cos(a)*y*q)*r.scale+r.shift[1]+off[1]],core));
 }
});

test('automatic target scales both small and oversized names to 50–75% of the actual initial width',()=>{
 for(const glyph of [rect(1,3,4,2),rect(-20,-10,120,30)]){
  const core=rect(0,0,60,45),r=adaptiveNameFit([core],[glyph]);
  assert.ok(r.wordWidth>=30&&r.wordWidth<=45.00001,'width '+r.wordWidth);
  const a=(r.angle||0)*Math.PI/180,q=r.ratio??1;
  for(const [x,y] of glyph.points)assert.ok(contains([(Math.cos(a)*x-Math.sin(a)*y*q)*r.scale+r.shift[0],(Math.sin(a)*x+Math.cos(a)*y*q)*r.scale+r.shift[1]],core));
 }
});
test('narrow supporting strokes fall back to a smaller safe fit, not protruding text',()=>{
 const core=poly([[0,0],[4,0],[4,35],[40,35],[40,39],[0,39]]);
 const glyph=rect(0,0,12,12),r=adaptiveNameFit([core],[glyph]);
 assert.ok(r.wordWidth<20&&r.wordWidth>0,'width '+r.wordWidth);
 const a=(r.angle||0)*Math.PI/180,q=r.ratio??1;
 for(const [x,y] of glyph.points)assert.ok(contains([(Math.cos(a)*x-Math.sin(a)*y*q)*r.scale+r.shift[0],(Math.sin(a)*x+Math.cos(a)*y*q)*r.scale+r.shift[1]],core));
});

test('decorative composition spans counters while the face remains 50–75% of the initial',()=>{
 const core=poly([[0,0],[12,0],[12,24],[44,24],[44,34],[12,34],[12,60],[0,60]]);
 const glyphs=[rect(-12,0,8,10),rect(0,0,8,10),rect(12,0,8,10),rect(14,14,3,3)];
 const r=decorMonogramLayout([core],glyphs,{fraction:.72,decor:'Heart',count:2,decorSize:10});
 assert.ok(r.wordWidth>=44*.50&&r.wordWidth<=44*.75+.00001);
 assert.ok(r.decorCount>0&&r.decorCount<=2);assert.ok(r.decorGeometry.includes('ornament_2d()'));
 const a=r.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 assert.ok(glyphs.some(g=>g.points.some(([x,y])=>!contains([(c*x-s*y)*r.scale+r.shift[0],(s*x+c*y)*r.scale+r.shift[1]],core))),'decorative mode permits counter-spanning name');
});
test('decorative layout respects width setting and optional ornaments',()=>{
 const core=rect(0,0,60,45),glyphs=[rect(-10,0,20,8)];
 const small=decorMonogramLayout([core],glyphs,{fraction:.50}),large=decorMonogramLayout([core],glyphs,{fraction:.75});
 assert.ok(Math.abs(small.wordWidth-30)<.01);assert.ok(Math.abs(large.wordWidth-45)<.01);
 assert.equal(small.decorGeometry,'');assert.equal(large.decorGeometry,'');
});
test('decorative layout connects an unsupported detached name contour in the backing color',()=>{
 const core=rect(0,0,10,40),glyphs=[rect(2,10,5,5),rect(20,10,4,4)];
 const r=decorMonogramLayout([core],glyphs,{smart:false});
 assert.equal(r.scale,1);assert.ok(r.links.includes('hull()'));
});
