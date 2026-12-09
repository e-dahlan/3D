import {bounds,moved} from './three-mf.js';
import {triangleCount,signedVolume} from './advanced-geometry.js';
import {pinPrimitive} from './joint-planner.js';
const descendant=(p,root)=>p===root||p?.startsWith(root+'.');
const overlaps=(a,b)=>a.min.every((x,k)=>Math.min(a.max[k],b.max[k])-Math.max(x,b.min[k])>1e-5);
export async function assemblyCollision(result,progress=()=>{}){
 const {compile}=await import('./compiler.js');
 const pieces=result.groups.flatMap((g,i)=>g.filter(m=>!m.joiner).map(m=>({buffer:m.buffer,label:'piece '+(i+1),path:m.piecePath})));
 if(pieces.length>36||pieces.reduce((n,p)=>n+triangleCount(p.buffer),0)>350000)throw Error('mesh-limit');
 for(const seam of result.jointDetails||[]){
  if(seam.mount!=='separate'||!seam.joints.length)continue;
  const {axis,cut,box}=seam,a=(axis+1)%3,b=(axis+2)%3;
  const code=seam.joints.map(j=>{
   const p=[0,0,0];p[axis]=cut;p[a]=box.min[a]+j.uv[0]*box.size[a];p[b]=box.min[b]+j.uv[1]*box.size[b];
   return pinPrimitive(j,axis,0,2*j.depth-.36,p);
  }).join('');
  pieces.push({buffer:await compile(code,{},()=>{}),label:'pins '+seam.step,pinPath:seam.path});
 }
 const boxes=pieces.map(p=>bounds([p])),pairs=[];
 for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++)if(overlaps(boxes[i],boxes[j]))pairs.push({i,j});
 const seam=result.motionSeam!=null?result.jointDetails?.find(j=>j.path===result.motionSeam):null;
 if(result.motionSeam!=null&&!seam)throw Error('invalid-values');
 let motionSamples=0;
 if(seam){
  const distance=Math.max(12,...seam.joints.map(j=>2*j.depth+2));
  const offsets=Array.from({length:8},(_,i)=>distance*(i+1)/8);motionSamples=offsets.length;
  const upper=pieces.map((p,i)=>descendant(p.path,seam.path+'.1')||descendant(p.pinPath,seam.path+'.1')?i:-1).filter(i=>i>=0);
  const lower=pieces.map((p,i)=>descendant(p.path,seam.path+'.0')||descendant(p.pinPath,seam.path+'.0')||p.pinPath===seam.path?i:-1).filter(i=>i>=0);
  if(!upper.length||!lower.length)throw Error('invalid-values');
  for(const d of offsets)for(const i of lower)for(const j of upper){
   const offset=[0,0,0];offset[seam.axis]=d;
   const b={min:boxes[j].min.map((v,k)=>v+offset[k]),max:boxes[j].max.map((v,k)=>v+offset[k])};
   if(overlaps(boxes[i],b))pairs.push({i,j,offset,distance:d});
  }
 }
 if(pairs.length>100)throw Error('mesh-limit');
 const collisions=[];
 for(const [k,{i,j,offset,distance}] of pairs.entries()){
  progress(Math.floor(k/Math.max(1,pairs.length)*95));
  const a=pieces[i],b=pieces[j],second=offset?moved(b,2,offset).buffer:b.buffer;
  const mesh=await compile('intersection(){import("a.stl");import("b.stl");}',{},()=>{},true,{'a.stl':a.buffer,'b.stl':second});
  if(mesh){const volume=Math.abs(signedVolume(mesh));if(volume>.001)collisions.push({a:a.label,b:b.label,volume,...(distance==null?{}:{distance})});}
 }
 progress(100);return {pieces:pieces.length,checked:pairs.length,motionSamples,collisions};
}
