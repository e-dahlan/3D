// Plan removable press-fit pins / sockets against the solid cross-section.
// Supports cylindrical pins, square anti-rotation keys and low-profile
// rectangular keys for thin-walled parts. Never place a socket in empty space.
import {bounds,indexedMesh} from './three-mf.js';
const cache=new WeakMap(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const jointTypes=['auto','round','square','flat','hex','trapezoid','tongue'];
export const MAX_JOINTS=24;
export const jointMounts=['separate','lower','upper'];
export const jointBed=(bed,mount)=>mount==='lower'||mount==='upper'?bed.map(n=>Math.max(1,n-7)):bed;
function index(buffer,axis){
 let entry=cache.get(buffer);
 if(!entry){entry={mesh:indexedMesh(buffer),axes:new Map()};cache.set(buffer,entry);}
 if(entry.axes.has(axis))return entry.axes.get(axis);
 const {mesh}=entry,a=(axis+1)%3,b=(axis+2)%3,size=mesh.max.map((n,i)=>n-mesh.min[i]),N=24,grid=Array.from({length:N*N},()=>[]);
 const cell=(x,k)=>clamp(Math.floor((x-mesh.min[k])/Math.max(size[k],1e-10)*N),0,N-1);
 for(const f of mesh.triangles){
  const v=f.map(i=>mesh.vertices[i]),minA=cell(Math.min(...v.map(p=>p[a])),a),maxA=cell(Math.max(...v.map(p=>p[a])),a),minB=cell(Math.min(...v.map(p=>p[b])),b),maxB=cell(Math.max(...v.map(p=>p[b])),b);
  for(let x=minA;x<=maxA;x++)for(let y=minB;y<=maxB;y++)grid[x*N+y].push(f);
 }
 const result={mesh,axis,a,b,size,faces:(x,y)=>grid[cell(x,a)*N+cell(y,b)]};entry.axes.set(axis,result);return result;
}
function spans(idx,x,y){
 const {mesh,axis,a,b}=idx,hits=[];x+=.000013;y+=.000027;
 if(x<mesh.min[a]||x>mesh.max[a]||y<mesh.min[b]||y>mesh.max[b])return [];
 for(const f of idx.faces(x,y)){
  const p=mesh.vertices[f[0]],q=mesh.vertices[f[1]],r=mesh.vertices[f[2]],u0=q[a]-p[a],u1=q[b]-p[b],v0=r[a]-p[a],v1=r[b]-p[b],d=u0*v1-u1*v0;
  if(Math.abs(d)<1e-12)continue;
  const u=((x-p[a])*v1-(y-p[b])*v0)/d,v=(u0*(y-p[b])-u1*(x-p[a]))/d;
  if(u>=-1e-8&&v>=-1e-8&&u+v<=1+1e-8)hits.push(p[axis]+u*(q[axis]-p[axis])+v*(r[axis]-p[axis]));
 }
 hits.sort((a,b)=>a-b);const unique=hits.filter((n,i)=>!i||n-hits[i-1]>.000025),out=[];
 // A reliable closed-shell crossing has an even number of intersections.
 if(unique.length%2)return [];
 for(let i=0;i<unique.length;i+=2)out.push([unique[i],unique[i+1]]);
 return out;
}
function section(idx,cut){
 const {mesh,axis,a,b}=idx,lines=[];
 for(const f of mesh.triangles){
  const p=f.map(i=>mesh.vertices[i]);
  if(p.every(v=>v[axis]>cut+1e-8)||p.every(v=>v[axis]<cut-1e-8))continue;
  const pts=[];
  for(let i=0;i<3;i++){
   const u=p[i],v=p[(i+1)%3],d=u[axis]-cut,e=v[axis]-cut;
   if(Math.abs(d)<1e-8)pts.push([u[a],u[b]]);
   if(d*e<0){const t=d/(d-e);pts.push([u[a]+(v[a]-u[a])*t,u[b]+(v[b]-u[b])*t]);}
  }
  const unique=pts.filter((p,i)=>!pts.slice(0,i).some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1e-7));
  if(unique.length===2){const [p,q]=unique,length=Math.hypot(q[0]-p[0],q[1]-p[1]);if(length>1e-7)lines.push({p,q,length});}
 }
 return lines;
}
// Exact distance from the seam contour to a socket footprint. A BVH makes
// this practical even for densely tessellated STL cross-sections.
const pointSegment2=(x,y,l)=>{
 const dx=l.q[0]-l.p[0],dy=l.q[1]-l.p[1],t=clamp(((x-l.p[0])*dx+(y-l.p[1])*dy)/(l.length*l.length),0,1);
 return (x-l.p[0]-t*dx)**2+(y-l.p[1]-t*dy)**2;
};
const boxDistance2=(a,b)=>Math.max(0,a[0]-b[2],b[0]-a[2])**2+Math.max(0,a[1]-b[3],b[1]-a[3])**2;
function rayBox(p,n,box,limit=Infinity){
 let lo=0,hi=limit;
 for(let i=0;i<2;i++){
  if(Math.abs(n[i])<1e-12){if(p[i]<box[i]||p[i]>box[i+2])return Infinity;continue;}
  const a=(box[i]-p[i])/n[i],b=(box[i+2]-p[i])/n[i];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(hi<lo)return Infinity;
 }
 return lo;
}
function contourIndex(lines){
 const lineBox=l=>[Math.min(l.p[0],l.q[0]),Math.min(l.p[1],l.q[1]),Math.max(l.p[0],l.q[0]),Math.max(l.p[1],l.q[1])];
 const items=lines.map(l=>({...l,box:lineBox(l)}));
 function build(ls){
  if(!ls.length)return null;
  const box=[Infinity,Infinity,-Infinity,-Infinity];
  for(const l of ls){box[0]=Math.min(box[0],l.box[0]);box[1]=Math.min(box[1],l.box[1]);box[2]=Math.max(box[2],l.box[2]);box[3]=Math.max(box[3],l.box[3]);}
  if(ls.length<=10)return {box,ls};
  const dim=box[2]-box[0]>=box[3]-box[1]?0:1;
  ls.sort((a,b)=>a.box[dim]+a.box[dim+2]-b.box[dim]-b.box[dim+2]);
  const mid=ls.length>>1;return {box,left:build(ls.slice(0,mid)),right:build(ls.slice(mid))};
 }
 const root=build(items);
 const rectLine2=(box,l)=>{
  const p=l.p,q=l.q,n=[q[0]-p[0],q[1]-p[1]];
  if(rayBox(p,n,box,1)!==Infinity)return 0;
  return Math.min(boxDistance2(box,[...p,...p]),boxDistance2(box,[...q,...q]),pointSegment2(box[0],box[1],l),pointSegment2(box[0],box[3],l),pointSegment2(box[2],box[1],l),pointSegment2(box[2],box[3],l));
 };
 function distance(box,point=false){
  let best=Infinity;
  const visit=node=>{
   if(!node||boxDistance2(box,node.box)>=best)return;
   if(node.ls){for(const l of node.ls)if(boxDistance2(box,l.box)<best)best=Math.min(best,point?pointSegment2(box[0],box[1],l):rectLine2(box,l));return;}
   const dl=boxDistance2(box,node.left.box),dr=boxDistance2(box,node.right.box);
   if(dl<=dr){visit(node.left);visit(node.right);}else{visit(node.right);visit(node.left);}
  };
  visit(root);return Math.sqrt(best);
 }
 function ray(p,n){
  let best=Infinity;
  const visit=node=>{
   if(!node||rayBox(p,n,node.box,best)===Infinity)return;
   if(node.ls){for(const l of node.ls){
    const dx=l.q[0]-l.p[0],dy=l.q[1]-l.p[1],rx=l.p[0]-p[0],ry=l.p[1]-p[1],cross=n[0]*dy-n[1]*dx;
    if(Math.abs(cross)<1e-10)continue;
    const t=(rx*dy-ry*dx)/cross,u=(rx*n[1]-ry*n[0])/cross;
    if(t>.035&&t<best&&u>=-1e-8&&u<=1+1e-8)best=t;
   }return;}
   const dl=rayBox(p,n,node.left.box,best),dr=rayBox(p,n,node.right.box,best);
   if(dl<=dr){visit(node.left);visit(node.right);}else{visit(node.right);visit(node.left);}
  };
  visit(root);return best;
 }
 return {distance,ray};
}
function socketMargin(contour,p,shape,clearance){
 const x=shape.w/2+clearance,y=shape.h/2+clearance;
 return shape.type==='round'?contour.distance([...p,...p],true)-x:contour.distance([p[0]-x,p[1]-y,p[0]+x,p[1]+y]);
}
// Remaining material toward each end of the connector. In a thin strip
// the narrow direction sets the minimum margin, but the longitudinal end
// may still have too little material even when that minimum is optimal.
function reserveScore(contour,p,shape,clearance){
 const half=[shape.w/2+clearance,shape.h/2+clearance],goal=Math.max(2,Math.min(6,Math.max(shape.w,shape.h)*.8));
 let score=0;
 for(let k=0;k<2;k++)for(const sign of [-1,1]){
  const n=[0,0];n[k]=sign;let reserve=Infinity;
  for(const f of shape.type==='round'?[0]:[-.9,0,.9]){
   const start=[...p];start[k]+=sign*half[k];start[1-k]+=f*half[1-k];
   reserve=Math.min(reserve,contour.ray(start,n));
  }
  score+=clamp(reserve,0,goal);
 }
 return score;
}
function variants(type,diameter,large=false){
 const sizes=diameter?[diameter]:large?[8,6,5,4,3,2.4,2,1.6,1.2]:[4,3,2.4,2,1.6,1.2];
 const list=[];
 for(const d of sizes){
  if(type==='auto'||type==='round')list.push({type:'round',w:d,h:d});
  if(type==='square')list.push({type:'square',w:d,h:d});
  if(type==='hex')list.push({type:'hex',w:d,h:d});
  if(type==='trapezoid')list.push({type:'trapezoid',w:d,h:d*.8});
  if(type==='tongue')list.push({type:'tongue',w:d,h:Math.max(1,d*.48)},{type:'tongue',w:Math.max(1,d*.48),h:d});
  if(type==='auto'||type==='flat'){
   const h=Math.max(.8,Math.min(d*.42,1.5));
   list.push({type:'flat',w:d,h},{type:'flat',w:h,h:d});
  }
 }
 if(type==='auto')list.push(...(diameter?[diameter]:[3,2,1.5]).map(d=>({type:'square',w:d,h:d})));
 // Prefer a robust round socket on thick solids, low-profile rectangular
 // keys when an equally wide cylinder would break through the surface.
 return list;
}
const wallAllowance=shape=>clamp(Math.min(shape.w,shape.h)*.12,.16,.8);
function samplesFor(shape,clearance){
 const wall=wallAllowance(shape),x=shape.w/2+clearance+wall,y=shape.h/2+clearance+wall;
 if(shape.type==='round')return [[0,0],...Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8)*x,Math.sin(i*Math.PI/8)*y]),...Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*x*.5,Math.sin(i*Math.PI/4)*y*.5])];
 return [-1,-.5,0,.5,1].flatMap(u=>[-1,-.5,0,.5,1].map(v=>[u*x,v*y]));
}
function availableDepth(idx,p,cut,shape,clearance){
 let depth=Infinity;
 for(const [x,y] of samplesFor(shape,clearance)){
  const interval=spans(idx,p[0]+x,p[1]+y).find(([lo,hi])=>lo<cut&&hi>cut);
  if(!interval)return 0;
  depth=Math.min(depth,cut-interval[0],interval[1]-cut);
 }
 const want=Math.max(2,Math.min(7,Math.max(shape.w,shape.h)*1.25));
 return Math.min(want,depth-.22);
}
// Representative contour segments across the entire seam, not just the
// longest edge. Seed the midpoint between opposing boundaries: these are
// the actual wall centerlines, including circular bosses and holes.
function seamSeeds(idx,lines,contour,cut){
 const {mesh,a,b,size}=idx,lo=[mesh.min[a],mesh.min[b]],hi=[mesh.max[a],mesh.max[b]];
 const buckets=new Map();
 for(const line of lines){const c=line.p.map((v,i)=>(v+line.q[i])/2),k=c.map((v,i)=>Math.floor((v-lo[i])/Math.max(hi[i]-lo[i],.001)*12)).join(',');if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(line);}
 for(const bucket of buckets.values())bucket.sort((a,b)=>b.length-a.length);
 const sorted=[];for(let i=0;sorted.length<600;i++){let more=false;for(const bucket of buckets.values())if(bucket[i]){sorted.push(bucket[i]);more=true;}if(!more)break;}
 const edges=[],midpoints=[],seen=new Set();
 for(const {p,q,length} of sorted){
  const nx=-(q[1]-p[1])/length,ny=(q[0]-p[0])/length;
  for(const fraction of [.5,.25,.75,.12,.88]){
   const x=p[0]+(q[0]-p[0])*fraction,y=p[1]+(q[1]-p[1])*fraction;
   edges.push({x,y,nx,ny});
   for(const sign of [-1,1]){
    const n=[sign*nx,sign*ny],distance=contour.ray([x,y],n);
    if(!Number.isFinite(distance))continue;
    const center=[x+n[0]*distance/2,y+n[1]*distance/2],key=center.map(v=>Math.round(v*20)).join(',');
    if(seen.has(key))continue;
    seen.add(key);
    if(spans(idx,...center).some(([l,h])=>l<cut&&h>cut))midpoints.push(center);
   }
  }
 }
 return {edges,midpoints};
}
function candidatePoints(idx,seeds,shape,clearance){
 const {mesh,a,b,size}=idx,w=shape.w/2+clearance+wallAllowance(shape),h=shape.h/2+clearance+wallAllowance(shape),lo=[mesh.min[a],mesh.min[b]],hi=[mesh.max[a],mesh.max[b]],points=[],used=new Set();
 const insert=p=>{if(p[0]<lo[0]+w-1e-6||p[0]>hi[0]-w+1e-6||p[1]<lo[1]+h-1e-6||p[1]>hi[1]-h+1e-6)return;const k=p.map(v=>Math.round(v*20)).join(',');if(!used.has(k)){used.add(k);points.push(p);}};
 // Check centerlines first. Keep interior grid and contour offsets to cover
 // regions that cannot be described by opposing parallel boundaries.
 for(const p of seeds.midpoints)insert(p);
 const axisValues=(l,s,r)=>[l+s/2,l+s*.25,l+s*.75,l+s*.12,l+s*.88,l+r+.25,l+s-r-.25,...Array.from({length:13},(_,i)=>l+s*(i+1)/14)];
 for(const x of axisValues(lo[0],size[a],w))for(const y of axisValues(lo[1],size[b],h))insert([x,y]);
 for(const {x,y,nx,ny} of seeds.edges){
  const offset=shape.type==='round'?w:Math.abs(nx)*w+Math.abs(ny)*h;
  for(const sign of [-1,1])for(const extra of [.06,.4,1.2,2.5])insert([x+sign*nx*(offset+extra),y+sign*ny*(offset+extra)]);
  if(points.length>=3200)break;
 }
 return points;
}
export function cutSpec(group,bed,manual,efficient=true,mount="separate"){
 bed=jointBed(bed,mount);
 const box=bounds(group),axis=manual?manual.axis:[0,1,2].sort((a,b)=>box.size[b]/bed[b]-box.size[a]/bed[a])[0];
 const count=Math.max(2,Math.ceil(box.size[axis]/bed[axis])),fraction=manual?manual.fraction:efficient?Math.floor(count/2)/count:.5;
 return {box,axis,count,fraction,cut:box.min[axis]+box.size[axis]*fraction};
}
// Candidate planes stay inside the required printer-sized split interval.
 // Favor material with usable penetration depth, reasonable contact area and
 // a short seam outline (less visible joint line). This is a geometric
 // heuristic, not a structural simulation or slicer support calculation.
export function chooseCutPlane(buffer,spec,bed,mount="separate"){
 const {axis,box,count,fraction}=spec,idx=index(buffer,axis),{mesh,a,b,size}=idx,eff=jointBed(bed,mount),left=Math.floor(count/2);
 const lo=Math.max(.06,1-(count-left)*eff[axis]/box.size[axis]),hi=Math.min(.94,left*eff[axis]/box.size[axis]);
 if(hi<lo)return spec;
 const candidates=[fraction,...[.025,-.025,.05,-.05,.085,-.085,.12,-.12].map(d=>clamp(fraction+d,lo,hi))].filter((f,i,all)=>all.findIndex(n=>Math.abs(n-f)<.001)===i);
 const evaluate=f=>{
  const cut=box.min[axis]+box.size[axis]*f,lines=section(idx,cut);
  if(!lines.length)return {f,cut,score:-Infinity,solid:0};
  let solid=0,deep=0;const n=20,perimeter=lines.reduce((sum,l)=>sum+l.length,0);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=[mesh.min[a]+size[a]*(i+.5)/n,mesh.min[b]+size[b]*(j+.5)/n];const span=spans(idx,...p).find(([l,h])=>l<cut&&h>cut);if(span){solid++;deep+=Math.min(1,Math.min(cut-span[0],span[1]-cut)/8)}}
  const area=solid/(n*n)*size[a]*size[b],coverage=solid?deep/solid:0;
  const score=coverage*.7+Math.log1p(area)*.095-Math.log1p(perimeter)*.055-Math.abs(f-fraction)*.65;
  return {f,cut,score,solid};
 };
 const base=evaluate(fraction),best=candidates.map(evaluate).filter(v=>v.solid>=base.solid*.8).sort((a,b)=>b.score-a.score)[0];
 return best&&best.score>base.score+.075?{...spec,fraction:best.f,cut:best.cut,optimized:true}:spec;
}
export function planJoints(buffer,axis,cut,clearance=.25,options={}){
 const idx=index(buffer,axis),{mesh,a,b,size}=idx,lines=section(idx,cut),contour=contourIndex(lines),type=jointTypes.includes(options.type)?options.type:'auto',shapes=variants(type,options.diameter,Math.max(size[a],size[b])>=85),fixed=Number(options.count)>0,joints=[],invalid=[];
 const box=options.box||{min:mesh.min,size},normalize=p=>[(p[0]-box.min[a])/Math.max(1e-10,box.size[a]),(p[1]-box.min[b])/Math.max(1e-10,box.size[b])];
 const spacing=(j,k)=>Math.hypot(j.p[a]-k.p[a],j.p[b]-k.p[b])>Math.max(j.w,j.h,k.w,k.h)*1.7+clearance*2;
 const tryPoint=(p,shape,margin=socketMargin(contour,p,shape,clearance))=>{
  // The entire socket footprint must remain inside solid material, with
  // a measured web to the nearest exterior or internal hole boundary.
  if(!Number.isFinite(margin)||margin+1e-6<wallAllowance(shape))return null;
  const depth=availableDepth(idx,p,cut,shape,clearance);
  if(depth<1.5)return null;
  const xyz=[0,0,0];xyz[axis]=cut;xyz[a]=p[0];xyz[b]=p[1];
  return {...shape,p:xyz,uv:normalize(p),depth:Math.floor(depth*10)/10,margin};
 };
 let target=fixed?clamp(Math.round(options.count),1,MAX_JOINTS):2,coverage=null;
 if(type==='auto'&&(options.points?.length===1||!options.points&&fixed&&target===1))shapes.unshift(...(options.diameter?[options.diameter]:[4,3,2]).map(d=>({type:'square',w:d,h:d})));
 if(options.points){
  options.points.slice(0,MAX_JOINTS).forEach((uv,i)=>{
   if(!Array.isArray(uv)||uv.length!==2||uv.some(n=>!Number.isFinite(n)||n<0||n>1)){invalid.push(i);return;}
   const p=[box.min[a]+box.size[a]*uv[0],box.min[b]+box.size[b]*uv[1]];
   const previous=options.fixedJoints?.[i],allowed=previous?[{type:previous.type,w:previous.w,h:previous.h}]:shapes;
   let joint=null;for(const shape of allowed){const candidate=tryPoint(p,shape);if(candidate&&(!previous||candidate.depth>=previous.depth-.01)&&joints.every(j=>spacing(j,candidate))){joint=previous?{...candidate,depth:previous.depth,uv:[...uv]}:{...candidate,uv:[...uv]};break;}}
   joint?joints.push(joint):invalid.push(i);
  });
  target=options.points.length;
 }else{
  // Find a strong candidate in every spatial cell, regardless of connector
  // size. Never stop searching just because two thick sites were found.
  const bins=new Map(),spanCache=new Map(),cell=Math.max(.65,Math.max(size[a],size[b])/42);
  const rawQuality=j=>j.w*j.h*j.depth*(j.type==='round'?.785:1);
  const preferred=j=>Math.max(.7,Math.min(5,Math.min(j.w,j.h)*.8));
  const marginWeight=j=>.18+.82*clamp(j.margin/preferred(j),0,1)+.015*Math.min(6,j.margin);
  const quality=j=>rawQuality(j)*marginWeight(j);
  const seeds=seamSeeds(idx,lines,contour,cut);
  for(const shape of shapes){
   for(const p of candidatePoints(idx,seeds,shape,clearance)){
    const key=p.map((v,i)=>Math.floor((v-mesh.min[i===0?a:b])/cell)).join(',');
    const old=bins.get(key),maxQ=shape.w*shape.h*Math.max(2,Math.min(7,Math.max(shape.w,shape.h)*1.25))*(shape.type==='round'?.785:1);
    if(old&&quality(old)>maxQ*1.09)continue;
    const margin=socketMargin(contour,p,shape,clearance);
    if(!Number.isFinite(margin)||margin+1e-6<wallAllowance(shape))continue;
    if(old&&quality(old)>=maxQ*marginWeight({...shape,margin})-1e-8)continue;
    const pk=p.map(v=>Math.round(v*1000)).join(',');let deep=spanCache.get(pk);
    if(deep===undefined){const h=spans(idx,p[0],p[1]).find(([lo,hi])=>lo<cut&&hi>cut);deep=h?Math.min(cut-h[0],h[1]-cut):0;spanCache.set(pk,deep);}
    if(deep<1.72)continue;
    const j=tryPoint(p,shape,margin);
    if(j&&(!old||quality(j)>quality(old)))bins.set(key,j);
   }
  }
  const pool=[...bins.values()];
  if(pool.length){
   const ext=[a,b].map(k=>Math.max(...pool.map(j=>j.p[k]))-Math.min(...pool.map(j=>j.p[k])));
   const long=Math.max(...ext),short=Math.min(...ext);
   // Estimate actual material area instead of counting the hollow envelope.
   let solid=0;const n=22,materialPoints=[];
   for(let i=0;i<n;i++)for(let k=0;k<n;k++){const p=[mesh.min[a]+size[a]*(i+.5)/n,mesh.min[b]+size[b]*(k+.5)/n];if(spans(idx,...p).some(([lo,hi])=>lo<cut&&hi>cut)){solid++;materialPoints.push(p);}}
   const area=solid/(n*n)*size[a]*size[b];
   // Include contour locations to detect thin upper walls even when their
   // material is too narrow to hit the area grid or accept a connector.
   for(const {p,q} of lines){materialPoints.push(p,q,[(p[0]+q[0])/2,(p[1]+q[1])/2]);}
   if(!fixed)target=clamp(Math.max(2,Math.ceil(long/28)+Math.ceil(short/42)-1,Math.ceil(area/1000)),2,MAX_JOINTS);
   const center=[a,b].map(k=>pool.reduce((sum,j)=>sum+j.p[k],0)/pool.length),maxQ=Math.max(...pool.map(quality));
   const dist=(j,k)=>Math.hypot(j.p[a]-k.p[a],j.p[b]-k.p[b]);
   // Farthest-point coverage: start at a remote edge and then maximize
   // distance to the closest existing connector. Strength is a tie/quality
   // preference, not a reason to ignore a remote thin region.
   while(joints.length<target||!fixed&&joints.length<MAX_JOINTS){
    let best=null,bestScore=-Infinity;
    for(const j of pool){if(!joints.every(k=>spacing(j,k)))continue;
     const d=joints.length?Math.min(...joints.map(k=>dist(j,k))):target===1?long+short-Math.hypot(j.p[a]-center[0],j.p[b]-center[1]):Math.hypot(j.p[a]-center[0],j.p[b]-center[1]);
     const score=(d+.1)*(.62+.38*Math.sqrt(quality(j)/maxQ));
     if(score>bestScore){best=j;bestScore=score;}
    }
    if(!best)break;
    if(joints.length>=target){if(Math.min(...joints.map(j=>dist(best,j)))<=32)break;target=joints.length+1;}
    joints.push(best);
   }
   // Recenter every selected connector within its own neighborhood. The
   // optimized variable is the minimum *remaining material* around the
   // complete socket, not center-to-center distance to another connector.
   // Preserve spreading by bounding displacement and keeping spacing.
   for(let i=0;i<joints.length;i++){
    const initial=joints[i],shape={type:initial.type,w:initial.w,h:initial.h},start=[initial.p[a],initial.p[b]],others=joints.filter((_,k)=>k!==i);
    const nearest=others.length?Math.min(...others.map(j=>dist(j,initial))):Infinity;
    const radius=Math.min(24,Math.max(8,Math.max(shape.w,shape.h)*2.8),nearest*.42);
    const chord=[0,1].map(k=>{const n=[0,0];n[k]=1;return contour.ray(start,n)+contour.ray(start,n.map(v=>-v));});
    const extent=Math.max(...chord);
    // A small isolated solid feature (e.g. the end of a handle) should be
    // centered, not merely moved far enough in from one side. On broad
    // continuous surfaces, stop once a comfortable inset is reached.
    const compact=Number.isFinite(extent)&&extent<=2*radius+Math.max(shape.w,shape.h)&&nearest>extent*1.1;
    const goal=compact?Infinity:Math.max(5,Math.min(10,Math.max(shape.w,shape.h)*2.2));
    const primary=margin=>Math.min(goal,margin);
    const utility=(p,margin)=>primary(margin)+.025*reserveScore(contour,p,shape,clearance)-.0015*Math.hypot(p[0]-start[0],p[1]-start[1]);
    let best=initial,highWater=primary(initial.margin),bestScore=utility(start,initial.margin);
    const consider=p=>{
     if(Math.hypot(p[0]-start[0],p[1]-start[1])>radius)return false;
     const margin=socketMargin(contour,p,shape,clearance);
     if(!Number.isFinite(margin)||margin<wallAllowance(shape)-1e-6||primary(margin)+.012<highWater)return false;
     const trial={...best,margin,p:best.p.map((v,k)=>k===a?p[0]:k===b?p[1]:v)};
     if(!others.every(k=>spacing(trial,k)))return false;
     const score=utility(p,margin);
     if(score<=bestScore+1e-6&&primary(margin)<=highWater+.012)return false;
     const checked=tryPoint(p,shape,margin);
     if(!checked||checked.depth+0.15<initial.depth*.9)return false;
     best=checked;highWater=Math.max(highWater,primary(margin));bestScore=score;return true;
    };
    // Include exact opposing-boundary midpoints, then refine continuously
    // with reducing search steps (down to ~0.02 mm).
    for(const p of seeds.midpoints)consider(p);
    for(let step=Math.min(4,radius/2);step>=.018;step/=2){
     for(let pass=0;pass<12;pass++){
      const p=[best.p[a],best.p[b]];let moved=false;
      for(let k=0;k<8;k++){const angle=k*Math.PI/4;moved=consider([p[0]+Math.cos(angle)*step,p[1]+Math.sin(angle)*step])||moved;}
      if(!moved)break;
     }
    }
    joints[i]=best;
   }
   if(joints.length){
    let maxGap=0;for(const p of materialPoints){maxGap=Math.max(maxGap,Math.min(...joints.map(j=>Math.hypot(p[0]-j.p[a],p[1]-j.p[b]))));}
    coverage={area:Math.round(area),maxGap:Math.round(maxGap*10)/10,span:ext,uncovered:maxGap>38};
   }
  }
 }
 // Sample the real solid and socket depth for the placement heatmap.
 // Green means at least one allowed connector size fits at the sampled
 // centre; red means solid but not enough material, empty is not material.
 let safety=null;
 if(options.safety&&lines.length){
  const n=Math.max(16,Math.min(70,Math.ceil(Math.sqrt(Math.max(size[a],size[b])*30)))),nx=Math.max(4,Math.round(n*size[a]/Math.max(size[a],size[b]))),ny=Math.max(4,Math.round(n*size[b]/Math.max(size[a],size[b]))),cells=[],smallShapes=[...shapes].sort((a,b)=>a.w*a.h-b.w*b.h).slice(0,4);
  for(let u=0;u<nx;u++)for(let v=0;v<ny;v++){
   const uv=[(u+.5)/nx,(v+.5)/ny],p=[box.min[a]+box.size[a]*uv[0],box.min[b]+box.size[b]*uv[1]];
   if(!spans(idx,...p).some(([lo,hi])=>lo<cut&&hi>cut))continue;
   const good=smallShapes.some(shape=>tryPoint(p,shape));
   cells.push([u,v,good?1:0]);
  }
  const dots=[],seed=seamSeeds(idx,lines,contour,cut),stride=Math.max(1,Math.ceil(seed.midpoints.length/500));
  for(let i=0;i<seed.midpoints.length;i+=stride){const p=seed.midpoints[i],shape=smallShapes.find(shape=>tryPoint(p,shape));if(shape)dots.push([...normalize(p),Math.min(shape.w,shape.h)]);}
  safety={nx,ny,cells,dots};
 }
 return {joints,invalid,target,coverage,safety,axis,cut,axes:[a,b],dimensions:[box.size[a],box.size[b]],origin:[box.min[a],box.min[b]],segments:lines.map(({p,q})=>[...normalize(p),...normalize(q)])};
}
export function pinPrimitive(j,axis,clearance=0,length=2*j.depth,position=j.p){
 const w=j.w+2*clearance,h=j.h+2*clearance,localW=axis===2?w:h,localH=axis===2?h:w;
 let shape;
 if(j.type==='round')shape='cylinder(h='+length+',r='+w/2+',center=true,$fn=32);';
 else if(['hex','trapezoid','tongue'].includes(j.type)){
  // Axial, constant-section keys. A trapezoid is NOT a lateral sliding dovetail.
  // Apply isotropic clearance via 2D offset, conservatively inside planner envelope.
  const W=axis===2?j.w:j.h,H=axis===2?j.h:j.w;
  const points=j.type==='hex'?[[-.5,0],[-.25,-.5],[.25,-.5],[.5,0],[.25,.5],[-.25,.5]]:j.type==='trapezoid'?[[-.32,-.5],[.32,-.5],[.5,.5],[-.5,.5]]:[[-.5,-.35],[-.35,-.5],[.35,-.5],[.5,-.35],[.5,.35],[.35,.5],[-.35,.5],[-.5,.35]];
  // Always orient profile consistently with global cyclic seam axes.
  const polygon=points.map(([u,v])=>axis===0?[-v*W,u*H]:axis===1?[v*W,-u*H]:[u*W,v*H]);
  shape='linear_extrude(height='+length+',center=true)'+(clearance?'offset(delta='+clearance+',chamfer=true)':'')+'polygon('+JSON.stringify(polygon)+');';
 }else shape='cube('+JSON.stringify([localW,localH,length])+',center=true);';
 return 'translate('+JSON.stringify(position)+')rotate('+JSON.stringify(axis===0?[0,90,0]:axis===1?[90,0,0]:[0,0,0])+')'+shape;
}

// Find a small engraving footprint separate from the connector holes.
// Check exact contour margin and penetration in both halves.
export function seamMarkPosition(buffer,axis,cut,joints,step){
 const idx=index(buffer,axis),{mesh,a,b,size}=idx,lines=section(idx,cut),contour=contourIndex(lines),shape={type:'flat',w:step>=10?10:7,h:4};
 const points=candidatePoints(idx,seamSeeds(idx,lines,contour,cut),shape,.2);
 let best=null,score=-Infinity;
 for(const p of points){
  if(joints.some(j=>Math.abs(p[0]-j.p[a])<(shape.w+j.w)/2+2&&Math.abs(p[1]-j.p[b])<(shape.h+j.h)/2+2))continue;
  const margin=socketMargin(contour,p,shape,.2);
  if(margin<.8||margin<=score||availableDepth(idx,p,cut,shape,.2)<1.5)continue;
  best=[0,0,0];best[axis]=cut;best[a]=p[0];best[b]=p[1];score=margin;
 }
 return best;
}
