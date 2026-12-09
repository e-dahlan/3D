import test from 'node:test';
import assert from 'node:assert/strict';
import {designSource,compileDesign,connectorSource,pointMeasurement,printability} from '../src/lib/designer-tools.js';
import {testMesh,signedVolume,independentSolids,requireClosed} from '../src/lib/advanced-geometry.js';
import {geometryOperation} from '../src/lib/geometry-operations.js';
const shape=(kind,mode,size,position=[0,0,0])=>({kind,mode,size,position,rotation:[0,0,0]});
test('designer subtracts a centered through-hole from a box',async()=>{
 const b=await compileDesign(designSource([shape('box','add',[20,20,10]),shape('box','subtract',[4,4,20])]));
 requireClosed(b);assert.ok(Math.abs(signedVolume(b)-3840)<.01);
});
test('designer rejects invalid dimensions and first subtraction',()=>{
 assert.throws(()=>designSource([shape('box','subtract',[20,20,10])]),/invalid-values/);
 assert.throws(()=>designSource([shape('box','add',[20,-1,10])]),/invalid-values/);
});
test('Boolean difference and intersection use actual solids',async()=>{
 const buffer=testMesh(),second=testMesh(true),offset=[0,0,0];
 for(const [booleanMode,expected] of [['difference',52800],['intersection',4800]]){
  const r=await geometryOperation({operation:'merge',buffer,second,offset,booleanMode});requireClosed(r.buffer);assert.ok(Math.abs(signedVolume(r.buffer)-expected)<.01);
 }
});
test('sliding joints create two closed printable solids',async()=>{
 for(const joint of ['dovetail','tongue']){const b=await compileDesign(connectorSource({joint}));requireClosed(b);assert.equal(independentSolids(b).length,2);}
});
test('distance, angle and diameter measurements',()=>{
 assert.equal(pointMeasurement([[0,0,0],[3,4,0]],'distance'),5);
 assert.equal(pointMeasurement([[0,0,0],[1,0,0],[1,1,0]],'angle'),90);
 assert.ok(Math.abs(pointMeasurement([[1,0,0],[0,1,0],[-1,0,0]],'diameter')-2)<1e-9);
 assert.equal(pointMeasurement([[0,0,0],[1,0,0],[2,0,0]],'diameter'),null);
});
test('axis-aligned box has no unsupported downward overhangs',()=>{
 const result=printability(testMesh());assert.equal(result.scores.length,6);assert.ok(result.scores.every(s=>s.area===0));assert.equal(result.thin,0);
});

import {assemblyCollision} from '../src/lib/assembly-collision.js';
import {moved} from '../src/lib/three-mf.js';
test('assembly check distinguishes volumetric overlap from face contact',async()=>{
 const a={buffer:testMesh()},b={buffer:testMesh(true)};
 const result=await assemblyCollision({groups:[[a],[b]],jointDetails:[]});
 assert.equal(result.collisions.length,1);assert.ok(Math.abs(result.collisions[0].volume-4800)<.01);
 const touch=moved(b,2,[40,0,0]);
 const r=await assemblyCollision({groups:[[a],[touch]],jointDetails:[]});assert.equal(r.collisions.length,0);
});

import {splitOversizedPlan} from '../src/lib/split-print.js';
test('new axial keys integrate into automatic split and preserve assembly fit',async()=>{
 for(const jointType of ['hex','trapezoid','tongue']){
  const r=await splitOversizedPlan([[{part:'source',buffer:testMesh()}]],[40,45,30],.25,()=>{},{jointType,jointCount:1,diameter:5,connectors:true});
  assert.ok(r.jointDetails.length);assert.equal(r.jointDetails[0].joints[0]?.type,jointType);
  assert.ok(r.pinCount>0);for(const g of r.groups)for(const m of g)requireClosed(m.buffer);
  const check=await assemblyCollision({...r,motionSeam:r.jointDetails[0].path});assert.equal(check.motionSamples,8);assert.equal(check.collisions.length,0);
 }
});
test('sampled insertion can find interference absent from final pose',async()=>{
 const lower={...moved({buffer:testMesh(true)},2,[0,0,12]),piecePath:'0.0'};
 const upper={buffer:testMesh(true),piecePath:'0.1'};
 const r=await assemblyCollision({groups:[[lower],[upper]],jointDetails:[{path:'0',axis:2,cut:12,joints:[],mount:'lower'}],motionSeam:'0'});
 assert.equal(r.motionSamples,8);assert.ok(r.collisions.some(c=>c.distance>0));
});

import {pinPrimitive} from '../src/lib/joint-planner.js';
import {bounds} from '../src/lib/three-mf.js';
test('axial joint envelopes preserve cyclic seam axes and clearance',async()=>{
 for(const type of ['hex','trapezoid','tongue'])for(const axis of [0,1,2]){
  const j={type,w:6,h:4,depth:3,p:[0,0,0]};
  const pin=await compileDesign(pinPrimitive(j,axis,0)),socket=await compileDesign(pinPrimitive(j,axis,.25));
  const p=bounds([{buffer:pin}]).size,b=bounds([{buffer:socket}]).size;
  assert.ok(Math.abs(p[axis]-6)<.001);
  assert.ok(Math.abs(p[(axis+1)%3]-6)<.001);
  assert.ok(Math.abs(p[(axis+2)%3]-4)<.001);
  assert.ok(b[(axis+1)%3]>p[(axis+1)%3]&&b[(axis+2)%3]>p[(axis+2)%3]);
 }
});
