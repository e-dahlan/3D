// Conservative, opt-in mesh preparation. Never mutate the source STL.
// Grid simplification preserves representative vertices, rather than moving
// all vertices to cell centres; it is offered as a preview, not a guarantee.
import {ShapeUtils,Vector2} from 'three';
import {bounds} from './three-mf.js';
import {inspectTopology,analyzePlan} from './print-analysis.js';
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const key=(a,b)=>a<b?a+':'+b:b+':'+a;
const length=v=>Math.hypot(...v);
function read(buffer,cell=0,weld=false){
 const v=new DataView(buffer),n=v.getUint32(80,true),{min,max}=bounds([{buffer}]),vertices=[],faces=[],ids=new Map(),weldBins=new Map(),seen=new Set();let removed=0;
 for(let i=0;i<n;i++){
  const f=[];for(let j=0;j<3;j++){
   const p=[0,1,2].map(k=>v.getFloat32(96+i*50+j*12+k*4,true));
   const k=cell?p.map((x,a)=>x===max[a]?'max':x===min[a]?'min':Math.floor((x-min[a])/cell)).join(','):p.join(',');
   let index;
   if(weld&&cell>0){
    const g=p.map((x,a)=>Math.floor((x-min[a])/cell)),exact=p.join(',');
    index=ids.get(exact);
    if(index===undefined){
     let best=cell+1e-10;
     for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)for(const n of weldBins.get([g[0]+x,g[1]+y,g[2]+z].join(','))||[]){const d=length(sub(p,vertices[n]));if(d<best){best=d;index=n}}
     if(index===undefined){index=vertices.length;vertices.push(p);const gk=g.join(',');if(!weldBins.has(gk))weldBins.set(gk,[]);weldBins.get(gk).push(index)}ids.set(exact,index);
    }
   }else{index=ids.get(k);if(index===undefined){index=vertices.length;ids.set(k,index);vertices.push(p)}}
   f.push(index);
  }
  if(new Set(f).size!==3||length(cross(sub(vertices[f[1]],vertices[f[0]]),sub(vertices[f[2]],vertices[f[0]])))<1e-12){removed++;continue}
  const k=[...f].sort((a,b)=>a-b).join(':');if(seen.has(k)){removed++;continue}seen.add(k);faces.push(f);
 }
 return {vertices,faces,removed};
}
// Short-edge contractions with the manifold link condition. Unlike raw
// voxel clustering, this cannot join unrelated surfaces occupying one cell.
// It also protects the bounding extrema and rejects face inversions.
function decimate(buffer,target){
 let {vertices,faces,removed}=read(buffer,0);const box=bounds([{buffer}]),N=vertices.length;
 const extrema=p=>p.map((v,k)=>v===box.min[k]?1:v===box.max[k]?2:0);
 const protectedAxes=vertices.map(extrema);
 for(let pass=0;pass<36&&faces.length>target;pass++){
  const adj=Array.from({length:N},()=>null);
  faces.forEach((f,i)=>{for(const k of f)(adj[k]??=[]).push(i)});
  const locked=new Uint8Array(N),replace=new Int32Array(N).fill(-1),deleted=new Uint8Array(faces.length);let reductions=0;
  const neighbors=id=>{const set=new Set();for(const fi of adj[id]||[])for(const v of faces[fi])if(v!==id)set.add(v);return set};
  // Each pass chooses a deterministic staggered set, re-evaluating topology
  // before the next pass. Lock entire one-rings to make contractions disjoint.
  for(let offset=0;offset<N&&faces.length-reductions>target;offset++){
   const id=(offset+Math.floor(pass*N/7))%N;if(locked[id]||!adj[id]||adj[id].length<3)continue;
   const ns=neighbors(id),p=vertices[id];
   const ordered=[...ns].filter(n=>!locked[n]).map(n=>[n,length(sub(p,vertices[n]))]).sort((a,b)=>a[1]-b[1]).slice(0,6);
   for(const [other] of ordered){
    // Only interior two-sided edges; leave open contours intact.
    const aFaces=adj[id],bFaces=adj[other],shared=aFaces.filter(i=>faces[i].includes(other));if(shared.length!==2)continue;
    const no=neighbors(other),common=[...ns].filter(v=>v!==other&&no.has(v)),opposite=new Set(shared.flatMap(i=>faces[i].filter(v=>v!==id&&v!==other)));
    if(common.length!==2||common.some(v=>!opposite.has(v))||aFaces.length===3&&bFaces.length===3)continue;
    const ring=new Set([...ns,...no,id,other]);if([...ring].some(v=>locked[v]))continue;
    // An open edge in either one-ring is not changed.
    const interior=(v,fs,neighbors)=>{const counts=new Map();for(const i of fs)for(const n of faces[i])if(n!==v)counts.set(n,(counts.get(n)||0)+1);return neighbors.size===counts.size&&[...counts.values()].every(n=>n===2)};
    if(!interior(id,aFaces,ns)||!interior(other,bFaces,no))continue;
    const ea=protectedAxes[id],eb=protectedAxes[other],pa=ea.some(Boolean),pb=eb.some(Boolean);
    if(pa&&pb&&ea.some((v,k)=>v!==eb[k]))continue;
    const point=pa?p:pb?vertices[other]:p.map((v,k)=>(v+vertices[other][k])/2);
    const affected=[...new Set([...aFaces,...bFaces])];let valid=true;
    for(const fi of affected){if(shared.includes(fi))continue;const f=faces[fi],old=f.map(k=>vertices[k]),next=f.map(k=>k===id||k===other?point:vertices[k]),a=cross(sub(old[1],old[0]),sub(old[2],old[0])),b=cross(sub(next[1],next[0]),sub(next[2],next[0]));
     if(length(b)<1e-12||dot(a,b)<length(a)*length(b)*.65){valid=false;break;}}
    if(!valid)continue;
    const keep=pb&&!pa?other:id,drop=keep===id?other:id;
    vertices[keep]=point;protectedAxes[keep]=extrema(point);replace[drop]=keep;for(const fi of shared)deleted[fi]=1;for(const v of ring)locked[v]=1;reductions+=2;break;
   }
  }
  if(!reductions)break;
  const next=[];for(let i=0;i<faces.length;i++){if(deleted[i])continue;next.push(faces[i].map(v=>replace[v]>=0?replace[v]:v))}faces=next;removed+=reductions;
 }
 return {vertices,faces,removed};
}
function write(vertices,faces){
 if(!faces.length)throw Error('No valid triangles remain');
 const buffer=new ArrayBuffer(84+50*faces.length),v=new DataView(buffer);v.setUint32(80,faces.length,true);
 faces.forEach((f,i)=>{const p=f.map(k=>vertices[k]),c=cross(sub(p[1],p[0]),sub(p[2],p[0])),n=length(c)||1,at=84+i*50;c.forEach((x,k)=>v.setFloat32(at+k*4,x/n,true));p.flat().forEach((x,k)=>v.setFloat32(at+12+k*4,x,true))});return buffer;
}
function edgesFor(faces){
 const edges=new Map();faces.forEach((f,i)=>{for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3],k=key(a,b);if(!edges.has(k))edges.set(k,[]);edges.get(k).push({i,a,b})}});return edges;
}
function orient(faces){
 const edges=edgesFor(faces),neighbors=Array.from({length:faces.length},()=>[]);
 for(const e of edges.values())if(e.length===2){const [a,b]=e,same=a.a===b.a;neighbors[a.i].push([b.i,same]);neighbors[b.i].push([a.i,same])}
 const flips=new Int8Array(faces.length).fill(-1),components=[];let conflicts=0;
 for(let i=0;i<faces.length;i++){if(flips[i]>=0)continue;const queue=[i];flips[i]=0;for(let j=0;j<queue.length;j++){const k=queue[j];for(const [other,same] of neighbors[k]){const flip=flips[k]^Number(same);if(flips[other]<0){flips[other]=flip;queue.push(other)}else if(flips[other]!==flip)conflicts++}}
  const inverted=queue.reduce((s,k)=>s+flips[k],0)>queue.length/2;for(const k of queue)if(Boolean(flips[k])!==inverted)faces[k].reverse();components.push(queue);
 }
 return {components,conflicts};
}
// Close simple, small, approximately planar boundary loops only. Complex
// openings, branched edges, and large intentional apertures stay untouched.
function fillHoles(vertices,faces,maxHole){
 if(!(maxHole>0))return 0;
 const boundary=[...edgesFor(faces).values()].filter(e=>e.length===1).map(e=>e[0]),out=new Map(),incoming=new Map();
 for(const e of boundary){if(!out.has(e.a))out.set(e.a,[]);out.get(e.a).push(e.b);incoming.set(e.b,(incoming.get(e.b)||0)+1)}
 const visited=new Set();let filled=0;
 for(const start of out.keys()){
  if(visited.has(start))continue;let current=start,loop=[];
  while(!visited.has(current)&&out.get(current)?.length===1&&incoming.get(current)===1&&loop.length<=128){visited.add(current);loop.push(current);current=out.get(current)[0]}
  if(current!==start||loop.length<3||loop.length>128)continue;
  const points=loop.map(i=>vertices[i]),extent=[0,1,2].map(k=>Math.max(...points.map(p=>p[k]))-Math.min(...points.map(p=>p[k])));
  if(length(extent)>maxHole)continue;
  const normal=[0,0,0];for(let i=1;i<points.length-1;i++){const c=cross(sub(points[i],points[0]),sub(points[i+1],points[0]));for(let k=0;k<3;k++)normal[k]+=c[k]}
  const n=length(normal);if(n<1e-9)continue;const unit=normal.map(x=>x/n);
  if(points.some(p=>Math.abs(dot(sub(p,points[0]),unit))>Math.min(.1,maxHole*.025)))continue;
  const axis=unit.map(Math.abs).indexOf(Math.max(...unit.map(Math.abs))),a=(axis+1)%3,b=(axis+2)%3;
  const triangles=ShapeUtils.triangulateShape(points.map(p=>new Vector2(p[a],p[b])),[]);
  if(triangles.length!==loop.length-2)continue;
  for(const tri of triangles){let f=tri.map(i=>loop[i]);const c=cross(sub(vertices[f[1]],vertices[f[0]]),sub(vertices[f[2]],vertices[f[0]]));if(dot(c,normal)>0)f=f.reverse();faces.push(f)}filled++;
 }
 return filled;
}
const stats=buffer=>({triangles:new DataView(buffer).getUint32(80,true),size:bounds([{buffer}]).size,volume:analyzePlan([[{buffer}]]).volume,topology:inspectTopology([[{buffer}]],400000)});
export function prepareMesh(buffer,{operation='repair',target=250000,tolerance=.02,maxHole=5,keepLargest=false}={}){
 const before=stats(buffer);let data,cell=0,filled=0,components=null,discarded=0;
 if(operation==='simplify'){
  const max=Math.max(...before.size);target=Math.max(12,Math.min(340000,Math.floor(target)));
  if(before.triangles<=target)return {buffer:buffer.slice(0),before,after:before,removed:0,cell,filled,components,discarded};
  // Bound the number of passes and the grid resolution. Start fine and
  // increase adaptively until within the CSG budget.
  if(before.triangles<=750000){data=decimate(buffer,target);cell=0;}
  if(!data||data.faces.length>target){
   cell=Math.max(max/Math.sqrt(target)*.65,1e-6);
   for(let pass=0;pass<10;pass++){data=read(buffer,cell);if(data.faces.length<=target&&data.faces.length>0)break;cell*=1.45}
  }
  if(!data.faces.length||data.faces.length>target)throw Error('Could not reduce to the target without losing the surface.');
  // Merge/remove any collapsed duplicates, but do NOT fill openings or
  // remove components implicitly while simplifying.
 }else{
  if(before.triangles>400000)throw Error('Simplify this mesh before repair (400,000 triangle limit).');
  cell=Math.max(0,Math.min(.2,tolerance));data=read(buffer,cell,true);
 }
 const {vertices,faces}=data;const info=orient(faces);components=info.components.length;
 if(operation==='repair'&&keepLargest&&components>1){const areas=info.components.map(group=>group.reduce((sum,i)=>{const [a,b,c]=faces[i].map(v=>vertices[v]);return sum+length(cross(sub(b,a),sub(c,a)))},0)),largest=info.components[areas.reduce((best,v,i)=>v>areas[best]?i:best,0)],keep=new Set(largest),filtered=faces.filter((_,i)=>keep.has(i));discarded=faces.length-filtered.length;faces.length=0;for(const f of filtered)faces.push(f)}
 if(operation==='repair')filled=fillHoles(vertices,faces,Math.max(0,Math.min(30,maxHole)));
 const candidate=write(vertices,faces),after=stats(candidate);
 return {buffer:candidate,before,after,removed:data.removed,cell,filled,components,discarded,conflicts:info.conflicts};
}
