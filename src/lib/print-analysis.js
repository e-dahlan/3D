// Geometric preview estimates, not slicer toolpaths.
import {bounds} from './three-mf.js';
const cache=new WeakMap();
const sub=(a,b)=>a.map((n,i)=>n-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
const norm=a=>Math.hypot(...a);
function rayHit(o,d,a,b,c){
 const e1=sub(b,a),e2=sub(c,a),p=cross(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-9)return Infinity;
 const t=sub(o,a),u=dot(t,p)/det;if(u<0||u>1)return Infinity;
 const q=cross(t,e1),v=dot(d,q)/det;if(v<0||u+v>1)return Infinity;
 const r=dot(e2,q)/det;return r>.005?r:Infinity;
}
export function analyzeMesh(buffer){
 if(cache.has(buffer))return cache.get(buffer);
 const v=new DataView(buffer),n=v.getUint32(80,true),lo=bounds([{buffer}]).min,triangles=[],candidates=[];
 let volume=0,area=0,overhang=0;
 for(let i=0;i<n;i++){
  const a=[0,1,2].map(j=>[0,1,2].map(k=>v.getFloat32(84+50*i+12+12*j+4*k,true))),[p,q,r]=a;
  const normal=cross(sub(q,p),sub(r,p)),length=norm(normal),A=length/2;
  if(!length)continue;
  volume+=dot(sub(p,lo),cross(sub(q,lo),sub(r,lo)))/6;area+=A;
  const dir=normal.map(x=>x/length),center=p.map((x,k)=>(x+q[k]+r[k])/3);
  if(dir[2]<-.55&&center[2]>lo[2]+.23)overhang+=A;
  if(n<20000)triangles.push(a);
  if(n<20000&&i%Math.max(1,Math.ceil(n/16))===0)candidates.push({center,dir});
 }
 // Ray-sampled wall thickness, not a comprehensive thin-wall inspection.
 let minWall=Infinity;
 if(n<20000)for(const {center,dir} of candidates){
  const d=dir.map(x=>-x),o=center.map((x,k)=>x+d[k]*.01);let near=Infinity;
  for(const [a,b,c] of triangles)near=Math.min(near,rayHit(o,d,a,b,c));
  if(Number.isFinite(near))minWall=Math.min(minWall,near+.01);
 }
 const result={volume:Math.abs(volume),area,overhang,minWall:Number.isFinite(minWall)?minWall:null,triangles:n};cache.set(buffer,result);return result;
}
export function analyzePlan(plan){
 let volume=0,area=0,overhang=0,thin=null,triangles=0;
 for(const g of plan)for(const m of g){const a=analyzeMesh(m.buffer);volume+=a.volume;area+=a.area;overhang+=a.overhang;triangles+=a.triangles;if(a.minWall!==null)thin=thin===null?a.minWall:Math.min(thin,a.minWall);}
 return {volume,area,overhang,thin,triangles};
}
export function estimateMaterial(stats,density=1.24,infill=100,price=70){
 const shellVolume=Math.min(stats.volume,stats.area*.8),volume=shellVolume+Math.max(0,stats.volume-shellVolume)*Math.min(1,Math.max(0,infill/100));
 const grams=volume/1000*density;return {grams,cost:grams/1000*price,solidGrams:stats.volume/1000*density};
}

export function inspectTopology(plan,limit=120000){
 const count=plan.flat().reduce((sum,m)=>sum+new DataView(m.buffer).getUint32(80,true),0);
 if(count>limit)return null;
 let boundary=0,nonManifold=0,winding=0;
 for(const mesh of plan.flat()){
  const v=new DataView(mesh.buffer),n=v.getUint32(80,true),ids=new Map(),edges=new Map();
  for(let i=0;i<n;i++){
   const f=[];
   for(let j=0;j<3;j++){
    const at=96+i*50+j*12,key=[0,4,8].map(o=>v.getFloat32(at+o,true)).join(',');
    if(!ids.has(key))ids.set(key,ids.size);
    f.push(ids.get(key));
   }
   for(let j=0;j<3;j++){
    const a=f[j],b=f[(j+1)%3],k=a<b?a+':'+b:b+':'+a,e=edges.get(k)||[0,0];
    e[0]++;e[1]+=a<b?1:-1;edges.set(k,e);
   }
  }
  for(const [n,d] of edges.values()){if(n===1)boundary++;else if(n>2)nonManifold++;else if(d!==0)winding++;}
 }
 return {boundary,nonManifold,winding,closed:boundary===0&&nonManifold===0&&winding===0};
}
