import test from 'node:test';
import assert from 'node:assert/strict';
import {compile} from '../src/lib/compiler.js';
import {monogramQuality} from '../src/lib/monogram-quality.js';
import {newOrnament,monogramLocked} from '../src/lib/monogram-controls.js';
import {cleanParams} from '../src/lib/design-settings.js';
import fs from 'node:fs';
test('locked and mirrored decoration state survives project restoration and duplication',()=>{
 const s=fs.readFileSync('src/models/FINAL_Monogram_Customizer.scad','utf8');
 const p={name_drag_scale:1.6,name_locked:true,decoration_type:'Star',decoration_mirror_x:true,decoration_locked:true};
 const q=cleanParams(s,p);assert.equal(q.name_drag_scale,1.6);assert.ok(monogramLocked(q,'Arabic_Name'));assert.ok(monogramLocked(q,'Decor_1'));assert.equal(q.decoration_mirror_x,true);
 const d=newOrnament(q,'Star',1);assert.equal(d.patch.decoration_2_mirror_x,true);assert.equal(d.patch.decoration_2_locked,false);
});
test('warn about detached foreground only and estimate standing balance',async()=>{
 const mesh=async(part,s)=>({part,buffer:await compile(s,{})});
 const main=await mesh('English_Initial','cube([20,30,8]);'),attached=await mesh('Arabic_Name','translate([5,10,8])cube([5,5,2]);'),loose=await mesh('Decor_1','translate([30,10,8])cube([5,5,2]);');
 const q=monogramQuality([main,attached,loose],{hanging_loop:'None'});
 assert.deepEqual(q.warnings,{Decor_1:1});assert.ok(q.stability.stable);
});
