import {fairPuffyVertices} from './puffy-fair.js';
// Replace the flat ledges of the fast, nested 2D contour slices with sloped
// transitions. This is a deformation of the actual indexed solid, not a
// rendering trick. Shared vertices move together, so the mesh stays closed.
// The rear plane, color interface, and top plane remain exactly unchanged.
const eps=1e-4;
const plane=z=>Math.round(z/eps);
export function smoothPuffyTerraces(buffer,back,top,{blendCrown=false,fairSurface=false}={}){
 const v=new DataView(buffer),count=v.getUint32(80,true);
 const points=[],faces=[],ids=new Map(),levels=new Set();
 function id(x,y,z){
  const key=[x,y,z].join(',');
  if(!ids.has(key)){
   ids.set(key,points.length);
   points.push({x,y,z,level:plane(z),up:false,down:false,neighbors:new Set(),shift:0});
   levels.add(plane(z));
  }
  return ids.get(key);
 }
 for(let i=0;i<count;i++){
  const face=[];
  for(let j=0;j<3;j++){
   const at=96+i*50+j*12;
   face.push(id(v.getFloat32(at,true),v.getFloat32(at+4,true),v.getFloat32(at+8,true)));
  }
  faces.push(face);
  for(let j=0;j<3;j++){
   const ia=face[j],ib=face[(j+1)%3],a=points[ia],b=points[ib];
   if(a.level===b.level){a.neighbors.add(ib);b.neighbors.add(ia);}
   else if(a.z<b.z){a.up=true;b.down=true;}
   else{a.down=true;b.up=true;}
  }
 }
 const sorted=[...levels].sort((a,b)=>a-b),gaps=new Map();
 for(let i=1;i<sorted.length-1;i++){
  gaps.set(sorted[i],[(sorted[i]-sorted[i-1])*eps,(sorted[i+1]-sorted[i])*eps]);
 }
 const free=[];
 for(const p of points){
  const gap=gaps.get(p.level);
  // Only the terraces between the bearing interface and the crown are
  // eligible. No displacement can cross a neighboring original Z plane.
  if(!gap||p.z<=back+eps*3||p.z>=top-eps*3)continue;
  if(p.down&&!p.up)p.shift=-.49*gap[0];
  else if(p.up&&!p.down){
   // The final crown contour rises almost to the top plane, leaving only a
   // sub-layer-height vertical closure instead of a visible raised lid.
   const crown=blendCrown&&Math.abs(p.z+gap[1]-top)<eps*3;
   p.shift=(crown?.92:.49)*gap[1];
  }
  else if(!p.up&&!p.down)free.push(p);
 }
 // Interior vertices of a triangulated ledge inherit the displacement of
 // the contour edges. Keep vertices of continuous vertical walls anchored.
 for(let iter=0;iter<20;iter++)for(const p of free){
  let sum=0,w=0;
  for(const i of p.neighbors){
   const q=points[i],a=1/Math.max(.001,Math.hypot(p.x-q.x,p.y-q.y));
   sum+=a*q.shift;w+=a;
  }
  if(w)p.shift=sum/w;
 }
 const deformed=points.map(p=>[p.x,p.y,p.z+p.shift]);
 const finished=fairSurface?fairPuffyVertices(deformed,faces,back,top):deformed;
 const out=buffer.slice(0),d=new DataView(out);
 for(let i=0;i<count;i++){
  const vertices=faces[i].map(j=>finished[j].map(Math.fround));
  for(let j=0;j<3;j++)for(let k=0;k<3;k++)d.setFloat32(96+i*50+j*12+k*4,vertices[j][k],true);
  const [a,b,c]=vertices,u=b.map((n,k)=>n-a[k]),w=c.map((n,k)=>n-a[k]);
  const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],len=Math.hypot(...n);
  for(let k=0;k<3;k++)d.setFloat32(84+i*50+4*k,len?n[k]/len:0,true);
 }
 return out;
}
