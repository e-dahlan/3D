// Directly place detached parts of a visual hull against the existing letter
// or pedestal. The STL shells themselves are moved; no rods, posts, spheres
// or third-party connector solids are added.
const dist2=(a,b)=>a.reduce((s,v,j)=>s+(v-b[j])**2,0);
function components(buffer){
 const v=new DataView(buffer),n=v.getUint32(80,true),vertices=[],ids=new Map(),parent=[],faces=[];
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<n;i++){
  const tri=Array.from({length:3},(_,j)=>{
   const p=Array.from({length:3},(_,k)=>v.getFloat32(84+50*i+12+12*j+4*k,true)),key=p.join(',');
   if(!ids.has(key)){ids.set(key,vertices.length);parent.push(vertices.length);vertices.push(p);}return ids.get(key);
  });
  if(new Set(tri).size!==3)continue;
  parent[root(tri[1])]=root(tri[0]);parent[root(tri[2])]=root(tri[0]);faces.push({i,tri});
 }
 const clusters=new Map();for(const f of faces){let r=root(f.tri[0]);if(!clusters.has(r))clusters.set(r,[]);clusters.get(r).push(f);}
 return [...clusters.values()].map(fs=>{
  const b=new Uint8Array(84+50*fs.length);b.set(new Uint8Array(buffer,0,80));new DataView(b.buffer).setUint32(80,fs.length,true);
  const points=[...new Set(fs.flatMap(f=>f.tri))].map(i=>vertices[i]),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];let volume=0;
  for(const p of points)for(let j=0;j<3;j++){min[j]=Math.min(min[j],p[j]);max[j]=Math.max(max[j],p[j]);}
  fs.forEach(({i,tri},j)=>{b.set(new Uint8Array(buffer,84+50*i,50),84+50*j);const [A,B,C]=tri.map(i=>vertices[i]);volume+=(A[0]*(B[1]*C[2]-B[2]*C[1])+A[1]*(B[2]*C[0]-B[0]*C[2])+A[2]*(B[0]*C[1]-B[1]*C[0]))/6;});
  return {buffer:b.buffer,points,min,max,volume:Math.abs(volume)};
 }).sort((a,b)=>b.volume-a.volume);
}
// Coverage of the real orthographic silhouettes. A disconnected shell can
// be redundant in BOTH readings, even if it has substantial 3D volume.
function projectionMasks(buffer,step,shift=[0,0,0]){
 const d=new DataView(buffer),n=d.getUint32(80,true),masks=[new Set(),new Set()];
 for(let i=0;i<n;i++){
  const v=Array.from({length:3},(_,j)=>Array.from({length:3},(_,k)=>d.getFloat32(84+i*50+12+j*12+k*4,true)+shift[k]));
  for(let j=0;j<2;j++){
   const sign=j===0?-1:1,p=v.map(([x,y,z])=>[(x+sign*y)*Math.SQRT1_2/step,z/step]),xs=p.map(v=>v[0]),ys=p.map(v=>v[1]),[a,b,c]=p;
   const cross=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
   const area=cross(a,b,c[0],c[1]);if(Math.abs(area)<1e-7)continue;
   for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++)for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++){
    const e=[cross(a,b,x+.5,y+.5),cross(b,c,x+.5,y+.5),cross(c,a,x+.5,y+.5)];
    if(e.every(v=>v>=-1e-8)||e.every(v=>v<=1e-8))masks[j].add(x+','+y);
   }
  }
 }
 return masks;
}
export function directSculpturePlacement(buffer,floor,attempt=0){
 const shells=components(buffer),rootIndex=shells.findIndex(s=>s.min[2]<=floor+.025);
 if(rootIndex<0)return null;const main=shells.splice(rootIndex,1)[0];
 const step=Math.max(.075,(main.max[2]-floor)/85),attachedMasks=projectionMasks(main.buffer,step);
 const attached=[...main.points],files={'ground-main.stl':main.buffer},parts=['import("ground-main.stl");'],moved=[],removed=[];
 let i=0;
 for(const s of shells){
  const size=s.max.map((v,j)=>v-s.min[j]),smallest=Math.min(...size),largest=Math.max(...size);
  // Numeric dust from the visual-hull boolean is not a letter feature.
  if(s.volume<.004||smallest<.024){removed.push(s.volume);continue;}
  const masks=projectionMasks(s.buffer,step),novel=masks.map((a,j)=>[...a].filter(k=>!attachedMasks[j].has(k)).length),essential=novel.map((n,j)=>n/Math.max(1,masks[j].size));
  if(novel.every((n,j)=>n<=Math.max(2,masks[j].size*.018))){removed.push(s.volume);continue;}
  let best={d:Infinity,cost:Infinity};
  for(const p of s.points)for(const q of attached){
   const d=dist2(p,q),dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
   const cost=d+2.5*(essential[0]*(dx-dy)**2/2+essential[1]*(dx+dy)**2/2+(essential[0]+essential[1])*dz**2);
   if(cost<best.cost)best={d,p,q,cost};
  }
  const l=Math.sqrt(best.d),bite=Math.max(.12,Math.min(.45,smallest*.42+attempt*.10));
  let delta=[0,0,0];
  // Low or broad detached pieces should be anchored by their own foot.
  // Small upper accent pieces should merge directly into the closest stroke.
  if(attempt>=2||s.min[2]-floor<1.1||largest>3.4&&l>1.2||!best.p||l<.00001){
   delta=[0,0,floor+.27-s.min[2]];
  }else{
   delta=best.q.map((v,j)=>(v-best.p[j])*(l+bite)/l);
   delta[2]=Math.max(delta[2],floor+.05-s.min[2]);
  }
  const name='ground-'+(++i)+'.stl';files[name]=s.buffer;
  parts.push('translate('+JSON.stringify(delta)+')import("'+name+'");');
  attached.push(...s.points.map(p=>p.map((v,j)=>v+delta[j])));
  projectionMasks(s.buffer,step,delta).forEach((mask,j)=>{for(const key of mask)attachedMasks[j].add(key);});
  moved.push({volume:s.volume,delta,essential});
 }
 return {code:'union(){'+parts.join('\n')+'}',files,moved,removed};
}
