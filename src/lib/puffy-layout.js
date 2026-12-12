import {caps} from './direct-name.js';

// Use real shaped glyph boundaries; never reshape Arabic into individual code points.
const key=p=>p.map(v=>Math.round(v*100000)).join(',');
const area=ps=>ps.reduce((s,p,i)=>{const q=ps[(i+1)%ps.length];return s+p[0]*q[1]-p[1]*q[0]},0)/2;
function loops(edges){
 const next=new Map(edges.map(([a,b])=>[key(a),b])),out=[];
 for(const [a] of edges){
  if(!next.has(key(a)))continue;
  const ring=[],start=key(a);let p=a;
  while(next.has(key(p))){
   const k=key(p),q=next.get(k);next.delete(k);ring.push(p);p=q;
   if(key(p)===start)break;
  }
  if(key(p)===start&&ring.length>=3&&Math.abs(area(ring))>.001)out.push(ring);
 }
 return out;
}
const xy=p=>JSON.stringify(p.map(v=>+v.toFixed(5)));
export function puffyLayout(buffer,{bridgeWidth=1.8,inflation=2.5,connect=true,preserve=true}={}){
 const groups=caps(buffer,0);
 const holes=[];
 if(preserve)for(const group of groups){
  const rings=loops(group.edges).sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
  if(!rings.length)continue;
  const outerSign=Math.sign(area(rings[0]));
  for(const ring of rings.slice(1))if(Math.sign(area(ring))!==outerSign)
   holes.push('offset(delta=-'+Math.min(.4,Math.max(.08,inflation*.16)).toFixed(3)+')polygon('+JSON.stringify(ring)+');');
 }
 const links=[];
 if(connect&&groups.length>1){
  const clusters=groups.map(g=>g.points).sort((a,b)=>b.length-a.length),main=clusters.shift();
  while(clusters.length){
   let best=Infinity,index=-1,a,b;
   for(let i=0;i<clusters.length;i++)for(const p of clusters[i])for(const q of main){
    const d=(p[0]-q[0])**2+(p[1]-q[1])**2;
    if(d<best){best=d;index=i;a=p;b=q;}
   }
   if(index<0)break;
   // Join actual glyph contours with the shortest available low-profile link.
   // Positive overlap with the original strokes is guaranteed by the end discs.
   const radius=Math.max(.7,bridgeWidth/2).toFixed(3);
   links.push('hull(){translate('+xy(a)+')circle(r='+radius+',$fn=20);translate('+xy(b)+')circle(r='+radius+',$fn=20);}');
   main.push(...clusters.splice(index,1)[0]);
  }
 }
 return {holes:holes.join('\n'),links:links.join('\n')};
}
