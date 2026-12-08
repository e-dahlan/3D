import test from 'node:test';
import assert from 'node:assert/strict';
import {compile} from '../src/lib/compiler.js';
import {indexedMesh,bounds} from '../src/lib/three-mf.js';
import {inspectTopology} from '../src/lib/print-analysis.js';
import {planJoints,cutSpec,chooseCutPlane} from '../src/lib/joint-planner.js';
import {splitOversizedPlan} from '../src/lib/split-print.js';
import {assemblySteps,assemblyGuide} from '../src/lib/assembly-guide.js';
import {prepareMesh} from '../src/lib/mesh-preparation.js';
import {SphereGeometry,Mesh} from 'three';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
const closed=buffer=>inspectTopology([[{buffer}]],400000)?.closed;
const tri=buffer=>new DataView(buffer).getUint32(80,true);
test('cut safety map identifies safe solid centres, unsafe thin edges, and empty space',async()=>{
 const buffer=await compile('difference(){cube([100,50,50]);translate([-1,10,10])cube([102,30,30]);}',{});
 const p=planJoints(buffer,0,50,.25,{diameter:4,type:'round',safety:true});
 const {nx,ny,cells}=p.safety,at=(u,v)=>cells.find(([x,y])=>x===Math.floor(u*nx)&&y===Math.floor(v*ny));
 assert.equal(at(.5,.5),undefined);
 assert.equal(at(.1,.5)?.[2],1);
 assert.equal(at(.01,.5)?.[2],0);
});
test('rebuild any seam while retaining other planes and exact pin dimensions; reject invalid edits',async()=>{
 const buffer=await compile('cube([240,28,24]);',{}),plan=[[{buffer,part:'source'}]],bed=[85,45,45],opts={jointType:'round',diameter:3,jointCount:2,efficient:true,editorDetails:true};
 const result=await splitOversizedPlan(plan,bed,.2,()=>{},opts);
 assert.ok(result.jointDetails.length>=2);
 const seam=result.jointDetails.at(-1),points=[[.35,.4],[.65,.6]];
 const updated=await splitOversizedPlan(plan,bed,.2,()=>{},{...opts,seamReplay:result.jointDetails,seamOverrides:{[seam.path]:points}});
 assert.deepEqual(updated.jointDetails.map(s=>[s.path,s.cut]),result.jointDetails.map(s=>[s.path,s.cut]));
 assert.ok(updated.jointDetails.find(s=>s.path===seam.path).joints.every((j,i)=>j.uv.every((v,k)=>Math.abs(v-points[i][k])<1e-9)));
 for(const s of result.jointDetails.filter(s=>s.path!==seam.path))assert.deepEqual(updated.jointDetails.find(j=>j.path===s.path).joints.map(j=>[j.uv,j.w,j.h,j.depth]),s.joints.map(j=>[j.uv,j.w,j.h,j.depth]));
 assert.ok(updated.groups.flat().every(m=>closed(m.buffer)));
 assert.ok(assemblySteps(updated).every(s=>s.lower.length&&s.upper.length&&s.pinBeds.length));
 assert.ok(assemblyGuide(updated,'ar','<model>').includes('&lt;model&gt;'));
 await assert.rejects(splitOversizedPlan(plan,bed,.2,()=>{},{...opts,seamReplay:result.jointDetails,seamOverrides:{[seam.path]:[[0,0]]}}),{code:'manual-joints'});
 const noPins=await splitOversizedPlan(plan,bed,.2,()=>{},{...opts,seamReplay:updated.jointDetails,seamOverrides:{[seam.path]:[]}});
 assert.equal(noPins.jointDetails.find(s=>s.path===seam.path).joints.length,0);
});
test('optional seam number engraving preserves closed solids and leaves connectors printable',async()=>{
 const buffer=await compile('cube([80,50,40]);',{}),plan=[[{buffer,part:'source'}]],opts={manual:{axis:0,fraction:.5},jointCount:2,diameter:3,jointType:'round',engrave:true,editorDetails:true};
 const a=await splitOversizedPlan(plan,[100,100,100],.2,()=>{},opts);
 assert.ok(a.jointDetails[0].marked);
 assert.ok(a.groups.flat().every(m=>closed(m.buffer)));
 assert.equal(a.pinCount,2);
});
test('cut optimizer respects printer capacity and avoids a shallow internal seam when helpful',async()=>{
 const buffer=await compile('union(){cube([210,50,50]);translate([91,0,50])cube([5,50,40]);}',{}),plan=[{buffer}],bed=[125,100,100],base=cutSpec(plan,bed,undefined,true);
 const spec=chooseCutPlane(buffer,base,bed);
 assert.ok(spec.cut>0&&spec.cut<210);assert.ok(spec.cut<=125.01&&210-spec.cut<=125.01);
});
test('repair closes a small planar hole and removes duplicate triangles without changing original',async()=>{
 const b=await compile('cube([3,3,3]);',{}),copy=b.slice(0),src=new DataView(b),n=tri(b);
 // Remove both triangles on top; duplicate one triangle on a different side.
 const keep=Array.from({length:n},(_,i)=>i).filter(i=>![0,1,2].every(j=>Math.abs(src.getFloat32(96+i*50+j*12+8,true)-3)<1e-6));
 const out=new ArrayBuffer(84+50*(keep.length+1)),v=new DataView(out);v.setUint32(80,keep.length+1,true);
 [...keep,keep[0]].forEach((i,k)=>new Uint8Array(out,84+k*50,50).set(new Uint8Array(b,84+i*50,50)));
 const prep=prepareMesh(out,{operation:'repair',tolerance:0,maxHole:5});
 assert.equal(prep.filled,1);assert.equal(prep.removed,1);assert.ok(prep.after.topology.closed);assert.deepEqual(prep.after.size,[3,3,3]);assert.deepEqual(b,copy);
 const noFill=prepareMesh(out,{operation:'repair',tolerance:0,maxHole:0});assert.equal(noFill.filled,0);assert.equal(noFill.after.topology.closed,false);
});
test('repair can retain multi-shell parts or explicitly retain only the largest shell',async()=>{
 const b=await compile('union(){cube([10,10,10]);translate([20,0,0])cube([2,2,2]);}',{});
 const both=prepareMesh(b,{operation:'repair',tolerance:0,maxHole:0});assert.equal(both.components,2);assert.equal(both.discarded,0);
 const one=prepareMesh(b,{operation:'repair',tolerance:0,maxHole:0,keepLargest:true});assert.ok(one.discarded>0);assert.deepEqual(one.after.size,[10,10,10]);assert.ok(one.after.topology.closed);
});
test('simplifier reduces dense geometry with transparent dimension and topology reports',()=>{
 const geo=new SphereGeometry(20,160,90), mesh=new Mesh(geo);mesh.updateMatrixWorld();
 const b=new STLExporter().parse(mesh,{binary:true}).buffer;
 const r=prepareMesh(b,{operation:'simplify',target:7000});assert.ok(r.after.triangles<=7000);assert.ok(r.after.triangles<r.before.triangles);assert.ok(r.after.size.every((s,i)=>Math.abs(s-r.before.size[i])<.2));assert.ok(r.after.topology);
 geo.dispose();
});
test('topology-preserving reduction of a closed triangulated sphere retains exact extents',async()=>{
 const b=await compile('sphere(r=20,$fn=90);',{}),count=tri(b);
 const r=prepareMesh(b,{operation:'simplify',target:Math.floor(count*.75)});
 assert.ok(r.after.triangles<=Math.floor(count*.75));assert.equal(r.after.topology.closed,true);
 assert.deepEqual(r.before.size,r.after.size);assert.ok(Math.abs(r.before.volume-r.after.volume)/r.before.volume<.015);
});
