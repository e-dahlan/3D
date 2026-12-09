import {bounds} from './three-mf.js';
import {triangleCount,signedVolume} from './advanced-geometry.js';
import {pinPrimitive} from './joint-planner.js';
// Tests the final assembled positions, not a swept insertion path.
export async function assemblyCollision(result,progress=()=>{}){
 const {compile}=await import('./compiler.js');
 const pieces=result.groups.flatMap((g,i)=>g.filter(m=>!m.joiner).map(m=>({buffer:m.buffer,label:'piece '+(i+1)})));
 if(pieces.length>36||pieces.reduce((n,p)=>n+triangleCount(p.buffer),0)>350000)throw Error('mesh-limit');
 for(const seam of result.jointDetails||[]){
  if(seam.mount!=='separate'||!seam.joints.length)continue;
  const {axis,cut,box}=seam,a=(axis+1)%3,b=(axis+2)%3;
  const code=seam.joints.map(j=>{
   const p=[0,0,0];p[axis]=cut;p[a]=box.min[a]+j.uv[0]*box.size[a];p[b]=box.min[b]+j.uv[1]*box.size[b];
   return pinPrimitive(j,axis,0,2*j.depth-.36,p);
  }).join('');
  pieces.push({buffer:await compile(code,{},()=>{}),label:'pins '+seam.step});
 }
 const boxes=pieces.map(p=>bounds([p])),pairs=[];
 for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
  const a=boxes[i],b=boxes[j];
  if(a.min.every((x,k)=>Math.min(a.max[k],b.max[k])-Math.max(x,b.min[k])>1e-5))pairs.push([i,j]);
 }
 if(pairs.length>80)throw Error('mesh-limit');
 const collisions=[];
 for(const [k,[i,j]] of pairs.entries()){
  progress(Math.floor(k/Math.max(1,pairs.length)*95));
  const a=pieces[i],b=pieces[j],mesh=await compile('intersection(){import("a.stl");import("b.stl");}',{},()=>{},true,{'a.stl':a.buffer,'b.stl':b.buffer});
  if(mesh){const volume=Math.abs(signedVolume(mesh));if(volume>.001)collisions.push({a:a.label,b:b.label,volume});}
 }
 progress(100);return {pieces:pieces.length,checked:pairs.length,collisions};
}
