// Work with the real shaped font silhouettes, including holes and detached
// dots. Find a compact diagonal envelope that contains their shared visual
// hull, without splitting or stretching individual Arabic joining clusters.
import {caps,nearest as nearestContour} from './direct-name.js';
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
// Choose only the paired silhouette strips needed to reveal both names.
// Unlike a full Cartesian product, this eliminates duplicate strokes.
// Coverage is checked at every contour/strip crossing height; pairs that
// share a low stroke are preferred over floating intersections.
function compactCells(groups,lo,hi){
 const H=hi-lo,pitch=Math.max(.95,H*.38);
 const strips=groups.map(g=>{
  const a=Math.min(...g.map(p=>p.box[0]))-.04,b=Math.max(...g.map(p=>p.box[2]))+.04;
  const n=Math.max(1,Math.min(40,Math.ceil((b-a)/pitch)));
  return Array.from({length:n},(_,i)=>[a+(b-a)*i/n,a+(b-a)*(i+1)/n]);
 });
 const cuts=[lo,hi];
 for(let j=0;j<2;j++)for(const g of groups[j])for(const [a,b] of g.edges){
  cuts.push(a[1]);if(Math.abs(b[0]-a[0])<1e-8)continue;
  for(const [x] of strips[j]){const t=(x-a[0])/(b[0]-a[0]);if(t>0&&t<1)cuts.push(a[1]+t*(b[1]-a[1]));}
 }
 cuts.sort((a,b)=>a-b);
 const levels=[];
 for(let i=1;i<cuts.length;i++)if(cuts[i]-cuts[i-1]>1e-6&&cuts[i]>lo&&cuts[i-1]<hi)levels.push([Math.max(lo,cuts[i-1]),Math.min(hi,cuts[i])]);
 const N=strips[0].length,M=strips[1].length,cells=Array.from({length:N*M},(_,id)=>({id,i:Math.floor(id/M),j:id%M,req:[],low:Infinity,volume:0}));
 const requirements=[],keys=new Set();
 for(const [a,b] of levels){
  const y=(a+b)/2,active=groups.map((g,j)=>{
   const ints=scanIntervals(g,y);
   return strips[j].map(([l,r])=>ints.reduce((s,[x,z])=>s+Math.max(0,Math.min(r,z)-Math.max(l,x)),0));
  }),A=active[0].map((v,i)=>v>1e-7?i:-1).filter(i=>i>=0),B=active[1].map((v,i)=>v>1e-7?i:-1).filter(i=>i>=0);
  if(!A.length||!B.length)continue;
  for(const i of A)for(const j of B){const c=cells[i*M+j];c.low=Math.min(c.low,a);c.volume+=(b-a)*active[0][i]*active[1][j];}
  for(const [side,one,other] of [[0,A,B],[1,B,A]])for(const i of one){
   const key=side+':'+i+':'+other.join(',');if(keys.has(key))continue;keys.add(key);
   const ids=other.map(j=>side?j*M+i:i*M+j),id=requirements.length;requirements.push(ids);
   for(const c of ids)cells[c].req.push(id);
  }
 }
 const counts=new Uint16Array(requirements.length),selected=[];
 let remaining=requirements.length;
 while(remaining){
  let best=null,bestScore=-1;
  for(const c of cells)if(c.req.length&&!c.chosen){
   const gain=c.req.reduce((n,r)=>n+(counts[r]===0),0);if(!gain)continue;
   const delta=Math.abs((c.i+.5)/N-(c.j+.5)/M);
   // Prefer cells on the long diagonal, and those which already root low.
   const cost=1+3.8*delta+1.5*Math.min(1,(c.low-lo)/H)+.012*c.volume;
   const score=gain/cost;
   if(score>bestScore){best=c;bestScore=score;}
  }
  if(!best)break;
  best.chosen=true;selected.push(best);for(const r of best.req)if(counts[r]++===0)remaining--;
 }
 for(let i=selected.length-1;i>=0;i--){const c=selected[i];if(c.req.every(r=>counts[r]>1)){for(const r of c.req)counts[r]--;selected.splice(i,1);}}
 const pad=Math.max(.035,H*.004);
 return selected.map(({i,j})=>[strips[0][i][0]-pad,strips[0][i][1]+pad,strips[1][j][0]-pad,strips[1][j][1]+pad]);
}

// Find real gaps in the complete shaped text (not Unicode character cuts).
// Detached dots sharing a horizontal span stay with the parent group.
function naturalGroups(groups,n){
 let chunks=merge(groups.map(g=>[g.box[0],g.box[2]]));
 // Tiny inter-glyph gaps are unreliable; maintain clearance for the cut.
 for(let i=chunks.length-1;i>0;i--)if(chunks[i][0]-chunks[i-1][1]<.06){chunks[i-1][1]=chunks[i][1];chunks.splice(i,1);}
 while(chunks.length>n){
  let best=Infinity,index=0;
  for(let i=0;i<chunks.length-1;i++){const w=chunks[i+1][1]-chunks[i][0],gap=chunks[i+1][0]-chunks[i][1],score=w+.5*gap;if(score<best){best=score;index=i;}}
  chunks.splice(index,2,[chunks[index][0],chunks[index+1][1]]);
 }
 return chunks.map(([l,r])=>({l,r,groups:groups.filter(g=>g.box[0]>=l-1e-5&&g.box[2]<=r+1e-5)}));
}
function dotConnections(shapes,H){
 const added=[],large=shapes.filter(g=>(g.box[2]-g.box[0])*(g.box[3]-g.box[1])>H*H*.14);
 if(!large.length)return added;
 for(const dot of shapes)if(!large.includes(dot)){
  let best={d:Infinity};
  for(const body of large){const p=nearestContour(dot,body);if(p.d<best.d)best=p;}
  if(best.d>Math.min(2.2,H*.3)**2||!best.a||best.d<1e-5)continue;
  const [a,b]=[best.a,best.b],angle=Math.atan2(b[1]-a[1],b[0]-a[0]),r=Math.max(.24,Math.min(.34,H*.037)),points=[];
  for(let i=0;i<=8;i++){const t=angle+Math.PI/2+i*Math.PI/8;points.push([a[0]+r*Math.cos(t),a[1]+r*Math.sin(t)]);}
  for(let i=0;i<=8;i++){const t=angle-Math.PI/2+i*Math.PI/8;points.push([b[0]+r*Math.cos(t),b[1]+r*Math.sin(t)]);}
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  added.push({points,edges:points.map((p,i)=>[p,points[(i+1)%points.length]]),box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]});
 }
 return added;
}
function transformed(g,x,y,sx,sy){
 const f=p=>[(p[0]-x)*sx,(p[1]-y)*sy];
 return {points:g.points.map(f),edges:g.edges.map(([a,b])=>[f(a),f(b)]),box:[...f(g.box.slice(0,2)),...f(g.box.slice(2,4))]};
}
// Compact Arabic is intentionally typographic rather than an exact full-word
// projection. Whole naturally joined clusters are grounded individually, and
// the two corresponding clusters share one locally sized sculptural cell.
export function groupedIllusionLayout(buffer,connectDots=true){
 const original=[caps(buffer,1),caps(buffer,4)];
 if(original.some(g=>!g.length))throw Error('Both names need printable text / أدخل اسمين قابلين للطباعة');
 const count=Math.max(1,Math.min(...original.map(g=>naturalGroups(g,40).length)));
 const groups=original.map(g=>naturalGroups(g,count));
 const rows=[],links=[];let center=0,prev=null,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(let i=0;i<count;i++){
  const pair=groups.map(g=>g[i]),heights=pair.map(g=>{g.bottom=Math.min(...g.groups.map(p=>p.box[1]));g.top=Math.max(...g.groups.map(p=>p.box[3]));return g.top-g.bottom;});
  // Geometric mean keeps the small letters small instead of scaling every
  // Arabic glyph to the full word height (as the old letter splitter did).
  const h=Math.sqrt(heights[0]*heights[1]),width=pair.map(g=>g.r-g.l),meanWidth=Math.sqrt(width[0]*width[1]);
  const profiles=pair.map((g,j)=>{
   const cx=(g.l+g.r)/2,sx=Math.max(.82,Math.min(1.22,meanWidth/width[j])),sy=h/heights[j];
   const shapes=g.groups.map(p=>transformed(p,cx,g.bottom,sx,sy)),extra=connectDots?[...lineGaps(shapes),...dotConnections(shapes,h)]:[];
   for(const e of extra)links.push(`if(i==${i}&&j==${j})polygon(points=${JSON.stringify(e.points)});`);
   return {spec:[g.l-.0001,g.r+.0001,cx,g.bottom,sx,sy],shapes:[...shapes,...extra],w:width[j]*sx};
  });
  const widths=profiles.map(p=>p.w);
  if(prev)center+=(Math.max((prev[0]+widths[0])/2,(prev[1]+widths[1])/2)+.43)*Math.SQRT2;
  prev=widths;
  const cells=compactCells(profiles.map(p=>p.shapes),0,h);
  rows.push([center,h,...profiles.map(p=>p.spec),cells]);
  for(const [l,r,b,t] of cells){
   minX=Math.min(minX,center+(l+b)*Math.SQRT1_2);maxX=Math.max(maxX,center+(r+t)*Math.SQRT1_2);
   minY=Math.min(minY,(b-r)*Math.SQRT1_2);maxY=Math.max(maxY,(t-l)*Math.SQRT1_2);
  }
 }
 for(const r of rows)r[0]-=(minX+maxX)/2;
 // The actual selected strip footprint—not the full hypothetical product—
 // controls the dimensions of the pedestal.
 return {rows,links:links.join('\n'),width:maxX-minX+.8,depth:maxY-minY+.8,cy:(minY+maxY)/2,heightScale:Math.max(...original.flatMap(g=>g.map(p=>p.box[3])))/Math.max(...rows.map(r=>r[1]))};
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
