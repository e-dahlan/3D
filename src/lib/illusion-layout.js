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
