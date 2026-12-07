// Split an oversized physical print group by exact Manifold CSG and, where
// the seam has sampled solid material, embed paired dowel sockets. Pins are
// separate printable parts. No scaling or automatic cutting of the source file.
import {compile} from './compiler.js';
import {bounds,indexedMesh,packAssemblies} from './three-mf.js';
const fits=(g,bed)=>bounds(g).size.every((n,i)=>n<=bed[i]+.01);
function pointInside(mesh,p,axis){
 const k=(axis+1)%3,l=(axis+2)%3,x=p[k]+.000013,y=p[l]+.000027,hits=[];
 for(const f of (mesh.rayFaces?mesh.rayFaces(x,y):mesh.triangles)){
  const a=mesh.vertices[f[0]],b=mesh.vertices[f[1]],c=mesh.vertices[f[2]];
  const d=(b[k]-a[k])*(c[l]-a[l])-(b[l]-a[l])*(c[k]-a[k]);
  if(Math.abs(d)<1e-10)continue;
  const u=((x-a[k])*(c[l]-a[l])-(y-a[l])*(c[k]-a[k]))/d,v=((b[k]-a[k])*(y-a[l])-(b[l]-a[l])*(x-a[k]))/d;
  if(u>=-1e-8&&v>=-1e-8&&u+v<=1+1e-8){const z=a[axis]+u*(b[axis]-a[axis])+v*(c[axis]-a[axis]);if(z>p[axis]+.00001)hits.push(z);}
 }
 hits.sort((a,b)=>a-b);return hits.filter((n,i)=>i===0||n-hits[i-1]>.00005).length%2===1;
}
function jointPositions(buffer,axis,cut,clearance,diameter){
 const mesh=indexedMesh(buffer),a=(axis+1)%3,b=(axis+2)%3,sz=mesh.max.map((n,i)=>n-mesh.min[i]),positions=[];
 // Small projected spatial index keeps connector probing responsive on dense meshes.
 const N=20,grid=Array.from({length:N*N},()=>[]),cell=(x,i)=>Math.min(N-1,Math.max(0,Math.floor((x-mesh.min[i])/Math.max(sz[i],1e-8)*N)));
 for(const f of mesh.triangles){const vs=f.map(i=>mesh.vertices[i]);const x0=cell(Math.min(...vs.map(v=>v[a])),a),x1=cell(Math.max(...vs.map(v=>v[a])),a),y0=cell(Math.min(...vs.map(v=>v[b])),b),y1=cell(Math.max(...vs.map(v=>v[b])),b);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)grid[x*N+y].push(f);}
 mesh.rayFaces=(x,y)=>grid[cell(x,a)*N+cell(y,b)];
 for(const radius of diameter?[diameter/2]:[1.5,1,.7]){
  const depth=Math.max(3,radius*2.6),r=radius+clearance+.35;
  if(sz[a]<2*r||sz[b]<2*r||cut-mesh.min[axis]<depth+.5||mesh.max[axis]-cut<depth+.5)continue;
  for(const u of [.25,.5,.75,.12,.88])for(const v of [.5,.25,.75,.12,.88]){
   const p=[0,0,0];p[axis]=cut;p[a]=mesh.min[a]+sz[a]*u;p[b]=mesh.min[b]+sz[b]*v;
   if(positions.some(q=>Math.hypot(...q.map((n,i)=>n-p[i]))<radius*5))continue;
   let ok=true;
   for(const z of [-depth-.4,0,depth+.4]){for(const [i,j] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,-r*.7],[r*.7,-r*.7],[-r*.7,r*.7]]){
    const q=p.slice();q[axis]+=z;q[a]+=i;q[b]+=j;
    if(!pointInside(mesh,q,axis)){ok=false;break;}
   }if(!ok)break;}
   if(ok)positions.push(p);
   if(positions.length>=2)return {positions,radius,depth};
  }
  if(positions.length)return {positions,radius,depth};
 }return null;
}
const cylinderAt=(p,axis,r,h)=>'translate('+JSON.stringify(p)+')rotate('+JSON.stringify(axis===0?[0,90,0]:axis===1?[90,0,0]:[0,0,0])+')cylinder(h='+h+',r='+r+',center=true,$fn=32);';
export async function splitOversizedPlan(plan,bed,clearance=.25,log=()=>{},options={}){
 const out=[],pins=[],warnings=[];let steps=0,manual=options.manual;
 async function trim(group){
  const forced=manual;manual=null;
  if(!forced&&fits(group,bed)){out.push(group);return;}
  if(++steps>30)throw Error('Model requires too many pieces; reduce its dimensions.');
  const box=bounds(group),axis=forced?forced.axis:[0,1,2].sort((a,b)=>box.size[b]/bed[b]-box.size[a]/bed[a])[0];
  const count=Math.max(2,Math.ceil(box.size[axis]/bed[axis])),fraction=forced?forced.fraction:options.efficient?Math.floor(count/2)/count:.5,cut=box.min[axis]+box.size[axis]*fraction;
  if(![0,1,2].includes(axis)||!Number.isFinite(cut)||fraction<=0||fraction>=1)throw Error("Invalid cutting plane");
  options.onProgress?.(steps);
  // Prefer the largest mesh, generally the structural body, not raised text.
  const main=[...group].sort((a,b)=>bounds([b]).size.reduce((x,y)=>x*y,1)-bounds([a]).size.reduce((x,y)=>x*y,1))[0];
  const joint=options.connectors===false?null:jointPositions(main.buffer,axis,cut,clearance,options.diameter);
  if(!joint)warnings.push('plain-joint');
  const tools=joint?joint.positions.map(p=>cylinderAt(p,axis,joint.radius+clearance,joint.depth*2)).join('\n'):'';
  const halves=[[],[]];
  for(let side=0;side<2;side++){
   const min=box.min.map(x=>x-1),max=box.max.map(x=>x+1);if(side===0)max[axis]=cut;else min[axis]=cut;
   for(const m of group){
    const b=bounds([m]);if(b.max[axis]<=min[axis]+1e-6||b.min[axis]>=max[axis]-1e-6)continue;
    let code='intersection(){import("mesh.stl");translate('+JSON.stringify(min)+')cube('+JSON.stringify(max.map((x,i)=>x-min[i]))+');}';
    if(m===main&&tools)code='difference(){'+code+tools+'}';
    const buffer=await compile(code,{},log,true,{'mesh.stl':m.buffer});
    if(buffer)halves[side].push({...m,buffer});
   }
  }
  if(halves.some(g=>!g.length))throw Error('No solid seam found for this cut.');
  if(joint){
   const pinCode=joint.positions.map((p,i)=>'translate(['+(i*(2*joint.radius+3))+',0,0])cylinder(h='+(joint.depth*2-.45)+',r='+joint.radius+',$fn=32);').join('');
   const buffer=await compile(pinCode,{},log);
   pins.push([{part:main.part,buffer,joiner:true}]);
  }
  for(const half of halves)await trim(half);
 }
 for(const g of plan)await trim(g);
 if(pins.length)out.push(...packAssemblies(pins,bed));
 if(out.length>36)throw Error('Too many print beds.');
 return {groups:out,joined:steps-warnings.length,plain:warnings.length,cuts:steps};
}
