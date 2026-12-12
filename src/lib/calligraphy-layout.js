// Work directly with the printable outlines; there are no added bridges.
// Compact disconnected natural glyph contours until they overlap, preserving
// native clusters and moving the secondary inscription as a group when possible.
import {caps,contains,nearest,translate,overlap} from './direct-name.js';
import {editTransform,hasEdit} from './calligraphy-edit.js';
const box=gs=>gs.reduce((b,g)=>[Math.min(b[0],g.box[0]),Math.min(b[1],g.box[1]),Math.max(b[2],g.box[2]),Math.max(b[3],g.box[3])],[Infinity,Infinity,-Infinity,-Infinity]);
const area=g=>(g.box[2]-g.box[0])*(g.box[3]-g.box[1]);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const span=g=>Math.min(g.box[2]-g.box[0],g.box[3]-g.box[1]);
function loops(g){
 const points=[],ids=new Map(),paths=[],adj=new Map(),edges=new Set();
 function id(p){const k=p.map(v=>Math.round(v*1e5)).join(',');if(!ids.has(k)){ids.set(k,points.length);points.push(p);}return ids.get(k);}
 const ek=(a,b)=>a<b?a+','+b:b+','+a;
 for(const [p,q] of g.edges){const a=id(p),b=id(q);if(a===b)continue;edges.add(ek(a,b));if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a);}
 while(edges.size){
  const [a,b]=[...edges][0].split(',').map(Number);let prev=a,cur=b;const path=[a];
  edges.delete(ek(a,b));
  while(cur!==a&&path.length<=points.length){path.push(cur);const next=adj.get(cur)?.find(x=>x!==prev&&edges.has(ek(cur,x)));if(next===undefined)break;edges.delete(ek(cur,next));prev=cur;cur=next;}
  if(cur===a&&path.length>=3)paths.push(path.map(i=>points[i]));
 }
 return paths;
}
function mapGeo(g,f){
 const points=g.points.map(f),edges=g.edges.map(e=>e.map(f));
 return {...g,points,edges,box:points.reduce((b,p)=>[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity])};
}
const move=(g,s)=>({...translate(g,s),paint:g.paint?.map(p=>translate(p,s))});
const mapWithPaint=(g,f)=>({...mapGeo(g,f),paint:g.paint?.map(p=>mapGeo(p,f))});
// Enlarge only tiny isolated details in place, not the complete word.
// The face and its contour support always receive the same transform.
export function growSmall(gs,minSize){
 if(!gs.length||!(minSize>0))return gs;
 const b=box(gs),whole=(b[2]-b[0])*(b[3]-b[1]);
 return gs.map(g=>{
  const detail=g.paint?.length?Math.min(...g.paint.map(span)):span(g);
  if(area(g)>whole*.045||detail>=minSize||detail<=.001)return g;
  const c=center(g.box),s=clamp(minSize/detail,1,1.6);
  return mapWithPaint(g,p=>[c[0]+(p[0]-c[0])*s,c[1]+(p[1]-c[1])*s]);
 });
}
function intersect(a,b){
 if(a.box[2]<b.box[0]||b.box[2]<a.box[0]||a.box[3]<b.box[1]||b.box[3]<a.box[1])return false;
 if(overlap(a,b))return true;
 // Crossing edges or interior vertices are genuine contacts; do not move
 // an already overlapping secondary name to an unrelated location.
 if(a.points.some(p=>contains(p,b))||b.points.some(p=>contains(p,a)))return true;
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 return a.edges.some(([p,q])=>b.edges.some(([r,s])=>cross(p,q,r)*cross(p,q,s)<-1e-8&&cross(r,s,p)*cross(r,s,q)<-1e-8));
}
function closest(a,b){
 let best={d:Infinity};for(const g of a)for(const h of b){if(intersect(g,h))return {d:0,already:true};const p=nearest(g,h);if(p.d<best.d)best=p;}return best;
}
function joinShift(p,bite){
 const d=Math.sqrt(p.d);
 if(p.already||!Number.isFinite(d))return [0,0];
 if(d<1e-7)return [0,0];
 const k=(d+bite)/d;return [(p.b[0]-p.a[0])*k,(p.b[1]-p.a[1])*k];
}
// Diameter of a sampled interior circle in the actual intersection. Unlike
// bounding-box overlap, a mere point or edge contact cannot pass this check.
function clearance(p,g){
 let d=Infinity;
 for(const [a,b] of g.edges){const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/l,0,1):0;d=Math.min(d,sq(p,[a[0]+x*t,a[1]+y*t]));}
 return Math.sqrt(d);
}
export function contactWidth(a,b,target=.9){
 const l=Math.max(a.box[0],b.box[0]),r=Math.min(a.box[2],b.box[2]),d=Math.max(a.box[1],b.box[1]),u=Math.min(a.box[3],b.box[3]);
 if(r-l<1e-6||u-d<1e-6)return 0;
 const nx=clamp(Math.ceil((r-l)/Math.max(.18,target*.45)),3,9),ny=clamp(Math.ceil((u-d)/Math.max(.18,target*.45)),3,9);
 let best=0;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const p=[l+(i+.5)*(r-l)/nx,d+(j+.5)*(u-d)/ny];
  if(!contains(p,a)||!contains(p,b))continue;
  best=Math.max(best,2*Math.min(clearance(p,a),clearance(p,b)));
  if(best>=target)return best;
 }
 return best;
}
const groupContact=(a,b,target)=>{let best=0;for(const g of a)for(const h of b){best=Math.max(best,contactWidth(g,h,target));if(best>=target)return best;}return best;};
// Start at the shortest natural contact. If it is too thin, move only the
// smaller group a little deeper, testing the real polygons at each step.
// A dot may move vertically or diagonally but no extra connector is created.
function strongShift(moving,fixed,p,bite,smart=true,minY=-Infinity){
 const b=box(moving),limit=s=>[s[0],Math.max(s[1],minY-b[1])],initial=limit(joinShift(p,bite));
 if(!smart)return initial;
 const target=Math.max(.55,Math.min(bite,.8*Math.max(.1,Math.min(...moving.map(span)))));
 const score=s=>groupContact(moving.map(g=>move(g,s)),fixed,target);
 let best=initial,bestScore=score(initial);
 if(bestScore>=target)return best;
 const candidates=[];
 if(!p.already&&p.a&&p.b&&p.d>1e-10){
  const d=Math.sqrt(p.d),dx=(p.b[0]-p.a[0])/d,dy=(p.b[1]-p.a[1])/d;
  for(const k of [.55,1.35,1.7,2.15,2.65,3.1]){
   const dist=d+Math.min(3.5,bite*k);candidates.push([dx*dist,dy*dist]);
   // Keep the horizontal alignment of dots whenever a nearby vertical
   // approach can make a genuine contact of at least the same strength.
   if(Math.abs(dx)>.1&&Math.abs(dy)>.25)candidates.push([dx*dist*.8,dy*dist]);
  }
 }else{
  const c=center(b),f=center(box(fixed)),d=Math.hypot(f[0]-c[0],f[1]-c[1])||1;
  for(const step of [bite*.45,bite*.85,bite*1.4])candidates.push([(f[0]-c[0])*step/d,(f[1]-c[1])*step/d],[step,0],[-step,0],[0,step],[0,-step]);
 }
 // If the secondary inscription is near the standing floor, the limit is
 // applied before evaluation, so a correction cannot move it off the word.
 for(let s of candidates){s=limit(s);const quality=score(s);if(quality>bestScore+1e-5){best=s;bestScore=quality;}if(quality>=target)return s;}
 return best;
}
function compactPrimary(gs,bite,w,h,smart){
 let groups=gs.map(g=>[g]);
 while(groups.length>1){
  let best={d:Infinity},a=0,b=1;
  for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){const c=closest(groups[i],groups[j]);if(c.d<best.d){best=c;a=i;b=j;}}
  if(groups[a].reduce((n,g)=>n+area(g),0)>groups[b].reduce((n,g)=>n+area(g),0)){[a,b]=[b,a];best=closest(groups[a],groups[b]);}
  const shift=strongShift(groups[a],groups[b],best,bite,smart),merged=[...groups[b],...groups[a].map(g=>move(g,shift))];
  groups=groups.filter((_,i)=>i!==a&&i!==b);groups.push(merged);
 }
 const out=groups[0]||[],bounds=box(out);if(!out.length)return [];
 const sx=w/Math.max(.01,bounds[2]-bounds[0]),sy=h/Math.max(.01,bounds[3]-bounds[1]);
 return out.map(g=>mapGeo(g,p=>[(p[0]-(bounds[2]+bounds[0])/2)*sx,(p[1]-(bounds[3]+bounds[1])/2)*sy]));
}
function lowerAt(x,gs){
 let y=Infinity;
 for(const g of gs)for(const [a,b] of g.edges){
  if(x<Math.min(a[0],b[0])-1e-7||x>Math.max(a[0],b[0])+1e-7)continue;
  if(Math.abs(b[0]-a[0])<1e-7)y=Math.min(y,a[1],b[1]);
  else y=Math.min(y,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
 }
 return y;
}
// Lower two existing, broad bottom strokes onto one common plane. The
// mapping is monotone vertically, tapering to zero towards the top; it
// changes the lettering itself, rather than attaching a rail or feet.
function centroidX(gs){
 const b=box(gs),nx=36,ny=24;let sum=0,n=0;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const x=b[0]+(i+.5)*(b[2]-b[0])/nx,y=b[1]+(j+.5)*(b[3]-b[1])/ny;
  if(gs.some(g=>contains([x,y],g))){sum+=x;n++;}
 }
 return n?sum/n:center(b)[0];
}
function standWarp(gs,{contactWidth=0,autoBalance=true}={}){
 const b=box(gs),w=b[2]-b[0],h=b[3]-b[1],floor=b[1]-.7;
 const step=Math.max(.22,w/350),samples=[];
 for(let x=b[0]+step;x<b[2]-step;x+=step){const y=lowerAt(x,gs);if(Number.isFinite(y))samples.push([x,y]);}
 const cw=contactWidth>0?clamp(contactWidth,1.5,Math.max(1.5,w*.24)):clamp(w*.055,2.8,7),mid=autoBalance?clamp(centroidX(gs),b[0]+w*.28,b[2]-w*.28):(b[0]+b[2])/2;
 const pick=(side)=>{
  const options=samples.filter(([x])=>side<0?x<mid-w*.09:x>mid+w*.09);
  let best=null,score=Infinity;
  for(const width of [cw,cw*.75,cw*.5])for(const [x,y] of options){
   const near=Array.from({length:7},(_,i)=>lowerAt(x+(i-3)*width/6,gs));
   if(!near.every(Number.isFinite))continue;
   const low=Math.min(...near),high=Math.max(...near);
   // Prefer broad low strokes, on opposite sides of the ink-weighted center.
   const cost=high-b[1]+(high-low)*1.7+Math.abs(x-(mid+side*w*.30))*.12+(cw-width)*1.8;
   if(cost<score){score=cost;best={x,low,high,half:width/2};}
  }
  if(best)return best;
  const p=options.sort((a,b)=>a[1]-b[1])[0];return p?{x:p[0],low:p[1],high:p[1],half:step}:null;
 };
 const windows=[pick(-1),pick(1)].filter(Boolean);
 // A smooth displacement field, not the discontinuous lower envelope.
 // Keep secondary text untouched; only the primary stroke is extended.
 function transform(p){
  const [x,y]=p;let shift=0;
  for(const c of windows){
   const u=clamp((Math.abs(x-c.x)-c.half)/Math.max(cw*2,w*.15),0,1);
   const weight=1-u*u*(3-2*u),delta=Math.max(0,c.high-floor+.9);
   const fade=clamp(1-(y-c.high)/Math.max(h*.42,delta+3),0,1);
   shift=Math.max(shift,delta*weight*fade);
  }
  return [x,y-shift];
 }
 return {transform,floor};
}
function resampled(g,f){
 const lines=loops(g).map(r=>r.flatMap((p,i)=>{
  const q=r[(i+1)%r.length],n=Math.max(1,Math.ceil(Math.sqrt(sq(p,q))/.65));
  return Array.from({length:n},(_,j)=>f([p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n]));
 }));
 const points=lines.flat(),edges=lines.flatMap(r=>r.map((p,i)=>[p,r[(i+1)%r.length]]));
 return {...g,points,edges,box:points.reduce((b,p)=>[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity])};
}
const point=p=>p.map(x=>Number(x.toFixed(5)));
function scad(gs,warp){
 return gs.map(g=>{
  let rings=loops(g);
  if(warp)rings=rings.map(r=>r.flatMap((p,i)=>{
   const q=r[(i+1)%r.length],n=Math.max(1,Math.ceil(Math.sqrt(sq(p,q))/.55));
   return Array.from({length:n},(_,j)=>warp([p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n]));
  }));
  const points=[],paths=rings.filter(r=>r.length>=3).map(r=>r.map(p=>{points.push(point(p));return points.length-1;}));
  return paths.length?'polygon(points='+JSON.stringify(points)+',paths='+JSON.stringify(paths)+');':'';
 }).join('\n');
}
export function calligraphyLayout(buffer,{width,height,bite,stand,smartJoin=true,smartDots=true,minDetail=1.4,autoBalance=true,footWidth=0,primaryX=0,primaryY=0,primaryTilt=0,primaryEdit,secondaryEdit}){
 const raw=caps(buffer,1),art=caps(buffer,4),pads=caps(buffer,7);
 if(!raw.length)throw Error('The main name has no printable lettering.');
 let primary=compactPrimary(smartDots?growSmall(raw,minDetail):raw,bite,width,height,smartJoin);
 const a=primaryTilt*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 if(primaryTilt||primaryX||primaryY)primary=primary.map(g=>mapGeo(g,p=>[p[0]*c-p[1]*s+width*primaryX/100,p[0]*s+p[1]*c+height*primaryY/100]));
 const warp=stand?standWarp(primary,{contactWidth:footWidth,autoBalance}):null;
 const floor=warp?.floor??0;
 if(warp)primary=primary.map(g=>resampled(g,warp.transform));
 // The padded contours are the real color support. Keep matching face
 // glyphs with their support while moving, never invent a backing bar.
 const backing=pads.map(g=>({...g,paint:[]}));
 for(const p of art){
  let i=backing.findIndex(g=>p.points.some(v=>contains(v,g)));
  if(i<0)i=backing.reduce((best,g,j)=>nearest(p,g).d<nearest(p,backing[best]).d?j:best,0);
  if(backing[i])backing[i].paint.push(p);
 }
 let pending=smartDots?growSmall(backing,minDetail):backing,attached=[...primary],placed=[];
 const above=g=>stand&&g.box[1]<floor+.15?move(g,[0,floor+.15-g.box[1]]):g;
 if(stand&&pending.length){const low=box(pending)[1];if(low<floor+.15)pending=pending.map(g=>move(g,[0,floor+.15-low]));}
 if(pending.length&&!pending.some(g=>primary.some(p=>intersect(g,p)))){
  const shift=strongShift(pending,primary,closest(pending,primary),bite,smartJoin,stand?floor+.15:-Infinity);pending=pending.map(g=>move(g,shift));
 }
 while(pending.length){
  let best={d:Infinity},i=0;
  for(let j=0;j<pending.length;j++){const p=closest([pending[j]],attached);if(p.d<best.d){best=p;i=j;}}
  const g=above(move(pending[i],strongShift([pending[i]],attached,best,bite,smartJoin,stand?floor+.15:-Infinity)));attached.push(g);placed.push(g);pending=pending.filter((_,j)=>j!==i);
 }
 const paint=placed.flatMap(g=>g.paint||[]);
 // Cut the reshaped outline exactly at the floor to create a broad flat
 // bearing surface; the color faces are clipped by precisely the same plane.
 const clip=code=>stand?'intersection(){union(){'+code+'}translate([-2000,'+floor+'])square([4000,4000]);}':code;
 // Apply user edits AFTER the existing smart joins and support shaping.
 // Preserve the exact default result and keep the secondary face and its
 // matching backing on the same rigid/proportional transform.
 const ordinary={primary:clip(scad(primary)),secondary:clip(scad(paint)),backing:clip(scad(placed)),floor};
 if(!hasEdit(primaryEdit)&&!hasEdit(secondaryEdit))return ordinary;
 function visiblePoints(gs){
  if(!stand)return gs.flatMap(g=>g.points);
  const pts=[];
  for(const g of gs)for(const [a,b] of g.edges){
   if(a[1]>=floor)pts.push(a);
   if((a[1]<floor)!==(b[1]<floor)){const t=(floor-a[1])/(b[1]-a[1]);pts.push([a[0]+t*(b[0]-a[0]),floor]);}
  }
  return pts;
 }
 const pivot=gs=>{const p=visiblePoints(gs);return p.length?center(p.reduce((b,[x,y])=>[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)],[Infinity,Infinity,-Infinity,-Infinity])):[0,0];};
 const p0=pivot(primary),p1=pivot(paint.length?paint:placed);
 const wrap=(code,e,p)=>!hasEdit(e)||!code?code:'translate('+JSON.stringify([p[0]+e.x,p[1]+e.y])+')rotate('+e.tilt+')scale('+JSON.stringify([e.scale,e.scale])+')translate('+JSON.stringify([-p[0],-p[1]])+')union(){'+code+'}';
 const tp=editTransform(primaryEdit,p0),ts=editTransform(secondaryEdit,p1);
 const pts=[...visiblePoints(primary).map(tp),...visiblePoints(placed).map(ts)];
 // Only the installed Z origin is changed, not the user's chosen XY placement.
 // No additional stand warping or automatic correction after a manual edit.
 const editedFloor=stand&&pts.length?pts.reduce((m,p)=>Math.min(m,p[1]),Infinity):floor;
 return {primary:wrap(ordinary.primary,primaryEdit,p0),secondary:wrap(ordinary.secondary,secondaryEdit,p1),backing:wrap(ordinary.backing,secondaryEdit,p1),floor:editedFloor};
}
