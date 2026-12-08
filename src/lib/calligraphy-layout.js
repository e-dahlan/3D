// Work directly with the printable outlines; there are no added bridges.
// Compact disconnected natural glyph contours until they overlap, preserving
// native clusters and moving the secondary inscription as a group when possible.
import {caps,contains,nearest,translate,overlap} from './direct-name.js';
const box=gs=>gs.reduce((b,g)=>[Math.min(b[0],g.box[0]),Math.min(b[1],g.box[1]),Math.max(b[2],g.box[2]),Math.max(b[3],g.box[3])],[Infinity,Infinity,-Infinity,-Infinity]);
const area=g=>(g.box[2]-g.box[0])*(g.box[3]-g.box[1]);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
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
function compactPrimary(gs,bite,w,h){
 let groups=gs.map(g=>[g]);
 while(groups.length>1){
  let best={d:Infinity},a=0,b=1;
  for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){const c=closest(groups[i],groups[j]);if(c.d<best.d){best=c;a=i;b=j;}}
  if(groups[a].reduce((n,g)=>n+area(g),0)>groups[b].reduce((n,g)=>n+area(g),0)){[a,b]=[b,a];best=closest(groups[a],groups[b]);}
  const shift=joinShift(best,bite),merged=[...groups[b],...groups[a].map(g=>move(g,shift))];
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
function standWarp(gs){
 const b=box(gs),w=b[2]-b[0],h=b[3]-b[1],floor=b[1]-.7;
 const step=Math.max(.22,w/350),samples=[];
 for(let x=b[0]+step;x<b[2]-step;x+=step){const y=lowerAt(x,gs);if(Number.isFinite(y))samples.push([x,y]);}
 const cw=clamp(w*.055,2.8,7),center=(b[0]+b[2])/2;
 const pick=(side)=>{
  const options=samples.filter(([x])=>side<0?x<center-w*.09:x>center+w*.09);
  let best=null,score=Infinity;
  for(const [x,y] of options){
   const near=Array.from({length:7},(_,i)=>lowerAt(x+(i-3)*cw/6,gs));
   if(!near.every(Number.isFinite))continue;
   const low=Math.min(...near),high=Math.max(...near);
   const cost=high-b[1]+(high-low)*1.7+Math.abs(x-(center+side*w*.30))*.12;
   if(cost<score){score=cost;best={x,low,high,half:cw/2};}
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
export function calligraphyLayout(buffer,{width,height,bite,stand}){
 const raw=caps(buffer,1),art=caps(buffer,4),pads=caps(buffer,7);
 if(!raw.length)throw Error('The main name has no printable lettering.');
 let primary=compactPrimary(raw,bite,width,height);
 const warp=stand?standWarp(primary):null;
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
 let pending=backing,attached=[...primary],placed=[];
 const above=g=>stand&&g.box[1]<floor+.15?move(g,[0,floor+.15-g.box[1]]):g;
 if(stand&&pending.length){const low=box(pending)[1];if(low<floor+.15)pending=pending.map(g=>move(g,[0,floor+.15-low]));}
 if(pending.length&&!pending.some(g=>primary.some(p=>intersect(g,p)))){
  const shift=joinShift(closest(pending,primary),bite);pending=pending.map(g=>move(g,shift));
 }
 while(pending.length){
  let best={d:Infinity},i=0;
  for(let j=0;j<pending.length;j++){const p=closest([pending[j]],attached);if(p.d<best.d){best=p;i=j;}}
  const g=above(move(pending[i],joinShift(best,bite)));attached.push(g);placed.push(g);pending=pending.filter((_,j)=>j!==i);
 }
 const paint=placed.flatMap(g=>g.paint||[]);
 // Cut the reshaped outline exactly at the floor to create a broad flat
 // bearing surface; the color faces are clipped by precisely the same plane.
 const clip=code=>stand?'intersection(){union(){'+code+'}translate([-2000,'+floor+'])square([4000,4000]);}':code;
 return {primary:clip(scad(primary)),secondary:clip(scad(paint)),backing:clip(scad(placed)),floor};
}
