import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {toolPages} from '../src/models/tool-pages.js';
const root='dist',manifest=JSON.parse(await readFile(root+'/manifest.webmanifest','utf8')),sitemap=await readFile(root+'/sitemap.xml','utf8'),index=await readFile(root+'/index.html','utf8');
assert.equal(manifest.display,'standalone');assert.equal(manifest.name,'MeshMakery');const apple=await readFile(root+'/icons/apple-touch-icon.png');assert.equal(apple.readUInt32BE(16),180);assert.equal(apple.readUInt32BE(20),180);assert.match(index,/rel="manifest"/);
for(const icon of manifest.icons){const b=await readFile(root+'/'+icon.src);assert.equal(b.subarray(1,4).toString(),'PNG');const [x,y]=icon.sizes.split('x').map(Number);assert.equal(b.readUInt32BE(16),x);assert.equal(b.readUInt32BE(20),y);}
for(const prefix of ['','en/'])for(const id of ['',...toolPages.map(t=>t.id)]){const p=prefix+'tools/'+(id?id+'/':'');const html=await readFile(root+'/'+p+'index.html','utf8');assert.ok(sitemap.includes('https://meshmakery.com/'+p));assert.match(html,/rel="canonical"/);assert.match(html,/hreflang="ar"/);assert.match(html,/hreflang="en"/);if(id)assert.ok(html.includes('?tool='+id+'#/tools'));}
for(const model of ['hose_adapter','panel_grommet','hex_bit_rack','spacer_bushing'])await access(root+'/thumbnails/'+model+'.svg');
const sw=await readFile(root+'/sw.js','utf8');new Function(sw);assert.ok(sw.includes('self.registration.unregister()'));assert.ok(sw.includes('self.skipWaiting()'));assert.ok(!sw.includes("addEventListener('fetch'"));assert.ok(!sw.includes('cache.addAll'));const version=JSON.parse(await readFile(root+'/version.json','utf8'));assert.equal(version.offline,false);assert.match(version.version,/^[a-f0-9]{12}$/);
console.log('PASS production manifest, icon dimensions, bilingual tool pages, sitemap and legacy worker retirement');

import {catalog} from '../src/models/catalog-meta.js';
import {visualStyles,actionPhotoForPreset} from '../src/models/visual-styles.js';
import {isRefreshed} from '../src/models/refreshed-previews.js';
for(const path of new Set([...catalog.flatMap(m=>[m.thumbnail,m.actionPhoto,...(m.photos||[])]),...Object.entries(visualStyles).flatMap(([id,ps])=>ps.flatMap(p=>[p.photo,actionPhotoForPreset(id,p)]))].filter(isRefreshed))){const b=await readFile(root+'/'+path);assert.equal(b.subarray(1,4).toString(),'PNG',path);assert.ok(b.length>1500,path);}

// Validate actual full-color raster thumbnails, not source diagrams.
for(const model of catalog.filter(m=>m.technicalPreview)){
 const b=await readFile(root+'/'+model.thumbnail);
 if(model.thumbnail.endsWith('.svg')){assert.match(b.toString('utf8'),/<svg\b/,model.id);continue;}assert.equal(b.subarray(1,4).toString(),'PNG',model.id);
 assert.equal(b.readUInt32BE(16),800,model.id+' width');assert.equal(b.readUInt32BE(20),600,model.id+' height');assert.ok(b.length>1500,model.id+' render');
}
console.log('PASS compiled studio previews');
