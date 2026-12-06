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
