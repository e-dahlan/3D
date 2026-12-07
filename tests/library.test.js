import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createServer} from 'vite';
import {buildLibrary,librarySections,libraryFamilies,featuredIds,filterLibrary,libraryId,recentModels} from '../src/models/library.js';
import {visualStyles,styleMatches} from '../src/models/visual-styles.js';
import {defaults} from '../src/lib/parser.js';
import {cleanSettings,settingsHash,readHashSettings} from '../src/lib/design-settings.js';
const server=await createServer({server:{middlewareMode:true},appType:'custom',configFile:false});
const {catalog,samples}=await server.ssrLoadModule('/src/models/catalog.js');
await server.close();
const library=buildLibrary(catalog);
test('Every source remains reachable exactly once through 46 library cards',()=>{
 assert.equal(catalog.length,59);assert.equal(library.length,46);
 assert.equal(library.flatMap(e=>e.variants).length,catalog.length);
 assert.deepEqual(library.flatMap(e=>e.variants.map(v=>v.id)).sort(),catalog.map(m=>m.id).sort());
 assert.equal(new Set(library.map(e=>e.id)).size,46);
 assert.equal(featuredIds.length,8);
 assert.ok(featuredIds.every(id=>library.some(e=>e.id===id)));
 assert.ok(librarySections.every(s=>library.some(e=>e.section===s.id)));
});
test('Country plates remain distinct models and address presets stay unified',()=>{
 const countries=['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate'];
 for(const id of countries){const e=library.find(e=>e.id===id);assert.equal(e.section,'cars');assert.equal(e.variants.length,1);}
 assert.equal(visualStyles.national_address.length,5);assert.equal(visualStyles.qatar_plate.length,4);
});
test('Arabic and English search finds variants without duplicate cards',()=>{
 assert.deepEqual(filterLibrary(library,'لوحة قطر').map(e=>e.id),['qatar_plate']);
 assert.equal(filterLibrary(library,'بطاقة تعريف حقيبة')[0].openId,'luggage');
 assert.equal(filterLibrary(library,'modular drawer')[0].openId,'modular_drawer');
 assert.equal(filterLibrary(library,'مِيدَالِيَة اِسْم مُزْدَوَجَة')[0].openId,'dual');
 assert.ok(filterLibrary(library,'','cars').every(e=>e.section==='cars'));
});
test('All visual variants have a real image and valid share-link settings',()=>{
 for(const [id,presets] of Object.entries(visualStyles)){
  for(const p of presets){
   assert.ok(fs.existsSync('public/'+p.photo),p.photo);
   const settings=cleanSettings(samples[id],{params:p.params});
   assert.deepEqual(settings.params,p.params,id+' '+p.key);
   const roundtrip=readHashSettings(settingsHash(id,settings));
   assert.ok(styleMatches(p,{...defaults(samples[id]),...roundtrip.params}),id+' '+p.key);
  }
 }
});
test('Recent design history is deduplicated, bounded and keeps family identity',()=>{
 assert.deepEqual(recentModels(['dual','keychain','plate'],'keychain',2),['keychain','dual']);
 assert.equal(libraryId('dual'),'keychain');
 assert.equal(libraryId('luggage'),'keychain');
 assert.equal(libraryId('qatar_plate'),'qatar_plate');
});
