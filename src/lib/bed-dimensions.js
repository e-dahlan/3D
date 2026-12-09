// Preview-only engineering dimensions; never affect mesh geometry or export.
// X and Y are placed just outside the front and right edges of the selected bed.
export function bedDimensionGuides(bed,center=[0,0,0]){
 const [w,d]=bed,[cx,cy,cz=0]=center;
 const pad=Math.max(1,Math.min(w,d)*.045),tick=pad*.36,z=cz+.4;
 const x0=cx-w/2,x1=cx+w/2,y0=cy-d/2,y1=cy+d/2,fy=y0-pad,rx=x1+pad;
 const format=v=>Number(v.toFixed(2)).toString();
 const line=(a,b)=>[...a,...b];
 return [
  {axis:'X',label:'X '+format(w)+' mm',color:'#efad82',position:[cx,fy-pad*.55,z],
   segments:[line([x0,fy,z],[x1,fy,z]),line([x0,y0,z],[x0,fy-tick,z]),line([x1,y0,z],[x1,fy-tick,z])]},
  {axis:'Y',label:'Y '+format(d)+' mm',color:'#8bdac7',position:[rx+pad*.55,cy,z],
   segments:[line([rx,y0,z],[rx,y1,z]),line([x1,y0,z],[rx+tick,y0,z]),line([x1,y1,z],[rx+tick,y1,z])]}
 ];
}
// All visible beds have the same dimensions. One reference avoids a wall of
// repeated labels when viewing several plates; choose the front-most one.
export function dimensionReferencePlate(plates){
 if(!plates?.length)return {center:[0,0,0]};
 return plates.reduce((a,b)=>b.center[1]<a.center[1]||(b.center[1]===a.center[1]&&b.center[0]>a.center[0])?b:a);
}

// Conservative screen-space overlap test, shared by both renderers.
export function rectanglesOverlap(a,b,padding=0){
 return a.left<b.right+padding&&a.right>b.left-padding&&a.top<b.bottom+padding&&a.bottom>b.top-padding;
}
