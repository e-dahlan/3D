// Plan removable press-fit pins / sockets against the solid cross-section.
// Supports cylindrical pins, square anti-rotation keys and low-profile
// rectangular keys for thin-walled parts. Never place a socket in empty space.
import {bounds,indexedMesh} from './three-mf.js';
const cache=new WeakMap(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const jointTypes=['auto','round','square','flat'];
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
function variants(type,diameter,large=false){
 const sizes=diameter?[diameter]:large?[8,6,5,4,3,2.4,2,1.6,1.2]:[4,3,2.4,2,1.6,1.2];
 const list=[];
 for(const d of sizes){
  if(type==='auto'||type==='round')list.push({type:'round',w:d,h:d});
  if(type==='square')list.push({type:'square',w:d,h:d});
  if(type==='auto'||type==='flat'){
   const h=Math.max(.8,Math.min(d*.42,1.5));
   list.push({type:'flat',w:d,h},{type:'flat',w:h,h:d});
  }
 }
 if(type==='auto')list.push(...[3,2,1.5].map(d=>({type:'square',w:d,h:d})));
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
function candidatePoints(idx,lines,shape,clearance){
 const {mesh,a,b,size}=idx,w=shape.w/2+clearance+wallAllowance(shape),h=shape.h/2+clearance+wallAllowance(shape),lo=[mesh.min[a],mesh.min[b]],hi=[mesh.max[a],mesh.max[b]],points=[],used=new Set();
 const insert=p=>{if(p[0]<lo[0]+w||p[0]>hi[0]-w||p[1]<lo[1]+h||p[1]>hi[1]-h)return;const k=p.map(v=>Math.round(v*20)).join(',');if(!used.has(k)){used.add(k);points.push(p);}};
 // Interior grid first; then contour-following offsets find narrow walls
 // even if their thickness is far below a fixed percentage of model width.
 const axisValues=(l,s,r)=>[l+s/2,l+s*.25,l+s*.75,l+s*.12,l+s*.88,l+r+.04,l+s-r-.04,...Array.from({length:13},(_,i)=>l+s*(i+1)/14)];
 for(const x of axisValues(lo[0],size[a],w))for(const y of axisValues(lo[1],size[b],h))insert([x,y]);
 // Round-robin spatial buckets retain small, remote islands of the seam.
 const buckets=new Map();for(const line of lines){const c=line.p.map((v,i)=>(v+line.q[i])/2),k=c.map((v,i)=>Math.floor((v-lo[i])/Math.max(hi[i]-lo[i],.001)*12)).join(',');if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(line);}
 for(const bucket of buckets.values())bucket.sort((a,b)=>b.length-a.length);
 const sorted=[];for(let i=0;sorted.length<600;i++){let more=false;for(const bucket of buckets.values())if(bucket[i]){sorted.push(bucket[i]);more=true;}if(!more)break;}
 for(const {p,q,length} of sorted){
  const nx=-(q[1]-p[1])/length,ny=(q[0]-p[0])/length,offset=shape.type==='round'?w:Math.abs(nx)*w+Math.abs(ny)*h;
  for(const fraction of [.5,.25,.75,.1,.9]){
   const x=p[0]+(q[0]-p[0])*fraction,y=p[1]+(q[1]-p[1])*fraction;
   for(const sign of [-1,1])for(const extra of [.06,.22,.55])insert([x+sign*nx*(offset+extra),y+sign*ny*(offset+extra)]);
   if(points.length>=2400)return points;
  }
 }
 return points;
}
export function cutSpec(group,bed,manual,efficient=true,mount="separate"){
 bed=jointBed(bed,mount);
 const box=bounds(group),axis=manual?manual.axis:[0,1,2].sort((a,b)=>box.size[b]/bed[b]-box.size[a]/bed[a])[0];
 const count=Math.max(2,Math.ceil(box.size[axis]/bed[axis])),fraction=manual?manual.fraction:efficient?Math.floor(count/2)/count:.5;
 return {box,axis,count,fraction,cut:box.min[axis]+box.size[axis]*fraction};
}
export function planJoints(buffer,axis,cut,clearance=.25,options={}){
 const idx=index(buffer,axis),{mesh,a,b,size}=idx,lines=section(idx,cut),type=jointTypes.includes(options.type)?options.type:'auto',shapes=variants(type,options.diameter,Math.max(size[a],size[b])>=85),fixed=Number(options.count)>0,joints=[],invalid=[];
 const box=options.box||{min:mesh.min,size},normalize=p=>[(p[0]-box.min[a])/Math.max(1e-10,box.size[a]),(p[1]-box.min[b])/Math.max(1e-10,box.size[b])];
 const spacing=(j,k)=>Math.hypot(j.p[a]-k.p[a],j.p[b]-k.p[b])>Math.max(j.w,j.h,k.w,k.h)*1.7+clearance*2;
 const tryPoint=(p,shape)=>{
  const depth=availableDepth(idx,p,cut,shape,clearance);
  if(depth<1.5)return null;
  const xyz=[0,0,0];xyz[axis]=cut;xyz[a]=p[0];xyz[b]=p[1];
  return {...shape,p:xyz,uv:normalize(p),depth:Math.floor(depth*10)/10};
 };
 let target=fixed?clamp(Math.round(options.count),1,MAX_JOINTS):2,coverage=null;
 if(type==='auto'&&(options.points?.length===1||!options.points&&fixed&&target===1))shapes.unshift(...(options.diameter?[options.diameter]:[4,3,2]).map(d=>({type:'square',w:d,h:d})));
 if(options.points){
  options.points.slice(0,MAX_JOINTS).forEach((uv,i)=>{
   if(!Array.isArray(uv)||uv.length!==2||uv.some(n=>!Number.isFinite(n)||n<0||n>1)){invalid.push(i);return;}
   const p=[box.min[a]+box.size[a]*uv[0],box.min[b]+box.size[b]*uv[1]];
   let joint=null;for(const shape of shapes){const candidate=tryPoint(p,shape);if(candidate&&joints.every(j=>spacing(j,candidate))){joint=candidate;break;}}
   joint?joints.push(joint):invalid.push(i);
  });
  target=options.points.length;
 }else{
  // Find a strong candidate in every spatial cell, regardless of connector
  // size. Never stop searching just because two thick sites were found.
  const bins=new Map(),spanCache=new Map(),cell=Math.max(.65,Math.max(size[a],size[b])/42);
  const quality=j=>j.w*j.h*j.depth*(j.type==='round'?.785:1);
  for(const shape of shapes){
   for(const p of candidatePoints(idx,lines,shape,clearance)){
    const key=p.map((v,i)=>Math.floor((v-mesh.min[i===0?a:b])/cell)).join(',');
    const old=bins.get(key),maxQ=shape.w*shape.h*Math.max(2,Math.min(7,Math.max(shape.w,shape.h)*1.25))*(shape.type==='round'?.785:1);
    if(old&&quality(old)>=maxQ*.98)continue;
    const pk=p.map(v=>Math.round(v*1000)).join(',');let deep=spanCache.get(pk);
    if(deep===undefined){const h=spans(idx,p[0],p[1]).find(([lo,hi])=>lo<cut&&hi>cut);deep=h?Math.min(cut-h[0],h[1]-cut):0;spanCache.set(pk,deep);}
    if(deep<1.72)continue;
    const j=tryPoint(p,shape);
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
     const score=(d+.1)*(.88+.12*Math.sqrt(quality(j)/maxQ));
     if(score>bestScore){best=j;bestScore=score;}
    }
    if(!best)break;
    if(joints.length>=target){if(Math.min(...joints.map(j=>dist(best,j)))<=32)break;target=joints.length+1;}
    joints.push(best);
   }
   if(joints.length){
    let maxGap=0;for(const p of materialPoints){maxGap=Math.max(maxGap,Math.min(...joints.map(j=>Math.hypot(p[0]-j.p[a],p[1]-j.p[b]))));}
    coverage={area:Math.round(area),maxGap:Math.round(maxGap*10)/10,span:ext,uncovered:maxGap>38};
   }
  }
 }
 return {joints,invalid,target,coverage,axis,cut,axes:[a,b],dimensions:[box.size[a],box.size[b]],origin:[box.min[a],box.min[b]],segments:lines.map(({p,q})=>[...normalize(p),...normalize(q)])};
}
export function pinPrimitive(j,axis,clearance=0,length=2*j.depth,position=j.p){
 const w=j.w+2*clearance,h=j.h+2*clearance,localW=axis===2?w:h,localH=axis===2?h:w;
 const shape=j.type==='round'?'cylinder(h='+length+',r='+w/2+',center=true,$fn=32);':'cube('+JSON.stringify([localW,localH,length])+',center=true);';
 return 'translate('+JSON.stringify(position)+')rotate('+JSON.stringify(axis===0?[0,90,0]:axis===1?[90,0,0]:[0,0,0])+')'+shape;
}
