// Pair the actual native-shaped Arabic contours, keeping natural joins.
// Give the glyphs printable feet and integrate accents without extra rods.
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
// Choose only the paired silhouette strips needed to reveal both names.
// Unlike a full Cartesian product, this eliminates duplicate strokes.
// Coverage is checked at every contour/strip crossing height; pairs that
// share a low stroke are preferred over floating intersections.
function compactCells(groups,lo,hi,scale=.38){
 const H=hi-lo,pitch=Math.max(.95,H*scale);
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
// Contour-only type treatment for freestanding two-view Arabic lettering.
// Flatten deep descenders, lower separate glyph bodies, and move diacritics
// into direct positive-area contact with their own glyph. No added strokes.
function remapContour(g,fn,split=null){
 const edges=[];
 for(const [a,b] of g.edges){
  if(split!=null&&(a[1]-split)*(b[1]-split)<0){
   const t=(split-a[1])/(b[1]-a[1]),p=[a[0]+(b[0]-a[0])*t,split];
   edges.push([fn(a),fn(p)],[fn(p),fn(b)]);
  }else edges.push([fn(a),fn(b)]);
 }
 const points=edges.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 return {points,edges,box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
}
const areaOf=g=>Math.abs(g.edges.reduce((n,[a,b])=>n+a[0]*b[1]-b[0]*a[1],0)/2);
const shiftContour=(g,x,y)=>remapContour(g,([a,b])=>[a+x,b+y]);
function physicalProfiles(groups){
 const H=Math.max(...groups.map(g=>g.box[3]))-Math.min(...groups.map(g=>g.box[1])),areaMax=Math.max(...groups.map(areaOf));
 const bodies=groups.filter(g=>g.box[3]-g.box[1]>=H*.31||(areaOf(g)>areaMax*.24&&g.box[3]-g.box[1]>=H*.22));
 if(!bodies.length)bodies.push(groups.reduce((a,b)=>areaOf(a)>areaOf(b)?a:b));
 const dots=groups.filter(g=>!bodies.includes(g)),attachments=bodies.map(body=>({body,dots:[]}));
 for(const dot of dots){
  const cx=(dot.box[0]+dot.box[2])/2;
  let best=null;
  for(const entry of attachments){
   const body=entry.body,pair=nearestContour(dot,body),outside=Math.max(body.box[0]-cx,0,cx-body.box[2]);
   const cost=pair.d+outside**2*6+(outside>.01?H*H*.45:0);
   if(!best||cost<best.cost)best={entry,pair,cost};
  }
  // Beneath connected Arabic letters the points belong to their own
  // horizontal span, not to the next letter (e.g. ي beside ر).
  const vertical=g=>scanIntervals([{edges:g.edges.map(([a,b])=>[[a[1],a[0]],[b[1],b[0]]])}],cx);
  const a=vertical(dot),b=vertical(best.entry.body);
  if(a.length&&b.length){
   const bottom=a[0][0],top=a.at(-1)[1],bodyBottom=b[0][0],bodyTop=b.at(-1)[1];
   if(top<bodyBottom+.001)best.pair={a:[cx,top],b:[cx,bodyBottom],d:(bodyBottom-top)**2};
   else if(bottom>bodyTop-.001&&(bottom-bodyTop)**2<best.pair.d+H*H*.02)best.pair={a:[cx,bottom],b:[cx,bodyTop],d:(bottom-bodyTop)**2};
  }
  best.entry.dots.push({dot,pair:best.pair});
 }
 const output=[];
 for(const {body,dots} of attachments){
  const bottom=body.box[1];
  const below=dots.filter(({dot,pair})=>(dot.box[1]+dot.box[3])/2<pair.b[1]-.02);
  // Shorten only the part below the dotted baseline; leave the bowl
  // readable and allow two distinct lower dots to act as integral feet.
  const baseline=below.reduce((v,{pair})=>Math.max(v,pair.b[1]-bottom),0);
  const target=below.reduce((v,{dot,pair})=>{
   const dh=dot.box[3]-dot.box[1],scale=Math.min(1,H*.13/Math.max(.1,dh)),bite=Math.min(H*.040,Math.max(.15,dh*.30));
   return Math.max(v,Math.max(.12,(pair.a[1]-dot.box[1])*scale-bite-.06));
  },0);
  const flat=Math.min(baseline,Math.max(.12,target)),lift=Math.max(0,target-baseline);
  const fy=(x,y)=>lift+(baseline>.0001&&y-bottom<baseline?(y-bottom)*flat/baseline:y-bottom-baseline+flat);
  const core=remapContour(body,([x,y])=>[x,fy(x,y)],bottom+baseline);
  output.push(core);
  for(const {dot,pair} of dots){
   const under=(dot.box[1]+dot.box[3])/2<pair.b[1]-.02;
   const dh=dot.box[3]-dot.box[1],centerY=(dot.box[1]+dot.box[3])/2,s=under?Math.min(1,H*.13/Math.max(.1,dh)):1;
   // Move the actual accent, keeping the shape, to contact its closest
   // original glyph contour. Its overlap is in the same material, not a rod.
   const goal=[pair.b[0],Math.max(0,fy(pair.b[0],pair.b[1]))],vx=pair.b[0]-pair.a[0],vy=pair.b[1]-pair.a[1],length=Math.hypot(vx,vy);
   let nx=length>1e-6?vx/length:0,ny=length>1e-6?vy/length:(under?1:-1);
   const bite=Math.min(H*.040,Math.max(.15,dh*.30));
   const ay= centerY+(pair.a[1]-centerY)*s;
   const tx=goal[0]+nx*bite-pair.a[0],ty=goal[1]+ny*bite-ay;
   let a=remapContour(dot,([x,y])=>[x+tx,centerY+(y-centerY)*s+ty]);
   if(a.box[1]<0)a=shiftContour(a,0,-a.box[1]);
   output.push(a);
  }
 }
 return output;
}
function contourCode(g){
 const key=p=>p.map(v=>Math.round(v*1e6)).join(','),adj=new Map(),points=[],paths=[];
 const ids=new Map(),vertex=p=>{const k=key(p);if(!ids.has(k)){ids.set(k,points.length);points.push(p.map(v=>+v.toFixed(6)));}return ids.get(k);};
 for(const [a,b] of g.edges){const u=vertex(a),v=vertex(b);if(u===v)continue;if(!adj.has(u))adj.set(u,[]);adj.get(u).push(v);}
 // Cap boundary edges from the triangulation are consistently oriented.
 for(const [start,ends] of adj)while(ends.length){
  let i=start,path=[],budget=points.length+3;
  do{path.push(i);i=adj.get(i)?.pop();if(i===undefined)break;}while(i!==start&&budget-->0);
  if(i===start&&path.length>=3)paths.push(path);
 }
 return paths.length?'polygon(points='+JSON.stringify(points)+',paths='+JSON.stringify(paths)+');':'';
}

function transformed(g,x,y,sx,sy){
 const f=p=>[(p[0]-x)*sx,(p[1]-y)*sy];
 return {points:g.points.map(f),edges:g.edges.map(([a,b])=>[f(a),f(b)]),box:[...f(g.box.slice(0,2)),...f(g.box.slice(2,4))]};
}
// Compact Arabic is intentionally typographic rather than an exact full-word
// projection. Whole naturally joined clusters are grounded individually, and
// the two corresponding clusters share one locally sized sculptural cell.
export function groupedIllusionLayout(buffer){
 const raw=[caps(buffer,1),caps(buffer,4)];
 if(raw.some(g=>!g.length))throw Error('Both names need printable text / أدخل اسمين قابلين للطباعة');
 const original=raw.map(physicalProfiles);
 const count=Math.max(1,Math.min(...original.map(g=>naturalGroups(g,40).length)));
 const groups=original.map(g=>naturalGroups(g,count));
 const rows=[],profileCode=[],targets=[[],[]];let center=0,prev=null,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(let i=0;i<count;i++){
  const pair=groups.map(g=>g[i]),heights=pair.map(g=>{g.bottom=Math.min(...g.groups.map(p=>p.box[1]));g.top=Math.max(...g.groups.map(p=>p.box[3]));return g.top-g.bottom;});
  const h=Math.sqrt(heights[0]*heights[1]),width=pair.map(g=>g.r-g.l),meanWidth=Math.sqrt(width[0]*width[1]);
  const profiles=pair.map((g,j)=>{
   const cx=(g.l+g.r)/2,sx=Math.max(.82,Math.min(1.22,meanWidth/width[j])),sy=h/heights[j];
   const shapes=g.groups.map(p=>transformed(p,cx,g.bottom,sx,sy));
   for(const e of shapes)profileCode.push(`if(i==${i}&&j==${j})${contourCode(e)}`);
   return {spec:[g.l-.0001,g.r+.0001,cx,g.bottom,sx,sy],shapes,w:width[j]*sx};
  });
  const widths=profiles.map(p=>p.w);
  if(prev)center+=(Math.max((prev[0]+widths[0])/2,(prev[1]+widths[1])/2)+.43)*Math.SQRT2;
  prev=widths;
  // A long indivisible word uses broader cells: a narrow mask can cut
  // the real diagonal stroke at its root and force unwanted movement.
  const cells=compactCells(profiles.map(p=>p.shapes),0,h,count===1?.68:.38);
  rows.push([center,h,...profiles.map(p=>p.spec),cells]);
  for(let j=0;j<2;j++)targets[j].push(...profiles[j].shapes.map(g=>shiftContour(g,center*Math.SQRT1_2,0)));
  for(const [l,r,b,t] of cells){
   minX=Math.min(minX,center+(l+b)*Math.SQRT1_2);maxX=Math.max(maxX,center+(r+t)*Math.SQRT1_2);
   minY=Math.min(minY,(b-r)*Math.SQRT1_2);maxY=Math.max(maxY,(t-l)*Math.SQRT1_2);
  }
 }
 const dx=(minX+maxX)/2,heightScale=Math.max(...raw.flatMap(g=>g.map(p=>p.box[3])))/Math.max(...rows.map(r=>r[1]));
 for(const r of rows)r[0]-=dx;
 return {rows,profileCode:profileCode.join('\n'),width:maxX-minX+.8,depth:maxY-minY+.8,cy:(minY+maxY)/2,heightScale,targets:targets.map(gs=>gs.map(g=>remapContour(g,([x,y])=>[x-dx*Math.SQRT1_2,y*heightScale])))};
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
