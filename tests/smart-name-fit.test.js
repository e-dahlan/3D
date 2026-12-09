import test from 'node:test';import assert from 'node:assert/strict';
import {smartNameFit,contains} from '../src/lib/direct-name.js';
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
