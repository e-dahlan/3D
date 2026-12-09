import * as THREE from 'three';
import {UNPAINTED,MAX_PAINT_TRIANGLES,rgbValue} from './face-colors.js';
const children=(e,name)=>Array.from(e?.children||[]).filter(x=>x.localName===name);
const child=(e,name)=>children(e,name)[0];
const integer=(e,key)=>{const a=e.getAttribute(key);if(a==null||!/^\d+$/.test(a)||!Number.isSafeInteger(+a))throw Error('Invalid 3MF index');return +a;};
const numeric=(e,key)=>{const a=e.getAttribute(key);if(a==null||!Number.isFinite(+a))throw Error('Invalid 3MF coordinate');return +a;};
const matrix=e=>{
 const a=e.getAttribute('transform');if(!a)return new THREE.Matrix4();
 const v=a.trim().split(/\s+/).map(Number);if(v.length!==12||!v.every(Number.isFinite))throw Error('Invalid 3MF transform');
 return new THREE.Matrix4().set(v[0],v[3],v[6],v[9],v[1],v[4],v[7],v[10],v[2],v[5],v[8],v[11],0,0,0,1);
};
const parseColor=v=>/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v||'')?rgbValue(v.slice(0,7)):UNPAINTED;
// Supported: 3MF Core base materials, Materials color groups (uniform face
// colors), object defaults, component/build transforms and shared instances.
// Return null to let the existing loader handle other resource types.
export function readCore3MF(xml,unit,normalizeTriangles){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Unsafe 3MF XML');
 const doc=new DOMParser().parseFromString(xml,'application/xml'),root=doc.documentElement;
 if(root.localName!=='model'||doc.querySelector('parsererror'))throw Error('Invalid 3MF XML');
 const resources=child(root,'resources'),build=child(root,'build');if(!resources||!build)return null;
 const colors=new Map(),objects=new Map();
 for(const r of resources.children){
  if(r.localName==='basematerials')colors.set(integer(r,'id'),children(r,'base').map(e=>parseColor(e.getAttribute('displaycolor'))));
  else if(r.localName==='colorgroup')colors.set(integer(r,'id'),children(r,'color').map(e=>parseColor(e.getAttribute('color'))));
  else if(r.localName==='object')objects.set(integer(r,'id'),r);
  else if(['texture2d','texture2dgroup','compositematerials','multiproperties','beamset'].includes(r.localName))return null;
 }
 const pieces=[],seen=new Set();let n=0,limited=false,unsupported=false;
 const visit=(id,world,depth)=>{
  if(depth>32||seen.has(id))throw Error('Invalid 3MF components');
  const object=objects.get(id);if(!object){unsupported=true;return;}
  seen.add(id);const mesh=child(object,'mesh'),components=child(object,'components');
  if(mesh){
   const verts=children(child(mesh,'vertices'),'vertex'),faces=children(child(mesh,'triangles'),'triangle');
   n+=faces.length;if(n>MAX_PAINT_TRIANGLES||pieces.length>=200){limited=true;seen.delete(id);return;}
   const defaultPid=object.hasAttribute('pid')?integer(object,'pid'):null,defaultIndex=object.hasAttribute('pindex')?integer(object,'pindex'):0;
   if(defaultPid!=null&&!colors.has(defaultPid)){unsupported=true;seen.delete(id);return;}
   const transformed=verts.map(v=>new THREE.Vector3(numeric(v,'x'),numeric(v,'y'),numeric(v,'z')).applyMatrix4(world).multiplyScalar(unit).toArray());
   const reverse=world.determinant()<0,tri=[],paint=[];
   for(const f of faces){
    const indices=['v1','v2','v3'].map(k=>integer(f,k));if(indices.some(i=>i>=transformed.length))throw Error('Invalid 3MF vertex reference');
    if(reverse)[indices[1],indices[2]]=[indices[2],indices[1]];
    const pid=f.hasAttribute('pid')?integer(f,'pid'):defaultPid,property=f.hasAttribute('p1')?integer(f,'p1'):defaultIndex;
    const p2=f.hasAttribute('p2')?integer(f,'p2'):property,p3=f.hasAttribute('p3')?integer(f,'p3'):property;
    if(pid!=null&&(!colors.has(pid)||property>=colors.get(pid).length)){unsupported=true;break;}
    // True gradients are not a single face color. Use fallback loader and
    // report the limitation rather than silently treating them as uniform.
    if(p2!==property||p3!==property){unsupported=true;break;}
    tri.push(indices.flatMap(i=>transformed[i]));paint.push(pid==null?UNPAINTED:colors.get(pid)[property]);
   }
   pieces.push({name:object.getAttribute('name')||'Part '+(pieces.length+1),tri,paint});
  }else if(components){
   for(const c of children(components,'component')){
    if([...c.attributes].some(a=>a.localName==='path')){unsupported=true;break;}
    visit(integer(c,'objectid'),world.clone().multiply(matrix(c)),depth+1);if(limited||unsupported)break;
   }
  }else unsupported=true;
  seen.delete(id);
 };
 for(const item of children(build,'item')){
  if(item.getAttribute('printable')==='0')continue;
  if([...item.attributes].some(a=>a.localName==='path'))return null;
  visit(integer(item,'objectid'),matrix(item),0);if(limited||unsupported)return null;
 }
 if(!n||!pieces.length)return null;
 let part=0,start=0;const values=new Uint32Array(n);values.fill(UNPAINTED);const ranges=[];
 const result=normalizeTriangles(n,(i,p)=>{
  while(i>=start+pieces[part].tri.length){start+=pieces[part].tri.length;part++;}
  p.set(pieces[part].tri[i-start]);return true;
 },(i,k)=>{
  values[k]=pieces[part].paint[i-start];
  if(!ranges.length||ranges.at(-1).id!==part)ranges.push({id:part,name:pieces[part].name,start:k,count:0});
  ranges.at(-1).count++;
 });
 const faceColors=values.slice(0,result.triangles);
 return {...result,format:'3mf',faceColors:faceColors.some(x=>x!==UNPAINTED)?faceColors.buffer:undefined,partRanges:ranges.map(({id,...r})=>r),colorImportLimited:false};
}
