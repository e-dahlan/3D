import {Vector3,Triangle} from 'three';
import {bounds,moved,splitIndependentMesh} from './three-mf.js';
import {inspectTopology} from './print-analysis.js';
import {prepareMesh} from './mesh-preparation.js';
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
export const triangleCount=b=>new DataView(b).getUint32(80,true);
export function triangles(buffer){
 const v=new DataView(buffer);return Array.from({length:triangleCount(buffer)},(_,i)=>Array.from({length:3},(_,j)=>[0,1,2].map(k=>v.getFloat32(96+50*i+12*j+4*k,true))));
}
export function meshBuffer(faces){
 const b=new ArrayBuffer(84+50*faces.length),v=new DataView(b);v.setUint32(80,faces.length,true);
 faces.forEach((f,i)=>[unit(cross(sub(f[1],f[0]),sub(f[2],f[0]))),...f].forEach((p,j)=>p.forEach((x,k)=>v.setFloat32(84+i*50+j*12+k*4,x,true))));return b;
}
export function combineBuffers(buffers){
 const out=new ArrayBuffer(84+50*buffers.reduce((s,b)=>s+triangleCount(b),0)),bytes=new Uint8Array(out);new DataView(out).setUint32(80,(out.byteLength-84)/50,true);let at=84;
 for(const b of buffers){bytes.set(new Uint8Array(b,84),at);at+=b.byteLength-84;}return out;
}
export function signedVolume(buffer){let v=0;for(const [a,b,c] of triangles(buffer))v+=dot(a,cross(b,c))/6;return v;}
export function requireClosed(buffer,limit=350000){
 if(triangleCount(buffer)>limit)throw Error('mesh-limit');
 const t=inspectTopology([[{buffer}]],limit);
 if(!t?.closed||signedVolume(buffer)<=0)throw Error('closed-solid');
}
// If a mesh contains a separately inverted solid, correct that shell only;
// a negative shell enclosed by a positive one is a real cavity, not a defect.
function orientDetachedShells(buffer){
 const shells=splitIndependentMesh({buffer});if(shells.length<2)return {buffer,repaired:false};
 const items=shells.map(s=>({...s,...bounds([s]),volume:signedVolume(s.buffer)})),positive=items.filter(s=>s.volume>0);let repaired=false;
 for(const item of items){if(item.volume>=0)continue;const p=triangles(item.buffer)[0][0],owners=positive.filter(s=>s.min.every((x,k)=>item.min[k]>=x-1e-5&&item.max[k]<=s.max[k]+1e-5));
  if(owners.some(s=>spatialMesh(s.buffer).inside(p)))continue;
  item.buffer=meshBuffer(triangles(item.buffer).map(([a,b,c])=>[a,c,b]));repaired=true;
 }
 return {buffer:repaired?combineBuffers(items.map(s=>s.buffer)):buffer,repaired};
}
// Repair only recoverable export defects: duplicate triangles, inconsistent
// winding, tiny coordinate seams. Never close actual holes or simplify silently.
export function prepareClosed(buffer){
 try{requireClosed(buffer);return orientDetachedShells(buffer);}catch(e){if(e.message!=='closed-solid')throw e;}
 const orient=b=>signedVolume(b)<0?meshBuffer(triangles(b).map(([a,c,d])=>[a,d,c])):b;
 const tryBuffer=b=>{const out=orient(b);try{requireClosed(out);return out;}catch(e){if(e.message!=='closed-solid')throw e;return null;}};
 let fixed=tryBuffer(buffer);
 for(const tolerance of [0,.001]){if(fixed)break;const r=prepareMesh(buffer,{operation:'repair',tolerance,maxHole:0});fixed=tryBuffer(r.buffer);}
 if(!fixed)throw Error('closed-solid');return {...orientDetachedShells(fixed),repaired:true};
}
// Built-in diagnostic meshes use the same binary STL pipeline as uploads.
export function testMesh(second=false){
 const vertices=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],faces=[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]];
 const box=(size,offset)=>meshBuffer(faces.map(f=>f.map(i=>vertices[i].map((x,k)=>x*size[k]+offset[k]))));
 return second?box([20,20,12],[-10,-10,0]):box([60,40,24],[-30,-20,0]);
}
const range=f=>[0,1,2].map(k=>[Math.min(...f.map(p=>p[k])),Math.max(...f.map(p=>p[k]))]);
export function spatialMesh(buffer){
 const faces=triangles(buffer).map(f=>{const r=range(f);return {f,lo:r.map(p=>p[0]),hi:r.map(p=>p[1]),center:mul(f.reduce(add),1/3),normal:unit(cross(sub(f[1],f[0]),sub(f[2],f[0]))),area:Math.hypot(...cross(sub(f[1],f[0]),sub(f[2],f[0])))/2}});
 function build(items){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const x of items)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],x.lo[k]);hi[k]=Math.max(hi[k],x.hi[k]);}
  if(items.length<=12)return {lo,hi,items};const axis=hi.map((x,k)=>x-lo[k]).reduce((a,x,k,arr)=>x>arr[a]?k:a,0);items.sort((a,b)=>a.center[axis]-b.center[axis]);const m=items.length>>1;return {lo,hi,children:[build(items.slice(0,m)),build(items.slice(m))]};
 }
 const root=build([...faces]),tri=new Triangle(),point=new Vector3(),nearest=new Vector3();
 function boxDist(p,n){let d=0;for(let k=0;k<3;k++){const x=Math.max(n.lo[k]-p[k],0,p[k]-n.hi[k]);d+=x*x;}return d}
 function distance(p){point.fromArray(p);let best=Infinity;function walk(n){if(boxDist(p,n)>=best)return;if(n.items){for(const {f} of n.items){tri.a.fromArray(f[0]);tri.b.fromArray(f[1]);tri.c.fromArray(f[2]);tri.closestPointToPoint(point,nearest);best=Math.min(best,point.distanceToSquared(nearest));}}else{const [a,b]=n.children;if(boxDist(p,a)<boxDist(p,b)){walk(a);walk(b)}else{walk(b);walk(a)}}}walk(root);return Math.sqrt(best)}
 function hits(o,d){const out=[];function walk(n){let lo=0,hi=Infinity;for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-12){if(o[k]<n.lo[k]-1e-7||o[k]>n.hi[k]+1e-7)return;}else{const a=(n.lo[k]-o[k])/d[k],b=(n.hi[k]-o[k])/d[k];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(hi<lo-1e-8)return;}}if(n.items){for(const {f} of n.items){const [a,b,c]=f,e=sub(b,a),g=sub(c,a),p=cross(d,g),det=dot(e,p);if(Math.abs(det)<1e-10)continue;const t=sub(o,a),u=dot(t,p)/det;if(u< -1e-8||u>1+1e-8)continue;const q=cross(t,e),w=dot(d,q)/det,r=dot(g,q)/det;if(w>=-1e-8&&u+w<=1+1e-8&&r>1e-6)out.push(r);}}else n.children.forEach(walk)}walk(root);out.sort((a,b)=>a-b);return out.filter((x,i)=>i===0||x-out[i-1]>1e-5);}
 const direction=unit([1,.3713907,.219327]);
 return {faces,root,distance,hits,inside:p=>hits(p,direction).length%2===1};
}
// Preserve inward-facing enclosed void shells with their containing solid.
// Never arrange a negative cavity shell as a positive printed object.
export function independentSolids(buffer){
 requireClosed(buffer);
 const shells=splitIndependentMesh({buffer}),solids=[],voids=[];
 for(const s of shells){const volume=signedVolume(s.buffer);if(Math.abs(volume)<1e-7)throw Error('closed-solid');const item={...s,...bounds([s]),volume};(volume>0?solids:voids).push(item);}
 for(const v of voids){
  const p=triangles(v.buffer)[0][0],candidates=solids.filter(s=>s.min.every((x,k)=>v.min[k]>=x-1e-5&&v.max[k]<=s.max[k]+1e-5)).sort((a,b)=>a.volume-b.volume);
  const owner=candidates.find(s=>spatialMesh(s.buffer).inside(p));if(!owner)throw Error('closed-solid');(owner.voids||=[]).push(v.buffer);
 }
 return solids.map((s,i)=>({part:'part-'+i,buffer:s.voids?combineBuffers([s.buffer,...s.voids]):s.buffer}));
}
// MaxRects-style best short-side fit, allowing yaw rotations only.
// Coordinate origin is the usable bed's lower left; export centers the layout.
export function arrangeMeshes(buffer,bed,{copies=1,gap=4,separate=false}={}){
 if(!bed.every(x=>Number.isFinite(x)&&x>0)||!Number.isFinite(gap)||gap<0||gap>50||!Number.isInteger(copies)||copies<1||copies>100)throw Error('invalid-values');
 const base=separate?independentSolids(buffer):[{part:'source',buffer}];
 if(base.length*copies>200||triangleCount(buffer)*copies>2000000)throw Error('mesh-limit');
 const items=Array.from({length:copies},()=>base).flat().map(m=>({m,...bounds([m])})).sort((a,b)=>b.size[0]*b.size[1]-a.size[0]*a.size[1]);
 const plates=[];
 for(const item of items){const [w,h,z]=item.size;
  if(z>bed[2]+1e-5||!(w<=bed[0]+1e-5&&h<=bed[1]+1e-5||h<=bed[0]+1e-5&&w<=bed[1]+1e-5))throw Error('bed-fit');
  let best;
  function choose(p){for(const r of p.free)for(const turn of [false,true]){const W=(turn?h:w)+gap,H=(turn?w:h)+gap;if(W>r.w+1e-7||H>r.h+1e-7)continue;const score=Math.min(r.w-W,r.h-H)*1e6+Math.max(r.w-W,r.h-H);if(!best||score<best.score)best={p,r,W,H,turn,score};}}
  plates.forEach(choose);if(!best){if(plates.length>=36)throw Error('bed-count');const p={free:[{x:0,y:0,w:bed[0]+gap,h:bed[1]+gap}],meshes:[]};plates.push(p);choose(p);}
  if(!best)throw Error('bed-fit');const {p,r,W,H,turn}=best,x=r.x,y=r.y;
  p.meshes.push(moved(item.m,2,turn?[x+item.max[1],y-item.min[0],-item.min[2]]:[x-item.min[0],y-item.min[1],-item.min[2]],turn));
  const free=[];for(const f of p.free){if(x+W<=f.x||x>=f.x+f.w||y+H<=f.y||y>=f.y+f.h){free.push(f);continue}if(x>f.x)free.push({...f,w:x-f.x});if(x+W<f.x+f.w)free.push({...f,x:x+W,w:f.x+f.w-x-W});if(y>f.y)free.push({...f,h:y-f.y});if(y+H<f.y+f.h)free.push({...f,y:y+H,h:f.y+f.h-y-H});}
  p.free=free.filter((f,i)=>f.w>1e-7&&f.h>1e-7&&!free.some((g,j)=>i!==j&&f.x>=g.x&&f.y>=g.y&&f.x+f.w<=g.x+g.w&&f.y+f.h<=g.y+g.h&&(g.w>f.w||g.h>f.h||j<i)));
 }
 return plates.map(p=>p.meshes);
}
export function wallSamples(buffer,limit=3500){
 requireClosed(buffer);const m=spatialMesh(buffer),total=m.faces.reduce((s,f)=>s+f.area,0),samples=[];let accum=0,i=0;
 for(let j=0;j<limit;j++){
  const a=(j+.5)*total/limit;while(i<m.faces.length-1&&accum+m.faces[i].area<a)accum+=m.faces[i++].area;
  const {f,normal}=m.faces[i],r=Math.sqrt(((j*.61803398875)%1)),s=(j*.754877666)%1,p=add(add(mul(f[0],1-r),mul(f[1],r*(1-s))),mul(f[2],r*s)),d=mul(normal,-1),h=m.hits(add(p,mul(d,.0001)),d)[0];
  if(Number.isFinite(h))samples.push({p,t:h+.0001});
 }
 return {samples,bounds:bounds([{buffer}]),coverage:samples.length/limit};
}
// Approximate inner offset using a conservative signed-distance field. The
// original exterior is not voxelized. Tetrahedral extraction uses shared
// edge interpolation and a margin for grid discretization.
export function cavityMesh(buffer,wall,progress=()=>{}){
 requireClosed(buffer);if(!Number.isFinite(wall)||wall<.6||wall>30)throw Error('invalid-values');
 const {min,size}=bounds([{buffer}]);if(Math.min(...size)<=wall*2)throw Error('no-cavity');
 const mesh=spatialMesh(buffer);let step=Math.max(.15,wall/3,Math.max(...size)/1000),n;
 do{n=size.map(s=>Math.ceil(s/step)+1);if(n.reduce((a,b)=>a*b,1)<=200000)break;step*=1.15;}while(true);
 const margin=Math.sqrt(3)*step,threshold=wall+margin+step*.00031;if(Math.min(...size)<=threshold*2)throw Error('no-cavity');
 const [nx,ny,nz]=n,idx=(x,y,z)=>x+nx*(y+ny*z),pos=i=>[min[0]+i%nx*step,min[1]+Math.floor(i/nx)%ny*step,min[2]+Math.floor(i/(nx*ny))*step],values=new Float32Array(nx*ny*nz);
 for(let z=0;z<nz;z++){for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const i=idx(x,y,z),p=pos(i),d=mesh.distance(p);let v=d-threshold;if(v>0&&!mesh.inside(p))v=-d-threshold;values[i]=Math.abs(v)<1e-7?-1e-7:v;
 }if(z%4===0)progress(Math.round(z/nz*65));}
 const faces=[],tets=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
 function edge(a,b){if(a>b)[a,b]=[b,a];const p=pos(a),q=pos(b),s=values[a]/(values[a]-values[b]);return p.map((x,k)=>Math.fround(x+(q[k]-x)*s));}
 function face(a,b,c,inner){if(dot(cross(sub(b,a),sub(c,a)),sub(inner,a))>0)[b,c]=[c,b];if(Math.hypot(...cross(sub(b,a),sub(c,a)))>1e-10)faces.push([a,b,c]);}
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const ids=Array.from({length:8},(_,i)=>idx(x+(i&1),y+((i>>1)&1),z+(i>>2)));if(ids.every(i=>values[i]<=0)||ids.every(i=>values[i]>0))continue;
  for(const tet of tets){const p=tet.map(i=>ids[i]),a=p.filter(i=>values[i]>0),b=p.filter(i=>values[i]<=0);if(!a.length||!b.length)continue;const center=mul(a.map(pos).reduce(add),1/a.length);
   if(a.length===1)face(...b.map(j=>edge(a[0],j)),center);
   else if(b.length===1)face(...a.map(j=>edge(j,b[0])),center);
   else {const [u,v,w,q]=[edge(a[0],b[0]),edge(a[0],b[1]),edge(a[1],b[0]),edge(a[1],b[1])];face(u,v,w,center);face(v,q,w,center);}
  }
 }
 if(!faces.length)throw Error('no-cavity');const result=meshBuffer(faces);requireClosed(result);progress(75);return {buffer:result,step,margin};
}

export function hollowSection(exterior,cavity){
 const outer=bounds([{buffer:exterior}]),inner=bounds([{buffer:cavity}]);
 const z=inner.min[2]+inner.size[2]*.5+.000017;
 function segments(buffer){const result=[],v=new DataView(buffer);for(let i=0;i<triangleCount(buffer);i++){
  const p=Array.from({length:3},(_,j)=>[0,1,2].map(k=>v.getFloat32(96+i*50+j*12+k*4,true))),line=[];
  for(let j=0;j<3;j++){const a=p[j],b=p[(j+1)%3];if((a[2]<z)===(b[2]<z))continue;const f=(z-a[2])/(b[2]-a[2]);line.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);}
  if(line.length===2)result.push(line);
 }return result;}
 return {bounds:outer,z,outer:segments(exterior),inner:segments(cavity)};
}
