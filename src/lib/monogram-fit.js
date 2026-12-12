import {contains} from './direct-name.js';
// Fit the *shaped* name including all detached marks; no clipping, bridges,
// or extensions to the main initial. Try large sizes and multiple orientations
// before reducing size. Bounded raster prefilter followed by exact contour checks.
const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const box=ps=>ps.reduce((b,[x,y])=>[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)],[Infinity,Infinity,-Infinity,-Infinity]);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function d2(p,a,b){
 const x=b[0]-a[0],y=b[1]-a[1],d=x*x+y*y,t=d?clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/d,0,1):0;
 return (p[0]-a[0]-t*x)**2+(p[1]-a[1]-t*y)**2;
}
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function crosses(a,b,c,d){
 if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))return false;
 return orient(a,b,c)*orient(a,b,d)<=0&&orient(c,d,a)*orient(c,d,b)<=0;
}
export function fitMonogramName(core,glyphs,{fraction=.72,margin=.28}={}){
 if(!glyphs.length)return {scale:1,shift:[0,0],angle:0,width:0,percent:0};
 if(!core.length)throw Error('Main letter has no printable area');
 const pts=glyphs.flatMap(g=>g.points),nb=box(pts),cb=box(core.flatMap(g=>g.points));
 const [l,b,r,t]=cb,w=r-l,h=t-b,origin=[(nb[0]+nb[2])/2,(nb[1]+nb[3])/2];
 const target=[l+w*.50,b+h*.56],edges=core.flatMap(g=>g.edges),m2=margin*margin;
 const clear=p=>core.some(g=>contains(p,g))&&edges.every(([a,b])=>d2(p,a,b)>=m2);
 const step=Math.max(.35,Math.max(w,h)/92),nx=Math.ceil(w/step)+1,ny=Math.ceil(h/step)+1;
 const grid=new Uint8Array(nx*ny),centers=[];
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const p=[l+x*step,b+y*step];if(clear(p))grid[y*nx+x]=1;
  // A word's center can be between strokes; don't require the center to be solid.
  centers.push(p);
 }
 centers.push(target);centers.sort((a,b)=>sq(a,target)-sq(b,target));
 const approx=(x,y)=>{
  const i=Math.round((x-l)/step),j=Math.round((y-b)/step);
  return i>=0&&j>=0&&i<nx&&j<ny&&grid[j*nx+i];
 };
 const variants=[0,8,-8,15,-15,23,-23,31,-31,40,-40,48,-48,60,-60,75,-75,90].map(angle=>{
  const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),rot=([x,y])=>[c*x-s*y,s*x+c*y],local=p=>rot([p[0]-origin[0],p[1]-origin[1]]);
  const all=pts.map(local),bb=box(all);
  const sampled=glyphs.flatMap(g=>{const p=g.points.map(local),n=Math.max(1,Math.floor(p.length/18));return p.filter((_,i)=>i%n===0);});
  return {angle,rot,local,all,bb,sampled};
 });
 const desired=w*clamp(fraction,.20,1.20);
 // Look at each candidate's REAL rotated width rather than reducing text
 // merely because its unrotated bounding box is wider.
 const requested=Math.min(desired,w-2*margin);
 for(let wanted=requested;wanted>=Math.max(.7,requested*.045);wanted*=.90){
  let best=null;
  for(const v of variants){
   const scale=wanted/Math.max(.001,v.bb[2]-v.bb[0]);
   if((v.bb[3]-v.bb[1])*scale>h-2*margin||scale>4)continue;
   const scoreAngle=Math.abs(v.angle)*.0014;
   const samples=v.sampled.map(p=>p.map(x=>x*scale));
   for(const center of centers){
    const score=Math.hypot((center[0]-target[0])/w,(center[1]-target[1])/h)+scoreAngle;
    if(best&&score>=best.score)continue;
    if(center[0]+v.bb[0]*scale<l||center[0]+v.bb[2]*scale>r||center[1]+v.bb[1]*scale<b||center[1]+v.bb[3]*scale>t)continue;
    if(!samples.every(p=>approx(center[0]+p[0],center[1]+p[1])))continue;
    const move=p=>{const q=v.local(p);return [center[0]+q[0]*scale,center[1]+q[1]*scale];};
    if(!pts.every(p=>clear(move(p))))continue;
    let valid=true;
    for(const g of glyphs){
     const points=g.points.map(move),ge=g.edges.map(e=>e.map(move)),moved={points,edges:ge,box:box(points)};
     if(core.some(c=>c.points.some(p=>contains(p,moved)))||ge.some(([a,b])=>edges.some(([c,d])=>crosses(a,b,c,d)||d2(c,a,b)<m2||d2(d,a,b)<m2))){valid=false;break;}
    }
    if(!valid)continue;
    const ro=v.rot(origin);best={score,scale,angle:v.angle,shift:[center[0]-ro[0]*scale,center[1]-ro[1]*scale],width:wanted,percent:100*wanted/w};
   }
  }
  if(best)return best;
 }
 throw Error('Name cannot fit on the solid letter. Choose a wider font, a thicker letter, or manual placement.');
}
export function monogramTransformCode(layout){
 return 'translate('+JSON.stringify(layout.shift)+') rotate('+layout.angle+') scale('+layout.scale+') arabic_name_2d();';
}
