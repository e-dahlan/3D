import test from 'node:test';
import assert from 'node:assert/strict';
import {compile} from '../src/lib/compiler.js';
import {planJoints} from '../src/lib/joint-planner.js';
import {splitOversizedPlan} from '../src/lib/split-print.js';
import {bounds,indexedMesh} from '../src/lib/three-mf.js';
import {analyzePlan} from '../src/lib/print-analysis.js';
const vol=b=>analyzePlan([[{buffer:b}]]).volume;
function closed(buffer){const {triangles}=indexedMesh(buffer),edges=new Map();for(const f of triangles)for(let i=0;i<3;i++){const k=[f[i],f[(i+1)%3]].sort((a,b)=>a-b).join(',');edges.set(k,(edges.get(k)||0)+1)}return [...edges.values()].every(n=>n===2)}
test('hollow model gets actual pins in walls rather than in its empty center',async()=>{
 const buffer=await compile('difference(){cube([120,60,45]);translate([-1,2,2])cube([122,56,41]);}',{});
 const p=planJoints(buffer,0,60,.2,{type:'auto',count:2});
 assert.equal(p.joints.length,2);assert.ok(p.joints.every(j=>j.uv.some(v=>v<.05||v>.95)));
 const result=await splitOversizedPlan([[{part:'source',buffer}]],[70,65,60],.2,()=>{},{jointType:'auto',jointCount:2,efficient:true});
 assert.equal(result.joined,1);assert.equal(result.pinCount,2);assert.ok(result.groups.some(g=>g.some(m=>m.joiner)));
 const halves=result.groups.flat().filter(m=>!m.joiner);assert.ok(halves.reduce((n,m)=>n+vol(m.buffer),0)<vol(buffer));
 assert.ok(result.groups.flat().every(m=>closed(m.buffer)));
});
test('manual round, square and flat connectors produce matching cut sockets and separate printable pin bed',async()=>{
 const buffer=await compile('cube([80,30,20]);',{});
 for(const type of ['round','square','flat']){
  const options={jointType:type,diameter:3,jointPoints:[[.3,.5],[.7,.5]],jointCount:2,manual:{axis:0,fraction:.5}};
  const result=await splitOversizedPlan([[{part:'source',buffer}]],[100,100,100],.2,()=>{},options);
  assert.equal(result.pinCount,2);assert.equal(result.joined,1);assert.equal(result.groups.length,3);
  assert.ok(result.jointDetails[0].joints.every(j=>j.type===type));
  assert.ok(result.groups.flat().every(m=>closed(m.buffer)));
  assert.ok(result.groups.flat().filter(m=>!m.joiner).reduce((s,m)=>s+vol(m.buffer),0)<vol(buffer));
  assert.ok(result.groups.flat().filter(m=>m.joiner).every(m=>vol(m.buffer)>0));
 }
});
test('manual points in hollow space or too close to an edge are rejected explicitly',async()=>{
 const buffer=await compile('difference(){cube([80,30,20]);translate([-1,2,2])cube([82,26,16]);}',{});
 const p=planJoints(buffer,0,40,.2,{points:[[.5,.5],[0,0]],type:'round',diameter:3});
 assert.deepEqual(p.invalid,[0,1]);assert.equal(p.joints.length,0);
 await assert.rejects(splitOversizedPlan([[{part:'source',buffer}]],[100,100,100],.2,()=>{},{jointPoints:[[.5,.5]],manual:{axis:0,fraction:.5}}),{code:'manual-joints'});
});
test('thin plate chooses a flat connector in solid material, not a large circular pin',async()=>{
 const buffer=await compile('cube([120,40,1.6]);',{});
 const p=planJoints(buffer,0,60,.15,{type:'auto',count:2});
 assert.equal(p.joints.length,2);assert.ok(p.joints.every(j=>j.type==='flat'));
});
