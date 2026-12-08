import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSTL,importModel,transformModel,bestOrientation} from '../src/lib/uploaded-model.js';
import {bounds} from '../src/lib/three-mf.js';
import {inspectTopology,analyzePlan} from '../src/lib/print-analysis.js';
import {currencies,money,printCost,filamentSpool} from '../src/lib/workshop-calculators.js';

const facet=[[0,0,0],[10,0,0],[0,10,0]];
function binary(faces,{header='solid custom',padding=0}={}){
 const b=new ArrayBuffer(84+faces.length*50+padding),v=new DataView(b);new Uint8Array(b).set(new TextEncoder().encode(header));v.setUint32(80,faces.length,true);
 faces.forEach((f,i)=>f.flat().forEach((n,j)=>v.setFloat32(96+i*50+j*4,n,true)));return b;
}
test('binary STL with solid header, trailing bytes and incorrect normals is accepted; planar surface preserved',async()=>{
 const src=binary([facet],{padding:17}),r=parseSTL(src);
 assert.equal(r.trailingBytes,17);assert.equal(r.triangles,1);assert.equal(r.format,'binary');
 assert.equal(new DataView(r.buffer).getFloat32(92,true),1);
 assert.deepEqual(bounds([{buffer:r.buffer}]).size,[10,10,0]);
 assert.equal((await importModel(new File([src],'sample.STL'))).byteLength,134);
});
test('ASCII STL handles uppercase, BOM, leading whitespace, scientific notation, multiple solids and UTF-16',()=>{
 const one='SOLID first\n FACET NORMAL 0 0 1\n OUTER LOOP\n VERTEX 0 0 0\n VERTEX 1.0E1 0 0\n VERTEX 0 10 0\n ENDLOOP\n ENDFACET\n ENDSOLID first\n';
 const text='\ufeff \n'+one+one;
 const r=parseSTL(new TextEncoder().encode(text).buffer);assert.equal(r.format,'ascii');assert.equal(r.triangles,2);
 const utf16=new Uint8Array(2+one.length*2);utf16[0]=255;utf16[1]=254;for(let i=0;i<one.length;i++)utf16[2+i*2]=one.charCodeAt(i);
 assert.equal(parseSTL(utf16.buffer).triangles,1);
});
test('malformed and zero-area triangles are removed without discarding valid geometry; truncated binary is rejected',()=>{
 const r=parseSTL(binary([facet,[[1,1,1],[1,1,1],[1,1,1]],[[NaN,0,1],[2,3,4],[7,5,6]]]));
 assert.equal(r.triangles,1);assert.equal(r.removed,2);
 assert.throws(()=>parseSTL(binary([facet]).slice(0,-2)),{code:'truncated'});
 assert.throws(()=>parseSTL(binary([[[0,0,0],[0,0,0],[0,0,0]]])),{code:'empty'});
});
test('large binary STL above former face limit preserves all triangles through transform',()=>{
 const n=360001,src=new ArrayBuffer(84+n*50),v=new DataView(src),data=new Uint8Array(src),one=new Uint8Array(binary([facet]),84);v.setUint32(80,n,true);
 for(let i=0;i<n;i++)data.set(one,84+i*50);
 const r=parseSTL(src);assert.equal(r.triangles,n);
 const b=transformModel(r.buffer,2,[0,90,0]);assert.equal(new DataView(b).getUint32(80,true),n);
 assert.deepEqual(bounds([{buffer:b}]).size,[0,20,20]);
});
test('distant coordinates are centered and grounded without scaling the source size',()=>{
 const b=parseSTL(binary([facet.map(p=>p.map((n,i)=>n+[100000,-50000,15000][i]))])).buffer;
 const t=transformModel(b,1,[0,0,0]);assert.deepEqual(bounds([{buffer:t}]),{min:[-5,-5,0],max:[5,5,0],size:[10,10,0]});
});
test('all six axis permutations are considered; fit uses printer X/Y/Z limits',()=>{
 const fit=bestOrientation([400,250,90],[100,410,260]);assert.equal(fit.ratio,1.025);assert.deepEqual(fit.size,[90,400,250]);
 const flat=bestOrientation([30,200,100],[256,256,256],'flat');assert.equal(flat.size[2],30);
});
test('edge inspection distinguishes watertight tetrahedron and open mesh; geometry statistics are finite',()=>{
 const a=[0,0,0],b=[10,0,0],c=[0,10,0],d=[0,0,10],buffer=parseSTL(binary([[a,c,b],[a,b,d],[b,c,d],[c,a,d]])).buffer;
 const plan=[[{buffer}]],stats=analyzePlan(plan);
 assert.deepEqual(inspectTopology(plan),{boundary:0,nonManifold:0,winding:0,closed:true});
 assert.ok(Math.abs(stats.volume-1000/6)<.001);
 assert.equal(inspectTopology([[{buffer:parseSTL(binary([facet])).buffer}]]).boundary,3);
 assert.equal(inspectTopology(plan,1),null);
});
test('print cost includes waste, electricity, machine time, markup, and quantity in selected currency',()=>{
 const c=printCost({grams:100,spoolPrice:20,spoolGrams:1000,waste:10,hours:2,watts:100,rate:.5,machineRate:3,extras:1,copies:3,markup:25});
 assert.ok(Math.abs(c.filament-2.2)<1e-8);assert.equal(c.kwh,.2);assert.equal(c.electricity,.1);
 assert.ok(Math.abs(c.total-27.9)<1e-8);assert.ok(Math.abs(c.quote-34.875)<1e-8);
 for(const code of currencies)assert.ok(money(c.total,code).includes(code));
 assert.ok(currencies.includes('USD')&&currencies.includes('AED')&&currencies.includes('EGP'));
});
test('spool weight, length and required filament using density and diameter',()=>{
 const s=filamentSpool({gross:650,tare:200,required:500,diameter:1.75,density:1.24});
 assert.equal(s.remaining,450);assert.equal(s.enough,false);assert.equal(s.after,-50);
 assert.ok(s.meters>150&&s.meters<152);
 assert.equal(filamentSpool({gross:150,tare:200,required:100}).remaining,0);
});
