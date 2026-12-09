import test from 'node:test';
import assert from 'node:assert/strict';
import {studioCamera} from '../scripts/studio-camera.mjs';
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
test('upright calligraphy stays front-facing and legible in all gallery shots',()=>{
 for(let i=0;i<4;i++){const c=studioCamera('calligraphy_name',{display_mode:'stand'},i);assert.ok(c.view[1]<-.9);assert.ok(c.right[0]>.9);assert.ok(c.up[2]>.9);}
});
test('flat text stays front-facing; the straight image has no rotation',()=>{
 for(const id of ['name','monogram','office_sign','keychain','calligraphy_name']){
  const p={display_mode:'flat'};
  for(let i=0;i<4;i++){const c=studioCamera(id,p,i);assert.ok(c.view[2]>.9);assert.ok(c.right[0]>.9);assert.ok(Math.abs(dot(c.view,c.up))<1e-10);}
  assert.deepEqual(studioCamera(id,p,1).view,[0,0,1]);
 }
});
test('desk sign camera looks at its engraved front rather than its support',()=>{
 for(let i=0;i<4;i++)assert.ok(studioCamera('desk_sign',{},i).view[1]>.8);
});
