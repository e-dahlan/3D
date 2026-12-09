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
export function supportedNameLayout(buffer,smart=true){
 if(!smart)return {shift:[0,0],scale:1,links:''};
 return smartNameFit(caps(buffer,1),caps(buffer,4));
}
