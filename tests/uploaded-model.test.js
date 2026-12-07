import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {compile} from '../src/lib/compiler.js';
import {importModel,transformModel} from '../src/lib/uploaded-model.js';
import {splitOversizedPlan} from '../src/lib/split-print.js';
import {bounds,exportThreeMF,stlFromPrintPlan,indexedMesh} from '../src/lib/three-mf.js';
function closed(buffer){const {triangles}=indexedMesh(buffer),edges=new Map();for(const f of triangles)for(let i=0;i<3;i++){const k=[f[i],f[(i+1)%3]].sort((a,b)=>a-b).join(',');edges.set(k,(edges.get(k)||0)+1)}return [...edges.values()].every(n=>n===2)}
test('Import, scale, rotate, split and export oversized uploaded geometry',async()=>{
 const src=await compile('cube([320,80,30]);',{}),buffer=await importModel(new File([src],'large.stl'));
 const shape=transformModel(buffer,.5,[0,0,90]);
 assert.deepEqual(bounds([{buffer:shape}]).size.map(Math.round),[40,160,15]);
 const bed=[176,176,178],result=await splitOversizedPlan([[{part:'source',buffer}]],bed,.25,()=>{},{efficient:true,connectors:true,diameter:4});
 assert.equal(result.joined,1);assert.equal(result.groups.length,3);assert.ok(result.groups.flat().some(m=>m.joiner));
 for(const g of result.groups){assert.ok(bounds(g).size.every((n,i)=>n<=bed[i]+.01));assert.ok(closed(stlFromPrintPlan([g],bed)))}
 const zip=await JSZip.loadAsync(await exportThreeMF({model:'uploaded-model',meshes:result.groups.flat(),groups:result.groups,bed}));
 assert.equal((await zip.file('Metadata/model_settings.config').async('string')).match(/<plate>/g).length,3);
});
test('manual cut is allowed even when model fits, with or without matched connectors',async()=>{
 const buffer=await compile('cube([100,40,20]);',{}),plan=[[{part:'unified',buffer}]];
 const result=await splitOversizedPlan(plan,[180,180,180],.2,()=>{},{manual:{axis:0,fraction:.35},connectors:false});
 assert.equal(result.cuts,1);assert.equal(result.joined,0);assert.equal(result.groups.length,2);
 assert.deepEqual(result.groups.map(g=>Math.round(bounds(g).size[0])),[35,65]);
 assert.ok(result.groups.flat().every(m=>closed(m.buffer)));
});
