import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {paintFace,coloredParts,colorAt,UNPAINTED} from '../src/lib/face-colors.js';
import {testMesh,combineBuffers} from '../src/lib/advanced-geometry.js';
import {exportThreeMF} from '../src/lib/three-mf.js';
test('connected planar paint affects both coplanar triangles but no other faces',()=>{
 const b=testMesh(),colors=paintFace(b,null,0,'#ff0000','plane'),a=new Uint32Array(colors);
 assert.equal(a[0],0xff0000);assert.equal(a[1],0xff0000);assert.equal(a.filter(x=>x!==UNPAINTED).length,2);
});
test('standard 3MF includes explicit per-triangle color properties',async()=>{
 const b=testMesh(),colors=paintFace(b,null,0,'#ff0000','face'),mesh={part:'source',buffer:b,faceColors:colors};
 const z=await JSZip.loadAsync(await exportThreeMF({model:'paint-test',meshes:[mesh],groups:[[mesh]],colors:{source:'#0000ff'}}));
 const xml=await z.file('3D/3dmodel.model').async('string');
 assert.match(xml,/#FF0000FF/i);assert.match(xml,/<triangle v1="[^"]+" v2="[^"]+" v3="[^"]+" pid="1" p1="1" p2="1" p3="1"\/>/);
});
test('imported part ranges preserve geometry, order and colors',()=>{
 const b=combineBuffers([testMesh(),testMesh(true)]),faceColors=paintFace(b,null,13,'#abcdef','face');
 const parts=coloredParts({part:'source',buffer:b,faceColors},[{name:'A',start:0,count:12},{name:'B',start:12,count:12}]);
 assert.equal(parts.length,2);assert.equal(parts[1].partName,'B');assert.equal(colorAt(parts[1].faceColors,1),'#abcdef');
});
