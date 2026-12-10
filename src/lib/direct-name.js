// Connect disjoint Arabic glyph outlines to each other or the actual initial.
// We probe the *real* font geometry from OpenSCAD, not estimated text bounds.
// The links are narrow rear strokes in the name's own material, never a plate.
const epsilon=1e-5;
const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const key=p=>p.map(x=>Math.round(x*100000)).join(',');
const bounds=ps=>ps.reduce((b,p)=>[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity]);
export function caps(buffer,z){
 const d=new DataView(buffer),n=d.getUint32(80,true),vertices=[],ids=new Map(),parents=[],triangles=[];
 function vertex(p){const k=key(p);if(!ids.has(k)){ids.set(k,vertices.length);parents.push(vertices.length);vertices.push(p);}return ids.get(k);}
 function root(i){while(i!==parents[i]){parents[i]=parents[parents[i]];i=parents[i];}return i;}
 for(let i=0;i<n;i++){
  const p=Array.from({length:3},(_,j)=>Array.from({length:3},(_,k)=>d.getFloat32(84+i*50+12+j*12+k*4,true)));
  if(!p.every(v=>Math.abs(v[2]-z)<epsilon))continue;
  const a=p.map(v=>vertex(v.slice(0,2)));parents[root(a[1])]=root(a[0]);parents[root(a[2])]=root(a[0]);triangles.push(a);
 }
 const clusters=new Map();
 for(const t of triangles){
  const r=root(t[0]);if(!clusters.has(r))clusters.set(r,new Map());const edges=clusters.get(r);
  for(let j=0;j<3;j++){const x=t[j],y=t[(j+1)%3],k=Math.min(x,y)+','+Math.max(x,y);if(edges.has(k))edges.delete(k);else edges.set(k,[x,y]);}
 }
 return [...clusters.values()].map(edges=>{
  const points=[...new Set([...edges.values()].flat())].map(i=>vertices[i]);
  return {points,edges:[...edges.values()].map(e=>e.map(i=>vertices[i])),box:bounds(points)};
 });
}
export function contains(p,g){
 const [x,y]=p,[l,b,r,t]=g.box;if(x<l||x>r||y<b||y>t)return false;
 let inside=false;
 for(const [a,c] of g.edges){
  if((a[1]>y)!==(c[1]>y)&&x<(c[0]-a[0])*(y-a[1])/(c[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
function projection(p,a,b){
 const x=b[0]-a[0],y=b[1]-a[1],s=x*x+y*y;
 const t=s?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/s)):0;
 return [a[0]+t*x,a[1]+t*y];
}
function edgeDistance(p,g){
 let d=Infinity;for(const [a,b] of g.edges)d=Math.min(d,sq(p,projection(p,a,b)));return d;
}
export function overlap(a,b){
 if(a.box[2]<b.box[0]||b.box[2]<a.box[0]||a.box[3]<b.box[1]||b.box[3]<a.box[1])return false;
 // Require a positive-area bite, not mere contact along an edge.
 return a.points.some(p=>contains(p,b)&&edgeDistance(p,b)>.09)||b.points.some(p=>contains(p,a)&&edgeDistance(p,a)>.09);
}
export function nearest(a,b){
 let best={d:Infinity,a:null,b:null};
 for(const p of a.points)for(const [x,y] of b.edges){
  const q=projection(p,x,y),d=sq(p,q);if(d<best.d)best={d,a:p,b:q};
 }
 for(const p of b.points)for(const [x,y] of a.edges){
  const q=projection(p,x,y),d=sq(p,q);if(d<best.d)best={d,a:q,b:p};
 }
 return best;
}
export function translate(g,s){
 const move=p=>[p[0]+s[0],p[1]+s[1]];
 return {points:g.points.map(move),edges:g.edges.map(e=>e.map(move)),box:[g.box[0]+s[0],g.box[1]+s[1],g.box[2]+s[0],g.box[3]+s[1]]};
}
function bestPair(a,b){
 let best={d:Infinity};
 for(const x of a)for(const y of b){const p=nearest(x,y);if(p.d<best.d)best=p;}
 return best;
}
const point=p=>'['+p.map(x=>Number(x.toFixed(5))).join(',')+']';
export function directNameLayout(buffer){
 const core=caps(buffer,1),original=caps(buffer,4);
 if(!core.length||!original.length)return {shift:[0,0],links:''};
 let glyphs=original,shift=[0,0];
 // If the user moves the whole name off the letter, move it the shortest
 // distance back into the letter (rather than adding a long backing bar).
 if(!glyphs.some(g=>core.some(c=>overlap(g,c)))){
  const pair=bestPair(glyphs,core),distance=Math.sqrt(pair.d);
  if(distance>1.4){
   const scale=(distance+.85)/distance;
   shift=[(pair.b[0]-pair.a[0])*scale,(pair.b[1]-pair.a[1])*scale];
   glyphs=glyphs.map(g=>translate(g,shift));
  }
 }
 // Each glyph already biting into the actual initial is attached. Connect
 // only the remaining islands by shortest printable rounded links.
 const attached=[...core],pending=[],links=[];
 for(const g of glyphs)(core.some(c=>overlap(g,c))?attached:pending).push(g);
 while(pending.length){
  let best={d:Infinity},selected=-1;
  for(let i=0;i<pending.length;i++){
   const candidate=bestPair([pending[i]],attached);
   if(candidate.d<best.d){best=candidate;selected=i;}
  }
  if(selected<0)break;
  links.push('hull(){translate('+point(best.a)+')circle(r=.65,$fn=24);translate('+point(best.b)+')circle(r=.65,$fn=24);}');
  attached.push(pending.splice(selected,1)[0]);
 }
 return {shift,links:links.join('\n')};
}

// Manifold works in higher precision than binary STL. Two distinct vertices
// can round to the same float32 coordinate during export, producing collapsed
// zero-area faces. Drop only those faces with exactly coincident vertices.
export function removeCollapsedFaces(buffer){
 const d=new DataView(buffer),bytes=new Uint8Array(buffer),n=d.getUint32(80,true),valid=[];
 const same=(a,b)=>[0,4,8].every(i=>d.getFloat32(a+i,true)===d.getFloat32(b+i,true));
 for(let i=0;i<n;i++){const p=84+i*50+12;if(!same(p,p+12)&&!same(p,p+24)&&!same(p+12,p+24))valid.push(i);}
 if(valid.length===n)return buffer;
 const out=new Uint8Array(84+valid.length*50);out.set(bytes.subarray(0,84));new DataView(out.buffer).setUint32(80,valid.length,true);
 valid.forEach((i,j)=>out.set(bytes.subarray(84+i*50,134+i*50),84+j*50));
 return out.buffer;
}

// Full contour containment for the public monogram. Do not bridge, clip or
// independently move glyphs. The name, dots and hamzas transform as one shape.
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function edgesCross(a,b,c,d){
 if(Math.max(a[0],b[0])+epsilon<Math.min(c[0],d[0])||Math.max(c[0],d[0])+epsilon<Math.min(a[0],b[0])||Math.max(a[1],b[1])+epsilon<Math.min(c[1],d[1])||Math.max(c[1],d[1])+epsilon<Math.min(a[1],b[1]))return false;
 const x=orient(a,b,c),y=orient(a,b,d),z=orient(c,d,a),w=orient(c,d,b);
 return ((x<=epsilon&&y>=-epsilon)||(y<=epsilon&&x>=-epsilon))&&((z<=epsilon&&w>=-epsilon)||(w<=epsilon&&z>=-epsilon));
}
export function smartNameFit(core,glyphs,{margin=.35}={}){
 if(!glyphs.length)return {shift:[0,0],scale:1,links:''};
 if(!core.length)throw Error('No supporting initial for Arabic name');
 const box=bounds(core.flatMap(c=>c.points)),nb=bounds(glyphs.flatMap(g=>g.points)),origin=[(nb[0]+nb[2])/2,(nb[1]+nb[3])/2];
 const points=glyphs.flatMap(g=>g.points),relative=points.map(p=>[p[0]-origin[0],p[1]-origin[1]]);
 const allEdges=core.flatMap(c=>c.edges),inside=p=>core.some(c=>contains(p,c)),clear=p=>inside(p)&&allEdges.every(([a,b])=>sq(p,projection(p,a,b))>=margin*margin);
 const step=Math.max(.35,Math.max(box[2]-box[0],box[3]-box[1])/100);
 const nx=Math.ceil((box[2]-box[0])/step)+1,ny=Math.ceil((box[3]-box[1])/step)+1,grid=new Uint8Array(nx*ny);
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)grid[y*nx+x]=clear([box[0]+x*step,box[1]+y*step])?1:0;
 // A cheap raster prefilter, followed by an exact contour/hole check.
 const approx=p=>{const x=Math.round((p[0]-box[0])/step),y=Math.round((p[1]-box[1])/step);return x>=0&&x<nx&&y>=0&&y<ny&&grid[y*nx+x];};
 const probes=relative.filter((_,i)=>i%Math.max(1,Math.floor(relative.length/24))===0);
 const candidates=[origin];
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)if(grid[y*nx+x])candidates.push([box[0]+x*step,box[1]+y*step]);
 candidates.sort((a,b)=>sq(a,origin)-sq(b,origin));
 function valid(center,scale){
  const shift=[center[0]-origin[0]*scale,center[1]-origin[1]*scale],transform=p=>[p[0]*scale+shift[0],p[1]*scale+shift[1]];
  if(!points.every(p=>clear(transform(p))))return null;
  for(const g of glyphs){
   const moved={points:g.points.map(transform),edges:g.edges.map(e=>e.map(transform)),box:bounds(g.points.map(transform))};
   // A name may not cross an outer edge or a hole in the initial.
   for(const [a,b] of moved.edges)for(const [c,d] of allEdges){
    if(edgesCross(a,b,c,d))return null;
    if(sq(c,projection(c,a,b))<margin*margin||sq(d,projection(d,a,b))<margin*margin)return null;
   }
   // A fully enclosed hole must also be rejected, even without edge crossings.
   if(core.some(c=>c.points.some(p=>contains(p,moved))))return null;
  }
  return {shift,scale,links:''};
 }
 const maxScale=Math.min(1,(box[2]-box[0]-2*margin)/Math.max(.001,nb[2]-nb[0]),(box[3]-box[1]-2*margin)/Math.max(.001,nb[3]-nb[1]));
 if(maxScale<=0)throw Error('Initial too thin for supported name');
 function search(scale){
  for(const center of candidates){
   if(!probes.every(p=>approx([center[0]+p[0]*scale,center[1]+p[1]*scale])))continue;
   const fit=valid(center,scale);if(fit)return fit;
  }
  return null;
 }
 // Try the user's exact requested position/size first.
 const exact=valid(origin,1);if(exact)return exact;
 let previous=maxScale;
 for(let scale=maxScale;scale>=.012;scale*=.90){
  const fit=search(scale);
  if(fit){
   let best=fit,lo=scale,hi=previous;
   for(let i=0;i<5;i++){const mid=(lo+hi)/2,refined=search(mid);if(refined){best=refined;lo=mid;}else hi=mid;}
   return best;
  }
  previous=scale;
 }
 throw Error('Name cannot fit within this initial. Increase the letter size or choose a thicker font.');
}
export function supportedNameLayout(buffer,smart=true,requestedTilt=0){
 if(!smart)return {shift:[0,0],scale:1,angle:0,links:''};
 return adaptiveNameFit(caps(buffer,1),caps(buffer,4),{requestedTilt});
}

// Convert the exact cap contour into OpenSCAD polygon paths, retaining holes.
// A component with ambiguous touching loops is left rigid (no independent edit).
function contourPolygon(g){
 const points=[],index=new Map(),edges=[],adj=new Map();
 const id=p=>{const k=key(p);if(!index.has(k)){index.set(k,points.length);points.push(p);}return index.get(k);};
 for(const [a,b] of g.edges){const i=id(a),j=id(b);if(i===j)continue;const e=edges.length;edges.push([i,j]);for(const v of [i,j]){if(!adj.has(v))adj.set(v,[]);adj.get(v).push(e);}}
 if([...adj.values()].some(a=>a.length!==2))return null;
 const used=new Set(),paths=[];
 for(let i=0;i<edges.length;i++){
  if(used.has(i))continue;
  const start=edges[i][0],path=[start];let current=edges[i][1],edge=i;used.add(i);
  while(current!==start){
   path.push(current);const next=adj.get(current).find(e=>e!==edge&&!used.has(e));if(next===undefined)return null;
   used.add(next);const [a,b]=edges[next];current=a===current?b:a;edge=next;if(path.length>edges.length)return null;
  }
  if(path.length<3)return null;paths.push(path);
 }
 const area=path=>path.reduce((s,i,k)=>{const a=points[i],b=points[path[(k+1)%path.length]];return s+a[0]*b[1]-b[0]*a[1];},0);
 paths.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
 paths.forEach((p,i)=>{if((area(p)>0)!==(i===0))p.reverse();});
 return {points,paths};
}
const centerOf=g=>[(g.box[0]+g.box[2])/2,(g.box[1]+g.box[3])/2];
const boxWidth=g=>g.box[2]-g.box[0],boxHeight=g=>g.box[3]-g.box[1];
const transformShape=(g,fn)=>{const points=g.points.map(fn);return {points,box:bounds(points),edges:g.edges.map(e=>e.map(fn))};};
// Only isolated small marks above/below a larger, nearby glyph are movable.
// Connected letters, strokes and small full-height letters stay in the word.
function movableMarks(glyphs){
 const tallest=Math.max(...glyphs.map(boxHeight)),groups=new Map(),marks=new Set();
 for(let i=0;i<glyphs.length;i++){
  const g=glyphs[i],c=centerOf(g);
  if(boxHeight(g)>tallest*.38||boxWidth(g)>tallest*.58||!contourPolygon(g))continue;
  let best=null;
  for(let j=0;j<glyphs.length;j++){
   if(i===j)continue;const a=glyphs[j],h=boxHeight(a);if(h<tallest*.52||h<boxHeight(g)*1.65)continue;
   const dx=Math.max(a.box[0]-c[0],c[0]-a.box[2],0),side=g.box[3]<=a.box[1]+h*.13?-1:g.box[1]>=a.box[3]-h*.13?1:0;
   if(!side||dx>h*.18)continue;
   const gap=side<0?Math.abs(g.box[3]-a.box[1]):Math.abs(g.box[1]-a.box[3]);
   if(gap>h*.42)continue;
   const score=dx*2+gap+Math.abs(c[0]-centerOf(a)[0])*.04;
   if(!best||score<best.score)best={j,side,score,h};
  }
  if(best){const k=best.j+':'+best.side;if(!groups.has(k))groups.set(k,{anchor:best.j,side:best.side,height:best.h,ids:[]});groups.get(k).ids.push(i);marks.add(i);}
 }
 return {groups:[...groups.values()],body:glyphs.map((_,i)=>i).filter(i=>!marks.has(i))};
}
export function adaptiveNameFit(core,glyphs,{margin=.35,requestedTilt=0}={}){
 if(!glyphs.length||!core.length)return smartNameFit(core,glyphs,{margin});
 const box=bounds(core.flatMap(c=>c.points)),nb=bounds(glyphs.flatMap(g=>g.points));
 const origin=[(nb[0]+nb[2])/2,(nb[1]+nb[3])/2],mid=[(box[0]+box[2])/2,(box[1]+box[3])/2];
 const width=box[2]-box[0],height=box[3]-box[1];
 // Automatic name sizing is based on the actual initial's width in mm,
 // not on a fixed multiplier of the user's font size.
 const rawWidth=Math.max(.01,nb[2]-nb[0]),rawHeight=Math.max(.01,nb[3]-nb[1]);
 const minFraction=.50,maxFraction=.75;
 const sizeQuality=w=>{const f=w/width;return (f>=minFraction?2:0)+f;};
 const withinLimit=w=>w<=width*maxFraction+1e-6;
 const startScale=Math.min(width/rawWidth*1.05,height/rawHeight*1.40);
 const target=[box[0]+width*.48,box[1]+height*.57];
 const allEdges=core.flatMap(c=>c.edges),clear=p=>core.some(c=>contains(p,c))&&allEdges.every(([a,b])=>sq(p,projection(p,a,b))>=margin*margin);
 const exact=g=>{
  if(!g.points.every(clear))return false;
  for(const [a,b] of g.edges)for(const [c,d] of allEdges){
   if(edgesCross(a,b,c,d)||sq(c,projection(c,a,b))<margin*margin||sq(d,projection(d,a,b))<margin*margin)return false;
  }
  return !core.some(c=>c.points.some(p=>contains(p,g)));
 };
 const overlapShapes=(a,b)=>{
  if(a.box[2]<b.box[0]||b.box[2]<a.box[0]||a.box[3]<b.box[1]||b.box[3]<a.box[1])return false;
  return a.points.some(p=>contains(p,b))||b.points.some(p=>contains(p,a))||a.edges.some(([p,q])=>b.edges.some(([r,s])=>edgesCross(p,q,r,s)));
 };
 const step=Math.max(.32,Math.max(box[2]-box[0],box[3]-box[1])/110),nx=Math.ceil((box[2]-box[0])/step)+1,ny=Math.ceil((box[3]-box[1])/step)+1;
 const grid=new Uint8Array(nx*ny);
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)grid[y*nx+x]=core.some(c=>contains([box[0]+x*step,box[1]+y*step],c))?1:0;
 // Precompute the same one-cell tolerance once; millions of probes then need
 // only one lookup. Exact contour checks still decide every accepted fit.
 const padded=new Uint8Array(grid.length);
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)if(grid[y*nx+x])
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)
   if(x+dx>=0&&x+dx<nx&&y+dy>=0&&y+dy<ny)padded[(y+dy)*nx+x+dx]=1;
 const approxXY=(px,py)=>{const x=Math.round((px-box[0])/step),y=Math.round((py-box[1])/step);return x>=0&&x<nx&&y>=0&&y<ny&&padded[y*nx+x];};
 const approx=p=>approxXY(p[0],p[1]);
 const candidates=[origin,target];
 // A word's center may itself be in a counter/space between strokes.
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)candidates.push([box[0]+x*step,box[1]+y*step]);
 candidates.sort((a,b)=>sq(a,target)-sq(b,target));
 const span=Math.max(box[2]-box[0],box[3]-box[1],1),{groups,body}=movableMarks(glyphs);
 const polygons=glyphs.map(contourPolygon),canEdit=polygons.every(Boolean),editable=groups.length>0&&canEdit;
 const rigidIds=glyphs.map((_,i)=>i),bodyIds=editable?body:rigidIds;
 const markExtra=editable?2*Math.max(...groups.map(g=>g.height))*.30:0;
 const angles=[requestedTilt,12,18,6,0,-6,-12,-18,24,-24,30,-30,36,-36,42,-42].filter((v,i,a)=>a.indexOf(v)===i);
 const variants=angles.flatMap(angle=>[1,.90,.82].map(ratio=>{
  const delta=angle-requestedTilt,rad=delta*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
  const rot=p=>[cos*p[0]-sin*p[1],sin*p[0]+cos*p[1]];
  // A modest vertical optical compression is a fallback, never clipping or reordering glyphs.
  const linear=p=>rot([p[0],p[1]*ratio]);
  const local=glyphs.map(g=>transformShape(g,p=>linear([p[0]-origin[0],p[1]-origin[1]])));
  const localBox=bounds(local.flatMap(g=>g.points));
  const sampled=bodyIds.flatMap(i=>{const a=local[i].points;return a.filter((_,j)=>j%Math.max(1,Math.floor(a.length/14))===0);});
  const bodyBox=bounds(bodyIds.flatMap(i=>local[i].points));
  return {angle,delta,ratio,rot,linear,local,localBox,bodyBox,sampled};
 }));
 // Keep recognizable glyph spacing. Move detached marks as groups (e.g. the
 // two dots of ya), on the same side of their original parent, by small amounts.
 function tryMarks(moved,variant,scale,baseShifts=null){
  const shifts=baseShifts?baseShifts.map(p=>[...p]):glyphs.map(()=>[0,0]),placed=bodyIds.map(i=>moved[i]);
  if(!editable)return {shifts,moved,penalty:0};
  let penalty=0;
  for(const group of groups){
   const ids=group.ids,h=group.height*scale,options=[[0,0]];
   for(const dx of [-.22,-.14,-.07,0,.07,.14,.22])for(const dy of [-.18,-.09,0,.09,.18]){
    if(!dx&&!dy)continue;
    options.push(variant.rot([dx*h,dy*h]));
   }
   options.sort((a,b)=>sq(a,[0,0])-sq(b,[0,0]));
   let found=false;
   for(const offset of options){
    const next=ids.map(i=>translate(moved[i],offset));
    if(!next.every(g=>g.points.every(approx)&&exact(g)&&!placed.some(a=>overlapShapes(a,g))))continue;
    // Stay on the original side, without moving across the parent or another letter.
    const rad=-variant.angle*Math.PI/180,vertical=p=>Math.sin(rad)*p[0]+Math.cos(rad)*p[1];
    const anchor=centerOf(moved[group.anchor]),mark=next.map(centerOf).reduce((a,p)=>[a[0]+p[0]/ids.length,a[1]+p[1]/ids.length],[0,0]);
    if(group.side*(vertical(mark)-vertical(anchor))<=0)continue;
    ids.forEach((i,k)=>{moved[i]=next[k];shifts[i]=[shifts[i][0]+offset[0],shifts[i][1]+offset[1]];placed.push(next[k]);});
    penalty+=Math.hypot(...offset)/Math.max(h,.01);found=true;break;
   }
   if(!found)return null;
  }
  return {shifts,moved,penalty};
 }
 function search(scale){
  let best=null,central=null;
  for(const variant of variants){
   const anglePenalty=Math.max(0,Math.abs(variant.angle)-20)*.0015+(1-variant.ratio)*.25;
   const b=variant.localBox;
   if((b[2]-b[0])*scale>width-2*margin||(b[3]-b[1])*scale>height-2*margin)continue;
   if((variant.bodyBox[2]-variant.bodyBox[0])*scale>width*maxFraction+1e-6)continue;
   const upperWidth=Math.min(width*maxFraction,((b[2]-b[0])+markExtra)*scale);
   const upperSizeQuality=sizeQuality(upperWidth);
   for(const center of candidates){
    const vertical=(center[1]-box[1])/height,horizontal=(center[0]-box[0])/width;
    const isCentral=vertical>=.24&&vertical<=.76;
    const centerPenalty=Math.abs(vertical-.57)*.80+Math.abs(horizontal-.48)*.18;
    const edgePenalty=(vertical<.18||vertical>.82?.12:0);
    const baseScore=centerPenalty+edgePenalty+anglePenalty;
    // The score alone is not comparable across different compression ratios.
    // Prune only if even the optimistic quality cannot beat either candidate.
    const upperQuality=upperSizeQuality-baseScore*.45;
    if(best&&upperQuality<=best.quality&&(!isCentral||central&&upperQuality<=central.quality))continue;
    if(center[0]+b[0]*scale<box[0]-step||center[0]+b[2]*scale>box[2]+step||center[1]+b[1]*scale<box[1]-step||center[1]+b[3]*scale>box[3]+step)continue;
    const move=p=>[center[0]+p[0]*scale,center[1]+p[1]*scale];
    if(!variant.sampled.every(p=>approx(move(p))))continue;
    const moved=variant.local.map(g=>transformShape(g,move));
    if(!bodyIds.every(i=>exact(moved[i])))continue;
    const adjusted=tryMarks(moved,variant,scale);if(!adjusted)continue;
    const score=baseScore+adjusted.penalty*.018;
    const originalRot=variant.linear(origin),shift=[center[0]-originalRot[0]*scale,center[1]-originalRot[1]*scale];
    const actualBox=bounds(adjusted.moved.flatMap(g=>g.points)),wordWidth=actualBox[2]-actualBox[0],wordHeight=actualBox[3]-actualBox[1];
    const candidate={score,shift,scale,ratio:variant.ratio,angle:variant.delta,actualAngle:variant.angle,markShifts:adjusted.shifts,center,wordWidth,wordHeight,links:''};
    if(!withinLimit(wordWidth))continue;
    const quality=sizeQuality(wordWidth)-score*.45;
    candidate.quality=quality;
    if(!best||quality>best.quality)best=candidate;
    if(isCentral&&(!central||quality>central.quality))central=candidate;
   }
  }
  return {best,central};
 }
 // Explore larger sizes first, then moderate reductions. Prefer an upper-middle
 // composition when it retains at least 82% of the best readable scale.
 let best=null,central=null,largest=0;
 const maxRigidWidth=Math.max(...variants.map(v=>v.localBox[2]-v.localBox[0]+markExtra));
 for(let scale=startScale;scale>=startScale*.025;scale*=.91){
  if(best&&maxRigidWidth*scale<best.wordWidth*.82)break;
  if(largest&&scale<largest*.70&&best.wordWidth>=width*minFraction)break;
  if(largest&&scale<largest*.55)break;
  const found=search(scale);
  if(found.best){if(!largest)largest=scale;if(!best||found.best.quality>best.quality)best=found.best;}
  if(found.central&&(!central||found.central.quality>central.quality))central=found.central;
 }
 if(central&&best&&central.wordWidth>=best.wordWidth*.82&&
    (best.wordWidth<width*minFraction||central.wordWidth>=width*minFraction))best=central;
 if(!best){
  const limit=Math.min(1,width*maxFraction/rawWidth);
  const reduced=glyphs.map(g=>transformShape(g,p=>p.map(v=>v*limit)));
  const old=smartNameFit(core,reduced,{margin});
  return {...old,scale:old.scale*limit,angle:0,ratio:1,wordWidth:rawWidth*limit*old.scale,wordHeight:rawHeight*limit*old.scale,initialWidth:width};
 }
 // An Arabic word is not necessarily one rigid silhouette: ا د ر و and
 // other disconnected segments can be raised/lowered a little, without
 // separating joined letters or changing their order. Treat the dots and
 // hamza as part of their original segment. Try this only when a rigid
 // fit leaves the word noticeably small. Exact contour containment remains
 // mandatory for every component; never extend the English initial.
 if(canEdit&&bodyIds.length>1&&best.wordWidth<width*.65){
  const rigid=best;
  const goal=width*.72;
  const bodyGroups=new Map(bodyIds.map(i=>[i,groups.filter(g=>g.anchor===i).flatMap(g=>g.ids)]));
  // Candidates cover the middle and upper-middle strokes. Rank centrally,
  // without locking to a particular English character or a corner.
  const positions=candidates.filter(p=>p[0]>=box[0]+width*.15&&p[0]<=box[0]+width*.85&&p[1]>=box[1]+height*.28&&p[1]<=box[1]+height*.73)
   .filter((p,i)=>i%3===0);
  const flexAngles=[12,18,24,6,0,-6,-12,-18,30,-30];
  const flexVariants=flexAngles.flatMap(angle=>[1,.90,.82,.74].map(ratio=>{
   const delta=angle-requestedTilt,rad=delta*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
   const rot=p=>[cos*p[0]-sin*p[1],sin*p[0]+cos*p[1]],linear=p=>rot([p[0],p[1]*ratio]);
   const local=glyphs.map(g=>transformShape(g,p=>linear([p[0]-origin[0],p[1]-origin[1]])));
   const samples=local.map(g=>g.points.filter((_,i)=>i%Math.max(1,Math.floor(g.points.length/18))===0));
   return {angle,delta,ratio,rot,linear,local,samples};
  }));
  // Search from the desired size down, not up from the smallest valid text.
  let flexible=null,successfulScale=0;
  const start=Math.min(startScale,Math.max(rigid.scale*1.12,goal/rawWidth*1.30));
  const minScale=Math.max(startScale*.025,rigid.scale*.82);
  for(let scale=start;scale>=minScale;scale*=.93){
   if(successfulScale&&scale<successfulScale*.87)break;
   // Large strokes constrain placement first. The order does not depend on
   // the candidate center, scale or angle.
   const order=[...bodyIds].sort((a,b)=>boxWidth(glyphs[b])*boxHeight(glyphs[b])-boxWidth(glyphs[a])*boxHeight(glyphs[a]));
   for(const variant of flexVariants){
    const maxLift=rawHeight*scale*.28;
    const offsets=[0,.28,-.28,.55,-.55,.80,-.80,1,-1].map(v=>variant.rot([0,v*maxLift]));
    const samples=variant.samples.map(ps=>ps.map(p=>[p[0]*scale,p[1]*scale]));
    for(const center of positions){
     // Reject impossible centers before allocating thousands of contour points.
     // Preserve offset ordering so the exact fitting behavior is unchanged.
     const viable=new Map();let possible=true;
     for(const i of order){
      const allowed=offsets.filter(off=>samples[i].every(p=>approxXY(center[0]+p[0]+off[0],center[1]+p[1]+off[1])));
      if(!allowed.length){possible=false;break;}
      viable.set(i,allowed);
     }
     if(!possible)continue;
     const move=p=>[center[0]+p[0]*scale,center[1]+p[1]*scale];
     const shifts=glyphs.map(()=>[0,0]),moved=variant.local.map(g=>transformShape(g,move)),placed=[];
     let penalty=0,valid=true;
     for(const i of order){
      const markIds=bodyGroups.get(i)||[];let found=false;
      for(const off of viable.get(i)){
       const shape=translate(moved[i],off);
       if(!exact(shape)||placed.some(a=>overlapShapes(a,shape)))continue;
       moved[i]=shape;shifts[i]=off;placed.push(shape);
       // Maintain all mark positions relative to their parent before local fitting.
       for(const k of markIds){moved[k]=translate(moved[k],off);shifts[k]=off;}
       penalty+=Math.hypot(...off)/Math.max(rawHeight*scale,.01);found=true;break;
      }
      if(!found){valid=false;break;}
     }
     if(!valid)continue;
     const adjusted=tryMarks(moved,variant,scale,shifts);if(!adjusted)continue;
     const actualBox=bounds(adjusted.moved.flatMap(g=>g.points)),wordWidth=actualBox[2]-actualBox[0],wordHeight=actualBox[3]-actualBox[1];
     const cy=(actualBox[1]+actualBox[3])/2,relativeY=(cy-box[1])/height;
     if(relativeY<.25||relativeY>.76||!withinLimit(wordWidth)||wordWidth<rigid.wordWidth*1.04)continue;
     const normalizedPenalty=penalty/Math.max(1,bodyIds.length);
     // Reward readable width and height, not just a numerical scale factor.
     const quality=sizeQuality(wordWidth)+wordHeight/height*.20-Math.abs(relativeY-.56)*.35-(1-variant.ratio)*.13-normalizedPenalty*.12-adjusted.penalty*.012-Math.max(0,Math.abs(variant.angle)-25)*.001;
     if(flexible&&quality<=flexible.flexQuality)continue;
     const p=variant.linear(origin),shift=[center[0]-p[0]*scale,center[1]-p[1]*scale];
     flexible={shift,scale,ratio:variant.ratio,angle:variant.delta,actualAngle:variant.angle,center,wordWidth,wordHeight,markShifts:adjusted.shifts,links:'',flexQuality:quality};
     successfulScale=successfulScale||scale;
    }
   }
  }
  if(flexible)best=flexible;
 }
 // Use the original text path unless marks really moved. When they do, reuse
 // the exact probed polygon outlines, including holes, for every color export.
 const changed=best.markShifts.some(p=>Math.hypot(...p)>1e-6);
 if(changed){
  const rad=best.angle*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
  best.geometry=glyphs.map((g,i)=>{
   const poly=polygons[i],off=best.markShifts[i];
   const points=poly.points.map(([x,y])=>[(cos*x-sin*y*best.ratio)*best.scale+best.shift[0]+off[0],(sin*x+cos*y*best.ratio)*best.scale+best.shift[1]+off[1]]);
   return 'polygon(points=['+points.map(point).join(',')+'],paths='+JSON.stringify(poly.paths)+');';
  }).join('\n');
 }
 return {...best,initialWidth:width};
}


// Decorative monograms allow the face to cross counters in the initial.
// The background material follows the actual name silhouette all the way
// down to the bed; only small rounded joins connect detached contours.
export function decorMonogramLayout(core,glyphs,{smart=true,requestedTilt=0,fraction=.72,outline=1.1,decor='None',count=2,decorSize=12,position='Auto'}={}){
 if(!core.length)throw Error('No initial geometry');
 const b=bounds(core.flatMap(g=>g.points)),w=b[2]-b[0],h=b[3]-b[1],cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
 const inside=p=>core.some(g=>contains(p,g));
 const distance=(a,c)=>{
  if(a.box[2]>=c.box[0]&&c.box[2]>=a.box[0]&&a.box[3]>=c.box[1]&&c.box[3]>=a.box[1]&&
   (a.points.some(p=>contains(p,c))||c.points.some(p=>contains(p,a))||a.edges.some(([p,q])=>c.edges.some(([x,y])=>edgesCross(p,q,x,y)))))return {d:0};
  return nearest(a,c);
 };
 let layout={shift:[0,0],scale:1,angle:0,ratio:1,links:'',decorGeometry:'',initialWidth:w,wordWidth:0};
 let placed=glyphs;
 if(glyphs.length){
  const n=bounds(glyphs.flatMap(g=>g.points)),origin=[(n[0]+n[2])/2,(n[1]+n[3])/2];
  const clamp=(v,a,c)=>Math.max(a,Math.min(c,v));
  if(smart){
   // A short bounded search ranks large readable compositions by how
   // naturally the silhouette attaches to solid strokes of the initial.
   const step=Math.max(.6,Math.max(w,h)/75),nx=Math.ceil(w/step)+1,ny=Math.ceil(h/step)+1;
   const grid=new Float32Array(nx*ny);
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const p=[b[0]+x*step,b[1]+y*step];grid[y*nx+x]=inside(p)?0:Math.sqrt(Math.min(...core.map(g=>edgeDistance(p,g))));}
   const approx=p=>{const x=Math.round((p[0]-b[0])/step),y=Math.round((p[1]-b[1])/step);return x>=0&&x<nx&&y>=0&&y<ny?grid[y*nx+x]:Math.hypot(p[0]-clamp(p[0],b[0],b[2]),p[1]-clamp(p[1],b[1],b[3]))+step;};
   let best=null;
   for(const f of [...new Set([clamp(fraction,.50,.75),.75,.65,.55,.50])]){
    for(const angle of [0,8,-8,15,-15,23,-23]){
     const rad=(angle-requestedTilt)*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),rot=p=>[c*p[0]-s*p[1],s*p[0]+c*p[1]];
     const local=glyphs.map(g=>transformShape(g,p=>rot([p[0]-origin[0],p[1]-origin[1]])));
     const bb=bounds(local.flatMap(g=>g.points)),scale=w*f/Math.max(.001,bb[2]-bb[0]);
     if((bb[3]-bb[1])*scale>h*.85)continue;
     const samples=local.map(g=>g.points.filter((_,i)=>i%Math.max(1,Math.floor(g.points.length/20))===0));
     for(const y of [.53,.46,.60,.39,.67,.32,.74])for(const x of [.5,.43,.57,.36,.64]){
      const center=[b[0]+w*x,b[1]+h*y],move=p=>[center[0]+p[0]*scale,center[1]+p[1]*scale];
      if(center[1]+bb[1]*scale<b[1]+outline||center[1]+bb[3]*scale>b[3]+h*.06)continue;
      let gap=0,touch=0;
      for(const ps of samples){let d=Infinity;for(const p of ps){const a=approx(move(p));d=Math.min(d,a);if(a<=outline+step)touch++;}gap+=Math.max(0,d-outline);}
      const score=f*.5-Math.abs(f-fraction)*8-gap/Math.max(w,1)*1.5+Math.min(touch,24)*.015-Math.abs(y-.53)*.9-Math.abs(x-.5)*.6-Math.abs(angle)*.003;
      if(!best||score>best.score){const ro=rot(origin);best={score,scale,angle:angle-requestedTilt,actualAngle:angle,shift:[center[0]-ro[0]*scale,center[1]-ro[1]*scale],ratio:1};}
     }
    }
   }
   if(!best){
    const scale=Math.min(w*.75/Math.max(.01,n[2]-n[0]),h*.72/Math.max(.01,n[3]-n[1]));
    best={scale,angle:0,actualAngle:requestedTilt,shift:[cx-origin[0]*scale,cy-origin[1]*scale],ratio:1};
   }
   layout={...layout,...best};
   const rad=layout.angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
   placed=glyphs.map(g=>transformShape(g,([x,y])=>[(c*x-s*y)*layout.scale+layout.shift[0],(s*x+c*y)*layout.scale+layout.shift[1]]));
  }
  const nb=bounds(placed.flatMap(g=>g.points));layout.wordWidth=nb[2]-nb[0];
  // Join the name's backing silhouette to the initial, preserving the face.
  // A positive overlap of the rounded connector is required at both ends.
  const attached=core.map(g=>({g,pad:0})),pending=[...placed],links=[];
  while(pending.length){
   let best={d:Infinity},index=-1,other=null;
   for(let i=0;i<pending.length;i++)for(const a of attached){
    const p=distance(pending[i],a.g);if(p.d<best.d){best=p;index=i;other=a;}
   }
   if(index<0)break;
   if(Math.sqrt(best.d)>=outline+(other?.pad||0)-.10&&best.a&&best.b){
    const radius=Math.max(.65,outline*.75);
    links.push('hull(){translate('+point(best.a)+')circle(r='+radius+',$fn=24);translate('+point(best.b)+')circle(r='+radius+',$fn=24);}');
   }
   attached.push({g:pending.splice(index,1)[0],pad:outline});
  }
  layout.links=links.join('\n');
 }
 // Each ornament is seated in real initial material and avoids the name.
 // Fall back to a smaller ornament; never emit an unattached one.
 if(decor!=='None'){
  const chosen=[],edges=core.flatMap(g=>g.edges);
  const targets=position==='Top'?[[.25,.83],[.75,.83],[.5,.70]]:position==='Bottom'?[[.75,.17],[.25,.17],[.5,.30]]:position==='Left'?[[.20,.77],[.20,.23],[.35,.50]]:position==='Right'?[[.80,.77],[.80,.23],[.65,.50]]:[[.24,.83],[.76,.17],[.76,.83]];
  const candidates=[];for(let y=1;y<30;y++)for(let x=1;x<30;x++){const p=[b[0]+w*x/30,b[1]+h*y/30];if(inside(p))candidates.push({p,clear:Math.sqrt(Math.min(...edges.map(([a,c])=>sq(p,projection(p,a,c))))),nameClear:placed.length?Math.sqrt(Math.min(...placed.map(g=>contains(p,g)?0:edgeDistance(p,g)))):Infinity});}
  for(let i=0;i<Math.min(3,Math.max(0,count));i++){
   const t=targets[i%targets.length],target=[b[0]+w*t[0],b[1]+h*t[1]];let best=null;
   for(const c of candidates){
    const radius=Math.min(decorSize/2,c.clear-.25,c.nameClear-outline-.6,...chosen.map(a=>Math.sqrt(sq(a.p,c.p))-a.r-.8));
    if(radius<2)continue;
    const score=radius/(decorSize/2)*2-Math.sqrt(sq(c.p,target))/Math.max(w,h)*1.3;
    if(!best||score>best.score)best={p:c.p,r:radius,score};
   }
   if(best)chosen.push(best);
  }
  layout.decorGeometry=chosen.map(c=>'translate('+point(c.p)+') scale('+Number((c.r*2).toFixed(4))+') ornament_2d();').join('\n');
  layout.decorCount=chosen.length;
 }
 return layout;
}
