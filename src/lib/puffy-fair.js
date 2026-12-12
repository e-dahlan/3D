// Bounded normal-direction fairing of the actual printable surface.
// Keep the rear plane, color interface, crown, and XYZ limits unchanged.
// No subdivision or global scaling; the same topology and shared vertices
// are preserved. Reject moves that invert or collapse any incident triangle.
const sub=(a,b)=>a.map((x,k)=>x-b[k]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0);
const norm=a=>Math.hypot(...a);
const normal=(p,t)=>cross(sub(p[t[1]],p[t[0]]),sub(p[t[2]],p[t[0]]));
export function fairPuffyVertices(input,faces,back,top,{iterations=9,maxMove=.3}={}){
 const original=input.map(p=>p.slice()),p=original.map(v=>v.slice());
 const n=p.length,neighbors=Array.from({length:n},()=>new Set());
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const v of p)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}
 for(const t of faces)for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3];neighbors[a].add(b);neighbors[b].add(a);}
 const locked=original.map(v=>v[2]<=back+.12||v[2]>=top-.095);
 const limit=Math.min(maxMove,Math.max(.035,(top-back)*.045));
 for(let it=0;it<iterations;it++){
  const normals=Array.from({length:n},()=>[0,0,0]),oldNormals=faces.map(t=>normal(p,t));
  for(let i=0;i<faces.length;i++){
   const t=faces[i],a=oldNormals[i],l=norm(a);
   if(l<1e-10)continue;
   // Angle weights reduce bias from long, skinny STL triangles.
   for(let j=0;j<3;j++){
    const v=t[j],u=sub(p[t[(j+1)%3]],p[v]),w=sub(p[t[(j+2)%3]],p[v]),den=norm(u)*norm(w);
    if(den<1e-12)continue;
    const angle=Math.acos(Math.max(-1,Math.min(1,dot(u,w)/den)));
    for(let k=0;k<3;k++)normals[v][k]+=a[k]/l*angle;
   }
  }
  const next=p.map((v,i)=>{
   if(locked[i]||neighbors[i].size<3)return v.slice();
   const nn=norm(normals[i]);if(nn<1e-8)return v.slice();
   const unit=normals[i].map(x=>x/nn),avg=[0,0,0];let total=0;
   for(const j of neighbors[i]){
    const d=sub(p[j],v),l=norm(d);
    if(l<1e-7)continue;
    // Local neighborhood only; distant edges across a broad flat face
    // must not drag a rounded letter inward.
    const weight=1/Math.max(.12,l)**2;
    for(let k=0;k<3;k++)avg[k]+=d[k]*weight;total+=weight;
   }
   if(!total)return v.slice();
   const displacement=Math.max(-.10,Math.min(.10,.55*dot(avg,unit)/total));
   let q=v.map((x,k)=>x+unit[k]*displacement);
   const delta=sub(q,original[i]),length=norm(delta);
   if(length>limit)q=original[i].map((x,k)=>x+delta[k]*limit/length);
   for(let k=0;k<3;k++){
    // Pin only the extremal coordinate, not the entire silhouette vertex.
    if(Math.abs(original[i][k]-lo[k])<1e-5||Math.abs(original[i][k]-hi[k])<1e-5)q[k]=original[i][k];
    else q[k]=Math.max(lo[k],Math.min(hi[k],q[k]));
   }
   q[2]=Math.max(back+.0002,Math.min(top-.0002,q[2]));
   return q;
  });
  // Iteratively reject all vertices of an unsafe face. Recheck neighbors
  // because a reverted move can change the validity of adjacent faces.
  let rejected=true;
  for(let pass=0;pass<8&&rejected;pass++){
   rejected=false;
   for(let i=0;i<faces.length;i++){
    const t=faces[i],before=oldNormals[i],a=norm(before),after=normal(next,t),b=norm(after);
    if(a<1e-10)continue;
    if(b<a*.10||dot(before,after)<a*b*.15){
     for(const j of t)if(next[j].some((x,k)=>x!==p[j][k])){next[j]=p[j].slice();rejected=true;}
    }
   }
  }
  // If the complete proposed update is still unsafe, keep the last mesh.
  if(faces.some((t,i)=>{const a=norm(oldNormals[i]);if(a<1e-10)return false;const v=normal(next,t),b=norm(v);return b<a*.10||dot(oldNormals[i],v)<a*b*.15;}))break;
  for(let i=0;i<n;i++)p[i]=next[i];
 }
 return p;
}
