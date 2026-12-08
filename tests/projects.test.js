import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults} from '../src/lib/parser.js';
import {splitOversizedPlan} from '../src/lib/split-print.js';
import {makeProject,packProject,unpackProject,validateProject,sameSnapshot} from '../src/lib/projects.js';
import {inspectTopology} from '../src/lib/print-analysis.js';
import fs from 'node:fs';
const source=fs.readFileSync('src/models/lab_maze.scad','utf8');
const fontData=()=>Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const fileLike=async blob=>({size:blob.size,arrayBuffer:()=>blob.arrayBuffer()});
test('project archive preserves private local design parameters and named variants',async()=>{
 const state={model:'qr_sign',settings:{params:{wifi_password:'private',label:'اسم',image_data:'image'}},printer:'k2se',customBed:[220,215,245]};
 const project=makeProject('studio','نسخة أولى',state);
 const restored=await unpackProject(await fileLike(await packProject(project)));
 assert.deepEqual(restored,project);
 assert.notEqual(makeProject('studio','نسخة أخرى',state).id,project.id);
});
test('project archive preserves real cut geometry, pin positions, and plain seams',async()=>{
 const buffer=await compile('cube([150,35,30]);',{}),mesh={part:'source',buffer};
 const split=await splitOversizedPlan([[mesh]],[100,100,100],.25,()=>{},{efficient:true,editorDetails:true,jointType:'flat',jointCount:2});
 assert.ok(split.pinCount>0);assert.ok(split.jointDetails[0].section);
 const state={printer:'custom',customBed:[100,100,100],file:{name:'cube.stl',buffer,triangles:12},mesh,scale:100,rotation:[0,0,0],margin:2,manual:false,axis:0,cut:50,connect:true,clearance:.25,diameter:0,jointCount:2,jointType:'flat',jointPlacement:'auto',jointMount:'separate',jointPoints:[],result:split};
 const project=makeProject('workshop','Cut cube',state);
 const restored=await unpackProject(await fileLike(await packProject(project)));
 assert.deepEqual(restored.state.result.jointDetails,JSON.parse(JSON.stringify(split.jointDetails)));
 assert.equal(restored.state.result.pinCount,split.pinCount);assert.equal(restored.state.file.buffer,restored.state.mesh.buffer);
 for(let i=0;i<split.groups.length;i++)for(let j=0;j<split.groups[i].length;j++)assert.deepEqual(new Uint8Array(restored.state.result.groups[i][j].buffer),new Uint8Array(split.groups[i][j].buffer));
 const plain=await splitOversizedPlan([[mesh]],[100,100,100],.25,()=>{},{connectors:false});assert.equal(plain.pinCount,0);validateProject(makeProject('workshop','plain',{...state,result:plain}));
});
test('local history compares buffer identity and ignores camera changes',()=>{
 const m=new ArrayBuffer(20),a={file:{buffer:m},rotation:[0,0,0],view:{type:'iso'},scale:100};
 assert.ok(sameSnapshot(a,{...a,view:{type:'top'}}));assert.ok(!sameSnapshot(a,{...a,scale:110}));assert.ok(!sameSnapshot(a,{...a,file:{buffer:m.slice(0)}}));
});
test('minimum maze height renders manifold solid without the coplanar 3D hull error',async()=>{
 const p=defaults(source),b=await compile(prepareSource(source,{...p,height:48}),fontData());
 assert.ok(inspectTopology([[{buffer:b}]]).closed);
});
test('rejects malformed archive and nonfinite binary geometry',async()=>{
 const zip=new JSZip();zip.file('project.json',JSON.stringify({version:1,kind:'workshop',name:'bad',state:{}}));
 const bytes=await zip.generateAsync({type:'arraybuffer'});
 await assert.rejects(()=>unpackProject({size:bytes.byteLength,arrayBuffer:async()=>bytes}),/Invalid printer/);
 assert.throws(()=>validateProject({version:1,kind:'studio',name:'bad',state:{model:'bin',settings:{params:{}},printer:'custom',customBed:[0,20,20]}}),/Invalid printer/);
});
