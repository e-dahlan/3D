import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults} from '../src/lib/parser.js';
import {refreshedModels,refreshedPhoto} from '../src/models/refreshed-previews.js';
import {catalog} from '../src/models/catalog-meta.js';
import {visualStyles} from '../src/models/visual-styles.js';
test('personalized model examples and presets no longer contain retired branding',()=>{
 const source={dual:'Dual_Name_Keychain_Generator',monogram:'FINAL_Monogram_Customizer',name:'Custom_Name_Generator'};
 for(const id of refreshedModels){const scad=readFileSync('src/models/'+(source[id]||id)+'.scad','utf8');assert.doesNotMatch(JSON.stringify(defaults(scad)),/dahlan|3d\.dahlan\.dev|دحلان|دهلان|إدريس|\bDAHL\b/i,id);assert.doesNotMatch(JSON.stringify(visualStyles[id]||[]),/dahlan|دحلان|دهلان|إدريس|\bDAHL\b/i,id);}
 assert.equal(defaults(readFileSync('src/models/keychain.scad','utf8')).label,'كيمو');
 assert.equal(defaults(readFileSync('src/models/national_address.scad','utf8')).short_letters,'ABCD');
});
test('vehicle plate images and presets are untouched by image routing',()=>{
 for(const id of ['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','parking','flip_parking']){const m=catalog.find(m=>m.id===id);assert.ok(m);assert.ok(!refreshedModels.has(id));for(const p of [m.thumbnail,...m.photos,m.actionPhoto,...(visualStyles[id]||[]).map(v=>v.photo)])assert.equal(refreshedPhoto(p),p);}
});
