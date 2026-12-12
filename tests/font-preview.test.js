import test from 'node:test';import assert from 'node:assert/strict';import {access} from 'node:fs/promises';import {fontPreview,fontSample} from '../src/lib/font-preview.js';import {arabicFamilies,englishFamilies} from '../src/lib/font-options.js';
test('every preview font resolves to its bundled printable font file',async()=>{for(const family of [...arabicFamilies,...englishFamilies]){const f=fontPreview(family+':style=Bold');assert.ok(f?.file,family);await access(new URL('../public/fonts/'+f.file+'.ttf',import.meta.url));}assert.equal(fontPreview('Liberation Serif:style=Bold Italic').file,'LiberationSerif-BoldItalic');assert.equal(fontSample('arabic_font',{arabic_name:'فيصل'},true),'فيصل');assert.equal(fontSample('english_font',{english_name:'Faisal'},false),'Faisal');});

test('calligraphy uses the actual primary and secondary names in its preview',()=>{assert.equal(fontSample('arabic_font',{main_name:'فيصل'},true),'فيصل');assert.equal(fontSample('secondary_font',{sub_text:'Faisal'},false),'Faisal');});

test('all candidate fonts preview the exact edited name regardless of script',()=>{
 const p={main_name:'أحمد',sub_text:'Ahmed'};
 for(const arabic of [true,false]){
  assert.equal(fontSample('arabic_font',p,arabic),'أحمد');
  assert.equal(fontSample('secondary_font',p,arabic),'Ahmed');
  assert.equal(fontSample('secondary_font',{...p,sub_text:'خالد'},arabic),'خالد');
  assert.equal(fontSample('english_font',{arabic_name:'Ahmed'},arabic),'Ahmed');
  assert.equal(fontSample('font_name',{label:'عبدالله'},arabic),'عبدالله');
  assert.equal(fontSample('initial_font',{initial_letter:'M'},arabic),'M');
 }
 assert.equal(fontSample('secondary_font',{sub_text:'',secondary_name:'Unrelated'},true),'اسم');
 assert.equal(fontSample('secondary_font',{sub_text:'',main_name:'أحمد'},false),'Name');
});
