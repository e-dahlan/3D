import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BoxGeometry,Mesh} from 'three';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
import {geometryOperation} from '../src/lib/geometry-operations.js';
import {arrangeMeshes,independentSolids,combineBuffers,signedVolume,wallSamples,requireClosed} from '../src/lib/advanced-geometry.js';
import {bounds,moved} from '../src/lib/three-mf.js';
import {bedPreview} from '../src/lib/bed-preview.js';
function cube(x,y,z){return new STLExporter().parse(new Mesh(new BoxGeometry(x,y,z)),{binary:true}).buffer;}
const fonts=Object.fromEntries(await Promise.all(['Cairo','LiberationSans','LiberationSans-Bold'].map(async n=>[n,new Uint8Array(await readFile(new URL('../public/fonts/'+n+'.ttf',import.meta.url)))])));
test('multiple preview beds preserve source geometry and center independently',()=>{
 const a={part:'a',buffer:cube(40,20,10)},b={part:'b',buffer:cube(35,30,5)},groups=[[a],[b],[a]],p=bedPreview(groups,[100,100,100]);
 assert.equal(p.plates.length,3);assert.equal(p.meshes.length,3);assert.equal(p.meshes[0].buffer,a.buffer);assert.equal(p.meshes[0].previewOffset[2],5);
 assert.equal(p.plates[2].center[0],0);assert.equal(bedPreview(groups,[100,100,100],1).plates[0].index,1);
});
test('arrangement fits every bed, preserves gap, rotates and rejects oversize',()=>{
 const groups=arrangeMeshes(cube(29,42,8),[80,65,50],{copies:9,gap:3});
 assert.equal(groups.flat().length,9);assert.ok(groups.length>1);
 for(const g of groups){assert.ok(bounds(g).size.every((x,i)=>x<=[80,65,50][i]+1e-5));for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const a=bounds([g[i]]),b=bounds([g[j]]);assert.ok([0,1].some(k=>a.max[k]+3<=b.min[k]+1e-5||b.max[k]+3<=a.min[k]+1e-5));}}
 assert.equal(arrangeMeshes(cube(70,30,4),[50,80,10]).length,1);
 assert.throws(()=>arrangeMeshes(cube(90,90,4),[50,80,10]),/bed-fit/);
});
test('closed hollow retains exact exterior, void stays with containing solid',async()=>{
 const buffer=cube(20,16,12),result=await geometryOperation({operation:'hollow',buffer,wall:1.5});
 requireClosed(result.buffer);assert.deepEqual(bounds([{buffer:result.buffer}]),bounds([{buffer}]));
 assert.ok(signedVolume(result.buffer)<signedVolume(buffer));assert.equal(independentSolids(result.buffer).length,1);
 const samples=wallSamples(result.buffer,300);assert.ok(samples.coverage>.9);assert.ok(Math.min(...samples.samples.map(s=>s.t))>=1.499);
});
test('separate and merge preserve distinct shells and union overlap',async()=>{
 const one=cube(20,20,10),other=moved({buffer:cube(10,10,10)},2,[30,0,0]).buffer,combined=combineBuffers([one,other]);
 assert.equal(independentSolids(combined).length,2);
 const result=await geometryOperation({operation:'merge',buffer:one,second:cube(10,10,10),offset:[10,0,0]},fonts);
 assert.equal(result.components,1);assert.ok(Math.abs(signedVolume(result.buffer)-4500)<.01);
});
test('wall map samples closed cube thickness',()=>{
 const m=wallSamples(cube(10,20,30),400);assert.equal(m.samples.length,400);assert.ok(m.samples.every(s=>[10,20,30].some(n=>Math.abs(s.t-n)<1e-5)));
});
test('calibration gauge for both pin shapes includes correct separate pin',async()=>{
 for(const shape of ['round','square']){const r=await geometryOperation({operation:'calibrate',shape,diameter:5,clearances:[.1,.2,.3,.4,.5]},fonts);requireClosed(r.buffer);assert.equal(independentSolids(r.buffer).length,2);}
});
test('emboss and engrave shaped text on flat face and reject invalid face',async()=>{
 const buffer=cube(40,30,8),base=signedVolume(buffer);
 for(const [mode,label] of [['raise','TEST'],['engrave','اسم']]){const r=await geometryOperation({operation:'mark',buffer,label,mode,width:25,height:10,depth:.8},fonts);const v=signedVolume(r.buffer);assert.ok(mode==='raise'?v>base:v<base);requireClosed(r.buffer);}
 await assert.rejects(geometryOperation({operation:'mark',buffer,label:'TEST',width:50},fonts),/surface-fit/);
});
import {jobCost,parseGcodeEstimate,parseSliceInfo,quoteDocument} from '../src/lib/job-cost.js';
test('multi-material costs count machine time once for each part',()=>{
 const jobs=[{name:'A',copies:2,hours:3,extras:1,materials:[{grams:100,spoolPrice:100,spoolGrams:1000},{grams:50,spoolPrice:60,spoolGrams:1000}]},{name:'B',copies:1,hours:1,extras:0,materials:[{grams:50,spoolPrice:100,spoolGrams:1000}]}],r=jobCost(jobs,{watts:100,rate:.5,machineRate:2,markup:20,tax:10});
 assert.equal(r.weight,350);assert.equal(r.hours,7);assert.equal(r.machine,14);assert.ok(Math.abs(r.total-(31+14+2+.35))<1e-7);assert.ok(Math.abs(r.quote-r.total*1.32)<1e-7);
});
test('slicer metadata time and weight supports Prusa/Orca and Cura length conversion',()=>{
 const a=parseGcodeEstimate('; estimated printing time (normal mode) = 1h 30m 0s\n; filament used [g] = 15.5, 4.5\n; total filament used [g] = 20');assert.equal(a.hours,1.5);assert.deepEqual(a.weights,[15.5,4.5]);assert.equal(a.converted,false);
 const b=parseGcodeEstimate(';TIME:1800\n;Filament used: 2m');assert.equal(b.hours,.5);assert.ok(Math.abs(b.weights[0]-2*Math.PI*.875**2*1.24)<1e-8);assert.equal(b.converted,true);
 assert.throws(()=>parseGcodeEstimate('G1 X5 F3000'),/missing-estimates/);
});
test('sliced 3MF plate data and quote escaping',()=>{
 const data=parseSliceInfo('<config><plate><metadata key="prediction" value="3600"/><filament id="1" used_g="26.1"/><filament id="2" used_g="4.2"/></plate><plate><metadata key="prediction" value="7200"/><filament used_g="50"/></plate></config>');
 assert.equal(data.length,2);assert.deepEqual(data[0].weights,[26.1,4.2]);assert.equal(data[1].hours,2);
 const html=quoteDocument({lang:'ar',currency:'SAR',customer:'<script>bad</script>',project:'x',jobs:[{name:'item',copies:2,hours:1,materials:[{grams:100,spoolPrice:30,spoolGrams:1000}]}],operating:{markup:50}});assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>bad'));assert.ok(html.includes('SAR'));
});
test('raster logo emboss is a united solid on planar surface',async()=>{
 const buffer=cube(40,30,8),logo=JSON.stringify({w:3,h:3,p:[255,0,255,0,0,0,255,0,255]}),r=await geometryOperation({operation:'mark',buffer,logo,width:12,height:12,depth:1},fonts);assert.equal(independentSolids(r.buffer).length,1);assert.ok(signedVolume(r.buffer)>signedVolume(buffer));
});
