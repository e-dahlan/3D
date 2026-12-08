import {fittedTextModule} from './text-fit.js';
import {preprocess} from './arabic.js';
import {decodeGrid} from './image-models.js';
import {bounds,moved} from './three-mf.js';
import {triangleCount,triangles,meshBuffer,combineBuffers,signedVolume,requireClosed,spatialMesh,cavityMesh,wallSamples,arrangeMeshes,independentSolids} from './advanced-geometry.js';

async function checkedCSG(source,fonts,files){
 const {compile}=await import('./compiler.js');const output=await compile(source,fonts,()=>{},false,files);requireClosed(output);return output;
}
const valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
export async function geometryOperation(data,fonts={},progress=()=>{}){
 const {operation,buffer}=data;
 if(operation==='calibrate'){
  const {diameter=5,shape='round',clearances=[.1,.2,.3,.4,.5]}=data;
  if(!valid(diameter,2,12)||!['round','square'].includes(shape)||clearances.length!==5||clearances.some(c=>!valid(c,.05,1)))throw Error('invalid-values');
  const pitch=diameter+7,h=diameter+8,w=pitch*5+3;
  const profile=(d,z)=>shape==='round'?'cylinder(d='+d+',h='+z+',$fn=64);':'translate(['+(-d/2)+','+(-d/2)+',0])cube(['+d+','+d+','+z+']);';
  let code='difference(){cube(['+w+','+h+',5]);';
  clearances.forEach((c,i)=>{code+='translate(['+(pitch*(i+.5)+1.5)+','+(h/2+1)+',-1])'+profile(diameter+2*c,7);});
  code+='}';
  clearances.forEach((c,i)=>{code+='translate(['+(pitch*(i+.5)+1.5)+',2,4.9])linear_extrude(.65)text('+JSON.stringify(c.toFixed(2))+',size=2.5,font="Liberation Sans:style=Bold",halign="center",valign="center");'});
  // A single matching nominal pin with a flange for extracting it.
  code+='translate(['+(diameter+5)/2+','+(-diameter-7)+',0])union(){'+profile(diameter+4,2)+'translate([0,0,1.9])'+profile(diameter,7)+'}';
  return {buffer:await checkedCSG(code,fonts,{})};
 }
 if(!buffer)throw Error('model-required');
 if(operation==='arrange')return {groups:arrangeMeshes(buffer,data.bed,data)};
 if(operation==='separate')return {groups:arrangeMeshes(buffer,data.bed,{copies:1,gap:data.gap,separate:true})};
 if(operation==='walls')return wallSamples(buffer);
 requireClosed(buffer);
 if(operation==='hollow'){
  const cavity=cavityMesh(buffer,data.wall,progress),negative=meshBuffer(triangles(cavity.buffer).map(([a,b,c])=>[a,c,b])),out=combineBuffers([buffer,negative]);requireClosed(out);
  const before=signedVolume(buffer),after=signedVolume(out);if(after<=0||after>=before)throw Error('no-cavity');
  return {buffer:out,step:cavity.step,removed:100*(1-after/before)};
 }
 if(operation==='merge'){
  const {second,offset}=data;if(!second||!offset?.every(n=>valid(n,-2000,2000)))throw Error('invalid-values');requireClosed(second);
  if(triangleCount(buffer)+triangleCount(second)>350000)throw Error('mesh-limit');progress(35);
  const output=await checkedCSG('union(){import("source.stl");translate('+JSON.stringify(offset)+')import("second.stl");}',fonts,{'source.stl':buffer,'second.stl':second});
  return {buffer:output,components:independentSolids(output).length};
 }
 if(operation==='mark'){
  if(triangleCount(buffer)>120000)throw Error('mesh-limit');
  const {side='z+',u=50,v=50,width=20,height=10,depth=.8,mode='raise',label='',logo,threshold=128,invert=false}=data;
  if(!['x+','x-','y+','y-','z+','z-'].includes(side)||!valid(u,0,100)||!valid(v,0,100)||!valid(width,1,500)||!valid(height,1,500)||!valid(depth,.2,15)||!['raise','engrave'].includes(mode))throw Error('invalid-values');
  const axis='xyz'.indexOf(side[0]),sign=side[1]==='+'?1:-1,axes=axis===1?[0,2]:[(axis+1)%3,(axis+2)%3],box=bounds([{buffer}]),X=[0,0,0],Y=[0,0,0],N=[0,0,0];
  const horizontalSign=axis===1?-sign:sign;X[axes[0]]=horizontalSign;Y[axes[1]]=1;N[axis]=sign;
  const center=[0,0,0];center[axes[0]]=box.min[axes[0]]+box.size[axes[0]]*(horizontalSign===1?u:100-u)/100;center[axes[1]]=box.min[axes[1]]+box.size[axes[1]]*v/100;center[axis]=sign===1?box.max[axis]+1:box.min[axis]-1;
  if(width>box.size[axes[0]]||height>box.size[axes[1]])throw Error('surface-fit');
  let art='',prefix='';
  const grid=decodeGrid(logo);
  if(grid){
   const scale=Math.min(width/grid.w,height/grid.h),w=grid.w*scale,h=grid.h*scale,rects=[];
   for(let y=0;y<grid.h;y++)for(let x=0;x<grid.w;){const filled=i=>invert?grid.p[y*grid.w+i]>=threshold:grid.p[y*grid.w+i]<threshold;if(!filled(x)){x++;continue;}let end=x+1;while(end<grid.w&&filled(end))end++;rects.push('translate(['+(x*scale-w/2)+','+(h/2-(y+1)*scale)+'])square(['+((end-x)*scale)+','+scale+']);');x=end;}
   if(!rects.length)throw Error('empty-art');art='union(){'+rects.join('')+'}';
  }else{
   const text=String(label).trim().slice(0,90);if(!text)throw Error('empty-art');prefix=fittedTextModule([text]);art='d3_fit('+JSON.stringify(preprocess(text,'native'))+',"Liberation Sans:style=Bold",'+height+','+width+','+height+');';
  }
  const mesh=spatialMesh(buffer),ray=N.map(x=>-x),hit=mesh.hits(center,ray)[0];if(!Number.isFinite(hit))throw Error('surface-fit');
  // Sample the whole requested rectangle, not just its center. Reject curved,
  // interrupted or thin faces instead of attaching a floating logo.
  const overlap=Math.min(.25,depth/2),required=mode==='engrave'?depth+.6:overlap+.08;
  for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
   const p=center.map((a,k)=>a+X[k]*width*(i/20-.5)+Y[k]*height*(j/20-.5)),h=mesh.hits(p,ray);
   if(h.length<2||Math.abs(h[0]-hit)>.025||h[1]-h[0]<required)throw Error('surface-fit');
  }
  const origin=center.map((x,k)=>x+ray[k]*hit),matrix=[0,1,2].map(k=>[X[k],Y[k],N[k],origin[k]]).concat([[0,0,0,1]]),
    z=mode==='raise'?-overlap:-depth,h=mode==='raise'?depth+overlap:depth+.1;
  const code=prefix+(mode==='raise'?'union':'difference')+'(){import("source.stl");multmatrix('+JSON.stringify(matrix)+')translate([0,0,'+z+'])linear_extrude('+h+'){'+art+'}}';
  progress(65);const out=await checkedCSG(code,fonts,{'source.stl':buffer}),a=signedVolume(buffer),b=signedVolume(out);
  if(mode==='raise'?b<=a+1e-5:b>=a-1e-5)throw Error('empty-art');
  if(mode==='raise'&&independentSolids(out).length>independentSolids(buffer).length)throw Error('surface-fit');
  return {buffer:out};
 }
 throw Error('invalid-values');
}
