import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
export function meshFrom(buffer,part,color){
  const geometry=new STLLoader().parse(buffer);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:0.62,metalness:0.04}));
  mesh.name=part;return mesh;
}
export function binarySTL(buffer){
  const mesh=meshFrom(buffer,'export','#fff');
  try{return new STLExporter().parse(mesh,{binary:true});}finally{mesh.geometry.dispose();mesh.material.dispose();}
}
export function dispose(mesh){mesh.geometry?.dispose();mesh.material?.map?.dispose();mesh.material?.dispose();}
