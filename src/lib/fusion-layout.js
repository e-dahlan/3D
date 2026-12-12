import {caps,nearest} from './direct-name.js';
// Find the smallest common contour expansion which joins all actual glyph
// islands, using a minimum spanning tree over exact boundary distances.
export function fusionRadius(buffer,margin=1,reserve=.85){
 const groups=caps(buffer,0);
 if(groups.length<2)return {radius:margin,gap:0,components:groups.length};
 const used=new Set([0]),best=groups.map((g,i)=>i?nearest(groups[0],g).d:0);
 let gap=0;
 while(used.size<groups.length){
  let k=-1;for(let i=0;i<groups.length;i++)if(!used.has(i)&&(k<0||best[i]<best[k]))k=i;
  if(k<0)break;gap=Math.max(gap,Math.sqrt(best[k]));used.add(k);
  for(let i=0;i<groups.length;i++)if(!used.has(i))best[i]=Math.min(best[i],nearest(groups[k],groups[i]).d);
 }
 // A strictly positive bite remains even after the top edge bevel.
 return {radius:Math.max(margin,gap/2+reserve),gap,components:groups.length};
}

export function fusionLoopPlacement(buffer,side='left',hole=4.5,wall=2){
 const points=caps(buffer,0).flatMap(g=>g.points);
 if(!points.length)throw Error('No fusion contour for keyring');
 const axis=side==='top'?1:0,other=1-axis,sign=side==='left'?-1:1;
 const extreme=Math.max(...points.map(p=>sign*p[axis]));
 const lo=Math.min(...points.map(p=>p[other])),hi=Math.max(...points.map(p=>p[other])),mid=(lo+hi)/2;
 const candidates=points.filter(p=>sign*p[axis]>=extreme-.65);
 const anchor=candidates.reduce((a,b)=>Math.abs(b[other]-mid)<Math.abs(a[other]-mid)?b:a).slice();
 const center=anchor.slice();center[axis]=sign*(extreme+hole/2+wall+.8);
 return {anchor,center,axis,sign};
}
