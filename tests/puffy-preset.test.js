import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {defaults} from '../src/lib/parser.js';
import {puffyPresetFor,puffyFontFiles,validatePresetSTL} from '../src/lib/puffy-preset.js';
const s=fs.readFileSync('src/models/puffy_names.scad','utf8'),p=defaults(s);
test('only exact default geometry uses prebuilt assets, including color-only changes',()=>{
 assert.equal(puffyPresetFor(s,p,['unified']),'previews/studios/puffy-v10-bubble.stl');
 assert.equal(puffyPresetFor(s,{...p,surface:'Pillow',base_color:'#000000'},['unified']),'previews/studios/puffy-v10-pillow.stl');
 for(const patch of [{label:'نور'},{width:150},{color_mode:'Two'},{inflation:4},{join_mode:'Individual'}])assert.equal(puffyPresetFor(s,{...p,...patch},['unified']),null);
 assert.equal(puffyPresetFor(s,p,['unified'],['KIMO']),null);
 assert.ok(puffyFontFiles(p).includes('Lalezar-Regular'));assert.ok(puffyFontFiles(p).includes('Cairo'));
 assert.equal(validatePresetSTL(new ArrayBuffer(84)),false);
});
