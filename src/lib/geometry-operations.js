import {calibrationSource} from './calibration.js';
import {generateDesign} from './design-generators.js';
import {assemblyCollision} from './assembly-collision.js';
import {designSource,compileDesign,connectorSource,printability} from './designer-tools.js';
import {fittedTextModule} from './text-fit.js';
import {preprocess} from './arabic.js';
import {decodeGrid} from './image-models.js';
import {bounds,moved} from './three-mf.js';
import {triangleCount,triangles,meshBuffer,combineBuffers,signedVolume,requireClosed,spatialMesh,cavityMesh,wallSamples,arrangeMeshes,independentSolids,prepareClosed,hollowSection} from './advanced-geometry.js';

async function checkedCSG(source,fonts,files){
 const {compile}=await import('./compiler.js');const output=await compile(source,fonts,()=>{},false,files);requireClosed(output);return output;
}
const valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
export async function geometryOperation(data,fonts={},progress=()=>{}){
 const {operation}=data;let {buffer}=data;
 if(['svg','relief','box','bracket'].includes(operation)){progress(15);return {buffer:await generateDesign(data,fonts)};}
 if(operation==='calibrationCoupon'){progress(15);const buffer=await compileDesign(calibrationSource(data),fonts);if(bounds([{buffer}]).size.some((n,i)=>n>data.bed[i]+.01))throw Error('bed-fit');return {buffer};}
 if(operation==='assemblyCheck')return {assemblyReport:await assemblyCollision(data.assembly,progress)};
 if(operation==='designer'||operation==='connector'){
  progress(15);return {buffer:await compileDesign(operation==='designer'?designSource(data.shapes):connectorSource(data),fonts)};
 }
 if(operation==='printability'){if(!buffer)throw Error('model-required');return {printability:printability(buffer,data)};}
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
 if(operation==='arrange'&&!data.separate)return {groups:arrangeMeshes(buffer,data.bed,data)};
 progress(5);const prepared=prepareClosed(buffer);buffer=prepared.buffer;const repaired=prepared.repaired;
 if(operation==='arrange')return {groups:arrangeMeshes(buffer,data.bed,data),repaired};
 if(operation==='separate'){
  const parts=independentSolids(buffer);if(parts.length>200)throw Error('part-count');
  if(parts.length===1)throw Error('one-solid');
  return {groups:parts.map(m=>{const b=bounds([m]);return [moved(m,2,[-(b.min[0]+b.max[0])/2,-(b.min[1]+b.max[1])/2,-b.min[2]])]}),components:parts.length,repaired};
 }
 if(operation==='walls')return {...wallSamples(buffer),repaired};
 if(operation==='hollow'){
  const cavity=cavityMesh(buffer,data.wall,progress),negative=meshBuffer(triangles(cavity.buffer).map(([a,b,c])=>[a,c,b])),out=combineBuffers([buffer,negative]);requireClosed(out,600000);
  const before=signedVolume(buffer),after=signedVolume(out);if(after<=0||after>=before)throw Error('no-cavity');
  return {buffer:out,step:cavity.step,removed:100*(1-after/before),section:hollowSection(buffer,cavity.buffer),repaired};
 }
 if(operation==='flexi'){
  // Articulated conversion for shallow, solid objects. Each seam must have
  // enough material on both sides for a real overlapping pin joint.
  const count=+data.flexCount,d=+data.flexPin,clear=+data.containerClearance,b=bounds([{buffer}]),[w,h,z]=b.size,r=d/2+1.8,gap=r+.5;
  if(!Number.isInteger(count)||count<2||count>8||!valid(d,2.4,5)||!valid(clear,.15,.7)||z<4||z>24||h<2*r+4||w/count<2*gap+4)throw Error('invalid-values');
  if(independentSolids(buffer).length!==1)throw Error('closed-solid');
  const spatial=spatialMesh(buffer),bottom=b.min[2],mid=bottom+z/2,ys=Array.from({length:25},(_,i)=>b.min[1]+h*(i+1)/26).sort((a,c)=>Math.abs(a-(b.min[1]+h/2))-Math.abs(c-(b.min[1]+h/2))),seams=[];
  for(let i=1;i<count;i++){
   const x=b.min[0]+w*i/count;
   const y=ys.find(y=>[-1,1].every(side=>{
     const ax=x+side*(gap+1.5),zz=side<0?[bottom+.65,mid-.45]:[mid+.45,b.max[2]-.65];
     return zz.every(q=>[-r*.65,0,r*.65].every(dy=>spatial.inside([ax,y+dy,q])));
   }));
   if(y===undefined)throw Error('flexi-joint');
   seams.push({x,y});
  }
  const lug=(s,side)=>{
   const lower=side<0,zz=lower?bottom:mid+clear/2,H=z/2-clear/2;
   return 'translate([0,0,'+zz+'])linear_extrude('+H+')difference(){hull(){translate(['+s.x+','+s.y+'])circle(r='+r+',$fn=40);translate(['+(s.x+side*(gap+2.0))+','+s.y+'])circle(r='+r*.72+',$fn=32);}translate(['+s.x+','+s.y+'])circle(d='+(d+clear)+',$fn=40);}';
  };
  const pieces=[];
  for(let i=0;i<count;i++){
   const lo=i===0?b.min[0]-1:seams[i-1].x+gap,hi=i===count-1?b.max[0]+1:seams[i].x-gap;
   let code='union(){intersection(){import("source.stl");translate('+JSON.stringify([lo,b.min[1]-1,bottom-1])+')cube('+JSON.stringify([hi-lo,h+2,z+2])+');}';
   if(i>0)code+=lug(seams[i-1],1);if(i<count-1)code+=lug(seams[i],-1);code+='}';
   progress(15+Math.round(i/count*60));const out=await checkedCSG(code,fonts,{'source.stl':buffer});if(independentSolids(out).length!==1)throw Error('flexi-joint');pieces.push(out);
  }
  const pinCode='for(i=[0:'+(count-2)+'])translate([i*'+(d+5)+',0,0])union(){cylinder(h=1.4,d='+(d+2.4)+',$fn=40);translate([0,0,1.3])cylinder(h='+(z+.3)+',d='+d+',$fn=40);}';
  pieces.push(await checkedCSG(pinCode,fonts,{}));
  const groups=arrangeMeshes(combineBuffers(pieces.map((b,i)=>{const a=bounds([{buffer:b}]);return moved({buffer:b,part:'flex-'+i},2,[i*(w+2*r+10)-a.min[0],-a.min[1],-a.min[2]]).buffer;})),data.bed,{separate:true,copies:1,gap:4});
  return {groups,repaired};
 }
 if(operation==='mold'){
  const wall=+data.wall,box=bounds([{buffer}]);if(!valid(wall,2,25))throw Error('invalid-values');
  const lo=box.min.map((n,i)=>n-wall),size=[box.size[0]+2*wall,box.size[1]+2*wall,box.size[2]+wall-.05];
  if(size.some((n,i)=>n>data.bed[i]+.01))throw Error('bed-fit');
  progress(35);
  const code='translate('+JSON.stringify(lo.map(n=>-n))+')difference(){translate('+JSON.stringify(lo)+')cube('+JSON.stringify(size)+');import("source.stl");}';
  return {buffer:await checkedCSG(code,fonts,{'source.stl':buffer}),repaired};
 }
 if(operation==='container'){
  const wall=+data.wall,clear=+data.containerClearance,cut=+data.cutPercent,box=bounds([{buffer}]);
  if(!valid(wall,1,12)||!valid(clear,.1,.8)||!valid(cut,45,85))throw Error('invalid-values');
  const z=box.min[2]+box.size[2]*cut/100,lip=Math.min(3,wall*1.5),lo=box.min.map(n=>n-2),xy=[box.size[0]+4,box.size[1]+4];
  const cavity=cavityMesh(buffer,wall,progress);
  const cb=bounds([{buffer:cavity.buffer}]);if(z<=cb.min[2]+lip+.3||z>=cb.max[2]-.3)throw Error('no-cavity');
  const lower='translate('+JSON.stringify(lo)+')cube('+JSON.stringify([...xy,z-lo[2]])+');';
  const upper='translate('+JSON.stringify([lo[0],lo[1],z])+')cube('+JSON.stringify([...xy,box.max[2]-z+2])+');';
  const profile='module profile(){intersection(){projection(cut=true)translate([0,0,'+(-z)+'])import("cavity.stl");projection(cut=true)translate([0,0,'+(-z+lip)+'])import("cavity.stl");}}';
  const bodyCode='difference(){intersection(){import("source.stl");'+lower+'}import("cavity.stl");}';
  const lidCode=profile+'union(){intersection(){import("source.stl");'+upper+'}translate([0,0,'+(z-lip)+'])linear_extrude('+(lip+.15)+')difference(){offset(delta='+(-clear)+')profile();offset(delta='+(-clear-Math.max(.8,wall*.65))+')profile();}}';
  const inputs={'source.stl':buffer,'cavity.stl':cavity.buffer};
  progress(80);const body=await checkedCSG(bodyCode,fonts,inputs),lid=await checkedCSG(lidCode,fonts,inputs);
  const ground=(b,part)=>{const a=bounds([{buffer:b}]);return [moved({buffer:b,part},2,[-(a.min[0]+a.max[0])/2,-(a.min[1]+a.max[1])/2,-a.min[2]])]};
  const groups=[ground(body,'body'),ground(lid,'lid')];if(groups.some(g=>bounds(g).size.some((n,i)=>n>data.bed[i]+.01)))throw Error('bed-fit');
  return {groups,repaired};
 }
 if(operation==='merge'){
  let {second,offset}=data;if(!second||!Array.isArray(offset)||offset.length!==3||!offset.every(n=>valid(n,-2000,2000)))throw Error('invalid-values');const secondPrepared=prepareClosed(second);second=secondPrepared.buffer;
  if(triangleCount(buffer)+triangleCount(second)>350000)throw Error('mesh-limit');progress(35);
  const mode=data.booleanMode||'union';if(!['union','difference','intersection'].includes(mode))throw Error('invalid-values');
  const output=await checkedCSG(mode+'(){import("source.stl");translate('+JSON.stringify(offset)+')import("second.stl");}',fonts,{'source.stl':buffer,'second.stl':second});
  return {buffer:output,components:independentSolids(output).length,repaired:repaired||secondPrepared.repaired};
 }
 if(operation==='mark'||operation==='texture'){
  let {side='z+',u=50,v=50,width=20,height=10,depth=.8,mode='raise',label='',logo,threshold=128,invert=false,autoFit=false}=data;
  if(!['x+','x-','y+','y-','z+','z-'].includes(side)||!valid(u,0,100)||!valid(v,0,100)||!valid(width,1,500)||!valid(height,1,500)||!valid(depth,.2,15)||!['raise','engrave'].includes(mode))throw Error('invalid-values');
  const axis='xyz'.indexOf(side[0]),sign=side[1]==='+'?1:-1,axes=axis===1?[0,2]:[(axis+1)%3,(axis+2)%3],box=bounds([{buffer}]),X=[0,0,0],Y=[0,0,0],N=[0,0,0];
  const horizontalSign=axis===1?-sign:sign;X[axes[0]]=horizontalSign;Y[axes[1]]=1;N[axis]=sign;
  const mesh=spatialMesh(buffer),ray=N.map(x=>-x),overlap=Math.min(.25,depth/2),required=mode==='engrave'?depth+.6:overlap+.08;
  const placement=(U,V,W,H,steps)=>{
   if(W>box.size[axes[0]]||H>box.size[axes[1]])return null;
   const center=[0,0,0];center[axes[0]]=box.min[axes[0]]+box.size[axes[0]]*(horizontalSign===1?U:100-U)/100;center[axes[1]]=box.min[axes[1]]+box.size[axes[1]]*V/100;center[axis]=sign===1?box.max[axis]+1:box.min[axis]-1;
   const hit=mesh.hits(center,ray)[0];if(!Number.isFinite(hit))return null;
   for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){
    const p=center.map((a,k)=>a+X[k]*W*(i/steps-.5)+Y[k]*H*(j/steps-.5)),h=mesh.hits(p,ray);
    if(h.length<2||Math.abs(h[0]-hit)>.025||h[1]-h[0]<required)return null;
   }
   return {origin:center.map((x,k)=>x+ray[k]*hit),u:U,v:V,width:W,height:H};
  };
  let fitted=placement(u,v,width,height,20);
  if(!fitted&&autoFit){
   const factor=Math.min(1,box.size[axes[0]]*.88/width,box.size[axes[1]]*.88/height);
   const points=[[u,v],...Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>[10+10*i,10+10*j])).flat()].sort((a,b)=>Math.hypot(a[0]-u,a[1]-v)-Math.hypot(b[0]-u,b[1]-v));
   for(const scale of [1,.85,.7,.55,.4,.3]){const W=width*factor*scale,H=height*factor*scale;if(Math.min(W,H)<1)continue;for(const [U,V] of points){if(!placement(U,V,W,H,5))continue;fitted=placement(U,V,W,H,20);if(fitted)break;}if(fitted)break;}
  }
  if(!fitted)throw Error('surface-fit');({u,v,width,height}=fitted);
  let art='',prefix='';
  const grid=decodeGrid(logo);if(logo&&!grid)throw Error('empty-art');
  if(grid){
   const scale=Math.min(width/grid.w,height/grid.h),w=grid.w*scale,h=grid.h*scale,rects=[];
   for(let y=0;y<grid.h;y++)for(let x=0;x<grid.w;){const filled=i=>invert?grid.p[y*grid.w+i]>=threshold:grid.p[y*grid.w+i]<threshold;if(!filled(x)){x++;continue;}let end=x+1;while(end<grid.w&&filled(end))end++;const pad=scale*.025,lo=Math.max(-w/2,x*scale-w/2-pad),hi=Math.min(w/2,end*scale-w/2+pad),bottom=Math.max(-h/2,h/2-(y+1)*scale-pad),top=Math.min(h/2,h/2-y*scale+pad);rects.push('translate(['+lo+','+bottom+'])square(['+(hi-lo)+','+(top-bottom)+']);');x=end;}
   if(!rects.length)throw Error('empty-art');art='union(){'+rects.join('')+'}';
  }else if(operation==='texture'){
   const pitch=+data.texturePitch,pattern=data.texturePattern;
   if(!valid(pitch,2,25)||!['dots','ribs','diamonds'].includes(pattern)||width*height/(pitch*pitch)>2500)throw Error('invalid-values');
   const nx=Math.max(1,Math.floor(width/pitch)),ny=Math.max(1,Math.floor(height/pitch)),x=(nx-1)*pitch/2,y=(ny-1)*pitch/2;
   art=pattern==='ribs'?'for(i=[0:'+(nx-1)+'])translate([i*'+pitch+'-'+x+',0])square(['+(pitch*.30)+','+(height*.94)+'],center=true);':
      'for(i=[0:'+(nx-1)+'],j=[0:'+(ny-1)+'])translate([i*'+pitch+'-'+x+',j*'+pitch+'-'+y+'])'+(pattern==='dots'?'circle(d='+(pitch*.48)+',$fn=24);':'rotate(45)square(['+(pitch*.38)+','+(pitch*.38)+'],center=true);');
  }else{
   const text=String(label).trim().slice(0,90);if(!text)throw Error('empty-art');prefix=fittedTextModule([text]);art='d3_fit('+JSON.stringify(preprocess(text,'native'))+',"Liberation Sans:style=Bold",'+height+','+width+','+height+');';
  }
  const origin=fitted.origin,matrix=[0,1,2].map(k=>[X[k],Y[k],N[k],origin[k]]).concat([[0,0,0,1]]),
    z=mode==='raise'?-overlap:-depth,h=mode==='raise'?depth+overlap:depth+.1;
  const code=prefix+(mode==='raise'?'union':'difference')+'(){import("source.stl");multmatrix('+JSON.stringify(matrix)+')translate([0,0,'+z+'])linear_extrude('+h+'){'+art+'}}';
  progress(65);const out=await checkedCSG(code,fonts,{'source.stl':buffer}),a=signedVolume(buffer),b=signedVolume(out);
  if(mode==='raise'?b<=a+1e-5:b>=a-1e-5)throw Error('empty-art');
  if(mode==='raise'&&independentSolids(out).length>independentSolids(buffer).length)throw Error('surface-fit');
  return {buffer:out,repaired,placement:{u,v,width,height,side}};
 }
 throw Error('invalid-values');
}
