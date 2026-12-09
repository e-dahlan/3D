import test from 'node:test';
import assert from 'node:assert/strict';
import {validEvent,incrementUsage,readUsage,setConsent,routeEvent,initialTool} from '../src/lib/site-usage.js';
import {onRequestPost} from '../functions/api/usage.js';
test('usage is off by default, accepts only public enumerated events and clears local counts on opt-out',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 assert.equal(incrementUsage('model','plate',storage),false);setConsent(true,storage);
 assert.equal(incrementUsage('model','plate',storage),true);assert.equal(incrementUsage('model','private-name',storage),false);assert.equal(incrementUsage('tool','calibration',storage),true);assert.deepEqual(readUsage(storage),{'model:plate':1,'tool:calibration':1});setConsent(false,storage);assert.deepEqual(readUsage(storage),{});
 assert.equal(validEvent('export','3mf'),true);assert.equal(validEvent('export','file.stl'),false);assert.deepEqual(routeEvent('#/model/plate?private-data'),['model','plate']);assert.equal(initialTool('?tool=calibration'),'calibration');assert.equal(initialTool('?tool=unknown'),'split');
});
test('aggregate endpoint validates origin, privacy signal, size and event whitelist, and performs atomic upsert',async()=>{
 const calls=[],env={USAGE_DB:{prepare:sql=>({bind:(...args)=>({run:async()=>calls.push([sql,args])})})}};
 const req=(body,origin='https://meshmakery.com',headers={})=>new Request('https://meshmakery.com/api/usage',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 assert.equal((await onRequestPost({request:req({kind:'tool',key:'calibration'}),env:{}})).status,204);
 assert.equal((await onRequestPost({request:req({kind:'tool',key:'calibration'},'https://other.com'),env})).status,403);
 assert.equal((await onRequestPost({request:req({kind:'tool',key:'calibration'},'https://meshmakery.com',{'Sec-GPC':'1'}),env})).status,204);
 assert.equal((await onRequestPost({request:req({kind:'model',key:'private'}),env})).status,400);
 assert.equal((await onRequestPost({request:req({kind:'model',key:'x'.repeat(300)}),env})).status,413);
 assert.equal((await onRequestPost({request:req({kind:'model',key:'plate'}),env})).status,204);assert.equal(calls.length,1);assert.match(calls[0][0],/ON CONFLICT/);assert.deepEqual(calls[0][1].slice(1),['model','plate']);
});
