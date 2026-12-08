import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {fontFilesForParams} from '../src/lib/font-options.js';
import {defaults} from '../src/lib/parser.js';
import {assemblySource} from '../src/lib/assembly-fit.js';
import {indexedMesh,bounds,makePrintPlan} from '../src/lib/three-mf.js';
import {namePreset} from '../src/models/name-studio.js';
const source=fs.readFileSync('src/models/calligraphy_name.scad','utf8'),base=defaults(source);
const fonts=p=>Object.fromEntries(fontFilesForParams(p).map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
async function render(p,part='all',fit=false){
 const params={...base,...p,export_part:part};
 return compile(prepareSource(fit?assemblySource('calligraphy_name',source,.15):source,params),fonts(params),()=>{},true);
}
function topology(b){
 const m=indexedMesh(b),edges=new Map(),parent=m.vertices.map((_,i)=>i);
 const root=a=>{while(a!==parent[a]){parent[a]=parent[parent[a]];a=parent[a];}return a};
 for(const t of m.triangles)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);parent[root(a)]=root(b);}
 return {closed:[...edges.values()].every(n=>n===2),components:new Set(parent.map((_,i)=>root(i))).size};
}
test('editable calligraphy creates solid connected names, including both Arabic and Latin secondary names',async()=>{
 for(const p of [{},{main_name:'روح',sub_text:'خالد',secondary_font:'Aref Ruqaa:style=Bold'},{main_name:'فاطمة',show_second_name:false,width:70,height:32},{main_name:'عبدالرحمن',sub_text:'محمد',secondary_font:'Amiri:style=Bold',width:170,height:70}]){
  const b=await render(p),d=bounds([{buffer:b}]).size;
  assert.deepEqual(topology(b),{closed:true,components:1},JSON.stringify(p));
  assert.ok(d[0]>40&&d[1]>20&&d[2]>=3.99);
  if(!p.show_second_name&&p.show_second_name===false)assert.equal(await render(p,'part_2'),null);
 }
});
test('separate colors have matching insertion pockets with no positive-volume intersection and print on two beds',async()=>{
 const body=await render({},'part_1',true),detail=await render({},'part_2',true);
 assert.equal(topology(body).closed,true);
 assert.equal(topology(detail).closed,true);
 assert.ok(bounds([{buffer:detail}]).min[2]<base.base_thickness-.5);
 const hit=await compile('intersection(){import("/body.stl");import("/face.stl");}',{},()=>{},true,{'body.stl':body,'face.stl':detail});
 assert.equal(hit,null);
 const groups=makePrintPlan('calligraphy_name',base,[{part:'part_1',buffer:body},{part:'part_2',buffer:detail}],{mode:'separate',colors:{part_1:base.base_color,part_2:base.text_color},bed:[220,215,245]});
 assert.equal(groups.length,2);assert.ok(groups.every(g=>Math.abs(bounds(g).min[2])<.01));
});
test('Name Studio opens a personalized single name without adding a sample second name',()=>{
 const p=namePreset('calligraphy_name','فاطمة','Aref Ruqaa','F','#384B65','#ECC16D');
 assert.equal(p.main_name,'فاطمة');assert.equal(p.sub_text,'');assert.equal(p.show_second_name,false);
});
