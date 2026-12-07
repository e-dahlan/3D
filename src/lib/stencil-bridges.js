// Find detached islands in a triangulated stencil and connect each to the
// closest existing printable island. The added cylindrical hulls overlap both
// solids, so the next Manifold boolean union yields a continuous stencil.
export function stencilBridges(buffer,width,height){
 const d=new DataView(buffer),n=d.getUint32(80,true);
 const ids=new Map(),v=[],parent=[],size=[];
 function vertex(p){const key=p.map(x=>Math.round(x*10000)).join(',');let i=ids.get(key);if(i===undefined){i=v.length;ids.set(key,i);v.push(p);parent.push(i);size.push(1);}return i;}
 function root(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x;}
 function link(a,b){a=root(a);b=root(b);if(a===b)return;if(size[a]<size[b])[a,b]=[b,a];parent[b]=a;size[a]+=size[b];}
 for(let i=0;i<n;i++){const off=84+i*50+12;const f=[0,1,2].map(j=>vertex([0,1,2].map(k=>d.getFloat32(off+j*12+k*4,true))));link(f[0],f[1]);link(f[1],f[2]);}
 const groups=new Map();v.forEach((p,i)=>{const r=root(i);if(Math.abs(p[2])<.005){if(!groups.has(r))groups.set(r,[]);groups.get(r).push(p);}});
 let clusters=[...groups.values()].sort((a,b)=>b.length-a.length),main=clusters.shift()||[],bridges=[];
 while(clusters.length){let best=Infinity,bi=-1,a,b;
  for(let i=0;i<clusters.length;i++)for(const p of clusters[i])for(const q of main){let d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<best){best=d;bi=i;a=p;b=q;}}
  if(bi<0)break;
  const r=Math.max(.4,width/2).toFixed(3);
  bridges.push('hull(){translate(['+a[0]+','+a[1]+'])circle(r='+r+',$fn=20);translate(['+b[0]+','+b[1]+'])circle(r='+r+',$fn=20);}');
  main.push(...clusters.splice(bi,1)[0]);
 }
 return bridges.join('\n');
}

// Orthogonal visual hulls can have disconnected 3D islands even when both
// projected silhouettes are connected. Join each to the nearest existing
// solid with a narrow round bridge, not a large block that hides the artwork.
export function solidBridges(buffer,width=1.2){
 const d=new DataView(buffer),count=d.getUint32(80,true),ids=new Map(),vertices=[],parent=[];
 const vertex=p=>{const key=p.map(x=>Math.round(x*10000)).join(',');if(ids.has(key))return ids.get(key);const id=vertices.length;ids.set(key,id);vertices.push(p);parent.push(id);return id;};
 const root=x=>{while(x!==parent[x]){parent[x]=parent[parent[x]];x=parent[x];}return x;};
 for(let i=0;i<count;i++){const o=84+i*50+12,f=[0,1,2].map(j=>vertex([0,1,2].map(k=>d.getFloat32(o+j*12+k*4,true))));parent[root(f[1])]=root(f[0]);parent[root(f[2])]=root(f[0]);}
 const groups=new Map();vertices.forEach((p,i)=>{const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(p);});
 const clusters=[...groups.values()].sort((a,b)=>b.length-a.length),main=clusters.shift()||[],links=[];
 while(clusters.length){let best=Infinity,index=-1,a,b;
  for(let i=0;i<clusters.length;i++)for(const p of clusters[i])for(const q of main){const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<best){best=d;index=i;a=p;b=q;}}
  if(index<0)break;const r=width/2;links.push('hull(){translate('+JSON.stringify(a)+')sphere(r='+r+',$fn=16);translate('+JSON.stringify(b)+')sphere(r='+r+',$fn=16);}');main.push(...clusters.splice(index,1)[0]);
 }
 return links.join('\n');
}

// Root any disconnected upper lattice island on the thin sculpture floor.
// Pick a low point of each connected shell, then overlap it with a vertical post.
export function latticePosts(buffer,floor,width=.9){
 const d=new DataView(buffer),count=d.getUint32(80,true),ids=new Map(),vertices=[],parent=[];
 const vertex=p=>{const key=p.map(x=>Math.round(x*10000)).join(',');if(ids.has(key))return ids.get(key);const id=vertices.length;ids.set(key,id);vertices.push(p);parent.push(id);return id;};
 const root=x=>{while(x!==parent[x]){parent[x]=parent[parent[x]];x=parent[x];}return x;};
 for(let i=0;i<count;i++){const o=84+i*50+12,f=[0,1,2].map(j=>vertex([0,1,2].map(k=>d.getFloat32(o+j*12+k*4,true))));parent[root(f[1])]=root(f[0]);parent[root(f[2])]=root(f[0]);}
 const groups=new Map();vertices.forEach((p,i)=>{const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(p);});
 return [...groups.values()].filter(g=>g.reduce((z,p)=>Math.min(z,p[2]),Infinity)>floor+.03).map(g=>{const low=g.reduce((a,b)=>a[2]<b[2]?a:b),near=g.filter(p=>p[2]<low[2]+.25),x=near.reduce((n,p)=>n+p[0],0)/near.length,y=near.reduce((n,p)=>n+p[1],0)/near.length;
 return `translate([${x.toFixed(5)},${y.toFixed(5)},${floor-.16}])cylinder(h=${(low[2]-floor+.85).toFixed(5)},d=${width},$fn=12);`;
 }).join('\n');
}
