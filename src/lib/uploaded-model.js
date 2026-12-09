// Import locally, without a Three.js STL round-trip. The original triangle
// count is preserved (except invalid/zero-area faces). A binary STL may have
// a "solid" header, trailing bytes, or untrustworthy stored face normals.
import * as THREE from 'three';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
import {ThreeMFLoader} from 'three/addons/loaders/3MFLoader.js';
import JSZip from 'jszip';
import {bounds} from './three-mf.js';
import {readCore3MF} from './core-3mf.js';
import {readProduction3MF} from './production-3mf.js';
import {UNPAINTED,MAX_PAINT_TRIANGLES} from './face-colors.js';

export const MAX_FILE_BYTES=100*1024*1024;
export const MAX_TRIANGLES=2000000;
export const MAX_CSG_TRIANGLES=350000;
export const MAX_3MF_TRIANGLES=350000;
const fail=(code,message)=>{throw Object.assign(new Error(message),{code});};
const allocate=n=>{
 if(!n)fail('empty','No valid triangles');
 if(n>MAX_TRIANGLES)fail('triangles','Model exceeds 2,000,000 triangles');
 return new ArrayBuffer(84+n*50);
};

function normalizeTriangles(count,read,onKeep){
 const buffer=allocate(count),out=new DataView(buffer),p=new Float64Array(9);
 let kept=0,removed=0;
 for(let i=0;i<count;i++){
  if(!read(i,p)||!p.every(v=>Number.isFinite(v)&&Number.isFinite(Math.fround(v)))){removed++;continue;}
  // Test the actual float32 geometry that will be exported.
  for(let k=0;k<9;k++)p[k]=Math.fround(p[k]);
  const ux=p[3]-p[0],uy=p[4]-p[1],uz=p[5]-p[2],vx=p[6]-p[0],vy=p[7]-p[1],vz=p[8]-p[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,L=Math.hypot(nx,ny,nz);
  if(!L||!Number.isFinite(L)){removed++;continue;}
  const at=84+kept*50;
  out.setFloat32(at,nx/L,true);out.setFloat32(at+4,ny/L,true);out.setFloat32(at+8,nz/L,true);
  for(let k=0;k<9;k++)out.setFloat32(at+12+k*4,p[k],true);
  onKeep?.(i,kept);kept++;
 }
 if(!kept)fail('empty','No valid non-degenerate triangles');
 out.setUint32(80,kept,true);
 return {buffer:kept===count?buffer:buffer.slice(0,84+kept*50),removed,triangles:kept};
}
export function parseSTL(data){
 if(data.byteLength<15)fail('empty','STL is too short');
 const v=new DataView(data),head=new Uint8Array(data,0,Math.min(data.byteLength,512));
 const count=data.byteLength>=84?v.getUint32(80,true):0,expected=84+count*50;
 // Exact length is authoritative, including binary headers starting with solid.
 const utf16=head[0]===255&&head[1]===254?'utf-16le':head[0]===254&&head[1]===255?'utf-16be':null;
 const prefix=new TextDecoder(utf16||'utf-8').decode(head).replace(/^\uFEFF/,'').trimStart();
 const ascii=/^solid/i.test(prefix)||/^facet\s/i.test(prefix);
 const hasBinaryBytes=!utf16&&head.some(b=>b===0||b<9||(b>13&&b<32));
 const binary=(count>0&&expected===data.byteLength)||!ascii||hasBinaryBytes;
 if(binary){
  if(data.byteLength<84||!count||expected>data.byteLength)fail('truncated','Binary STL is truncated or has an invalid triangle count');
  const result=normalizeTriangles(count,(i,p)=>{const at=96+i*50;for(let k=0;k<9;k++)p[k]=v.getFloat32(at+4*k,true);return true;});
  return {...result,format:'binary',trailingBytes:data.byteLength-expected};
 }
 // Accept case-insensitive ASCII, BOM, leading whitespace, scientific notation,
 // and multiple solids. Only complete three-vertex facets become triangles.
 const source=new TextDecoder(utf16||'utf-8').decode(data);
 const facets=/\bfacet\s+normal\b[\s\S]*?\bendfacet\b/gi;
 let n=0;while(facets.exec(source)){if(++n>MAX_TRIANGLES)fail('triangles','Model exceeds 2,000,000 triangles');}
 facets.lastIndex=0;
 const result=normalizeTriangles(n,(_,p)=>{
  const facet=facets.exec(source)?.[0]||'',vertices=/\bvertex\s+(\S+)\s+(\S+)\s+(\S+)/gi;
  let match,k=0;while((match=vertices.exec(facet))){if(k>=9)return false;for(let j=1;j<=3;j++)p[k++]=Number(match[j]);}
  return k===9;
 });
 return {...result,format:'ascii',trailingBytes:0};
}
export async function importModelDetails(file){
 if(file.size>MAX_FILE_BYTES)fail('size','Maximum file size is 100 MB');
 const ext=file.name.split('.').pop().toLowerCase(),data=await file.arrayBuffer();
 if(ext==='stl')return parseSTL(data);
 let root,unit=1;
 if(ext==='obj')root=new OBJLoader().parse(new TextDecoder().decode(data));
 else if(ext==='3mf'){
  const zip=await JSZip.loadAsync(data);
  const model=zip.file('3D/3dmodel.model')||Object.values(zip.files).find(f=>/\.model$/i.test(f.name));
  if(model?._data?.uncompressedSize>100*1024*1024)fail('size','3MF XML exceeds 100 MB');
  const xml=model&&await model.async('string');
  if(!xml)fail('invalid','3MF model not found');
  const u=xml.match(/<model\b[^>]*\bunit=['"]([^'"]+)['"]/i)?.[1]||'millimeter';
  unit=({micron:.001,millimeter:1,centimeter:10,inch:25.4,foot:304.8,meter:1000})[u];
  if(!unit)fail('invalid','Unknown model units');
  const production=await readProduction3MF(zip,model.name,xml,normalizeTriangles);if(production)return production;
  if(typeof DOMParser==='undefined')fail('dom-required','Standard 3MF requires DOM');
  const preserved=readCore3MF(xml,unit,normalizeTriangles);if(preserved)return preserved;
  root=new ThreeMFLoader().parse(data);
 }else fail('type','Choose an STL, OBJ or 3MF file');
 try{
  root.scale.multiplyScalar(unit);root.updateMatrixWorld(true);
  let n=0;root.traverse(o=>{if(o.isMesh){const g=o.geometry;n+=(g.index?.count||g.attributes.position.count)/3}});
  if(!n)fail('empty','No triangles found');
  if(n>MAX_TRIANGLES)fail('triangles','Model exceeds 2,000,000 triangles');
  if(ext==='3mf'&&n<=MAX_PAINT_TRIANGLES){
   const sources=[];let at=0;
   root.traverse(o=>{if(o.isMesh){const g=o.geometry,count=(g.index?.count||g.attributes.position.count)/3;if(count){sources.push({o,g,start:at,count,name:o.name||'Part '+(sources.length+1)});at+=count;}}});
   const palette=new Uint32Array(n);palette.fill(UNPAINTED);
   const ranges=[];let cursor=0,source=sources[0],keepCount=0,hasColor=false;
   const point=new THREE.Vector3(),c=new THREE.Color();
   const result=normalizeTriangles(n,(i,p)=>{
    while(i>=source.start+source.count){source=sources[++cursor];}
    const {o,g}=source,local=i-source.start,rev=o.matrixWorld.determinant()<0;
    for(let j=0;j<3;j++){const idx=local*3+(rev&&j?3-j:j),v=g.index?g.index.getX(idx):idx;point.fromBufferAttribute(g.attributes.position,v).applyMatrix4(o.matrixWorld);p.set(point.toArray(),j*3);}
    return true;
   },(i,kept)=>{
    const {o,g}=source,local=i-source.start,material=Array.isArray(o.material)?o.material[g.groups.find(x=>local*3>=x.start&&local*3<x.start+x.count)?.materialIndex||0]:o.material;
    if(g.attributes.color){const a=g.attributes.color;let r=0,b=0,green=0;for(let j=0;j<3;j++){const k=g.index?g.index.getX(local*3+j):local*3+j;r+=a.getX(k);green+=a.getY(k);b+=a.getZ(k);}c.setRGB(r/3,green/3,b/3);palette[kept]=c.getHex();hasColor=true;}
    else if(material?.color){palette[kept]=material.color.getHex();hasColor=true;}
    if(!ranges.length||ranges.at(-1).source!==cursor)ranges.push({source:cursor,name:source.name,start:kept,count:0});
    ranges.at(-1).count++;keepCount++;
   });
   return {...result,format:ext,faceColors:hasColor?palette.slice(0,keepCount).buffer:undefined,partRanges:ranges.length<=200?ranges.map(({source,...r})=>r):undefined,colorImportLimited:true};
  }
  const exported=new STLExporter().parse(root,{binary:true});
  return {...parseSTL(exported.buffer),format:ext,...(ext==='3mf'?{colorImportLimited:true}:{})};
 }finally{root?.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[]))m.dispose?.()})}
}
export async function importModel(file){return (await importModelDetails(file)).buffer;}

// STL coordinates have no unit metadata. Keep imported geometry centered at
// the origin and grounded before rendering/CSG, including far-offset scans.
export function transformModel(buffer,scale=1,rotation=[0,0,0],axisScale=[1,1,1]){
 if(!Number.isFinite(scale)||scale<=0||axisScale.some(n=>!Number.isFinite(n)||n<=0))fail('invalid','Invalid scale');
 const n=new DataView(buffer).getUint32(80,true),src=new DataView(buffer);
 if(!n||n>MAX_TRIANGLES||buffer.byteLength!==84+n*50)fail('invalid','Invalid triangle buffer');
 const b=bounds([{buffer}]),center=b.min.map((v,i)=>v+b.size[i]/2);
 const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation.map(n=>n*Math.PI/180))).elements.map(v=>Math.abs(v)<1e-12?0:v);
 const out=buffer.slice(0),v=new DataView(out),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<n;i++){
  const k=84+50*i;
  for(let j=1;j<4;j++){
   const at=k+12*j,x=src.getFloat32(at,true)-center[0],y=src.getFloat32(at+4,true)-center[1],z=src.getFloat32(at+8,true)-center[2];
   for(let a=0;a<3;a++){const val=Math.fround((e[a]*x+e[4+a]*y+e[8+a]*z)*scale*axisScale[a]);if(!Number.isFinite(val))fail('invalid','Invalid model dimensions');v.setFloat32(at+4*a,val,true);lo[a]=Math.min(lo[a],val);hi[a]=Math.max(hi[a],val);}
  }
  // Recompute normals after rotation / non-uniform scaling.
  const ux=v.getFloat32(k+24,true)-v.getFloat32(k+12,true),uy=v.getFloat32(k+28,true)-v.getFloat32(k+16,true),uz=v.getFloat32(k+32,true)-v.getFloat32(k+20,true);
  const vx=v.getFloat32(k+36,true)-v.getFloat32(k+12,true),vy=v.getFloat32(k+40,true)-v.getFloat32(k+16,true),vz=v.getFloat32(k+44,true)-v.getFloat32(k+20,true);
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,len=Math.hypot(nx,ny,nz)||1;
  v.setFloat32(k,nx/len,true);v.setFloat32(k+4,ny/len,true);v.setFloat32(k+8,nz/len,true);
 }
 const offset=[-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]];
 for(let i=0;i<n;i++)for(let j=1;j<4;j++)for(let a=0;a<3;a++){
  const at=84+50*i+12*j+4*a;v.setFloat32(at,v.getFloat32(at,true)+offset[a],true);
 }
 return out;
}
// Six axis-aligned orientations, selecting the best fit (or lowest height).
export function bestOrientation(size,bed,mode='fit'){
 const candidates=[[0,0,0],[0,0,90],[90,0,0],[90,0,90],[0,90,0],[0,90,90]].map(rotation=>{
  const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation.map(n=>n*Math.PI/180))).elements;
  const dims=[0,1,2].map(a=>Math.round(Math.abs(e[a]))*size[0]+Math.round(Math.abs(e[4+a]))*size[1]+Math.round(Math.abs(e[8+a]))*size[2]);
  return {rotation,size:dims,ratio:Math.min(...dims.map((n,i)=>n===0?Infinity:bed[i]/n))};
 });
 return candidates.sort((a,b)=>mode==='flat'?a.size[2]-b.size[2]||b.ratio-a.ratio:b.ratio-a.ratio||a.size[2]-b.size[2])[0];
}
