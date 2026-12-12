// Continuous implicit solid of the real shaped glyph contours. Unlike the
// former stacked extrusions, this has no horizontal ledges or distorted STL
// triangles to repair. All faces are newly extracted from a continuous field.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0);
const iso=.000137;
function distanceGrid(edges,g,reach,passes=2){
 const {nx,ny,x0,y0,h}=g,N=nx*ny;
 let values=new Float32Array(N).fill(reach*reach);
 // Stamp distances only near each contour segment. Long names remain bounded.
 for(const [a,b] of edges){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
  const xa=clamp(Math.floor((Math.min(a[0],b[0])-reach-x0)/h),0,nx-1),xb=clamp(Math.ceil((Math.max(a[0],b[0])+reach-x0)/h),0,nx-1);
  const ya=clamp(Math.floor((Math.min(a[1],b[1])-reach-y0)/h),0,ny-1),yb=clamp(Math.ceil((Math.max(a[1],b[1])+reach-y0)/h),0,ny-1);
  for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){
   const u=x0+x*h-a[0],v=y0+y*h-a[1],t=l?clamp((u*dx+v*dy)/l,0,1):0,d=(u-t*dx)**2+(v-t*dy)**2,i=y*nx+x;
   if(d<values[i])values[i]=d;
  }
 }
 for(let y=0;y<ny;y++){
  const yy=y0+y*h,hits=[];
  for(const [a,b] of edges)if((a[1]>yy)!==(b[1]>yy))hits.push(a[0]+(yy-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  hits.sort((a,b)=>a-b);let j=0;
  for(let x=0;x<nx;x++){while(j<hits.length&&hits[j]<x0+x*h)j++;const i=y*nx+x;values[i]=Math.sqrt(values[i])*(j%2?1:-1);}
 }
 // A small filter of the scalar distance, before meshing, rounds the medial
 // seams and inside corners. It never stretches individual mesh triangles.
 for(let pass=0;pass<passes;pass++){
  const next=values.slice();
  for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
   const i=y*nx+x;
   next[i]=(values[i]*4+values[i-1]+values[i+1]+values[i-nx]+values[i+nx])/8;
  }
  values=next;
 }
 return values;
}
function gridFor(edges,r,width,height){
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const e of edges)for(const [x,y] of e){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 if(!Number.isFinite(x0))throw Error('Empty letter outlines');
 const span=Math.max(x1-x0,y1-y0),h=clamp(Math.min(span/240,Math.min(width,height)/65),.22,.46);
 // Bound the XY lattice for large designs while retaining fine short names.
 const step=Math.max(h,Math.sqrt((x1-x0+2*r+5)*(y1-y0+2*r+5)/135000));
 const pad=r+Math.max(2.2,4*step);
 x0=Math.floor((x0-pad)/step)*step+.193*step;y0=Math.floor((y0-pad)/step)*step+.317*step;
 return {x0,y0,h:step,nx:Math.ceil((x1+pad-x0)/step)+2,ny:Math.ceil((y1+pad-y0)/step)+2};
}
function zGrid(back,top,h){
 const z=[-h*.51,Math.min(h*.49,back*.25)];
 // Add near-interface samples to preserve the exact flat bonding plane.
 const delta=Math.min(h*.18,back*.15,(top-back)*.10);
 for(const [a,b] of [[z[1],back-delta],[back+delta,top-delta]]){
  if(b>a){const n=Math.max(1,Math.ceil((b-a)/h));for(let i=0;i<=n;i++)z.push(a+(b-a)*i/n);}
 }
 z.push(back-delta,back+delta,top-delta,top+delta);
 return [...new Set(z.map(x=>+x.toFixed(8)))].sort((a,b)=>a-b);
}
const tet=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
function extract(g,z,field){
 const {nx,ny,x0,y0,h}=g,N=nx*ny;
 let low=field(z[0]),triangles=[];
 function write(a,b,c,direction){
  const n=cross(sub(b,a),sub(c,a));
  if(dot(n,direction)<0)[b,c]=[c,b];
  // Exact shared-edge interpolation and float32 rounding occur before the
  // orientation test. Ignore only mathematically zero-area faces.
  if(Math.hypot(...n)>0)triangles.push(a,b,c);
 }
 for(let k=0;k<z.length-1;k++){
  const high=field(z[k+1]),za=z[k],zb=z[k+1];
  for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
   const i=y*nx+x,ii=[i,i+1,i+1+nx,i+nx];
   const v=[...ii.map(j=>low[j]),...ii.map(j=>high[j])];
   if(v.every(n=>n>0)||v.every(n=>n<0))continue;
   const ids=[...ii.map(j=>k*N+j),...ii.map(j=>(k+1)*N+j)];
   const coord=ids.map(id=>{const j=id%N;return [x0+j%nx*h,y0+Math.floor(j/nx)*h,id>=((k+1)*N)?zb:za];});
   const cache=new Map();
   function edge(a,b){
    if(ids[a]>ids[b])[a,b]=[b,a];
    const key=a*8+b;if(cache.has(key))return cache.get(key);
    const t=v[a]/(v[a]-v[b]),p=coord[a].map((n,j)=>Math.fround(n+(coord[b][j]-n)*t));
    cache.set(key,p);return p;
   }
   for(const t of tet){
    const inside=t.filter(a=>v[a]>0),outside=t.filter(a=>v[a]<0);
    if(!inside.length||!outside.length)continue;
    const direction=sub(coord[outside[0]],coord[inside[0]]);
    if(inside.length===1){const a=inside[0],p=outside.map(b=>edge(a,b));write(...p,direction);}
    else if(outside.length===1){const b=outside[0],p=inside.map(a=>edge(a,b));write(...p,direction);}
    else{const [a,b]=inside,[c,d]=outside,p=edge(a,c),q=edge(a,d),r=edge(b,d),s=edge(b,c);write(p,q,r,direction);write(p,r,s,direction);}
   }
  }
  low=high;
 }
 const n=triangles.length/3,out=new ArrayBuffer(84+50*n),d=new DataView(out);d.setUint32(80,n,true);
 for(let i=0;i<n;i++){
  const [a,b,c]=triangles.slice(i*3,i*3+3),normal=cross(sub(b,a),sub(c,a)),l=Math.hypot(...normal),offset=84+50*i;
  for(let j=0;j<3;j++){d.setFloat32(offset+4*j,l?normal[j]/l:0,true);for(let k=0;k<3;k++)d.setFloat32(offset+12+12*j+4*k,triangles[i*3+j][k],true);}
 }
 return out;
}
export function puffyImplicit({groups,footGroups,holeRings,crownClearance,params}){
 const rawEdges=groups.flatMap(g=>g.edges),footEdges=footGroups.flatMap(g=>g.edges);
 const {width,height,thickness:top,backThickness, inflation,surface,part,preserve}=params,back=Math.min(backThickness,top*.5),cap=top-back;
 const r=Math.min(inflation,Math.max(.4,(Math.min(width,height)-5)/5)),g=gridFor([...rawEdges,...footEdges],r,width,height);
 const reach=r+Math.max(3,crownClearance+1),raw=distanceGrid(rawEdges,g,reach),foot=distanceGrid(footEdges,g,reach,0);
 const holes=preserve&&holeRings.length?distanceGrid(holeRings.flatMap(r=>r.map((p,i)=>[p,r[(i+1)%r.length]])),g,reach,1):null;
 let maxRaw=0;for(const d of raw)maxRaw=Math.max(maxRaw,d);
 const crown=Math.min(r*1.9,crownClearance*.82,Math.max(0,maxRaw-g.h*.65));
 const start=Math.max(.18*r,r-cap*.24),peak=.46,shrink=Math.min(.4,Math.max(.08,inflation*.16));
 const z=zGrid(back,top,Math.min(.38,g.h)),N=raw.length;
 function profile(t){
  t=clamp(t,0,1);
  if(surface==='Pillow')return r*(.82+.18*Math.sqrt(Math.max(0,1-t*t)));
  if(t<=peak)return start+(r-start)*Math.sin(Math.PI/2*t/peak);
  const u=(t-peak)/(1-peak);return (r+crown)*Math.sqrt(Math.max(0,1-u*u))-crown;
 }
 function field(zz){
  const out=new Float32Array(N),offset=profile((zz-back)/cap);
  // Union at the color interface has a small internal overlap ONLY for the
  // single solid. The separate pieces are clipped to opposing exact planes.
  const overlap=part==='all'?Math.min(g.h*.14,back*.15):0;
  for(let i=0;i<N;i++){
   const a=Math.min(foot[i],zz,back+overlap-zz);
   let b=Math.min(raw[i]+offset,zz-back+overlap,top-zz);
   if(holes)b=Math.min(b,-holes[i]+shrink);
   const value=(part==='part_1'?a:part==='part_2'?b:Math.max(a,b))-iso;
   out[i]=Math.abs(value)<1e-7?-1e-7:value;
  }
  return out;
 }
 const result=extract(g,z,field);
 if(result.byteLength===84)throw Error('Empty implicit lettering');
 return result;
}
