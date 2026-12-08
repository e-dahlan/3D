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
test('adaptive placement covers top and bottom even when the top seam is thinner',async()=>{
 // Broad bottom slab and thin upper wall connected by a narrow vertical rib.
 const buffer=await compile('union(){cube([100,120,12]);translate([0,0,12])cube([100,2.6,100]);translate([0,0,112])cube([100,120,2.6]);}',{});
 const p=planJoints(buffer,0,50,.2,{type:'auto'});
 assert.ok(p.target>2);assert.ok(p.joints.length>=5,JSON.stringify(p.joints));
 assert.ok(p.joints.some(j=>j.uv[1]>.9),'upper seam must get a connector');
 assert.ok(p.joints.some(j=>j.uv[1]<.15),'bottom seam must get a connector');
 assert.ok(p.joints.some(j=>j.uv[0]>.8)&&p.joints.some(j=>j.uv[0]<.2),'both outer edges must be covered');
 assert.ok(p.joints.some(j=>j.type==='flat'),'thin wall uses a low-profile connector');
 const fixed=planJoints(buffer,0,50,.2,{type:'auto',count:2});
 assert.equal(fixed.joints.length,2);
 assert.ok(Math.abs(fixed.joints[0].uv[1]-fixed.joints[1].uv[1])>.7);
});
test('large solid faces get more adaptive joints than small ones and wide coverage',async()=>{
 const small=await compile('cube([100,20,20]);',{}),large=await compile('cube([100,150,120]);',{});
 const p=planJoints(small,0,50,.2),q=planJoints(large,0,50,.2);
 assert.ok(q.joints.length>p.joints.length);assert.ok(q.joints.length>=8);
 for(const axis of [0,1]){assert.ok(q.joints.some(j=>j.uv[axis]<.15));assert.ok(q.joints.some(j=>j.uv[axis]>.85));}
});
test('integrated pins are solid protrusions on the chosen piece with sockets in the other, no pin bed',async()=>{
 const buffer=await compile('cube([80,30,20]);',{});
 for(const axis of [0,1,2])for(const jointMount of ['lower','upper']){
  const result=await splitOversizedPlan([[{part:'source',buffer}]],[100,100,100],.2,()=>{},{jointType:'square',diameter:3,jointPoints:[[.3,.5],[.7,.5]],manual:{axis,fraction:.5},jointMount});
  assert.equal(result.pinCount,0);assert.equal(result.integratedCount,2);assert.equal(result.groups.length,2);
  assert.ok(result.groups.flat().every(m=>!m.joiner&&closed(m.buffer)));
  const male=result.groups[jointMount==='lower'?0:1][0],female=result.groups[jointMount==='lower'?1:0][0],seam=[40,15,10][axis];
  assert.ok(jointMount==='lower'?bounds([male]).max[axis]>seam+1:bounds([male]).min[axis]<seam-1);
  assert.ok(vol(male.buffer)>vol(buffer)/2);assert.ok(vol(female.buffer)<vol(buffer)/2);
 }
});
test('integrated automatic splitting reserves protrusion allowance and all pieces fit the bed',async()=>{
 const buffer=await compile('cube([350,40,40]);',{}),bed=[176,176,178];
 const result=await splitOversizedPlan([[{part:'source',buffer}]],bed,.2,()=>{},{jointMount:'lower',jointCount:2,efficient:true});
 assert.equal(result.pinCount,0);assert.ok(result.integratedCount>=2);
 assert.ok(result.groups.every(g=>bounds(g).size.every((v,i)=>v<=bed[i]+.01)));
 assert.ok(result.groups.flat().every(m=>closed(m.buffer)));
});
test('many independent connectors are packed into printable rows, not one oversized strip',async()=>{
 const buffer=await compile('cube([130,80,80]);',{}),bed=[85,85,85];
 const result=await splitOversizedPlan([[{part:'source',buffer}]],bed,.2,()=>{},{jointCount:24,diameter:4,efficient:true});
 assert.equal(result.pinCount,24);
 assert.ok(result.groups.every(g=>bounds(g).size.every((v,i)=>v<=bed[i]+.01)));
 assert.ok(result.groups.flat().every(m=>closed(m.buffer)));
});
test('coverage warns when a distant thin portion cannot accept any connector',async()=>{
 const buffer=await compile('union(){cube([100,80,10]);translate([0,0,10])cube([100,.6,115]);}',{});
 const p=planJoints(buffer,0,50,.2);
 assert.ok(p.joints.length);
 assert.ok(p.coverage.uncovered);
 assert.ok(p.coverage.maxGap>100);
});
test('joint in an isolated circular handle section is centered instead of placed at the far edge',async()=>{
 for(const [r,z] of [[10,60],[20,75]]){
  // The handle is physically attached at one end; the cut crosses the
  // three thin tray walls and a separate round handle section.
  const buffer=await compile('union(){difference(){cube([100,65,40]);translate([-1,3,3])cube([102,59,38]);}translate([0,32,'+z+'])rotate([0,90,0])cylinder(h=100,r='+r+',$fn=64);translate([0,0,30])cube([8,35,'+(z-28)+']);}',{});
  const p=planJoints(buffer,0,50,.25,{count:4});
  const handle=p.joints.filter(j=>j.p[2]>z-r-.01);
  assert.equal(handle.length,1);assert.ok(Math.hypot(handle[0].p[1]-32,handle[0].p[2]-z)<.12,JSON.stringify(handle));
  assert.ok(handle[0].margin>r-handle[0].w/2-.4);
  const walls=p.joints.filter(j=>!handle.includes(j));
  assert.equal(walls.length,3);
  for(const j of walls)assert.ok(Math.min(Math.abs(j.p[1]-1.5),Math.abs(j.p[1]-63.5),Math.abs(j.p[2]-1.5))<.04,JSON.stringify(j));
 }
});
test('thin-wall joints optimize both wall centerline and end clearance',async()=>{
 const b=await compile('cube([120,80,2.6]);',{});
 const p=planJoints(b,0,60,.25,{count:4});
 assert.equal(p.joints.length,4);
 for(const j of p.joints){
  assert.equal(j.type,'flat');assert.ok(Math.abs(j.p[2]-1.3)<.035);
  assert.ok(Math.min(j.p[1],80-j.p[1])-j.w/2-.25>2.9,'leave material at the end as well as along the sides');
 }
});
test('exact contour check catches tiny internal holes between sampled points',async()=>{
 const b=await compile('difference(){cube([80,30,20]);translate([-1,16.45,10.73])cube([82,.14,.14]);}',{});
 for(const type of ['round','square']){
  const p=planJoints(b,0,40,.2,{type,diameter:4,points:[[.5,.5]]});
  assert.deepEqual(p.invalid,[0]);
 }
});
test('large solid section preserves coverage while leaving a substantial perimeter margin',async()=>{
 const b=await compile('cube([180,150,120]);',{}),p=planJoints(b,0,90,.25);
 assert.ok(p.joints.length>=8);
 assert.ok(p.joints.every(j=>j.margin>=9.8),JSON.stringify(p.joints));
 assert.ok(p.coverage.maxGap<38);
});
test('separate rectangular and square keys print on their largest face, round dowels stay upright',async()=>{
 for(const {model,type,diameter} of [
  {model:'cube([80,30,20]);',type:'square',diameter:4},
  {model:'cube([80,30,20]);',type:'round',diameter:4},
  {model:'cube([80,30,2.6]);',type:'flat',diameter:4},
  {model:'cube([80,2.6,30]);',type:'flat',diameter:4},
 ]){
  const buffer=await compile(model,{}),options={manual:{axis:0,fraction:.5},jointType:type,diameter,jointPoints:[[.5,.5]],jointMount:'separate'};
  const result=await splitOversizedPlan([[{part:'source',buffer}]],[100,100,100],.2,()=>{},options);
  assert.equal(result.pinCount,1);
  const j=result.jointDetails[0].joints[0],pin=result.groups.flat().find(m=>m.joiner),box=bounds([pin]),length=2*j.depth-.36;
  const wanted=[j.w,j.h,length].sort((a,b)=>a-b),actual=[...box.size].sort((a,b)=>a-b);
  assert.ok(actual.every((n,i)=>Math.abs(n-wanted[i])<.001),'rotation preserves all connector dimensions');
  assert.ok(Math.abs(box.size[2]-(type==='round'?length:wanted[0]))<.001,JSON.stringify({type,box,j}));
  assert.ok(Math.abs(box.min[2])<.001);
  assert.ok(closed(pin.buffer));
 }
});
