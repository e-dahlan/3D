import {caps,contains,overlap} from './direct-name.js';
import {bounds,splitIndependentMesh} from './three-mf.js';
const area=g=>Math.abs(g.edges.reduce((s,[a,b])=>s+a[0]*b[1]-a[1]*b[0],0))/2;
const bboxArea=g=>Math.max(0,g.box[2]-g.box[0])*Math.max(0,g.box[3]-g.box[1]);
const intersects=(a,b)=>{
 if(overlap(a,b))return true;
 const l=Math.max(a.box[0],b.box[0]),r=Math.min(a.box[2],b.box[2]),d=Math.max(a.box[1],b.box[1]),t=Math.min(a.box[3],b.box[3]);
 if(r-l<.08||t-d<.08)return false;
 // Interior samples handle coincident contours and crossing strokes.
 for(let y=0;y<7;y++)for(let x=0;x<7;x++){const p=[l+(x+.5)*(r-l)/7,d+(y+.5)*(t-d)/7];if(contains(p,a)&&contains(p,b))return true;}
 return false;
};
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function hull(points){
 const p=[...new Map(points.map(p=>[p.join(','),p])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const half=ps=>{const h=[];for(const q of ps){while(h.length>1&&turn(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q);}return h;};
 return [...half(p).slice(0,-1),...half([...p].reverse()).slice(0,-1)];
}
function stability(meshes){
 const b=bounds(meshes),foot=[],moment=[0,0,0];let mass=0;
 for(const {buffer} of meshes){
  const d=new DataView(buffer),n=d.getUint32(80,true),origin=b.min;let vol=0,m=[0,0,0];
  for(let i=0;i<n;i++){
   const ps=Array.from({length:3},(_,j)=>Array.from({length:3},(_,k)=>d.getFloat32(96+i*50+j*12+k*4,true)));
   for(const p of ps)if(p[1]<=b.min[1]+.08)foot.push([p[0],p[2]]);
   const [a,c,e]=ps.map(p=>sub(p,origin)),v=dot(a,cross(c,e))/6;vol+=v;
   for(let k=0;k<3;k++)m[k]+=v*(origin[k]+(a[k]+c[k]+e[k])/4);
  }
  if(Math.abs(vol)>1e-7){mass+=Math.abs(vol);for(let k=0;k<3;k++)moment[k]+=m[k]*Math.sign(vol);}
 }
 const h=hull(foot);if(!mass||h.length<3)return {stable:false,margin:0};
 const p=[moment[0]/mass,moment[2]/mass];
 let margin=Infinity;
 for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],dx=b[0]-a[0],dy=b[1]-a[1];margin=Math.min(margin,(dx*(p[1]-a[1])-dy*(p[0]-a[0]))/Math.hypot(dx,dy));}
 return {stable:margin>=.7,margin};
}
export function monogramQuality(meshes,params={}){
 if(!meshes?.length)return null;
 const main=meshes.find(m=>m.part==='English_Initial');if(!main)return null;
 const shells=splitIndependentMesh(main),body=shells.map(m=>{const z=bounds([m]).min[2];return {m,g:caps(m.buffer,z)};}).sort((a,b)=>b.g.reduce((s,g)=>s+bboxArea(g),0)-a.g.reduce((s,g)=>s+bboxArea(g),0));
 const support=body[0]?.g||[],warnings={};
 if(body.length>1)warnings.English_Initial=body.length-1;
 for(const mesh of meshes.filter(m=>m!==main)){
  let loose=0;
  for(const shell of splitIndependentMesh(mesh)){
   const z=bounds([shell]).min[2],g=caps(shell.buffer,z);
   if(!g.length||!g.some(a=>support.some(b=>intersects(a,b))))loose++;
  }
  if(loose)warnings[mesh.part]=loose;
 }
 return {warnings,stability:params.hanging_loop&&params.hanging_loop!=='None'?null:stability(meshes)};
}
