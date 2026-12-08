// Work with the real shaped font silhouettes, including holes and detached
// dots. Find a compact diagonal envelope that contains their shared visual
// hull, without splitting or stretching individual Arabic joining clusters.
import {caps} from './direct-name.js';
const merge=intervals=>{
 const out=[];for(const v of intervals.sort((a,b)=>a[0]-b[0])){
  if(!out.length||v[0]>out.at(-1)[1]+1e-6)out.push([...v]);
  else out.at(-1)[1]=Math.max(out.at(-1)[1],v[1]);
 }return out;
};
export function scanIntervals(groups,y){
 const intervals=[];
 for(const g of groups){
  const xs=[];for(const [a,b] of g.edges){
   if((a[1]>y)===(b[1]>y))continue;
   xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  }
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)if(xs[i+1]-xs[i]>1e-5)intervals.push([xs[i],xs[i+1]]);
 }
 return merge(intervals);
}
const nearest=(x,intervals)=>Math.min(...intervals.map(([a,b])=>Math.max(a-x,0,x-b)));
function distance(a,b){
 let max=0;
 for(const [l,r] of a){
  max=Math.max(max,nearest(l,b),nearest(r,b));
  for(let j=1;j<b.length;j++){
   const mid=(b[j-1][1]+b[j][0])/2;
   if(mid>l&&mid<r)max=Math.max(max,nearest(mid,b));
  }
 }
 return max;
}
const rect=(x,y,w,h)=>{
 const points=[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]];
 return {points,edges:points.map((p,i)=>[p,points[(i+1)%4]]),box:[x-w/2,y,x+w/2,y+h]};
};
// If a full horizontal height range has no ink (a floating dot), a thin
// vertical stem connects that gap only. Natural gaps between letters at
// the same height are never filled with a horizontal connector.
function lineGaps(groups){
 const ext=merge(groups.map(g=>[g.box[1],g.box[3]])),added=[];
 for(let i=1;i<ext.length;i++){
  const lo=ext[i-1][1],hi=ext[i][0];if(hi-lo<.01)continue;
  const above=groups.filter(g=>Math.abs(g.box[1]-hi)<.01);
  const below=groups.filter(g=>Math.abs(g.box[3]-lo)<.01);
  if(!above.length||!below.length)continue;
  const a=above[0],b=below[0],point=a.points.reduce((p,q)=>q[1]<p[1]?q:p);
  const x=Math.max(b.box[0]+.2,Math.min(b.box[2]-.2,point[0]));
  // Span the blank vertical band at an actual nearby stroke. The separate
  // 3D supports are handled by the mesh connectivity pass.
  added.push(rect(x,lo-.12,.55,hi-lo+.24));
 }
 return added;
}
export function continuousIllusionLayout(buffer,connectDots=true){
 const original=[caps(buffer,1),caps(buffer,4)];
 if(original.some(g=>!g.length))throw Error('Both names need printable text / أدخل اسمين قابلين للطباعة');
 const extra=original.map(g=>connectDots?lineGaps(g):[]);
 const groups=original.map((g,i)=>[...g,...extra[i]]);
 const allY=groups.flatMap(g=>g.flatMap(p=>p.points.map(v=>v[1]))).sort((a,b)=>a-b);
 const lo=Math.max(...groups.map(g=>Math.min(...g.map(p=>p.box[1])))),hi=Math.min(...groups.map(g=>Math.max(...g.map(p=>p.box[3]))));
 const levels=[lo+.0001,hi-.0001];for(let y=lo+.065;y<hi;y+=.13)levels.push(y);
 // Include just either side of every true contour vertex; the active edge
 // intervals change only at these heights.
 for(const y of allY){if(y-.0001>lo)levels.push(y-.0001);if(y+.0001<hi)levels.push(y+.0001);}
 let band=0;
 for(const y of levels){
  const a=scanIntervals(groups[0],y),b=scanIntervals(groups[1],y);
  if(a.length&&b.length)band=Math.max(band,distance(a,b),distance(b,a));
 }
 // 0.55 mm tolerance for edge sampling, boolean precision and support posts.
 const maxBand=(groups[0].reduce((n,g)=>Math.max(n,Math.abs(g.box[0]),Math.abs(g.box[2])),0)+groups[1].reduce((n,g)=>Math.max(n,Math.abs(g.box[0]),Math.abs(g.box[2])),0));
 band=Math.min(maxBand+.65,Math.max(1.2,band+.55));
 const links=extra.map((gs,j)=>gs.map(g=>`if(j==${j})translate([${g.box[0]},${g.box[1]}])square([${g.box[2]-g.box[0]},${g.box[3]-g.box[1]}]);`).join('\n')).join('\n');
 return {band,links};
}

// Orthographic projections of the actual printable triangle mesh, with the
// pedestal clipped out. This works even when WebGL is not available.
export function illusionViewPolygons(buffer,view,minZ){
 const d=new DataView(buffer),n=d.getUint32(80,true),sign=view===0?-1:1,k=Math.SQRT1_2,out=[];
 for(let i=0;i<n;i++){
  const p=Array.from({length:3},(_,j)=>Array.from({length:3},(_,a)=>d.getFloat32(84+50*i+12+12*j+4*a,true)));
  if(p.every(v=>v[2]<minZ))continue;
  const clipped=[];
  for(let j=0;j<3;j++){
   const a=p[j],b=p[(j+1)%3],inside=a[2]>=minZ,next=b[2]>=minZ;
   if(inside)clipped.push(a);
   if(inside!==next){const t=(minZ-a[2])/(b[2]-a[2]);clipped.push(a.map((v,j)=>v+(b[j]-v)*t));}
  }
  if(clipped.length>=3)out.push(clipped.map(([x,y,z])=>[(x+sign*y)*k,z]));
 }
 return out;
}
