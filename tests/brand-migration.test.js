import test from 'node:test';
import assert from 'node:assert/strict';
import {exportCalibration,importCalibration,saveCalibration,makeCalibrationRecord,loadCalibration} from '../src/lib/calibration.js';
test('calibration transfer merges validated records without overwriting newer measurements',()=>{
 const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
 const a=storage(),b=storage(),p={printer:'k2se',bed:[220,215,245],device:'',material:'PLA',nozzle:.4,layer:.2};
 saveCalibration(makeCalibrationRecord(p,'fit',{shape:'round',diameter:5,clearance:.2},'',1),a);
 saveCalibration(makeCalibrationRecord(p,'fit',{shape:'round',diameter:5,clearance:.3},'',2),b);
 assert.equal(importCalibration(exportCalibration(a),b),1);assert.equal(loadCalibration(b)[0].result.clearance,.3);
 assert.throws(()=>importCalibration('{"records":[]}',b),/invalid-backup/);
});
