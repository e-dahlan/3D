import {isRefreshed} from '../src/models/refreshed-previews.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createServer} from 'vite';
import {buildLibrary,librarySections,libraryFamilies,resolveLibrarySection,filterLibrary,libraryId,recentModels,displayTitle,sectionFor,normalizeFavorites,isPublicModel} from '../src/models/library.js';
import {visualStyles,styleMatches,actionPhotoForPreset} from '../src/models/visual-styles.js';
import {defaults} from '../src/lib/parser.js';
import {cleanSettings,settingsHash,readHashSettings} from '../src/lib/design-settings.js';
const server=await createServer({server:{middlewareMode:true},appType:'custom',configFile:false});
const {catalog,samples}=await server.ssrLoadModule('/src/models/catalog.js');
await server.close();
const library=buildLibrary(catalog);
test('Every public source remains reachable exactly once through 62 library cards',()=>{
 assert.equal(catalog.length,74);assert.equal(library.length,62);
 const publicModels=catalog.filter(m=>isPublicModel(m.id));
 assert.equal(library.flatMap(e=>e.variants).length,publicModels.length);
 assert.deepEqual(library.flatMap(e=>e.variants.map(v=>v.id)).sort(),publicModels.map(m=>m.id).sort());
 assert.equal(new Set(library.map(e=>e.id)).size,62);
 assert.ok(librarySections.every(s=>library.some(e=>e.section===s.id)));
});
test('Country plates remain distinct models and address presets stay unified',()=>{
 const countries=['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate'];
 for(const id of countries){const e=library.find(e=>e.id===id);assert.equal(e.section,'cars');assert.equal(e.variants.length,1);assert.match(e.ar,/^لوحة سيارة - /);assert.match(e.en,/^Vehicle plate - /);assert.equal(libraryId(id),id);assert.equal(displayTitle(catalog.find(m=>m.id===id),'ar'),e.ar);}
 assert.equal(visualStyles.national_address.length,5);assert.equal(visualStyles.qatar_plate.length,4);
});
test('Country-specific decorative examples survive every plate style without overwriting custom inputs',()=>{
 const expected={
  plate:{letter_1:'U',letter_2:'T',letter_3:'N',digits_count:4,digit_1:2,digit_2:0,digit_3:3,digit_4:0},
  egypt_plate:{letter_1:'M',letter_2:'C',letter_3:'R',digits_count:4,digit_1:2,digit_2:0,digit_3:3,digit_4:0},
  uae_plate:{emirate_code:'AE',plate_serial:'1971'},
  bahrain_plate:{plate_serial:'1612'},qatar_plate:{plate_serial:'1812'},
  kuwait_plate:{plate_serial:'2502'},jordan_plate:{plate_serial:'2505'}
 };
 for(const [id,fields] of Object.entries(expected)){
  const params=defaults(samples[id]);
  for(const [key,val] of Object.entries(fields)){
   assert.equal(params[key],val,id+' '+key);
   assert.ok(visualStyles[id].every(v=>!Object.hasOwn(v.params,key)),id+' styles must preserve user input '+key);
  }
 }
});
test('Folder navigation classifies every model exactly once and preserves country favorites',()=>{
 assert.equal(librarySections.length,12);
 assert.equal(new Set(librarySections.flatMap(s=>s.ids)).size,62);
 assert.ok(catalog.every(m=>m.group===sectionFor(m.id).id));
 assert.ok(catalog.every(m=>!m.isNew&&!m.experimental));
 assert.equal(resolveLibrarySection('lab'),'puzzles');
 assert.ok(library.every(e=>e.section!=='other'));
 assert.equal(sectionFor('house_sign').id,'signs');
 assert.equal(sectionFor('office_sign').id,'desk');
 assert.equal(sectionFor('phone_stand').id,'desk');
 assert.equal(sectionFor('dual').id,'keychains');
 assert.equal(sectionFor('calligraphy_name').id,'names');
 assert.equal(sectionFor('lab_cryptex').id,'puzzles');
 assert.equal(sectionFor('lab_shadow').id,'lighting');
 assert.equal(sectionFor('wax_stamp').id,'kitchen');
 assert.equal(sectionFor('lab_illusion').id,'names');
 assert.deepEqual(normalizeFavorites(['plate','qatar_plate','keychain','dual']),['plate','qatar_plate','keychain']);
 assert.equal(filterLibrary(library,'','cars').length,8);
 assert.equal(filterLibrary(library,'ميداليات','keychains').length,4);
 assert.equal(filterLibrary(library,'','names').length,6);
 assert.ok(filterLibrary(library,'desk accessories').some(e=>e.id==='desk_sign'));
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
   assert.ok(isRefreshed(p.photo)||fs.existsSync('public/'+p.photo),p.photo);
   assert.ok(isRefreshed(actionPhotoForPreset(id,p))||fs.existsSync('public/'+actionPhotoForPreset(id,p)),id+' '+p.key+' usage render');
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

test('every independently customizable model has an actual, distinct WebP usage scene',()=>{
 const illustrated=catalog.filter(m=>!m.technicalPreview&&!isRefreshed(m.actionPhoto));
 assert.equal(new Set(illustrated.map(m=>m.actionPhoto)).size,illustrated.length);
 for(const m of illustrated){
  const b=fs.readFileSync('public/'+m.actionPhoto);
  assert.equal(b.subarray(0,4).toString(),'RIFF',m.id);
  assert.equal(b.subarray(8,12).toString(),'WEBP',m.id);
  assert.ok(b.byteLength>4000,m.id+' rendered image');
 }
});

test('search aliases rank actual models and normalize dialect, numbers and separator characters',()=>{
 assert.equal(filterLibrary(library,'مِدَالِيَة')[0].id,'keychain');
 assert.equal(filterLibrary(library,'ستاند جوال')[0].id,'phone_stand');
 assert.equal(filterLibrary(library,'license Qatar')[0].id,'qatar_plate');
 assert.equal(filterLibrary(library,'Gridfinity ٤٢')[0].openId,'gridfinity');
 assert.equal(filterLibrary(library,'voice-fingerprint')[0].id,'lab_voice');
 assert.equal(filterLibrary(library,'باركود')[0].id,'qr_sign');
 assert.equal(displayTitle(catalog.find(m=>m.id==='calligraphy_name'),'ar'),'ستاند اسم عربي وإنجليزي');
});

test('Monogram is the only advertised initial-and-name generator; old saved model stays loadable',()=>{
 const entry=library.find(e=>e.id==='monogram');
 assert.deepEqual(entry.variants.map(m=>m.id),['monogram','standalone_name']);
 assert.equal(isPublicModel('name'),false);assert.equal(libraryId('name'),'monogram');
 assert.ok(samples.name);assert.ok(!visualStyles.monogram?.length);assert.equal(defaults(samples.monogram).frame_style,'None');
});

 test('new studios use real editor presets with a shared studio image system',async()=>{const {studioPresets}=await import('../src/lib/studio-steps.js');for(const [id,presets] of Object.entries(studioPresets)){const styles=visualStyles[id];assert.equal(styles.length,presets.length);assert.equal(styles[0].photo,catalog.find(m=>m.id===id).thumbnail);assert.equal(new Set(styles.map(p=>p.photo)).size,styles.length);for(const [i,p] of styles.entries()){assert.deepEqual(p.params,presets[i][2]);assert.ok(p.studioPreset);assert.ok(isRefreshed(actionPhotoForPreset(id,p)));}}});
