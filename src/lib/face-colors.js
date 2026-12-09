// One RGB value per actual STL triangle. 0xffffffff is the unpainted sentinel.
// Use ArrayBuffer so project archives store binary data rather than huge JSON.
export const UNPAINTED=0xffffffff,DEFAULT_COLOR='#d1d8e1',MAX_PAINT_TRIANGLES=350000;
export const countFaces=b=>new DataView(b).getUint32(80,true);
export const rgbValue=c=>/^#[0-9a-f]{6}$/i.test(c)?parseInt(c.slice(1),16):UNPAINTED;
export const rgbHex=v=>'#'+(v&0xffffff).toString(16).padStart(6,'0');
export function colorArray(buffer,colors){
 const n=countFaces(buffer);if(n>MAX_PAINT_TRIANGLES)throw Error('mesh-limit');
 if(colors instanceof ArrayBuffer&&colors.byteLength===n*4)return new Uint32Array(colors.slice(0));
 const a=new Uint32Array(n);a.fill(UNPAINTED);return a;
}
export function colorAt(colors,i,fallback=DEFAULT_COLOR){
 if(!(colors instanceof ArrayBuffer)||i<0||i*4>=colors.byteLength)return fallback;
 const v=new Uint32Array(colors)[i];return v<=0xffffff?rgbHex(v):fallback;
}
export function paintFace(buffer,colors,index,color,mode='face'){
 const n=countFaces(buffer);if(!Number.isInteger(index)||index<0||index>=n)throw Error('invalid-values');
 const out=colorArray(buffer,colors),v=rgbValue(color);
 if(mode==='all'){out.fill(v);return out.buffer;}
 out[index]=v;if(mode!=='plane')return out.buffer;
 // Flood only connected, coplanar triangles; never paint a disconnected
 // parallel surface. Exact shared edges preserve imported mesh boundaries.
 const d=new DataView(buffer),key=(i,j)=>[0,1,2].map(k=>d.getFloat32(96+50*i+j*12+k*4,true)).join(',');
 const normal=i=>[0,1,2].map(k=>d.getFloat32(84+50*i+k*4,true));
 const base=normal(index),origin=[0,1,2].map(k=>d.getFloat32(96+50*index+k*4,true));
 const matches=i=>{const a=normal(i);if(a.reduce((sum,x,k)=>sum+x*base[k],0)<.99999)return false;
  return Math.abs(base.reduce((sum,x,k)=>sum+x*(d.getFloat32(96+50*i+k*4,true)-origin[k]),0))<.001;};
 const edges=new Map(),faceEdges=i=>{const v=[0,1,2].map(j=>key(i,j));return v.map((x,j)=>[x,v[(j+1)%3]].sort().join('|'));};
 for(let i=0;i<n;i++)if(matches(i))for(const k of faceEdges(i)){const a=edges.get(k)||[];a.push(i);edges.set(k,a);}
 const seen=new Set([index]),queue=[index];
 for(let k=0;k<queue.length;k++)for(const e of faceEdges(queue[k]))for(const j of edges.get(e)||[])if(!seen.has(j)){seen.add(j);queue.push(j);out[j]=v;}
 return out.buffer;
}
export function sliceFaces(buffer,start,count){
 const n=countFaces(buffer);if(!Number.isInteger(start)||!Number.isInteger(count)||start<0||count<1||start+count>n)throw Error('invalid-values');
 const out=new ArrayBuffer(84+50*count);new DataView(out).setUint32(80,count,true);
 new Uint8Array(out,84).set(new Uint8Array(buffer,84+50*start,50*count));return out;
}
export function coloredParts(mesh,partRanges){
 const n=countFaces(mesh.buffer);
 if(!Array.isArray(partRanges)||partRanges.length<2||partRanges.length>200||partRanges.reduce((a,p)=>a===p.start?a+p.count:NaN,0)!==n)return [mesh];
 return partRanges.map((p,i)=>({...mesh,part:'import-part-'+i,partName:p.name,buffer:sliceFaces(mesh.buffer,p.start,p.count),faceColors:mesh.faceColors?.slice(p.start*4,(p.start+p.count)*4)}));
}
