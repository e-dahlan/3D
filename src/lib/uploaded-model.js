// Model import and dimension transforms stay local. STL has no unit metadata;
// OBJ is treated as millimeters. 3MF preserves declared units.
import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
import {ThreeMFLoader} from 'three/addons/loaders/3MFLoader.js';
import JSZip from 'jszip';
import {bounds} from './three-mf.js';

const MAX_TRIANGLES=350000;
const validBuffer=buffer=>{
 const view=new DataView(buffer),n=view.getUint32(80,true);
 if(!n||n>MAX_TRIANGLES||buffer.byteLength!==84+n*50)throw Error('Invalid model or more than 350,000 triangles');
 const b=bounds([{buffer}]);
 if(!b.size.every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid or flat model dimensions');
 return buffer;
};
export async function importModel(file){
 if(file.size>30*1024*1024)throw Error('Maximum file size is 30 MB');
 const ext=file.name.split('.').pop().toLowerCase(),data=await file.arrayBuffer();let root,unit=1;
 if(ext==='stl'){
  const geometry=new STLLoader().parse(data);root=new THREE.Mesh(geometry);
 }else if(ext==='obj')root=new OBJLoader().parse(new TextDecoder().decode(data));
 else if(ext==='3mf'){
  const zip=await JSZip.loadAsync(data);
  const model=zip.file('3D/3dmodel.model')||Object.values(zip.files).find(f=>/\.model$/i.test(f.name));
  const xml=model&&await model.async('string');
  if(!xml)throw Error('3MF model not found');
  const u=xml.match(/<model\b[^>]*\bunit=['"]([^'"]+)['"]/i)?.[1]||'millimeter';
  unit=({micron:.001,millimeter:1,centimeter:10,inch:25.4,foot:304.8,meter:1000})[u];
  if(!unit)throw Error('Unknown model units');root=new ThreeMFLoader().parse(data);
 }else throw Error('Choose an STL, OBJ or 3MF file');
 try{
  root.scale.multiplyScalar(unit);root.updateMatrixWorld(true);
  let n=0;root.traverse(o=>{if(o.isMesh){const g=o.geometry;n+=(g.index?.count||g.attributes.position.count)/3}});
  if(!n||n>MAX_TRIANGLES)throw Error('Model has no triangles or exceeds 350,000 triangles');
  const exported=new STLExporter().parse(root,{binary:true});
  return validBuffer(exported.buffer);
 }finally{root?.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[]))m.dispose?.()})}
}
export function transformModel(buffer,scale=1,rotation=[0,0,0]){
 const out=buffer.slice(0),v=new DataView(out),rot=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation.map(n=>n*Math.PI/180))),vec=new THREE.Vector3();
 for(let i=0;i<v.getUint32(80,true);i++)for(let j=0;j<4;j++){
  const at=84+50*i+12*j;vec.set(v.getFloat32(at,true),v.getFloat32(at+4,true),v.getFloat32(at+8,true)).applyMatrix4(rot).multiplyScalar(j?scale:1);
  for(let k=0;k<3;k++)v.setFloat32(at+k*4,vec.getComponent(k),true);
 }
 return validBuffer(out);
}
