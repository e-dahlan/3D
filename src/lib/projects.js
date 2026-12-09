// Local project records, including binary geometry. No files are sent to a server.
import JSZip from 'jszip';
const DB='dahlan-projects', STORE='projects', VERSION=1, MAX_BYTES=250*1024*1024;
export const draftId=kind=>'draft:'+kind;
const db=()=>new Promise((resolve,reject)=>{
 const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Storage blocked'));
});
async function transaction(mode,fn){
 const d=await db();return new Promise((resolve,reject)=>{
  const tx=d.transaction(STORE,mode),r=fn(tx.objectStore(STORE));tx.oncomplete=()=>{d.close();resolve(r.result)};tx.onerror=tx.onabort=()=>{d.close();reject(tx.error||r.error||Error('Storage error'))};
 });
}
export async function listProjects(){
 const d=await db();return new Promise((resolve,reject)=>{
  const tx=d.transaction(STORE,'readonly'),r=tx.objectStore(STORE).openCursor(),rows=[];
  r.onsuccess=()=>{const cursor=r.result;if(cursor){const {state,...summary}=cursor.value;rows.push(summary);cursor.continue()}};
  tx.oncomplete=()=>{d.close();resolve(rows)};tx.onerror=tx.onabort=()=>{d.close();reject(tx.error||Error('Storage error'))};
 });
}
export const readProject=id=>transaction('readonly',s=>s.get(id));
export const deleteProject=id=>transaction('readwrite',s=>s.delete(id));
export const putProject=record=>transaction('readwrite',s=>s.put(record));
export function makeProject(kind,name,state,id){
 if(!['studio','workshop'].includes(kind))throw Error('Unknown project type');
 return {version:VERSION,id:id||globalThis.crypto?.randomUUID?.()||('project-'+Date.now()+'-'+Math.random().toString(36).slice(2)),kind,name:String(name||'Project').trim().slice(0,100)||'Project',updated:Date.now(),state};
}
// Binary references are deduplicated; ZIP preserves the original mesh data.
export async function packProject(record){
 const zip=new JSZip(),refs=new Map();let total=0;
 function encode(v,depth=0){
  if(depth>60)throw Error('Project too complex');
  if(v instanceof ArrayBuffer){if(!refs.has(v)){total+=v.byteLength;if(total>MAX_BYTES)throw Error('Project too large');const path='meshes/'+refs.size+'.bin';refs.set(v,path);zip.file(path,v)}return {$mesh:refs.get(v)}}
  if(Array.isArray(v))return v.map(x=>encode(x,depth+1));
  if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)).map(([k,x])=>[k,encode(x,depth+1)]));
  return v;
 }
 zip.file('project.json',JSON.stringify(encode(record)));
 return zip.generateAsync({type:'blob',compression:'DEFLATE'});
}
function validMesh(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<134||buffer.byteLength>100*1024*1024)return false;
 const d=new DataView(buffer),n=d.getUint32(80,true);
 if(!n||n>2000000||buffer.byteLength!==84+n*50)return false;
 for(let i=0;i<n;i++)for(let j=0;j<9;j++)if(!Number.isFinite(d.getFloat32(96+i*50+j*4,true)))return false;
 return true;
}
const finite=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const uv=v=>Array.isArray(v)&&v.length===2&&v.every(n=>finite(n,0,1));
function validateResult(result){
 if(!Array.isArray(result.groups)||!result.groups.length||result.groups.length>200||!result.groups.every(g=>Array.isArray(g)&&g.length&&g.length<=200&&g.every(m=>m&&typeof m.part==='string'&&validMesh(m.buffer))))throw Error('Invalid cut result');
 if(!Array.isArray(result.jointDetails)||result.jointDetails.length>200)throw Error('Invalid seams');
 for(const j of result.jointDetails){
  if(!Array.isArray(j.joints)||j.joints.length>24||!/^\d+(?:\.[01])*$/.test(j.path)||!finite(j.axis,0,2)||!Number.isFinite(j.cut)||!j.joints.every(x=>uv(x.uv)&&['round','square','flat','hex','trapezoid','tongue'].includes(x.type)&&finite(x.w,.01,100)&&finite(x.h,.01,100)&&finite(x.depth,.01,100)))throw Error('Invalid seam');
  if(j.section&&(!Array.isArray(j.section.dimensions)||!j.section.dimensions.every(n=>finite(n,0.00001,100000))||!Array.isArray(j.section.segments)||!Array.isArray(j.section.joints)))throw Error('Invalid cut section');
 }
}
export function validateProject(record){
 const s=record?.state;
 if(record?.version!==VERSION||!s||typeof s!=='object'||!['studio','workshop'].includes(record.kind)||typeof record.name!=='string')throw Error('Invalid project');
 if(!Array.isArray(s.customBed)||s.customBed.length!==3||!s.customBed.every(n=>finite(n,20,2000))||typeof s.printer!=='string')throw Error('Invalid printer');
 if(record.kind==='studio'){
  if(typeof s.model!=='string'||!s.settings||!s.settings.params||typeof s.settings.params!=='object')throw Error('Invalid design');
  if(s.split)validateResult(s.split);
 }else{
  if(!s.file||typeof s.file.name!=='string'||!validMesh(s.file.buffer)||!finite(s.scale,.001,100000)||!Array.isArray(s.rotation)||s.rotation.length!==3||!s.rotation.every(n=>finite(n,0,360)))throw Error('Invalid source mesh');
  if(s.mesh&&!validMesh(s.mesh.buffer))throw Error('Invalid transformed mesh');
  if(s.previousFile&&(!s.previousFile.file||!validMesh(s.previousFile.file.buffer)||!finite(s.previousFile.scale,.001,100000)||!Array.isArray(s.previousFile.rotation)||s.previousFile.rotation.length!==3||!s.previousFile.rotation.every(n=>finite(n,0,360))))throw Error('Invalid previous mesh');
  if(!finite(s.margin,0,20)||!finite(s.cut,5,95)||!finite(s.axis,0,2)||!finite(s.clearance,.05,.8)||!finite(s.diameter,0,8)||!finite(s.jointCount,0,24)||!['auto','round','square','flat','hex','trapezoid','tongue'].includes(s.jointType)||!['auto','manual'].includes(s.jointPlacement)||!['separate','lower','upper'].includes(s.jointMount)||!Array.isArray(s.jointPoints)||s.jointPoints.length>24||!s.jointPoints.every(uv))throw Error('Invalid cut settings');
  if(s.file.triangles!==new DataView(s.file.buffer).getUint32(80,true))throw Error('Invalid triangle count');
  for(const f of [s.file,s.previousFile?.file].filter(Boolean)){const n=new DataView(f.buffer).getUint32(80,true);if(f.faceColors!==undefined&&(!(f.faceColors instanceof ArrayBuffer)||f.faceColors.byteLength!==n*4||n>350000||new Uint32Array(f.faceColors).some(x=>x>0xffffff&&x!==0xffffffff)))throw Error('Invalid face colors');if(f.partRanges!==undefined&&(!Array.isArray(f.partRanges)||f.partRanges.length>200||!f.partRanges.every(p=>typeof p.name==='string'&&Number.isInteger(p.start)&&Number.isInteger(p.count)&&p.count>0)||f.partRanges.reduce((a,p)=>a===p.start?a+p.count:NaN,0)!==n))throw Error('Invalid imported parts');}
  if(s.result){
   if(!s.mesh)throw Error('Missing transformed mesh');
   validateResult(s.result);
  }
 }
 return record;
}
export async function unpackProject(file){
 if(file.size>MAX_BYTES)throw Error('Project too large');
 const zip=await JSZip.loadAsync(await file.arrayBuffer()),entry=zip.file('project.json');if(!entry||entry._data?.uncompressedSize>10*1024*1024)throw Error('Invalid project manifest');
 const raw=JSON.parse(await entry.async('string')),refs=new Map();let total=0;
 async function decode(v,depth=0){
  if(depth>60)throw Error('Project too complex');
  if(Array.isArray(v))return Promise.all(v.map(x=>decode(x,depth+1)));
  if(v&&typeof v==='object'){
   if(Object.hasOwn(v,'$mesh')){
    const key=v.$mesh;if(typeof key!=='string'||!/^meshes\/\d+\.bin$/.test(key))throw Error('Invalid mesh reference');
    if(!refs.has(key)){const e=zip.file(key);if(!e||e._data?.uncompressedSize>100*1024*1024)throw Error('Invalid mesh file');total+=e._data?.uncompressedSize||0;if(total>MAX_BYTES)throw Error('Project too large');refs.set(key,e.async('arraybuffer'))}
    return refs.get(key);
   }
   return Object.fromEntries(await Promise.all(Object.entries(v).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)).map(async([k,x])=>[k,await decode(x,depth+1)])));
  }
  return v;
 }
 return validateProject(await decode(raw));
}
// Ignore transient viewport/navigation changes when recording edit history.
export function sameSnapshot(a,b){
 if(a===b)return true;if(!a||!b||typeof a!==typeof b)return false;
 if(typeof a!=='object'||a instanceof ArrayBuffer||b instanceof ArrayBuffer)return false;
 const ignored=new Set(['preview','bedIndex','view','service','targetAxis']);
 const ka=Object.keys(a).filter(k=>!ignored.has(k)),kb=Object.keys(b).filter(k=>!ignored.has(k));
 return ka.length===kb.length&&ka.every(k=>Object.hasOwn(b,k)&&sameSnapshot(a[k],b[k]));
}
