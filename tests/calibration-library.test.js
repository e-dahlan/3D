import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {calibrationSource,makeCalibrationRecord,saveCalibration,loadCalibration,matchingFits,deleteCalibration} from '../src/lib/calibration.js';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {requireClosed,independentSolids} from '../src/lib/advanced-geometry.js';
import {bounds} from '../src/lib/three-mf.js';
const context={printer:'k2se',bed:[220,215,245],device:'Office',material:'PLA',nozzle:.4,layer:.2};
test('calibration profiles are validated, replaced by exact context, filtered and deleted',()=>{
 const map=new Map(),store={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const a=makeCalibrationRecord(context,'fit',{shape:'round',diameter:5,clearance:.2});saveCalibration(a,store);
 saveCalibration(makeCalibrationRecord({...context,material:'PETG'},'fit',{shape:'round',diameter:5,clearance:.3}),store);
 saveCalibration(makeCalibrationRecord(context,'fit',{shape:'round',diameter:5,clearance:.25}),store);
 const rows=loadCalibration(store);assert.equal(rows.length,2);assert.equal(rows[0].result.clearance,.25);
 assert.equal(matchingFits(rows,'k2se',context.bed,{shape:'round',diameter:5}).length,2);
 assert.equal(matchingFits(rows,'k2se',context.bed,{shape:'square'}).length,0);
 assert.equal(matchingFits(rows,'k2se',[215,215,245]).length,0);
 assert.throws(()=>makeCalibrationRecord(context,'fit',{shape:'round',diameter:5,clearance:1}),/invalid-result/);
 assert.equal(deleteCalibration(a.key,store).length,1);
});
test('seven new calibration coupons are real closed geometry',async()=>{
 for(const id of ['bridge','overhang','dimension','holes','wall','first','strength']){
  const b=await compile(calibrationSource({test:id,bed:[100,80,50]}),{});requireClosed(b);
  const size=bounds([{buffer:b}]).size;assert.ok(size.every((v,i)=>v<=[100,80,50][i]+.01),id);
  if(id==='dimension')assert.deepEqual(size,[20,20,20]);
  if(id==='first')assert.equal(independentSolids(b).length,5);
  if(id==='strength')assert.equal(independentSolids(b).length,6);
 }
});
test('new library models compile as closed geometry at default parameters',async()=>{
 for(const id of ['hose_adapter','panel_grommet','hex_bit_rack','spacer_bushing']){
  const source=await readFile('src/models/'+id+'.scad','utf8'),b=await compile(prepareSource(source,defaults(source)),{});requireClosed(b);assert.ok(bounds([{buffer:b}]).size.every(n=>n>0));
 }
});

import {printability} from '../src/lib/designer-tools.js';
import {testMesh} from '../src/lib/advanced-geometry.js';
test('measured wall limits feed printability analysis',()=>{
 const result=printability(testMesh(),{nozzle:.4,angle:45,layer:.2,minWall:.3});assert.equal(result.minWall,.3);assert.equal(result.thin,0);
});
