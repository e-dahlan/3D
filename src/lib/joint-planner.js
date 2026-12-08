// Plan removable press-fit pins / sockets against the solid cross-section.
// Supports cylindrical pins, square anti-rotation keys and low-profile
// rectangular keys for thin-walled parts. Never place a socket in empty space.
import {bounds,indexedMesh} from './three-mf.js';
const cache=new WeakMap(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const jointTypes=['auto','round','square','flat'];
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
function variants(type,diameter){
 const sizes=diameter?[diameter]:[4,3,2.4,2,1.6,1.2];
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
function samplesFor(shape,clearance){
 const wall=.16,x=shape.w/2+clearance+wall,y=shape.h/2+clearance+wall;
 if(shape.type==='round')return [[0,0],...Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*x,Math.sin(i*Math.PI/6)*y])];
 return [[0,0],[-x,-y],[-x,y],[x,-y],[x,y],[0,-y],[0,y],[-x,0],[x,0]];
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
 const {mesh,a,b,size}=idx,w=shape.w/2+clearance+.16,h=shape.h/2+clearance+.16,lo=[mesh.min[a],mesh.min[b]],hi=[mesh.max[a],mesh.max[b]],points=[],used=new Set();
 const insert=p=>{if(p[0]<lo[0]+w||p[0]>hi[0]-w||p[1]<lo[1]+h||p[1]>hi[1]-h)return;const k=p.map(v=>Math.round(v*20)).join(',');if(!used.has(k)){used.add(k);points.push(p);}};
 // Interior grid first; then contour-following offsets find narrow walls
 // even if their thickness is far below a fixed percentage of model width.
 const axisValues=(l,s,r)=>[l+s/2,l+s*.25,l+s*.75,l+s*.12,l+s*.88,l+r+.04,l+s-r-.04,...Array.from({length:13},(_,i)=>l+s*(i+1)/14)];
 for(const x of axisValues(lo[0],size[a],w))for(const y of axisValues(lo[1],size[b],h))insert([x,y]);
 const sorted=[...lines].sort((a,b)=>b.length-a.length).slice(0,600);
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
export function cutSpec(group,bed,manual,efficient=true){
 const box=bounds(group),axis=manual?manual.axis:[0,1,2].sort((a,b)=>box.size[b]/bed[b]-box.size[a]/bed[a])[0];
 const count=Math.max(2,Math.ceil(box.size[axis]/bed[axis])),fraction=manual?manual.fraction:efficient?Math.floor(count/2)/count:.5;
 return {box,axis,count,fraction,cut:box.min[axis]+box.size[axis]*fraction};
}
export function planJoints(buffer,axis,cut,clearance=.25,options={}){
 const idx=index(buffer,axis),{mesh,a,b,size}=idx,lines=section(idx,cut),type=jointTypes.includes(options.type)?options.type:'auto',shapes=variants(type,options.diameter),target=clamp(Math.round(options.count||2),1,6),joints=[],invalid=[];
 if(type==='auto'&&(options.points?.length===1||!options.points&&target===1))shapes.unshift(...(options.diameter?[options.diameter]:[4,3,2]).map(d=>({type:'square',w:d,h:d})));
 const box=options.box||{min:mesh.min,size},normalize=p=>[(p[0]-box.min[a])/Math.max(1e-10,box.size[a]),(p[1]-box.min[b])/Math.max(1e-10,box.size[b])];
 const distance=(p,shape)=>joints.every(j=>Math.hypot(j.p[a]-p[0],j.p[b]-p[1])>Math.max(j.w,j.h,shape.w,shape.h)*1.7+clearance*2);
 const tryPoint=(p,shape)=>{
  if(!distance(p,shape))return null;
  const depth=availableDepth(idx,p,cut,shape,clearance);
  if(depth<1.5)return null;
  const xyz=[0,0,0];xyz[axis]=cut;xyz[a]=p[0];xyz[b]=p[1];
  return {...shape,p:xyz,uv:normalize(p),depth:Math.floor(depth*10)/10};
 };
 if(options.points){
  options.points.slice(0,6).forEach((uv,i)=>{
   if(!Array.isArray(uv)||uv.length!==2||uv.some(n=>!Number.isFinite(n)||n<0||n>1)){invalid.push(i);return;}
   const p=[box.min[a]+box.size[a]*uv[0],box.min[b]+box.size[b]*uv[1]];
   let joint=null;for(const shape of shapes){joint=tryPoint(p,shape);if(joint)break;}
   joint?joints.push(joint):invalid.push(i);
  });
 }else {
  for(const shape of shapes){
   if(joints.length>=target)break;
   const pts=candidatePoints(idx,lines,shape,clearance);
   while(joints.length<target){
    // Spread pins apart instead of placing all of them near the center.
    if(joints.length)pts.sort((p,q)=>Math.min(...joints.map(j=>Math.hypot(j.p[a]-q[0],j.p[b]-q[1])))-Math.min(...joints.map(j=>Math.hypot(j.p[a]-p[0],j.p[b]-p[1]))));
    let found=null;
    // A contour is only a proposal. Every hole is checked through its entire
    // axial depth in solid material, including a wall allowance.
    while(pts.length&&!found)found=tryPoint(pts.shift(),shape);
    if(!found)break;
    joints.push(found);
   }
  }
 }
 const sampleStep=Math.max(1,Math.ceil(lines.length/3000));
 return {joints,invalid,axis,cut,axes:[a,b],dimensions:[box.size[a],box.size[b]],segments:lines.filter((_,i)=>i%sampleStep===0).map(({p,q})=>[...normalize(p),...normalize(q)])};
}
export function pinPrimitive(j,axis,clearance=0,length=2*j.depth,position=j.p){
 const w=j.w+2*clearance,h=j.h+2*clearance,localW=axis===2?w:h,localH=axis===2?h:w;
 const shape=j.type==='round'?'cylinder(h='+length+',r='+w/2+',center=true,$fn=32);':'cube('+JSON.stringify([localW,localH,length])+',center=true);';
 return 'translate('+JSON.stringify(position)+')rotate('+JSON.stringify(axis===0?[0,90,0]:axis===1?[90,0,0]:[0,0,0])+')'+shape;
}
