import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compile,prepareSource} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {fontFilesForParams} from '../src/lib/font-options.js';
import {caps,contains} from '../src/lib/direct-name.js';
import {illusionViewPolygons,scanIntervals,continuousIllusionLayout} from '../src/lib/illusion-layout.js';
import {indexedMesh,bounds} from '../src/lib/three-mf.js';

const scad=fs.readFileSync('src/models/lab_illusion.scad','utf8'),base=defaults(scad);
const fonts=p=>Object.fromEntries(fontFilesForParams(p).map(n=>[n,fs.readFileSync('public/fonts/'+n+'.ttf')]));
function topology(b){
 const m=indexedMesh(b),edges=new Map(),p=m.vertices.map((_,i)=>i);
 const root=i=>{while(p[i]!==i){p[i]=p[p[i]];i=p[i];}return i;};
 for(const [a,b,c] of m.triangles){p[root(b)]=root(a);p[root(c)]=root(a);for(const [x,y] of [[a,b],[b,c],[c,a]]){const k=Math.min(x,y)+','+Math.max(x,y);edges.set(k,(edges.get(k)||0)+1);}}
 return {closed:[...edges.values()].every(n=>n===2),components:new Set(p.map((_,i)=>root(i))).size};
}
function compareProjection(mesh,profiles,part,params){
 const z0=params.thickness+.44,polys=illusionViewPolygons(mesh,part,z0+.05).map(p=>p.map(([x,y])=>[x,y-z0]));
 const groups=caps(profiles,part?4:1),xs=groups.flatMap(g=>g.points.map(p=>p[0])),ys=groups.flatMap(g=>g.points.map(p=>p[1]));
 const lo=[Math.min(...xs)-.7,Math.min(...ys)],hi=[Math.max(...xs)+.7,Math.max(...ys)+.5],step=.1;
 const nx=Math.ceil((hi[0]-lo[0])/step),ny=Math.ceil((hi[1]-lo[1])/step),pixels=new Uint8Array(nx*ny);
 const ray=(p,v)=>{let inside=false;for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;};
 for(const p of polys){
  const x=p.map(v=>v[0]),y=p.map(v=>v[1]);
  for(let j=Math.max(0,Math.floor((Math.min(...y)-lo[1])/step));j<Math.min(ny,Math.ceil((Math.max(...y)-lo[1])/step));j++)
   for(let i=Math.max(0,Math.floor((Math.min(...x)-lo[0])/step));i<Math.min(nx,Math.ceil((Math.max(...x)-lo[0])/step));i++)
    if(ray([lo[0]+(i+.5)*step,lo[1]+(j+.5)*step],p))pixels[j*nx+i]=1;
 }
 let expected=0,match=0,actual=0;
 for(let j=1;j<ny;j++)for(let i=0;i<nx;i++){
  const original=groups.some(g=>contains([lo[0]+(i+.5)*step,lo[1]+(j+.5)*step],g));
  if(original){expected++;if(pixels[j*nx+i])match++;}
  if(pixels[j*nx+i])actual++;
 }
 return {recall:match/expected,precision:match/actual};
}
test('Latin keeps letter cells; Arabic anywhere selects full native word silhouettes',()=>{
 const latin=prepareSource(scad,base);
 assert.match(latin,/illusion_continuous=false/);
 for(const p of [{label:'دحلان',second_text:'إدريس'},{label:'سلام',second_text:'AHMED'},{label:'NOVA',second_text:'نور'}]){
  const s=prepareSource(scad,{...base,...p});
  assert.match(s,/illusion_continuous=true/);
  assert.ok(s.includes('illusion_words='+JSON.stringify([p.label,p.second_text])));
 }
});
test('native Arabic names retain their true silhouette, with connected watertight sculpture and matching base',async()=>{
 for(const words of [['دحلان','إدريس'],['محمد','نور'],['سلام','AHMED'],['عبدالرحمن','علي']]){
  const p={...base,label:words[0],second_text:words[1]},f=fonts(p),s=prepareSource(scad,{...p,export_part:'sculpture'});
  const profiles=await compile(s.slice(0,s.indexOf('// LAB_ILLUSION_ROW_SCENE'))+'\nlinear_extrude(1)whole_raw(0);translate([0,0,3])linear_extrude(1)whole_raw(1);',f);
  const layout=continuousIllusionLayout(profiles);assert.ok(layout.band>0);
  const sculpture=await compile(s,f),plate=await compile(prepareSource(scad,{...p,export_part:'base'}),f);
  const r=[0,1].map(j=>compareProjection(sculpture,profiles,j,p));
  console.log(words.join(' / '),r,topology(sculpture),bounds([{buffer:sculpture}]).size);
  assert.deepEqual(topology(sculpture),{closed:true,components:1},words.join(' / '));
  assert.deepEqual(topology(plate),{closed:true,components:1});
  assert.ok(r.every(x=>x.recall>.94&&x.precision>.8),JSON.stringify({words,r}));
  assert.ok(Math.abs(bounds([{buffer:plate}]).max[2]-bounds([{buffer:sculpture}]).min[2])<.002);
 }
});
