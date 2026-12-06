// Local image processing: never upload photos or artwork. Bounded grayscale
// grids keep generated SCAD deterministic and prevent enormous meshes.
export const imageModels=['lithophane','wax_stamp','logo_cookie'];
export const MAX_IMAGE_GRID=64;
export function decodeGrid(value){
 try{const p=typeof value==='string'?JSON.parse(value):value;
  if(p&&Number.isInteger(p.w)&&Number.isInteger(p.h)&&p.w>=2&&p.h>=2&&p.w<=MAX_IMAGE_GRID&&p.h<=MAX_IMAGE_GRID&&Array.isArray(p.p)&&p.p.length===p.w*p.h&&p.p.every(n=>Number.isInteger(n)&&n>=0&&n<=255))return p;
 }catch{}return null;
}
export function defaultGrid(){
 const w=40,h=30,p=[];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/(w-1),y=j/(h-1),sun=(x-.76)**2+(y-.70)**2<.012;
  const ridge=.28+.12*Math.sin(x*11)+.08*Math.cos(x*19);
  p.push(sun?247:y<ridge?Math.round(55+y*130):Math.round(168+72*y));
 }return {w,h,p};
}
export async function imageGrid(file,max=MAX_IMAGE_GRID){
 if(!file||!/^image\/(png|jpeg|webp|bmp|gif)$/.test(file.type)||file.size>12*1024*1024)throw Error('Select a PNG, JPEG or WebP image (maximum 12 MB).');
 const bitmap=await createImageBitmap(file);
 try{
  const ratio=Math.min(max/bitmap.width,max/bitmap.height),w=Math.max(2,Math.round(bitmap.width*ratio)),h=Math.max(2,Math.round(bitmap.height*ratio));
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(bitmap,0,0,w,h);
  const data=ctx.getImageData(0,0,w,h).data,p=[];
  for(let i=0;i<data.length;i+=4)p.push(Math.round(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2]));
  return JSON.stringify({w,h,p});
 }finally{bitmap.close();}
}
const fmt=n=>Math.round(n*1e5)/1e5;
export function lithophaneCode(params){
 const grid=decodeGrid(params.image_data)||defaultGrid(),{w,h,p}=grid;
 const width=Number(params.width)||100,height=Number(params.height)||75,a=Math.max(.6,Number(params.min_thickness)||.8),b=Math.max(a+.2,Number(params.max_thickness)||3.2),verts=[],faces=[],n=w*h;
 for(let layer=0;layer<2;layer++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const v=p[(h-1-y)*w+x]/255;
  verts.push([fmt((x/(w-1)-.5)*width),fmt((y/(h-1)-.5)*height),layer?fmt(a+(b-a)*(params.image_invert?v:1-v)):0]);
 }
 // OpenSCAD polyhedron expects clockwise winding as seen from outside.
 const tri=(a,b,c)=>faces.push([c,b,a]);
 for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
  const i=y*w+x,j=i+1,k=i+w,l=k+1;
  tri(i,k,j);tri(j,k,l);tri(i+n,j+n,k+n);tri(j+n,l+n,k+n);
 }
 const ring=[...Array.from({length:w},(_,i)=>i),...Array.from({length:h-1},(_,i)=>(i+2)*w-1),...Array.from({length:w-1},(_,i)=>n-2-i),...Array.from({length:h-2},(_,i)=>(h-2-i)*w)];
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];tri(a,b,b+n);tri(a,b+n,a+n);}
 return 'polyhedron(points='+JSON.stringify(verts)+',faces='+JSON.stringify(faces)+',convexity=10);';
}
export function imageMaskCode(params){
 const grid=decodeGrid(params.image_data);if(!grid)return 'module uploaded_art(w,h){}';
 const {w,h,p}=grid,threshold=Number(params.image_threshold)||128,rows=[];
 const foreground=p.map(v=>params.image_invert?v>threshold:v<threshold);
 if(params.tool_mode==='cutter'){
  // Keep only the exterior silhouette: fill enclosed counters/holes, so the
  // cutter follows the outer boundary while the stamp retains inner detail.
  const exterior=new Set(),queue=[];
  const visit=i=>{if(i>=0&&i<foreground.length&&!foreground[i]&&!exterior.has(i)){exterior.add(i);queue.push(i);}};
  for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
  for(let k=0;k<queue.length;k++){const i=queue[k],x=i%w,y=Math.floor(i/w);if(x>0)visit(i-1);if(x<w-1)visit(i+1);if(y>0)visit(i-w);if(y<h-1)visit(i+w);}
  for(let i=0;i<foreground.length;i++)foreground[i]=!exterior.has(i);
 }
 // Consecutive foreground pixels become rectangles instead of thousands
 // of individual boolean operations. Preserve aspect ratio and smooth edges.
 for(let y=0;y<h;y++){let start=-1;for(let x=0;x<=w;x++){
  const on=x<w&&foreground[y*w+x];
  if(on&&start<0)start=x;
  if(!on&&start>=0){rows.push([start,y,x-start]);start=-1;}
 }}
 if(!rows.length)throw Error('No artwork detected. Adjust the image threshold or invert the image.');
 return 'module uploaded_art(w,h){s=min(w/'+w+',h/'+h+');scale([s,s])translate(['+(-w/2)+','+(-h/2)+'])offset(delta=-.12)offset(r=.3)union(){'+rows.map(([x,y,len])=>'translate(['+x+','+(h-y-1)+'])square(['+len+',1]);').join('')+'}}';
}
