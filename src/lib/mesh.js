import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
export function meshFrom(buffer,part,color,doubleSided=false){
  const geometry=new STLLoader().parse(buffer);if(!doubleSided)geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:0.62,metalness:0.04,side:doubleSided?THREE.DoubleSide:THREE.FrontSide}));
  mesh.name=part;return mesh;
}
export function binarySTL(buffer,header=""){
  const mesh=meshFrom(buffer,'export','#fff');
  try{const result=new STLExporter().parse(mesh,{binary:true});if(header){const bytes=new Uint8Array(result.buffer,result.byteOffset,80);bytes.fill(0);bytes.set(new TextEncoder().encode(header).subarray(0,80));}return result;}finally{mesh.geometry.dispose();mesh.material.dispose();}
}
export function dispose(mesh){mesh.geometry?.dispose();mesh.material?.map?.dispose();mesh.material?.dispose();}
// Compute exact full-assembly dimensions even if WebGL is unavailable or a part is hidden.
export function meshDimensions(meshes){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const {buffer} of meshes){const v=new DataView(buffer),count=v.getUint32(80,true);for(let i=0;i<count;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){const n=v.getFloat32(84+i*50+12+j*12+k*4,true);lo[k]=Math.min(lo[k],n);hi[k]=Math.max(hi[k],n);}}
  return lo.every(Number.isFinite)?hi.map((n,i)=>n-lo[i]):null;
}
