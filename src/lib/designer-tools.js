import {triangles,requireClosed,prepareClosed,wallSamples} from './advanced-geometry.js';
import {bounds} from './three-mf.js';
import {preprocess} from './arabic.js';
const valid=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
const vector=(v,a,b)=>Array.isArray(v)&&v.length===3&&v.every(x=>valid(x,a,b));
export function designSource(shapes){
 if(!Array.isArray(shapes)||!shapes.length||shapes.length>24||shapes[0].mode!=='add')throw Error('invalid-values');
 let code='';
 for(const s of shapes){
  if(!vector(s.size,.2,1000)||!vector(s.position,-2000,2000)||!vector(s.rotation,-360,360)||!['add','subtract','intersect'].includes(s.mode))throw Error('invalid-values');
  const [x,y,z]=s.size;let shape;
  if(s.kind==='box')shape='cube('+JSON.stringify(s.size)+',center=true);';
  else if(s.kind==='cylinder'||s.kind==='cone')shape='scale([1,'+y/x+',1])cylinder(h='+z+',d1='+x+',d2='+(s.kind==='cone'?0:x)+',center=true,$fn=96);';
  else if(s.kind==='sphere')shape='scale('+JSON.stringify(s.size.map(v=>v/2))+')sphere(r=1,$fn=80);';
  else if(s.kind==='text'){const label=String(s.label||'').trim().slice(0,60);if(!label)throw Error('empty-art');shape='resize(['+x+','+y+','+z+'])linear_extrude(height=1,center=true)text('+JSON.stringify(preprocess(label,'native'))+',size=10,font="Cairo",halign="center",valign="center");';}
  else throw Error('invalid-values');
  const part='translate('+JSON.stringify(s.position)+')rotate('+JSON.stringify(s.rotation)+')'+shape;
  code=code?({add:'union',subtract:'difference',intersect:'intersection'}[s.mode])+'(){'+code+part+'}':part;
 }
 return code;
}
export async function compileDesign(code,fonts={},files={}){
 const {compile}=await import('./compiler.js');const buffer=await compile(code,fonts,()=>{},false,files);requireClosed(buffer);return buffer;
}
// A pair of printable sliding-joint coupons. Positive radial clearance is
// applied to the female profile. The open-ended groove allows insertion.
export function connectorSource({joint='dovetail',width=8,depth=4,height=12,clearance=.25}={}){
 if(!['dovetail','tongue'].includes(joint)||!valid(width,3,20)||!valid(depth,2,10)||!valid(height,5,40)||!valid(clearance,.1,.8))throw Error('invalid-values');
 const h=width/2,neck=joint==='dovetail'?h*.62:h,w=width+8,block=depth+8,profile=[[-.2,-neck],[depth,-h],[depth,h],[-.2,neck]];
 return 'module key(){polygon('+JSON.stringify(profile)+');} linear_extrude('+height+')union(){translate(['+(-block)+','+(-w/2)+'])square(['+block+','+w+']);key();} translate(['+(depth+8)+',0,0])linear_extrude('+height+')difference(){translate([0,'+(-w/2)+'])square(['+block+','+w+']);offset(delta='+clearance+')key();}';
}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
export function pointMeasurement(points,mode){
 if(points.length<2)return null;
 const a=sub(points[1],points[0]),ab=Math.hypot(...a);
 if(mode==='distance')return ab;
 if(points.length<3)return null;
 const b=sub(points[2],points[1]),bc=Math.hypot(...b),ac=Math.hypot(...sub(points[2],points[0]));
 if(Math.min(ab,bc,ac)<1e-8)return null;
 if(mode==='angle')return Math.acos(Math.max(-1,Math.min(1,-dot(a,b)/(ab*bc))))*180/Math.PI;
 const twiceArea=Math.hypot(...cross(a,b));return twiceArea<1e-8?null:ab*bc*ac/twiceArea;
}
// Six axis-aligned orientation candidates, geometric overhang area and
// directional thickness samples; not a support generator or strength test.
export function printability(buffer,{nozzle=.4,angle=45,layer=.2,minWall=nozzle*2}={}){
 if(!valid(nozzle,.15,1.5)||!valid(angle,10,80)||!valid(layer,.05,.8)||!valid(minWall,.05,3))throw Error('invalid-values');
 const {buffer:clean,repaired}=prepareClosed(buffer),box=bounds([{buffer:clean}]),dirs=[[2,1],[2,-1],[0,1],[0,-1],[1,1],[1,-1]];
 const scores=dirs.map(([axis,sign])=>({axis,sign,area:0,contact:0,height:box.size[axis]}));
 let total=0;
 for(const f of triangles(clean)){
  const n=cross(sub(f[1],f[0]),sub(f[2],f[0])),len=Math.hypot(...n);if(!len)continue;
  const area=len/2;total+=area;
  for(const s of scores){
   const base=s.sign===1?box.min[s.axis]:box.max[s.axis];
   const ground=f.every(p=>Math.abs(p[s.axis]-base)<=Math.max(.0001,layer*.1));
   const normal=n[s.axis]*s.sign/len;
   if(ground&&normal<-.95)s.contact+=area;
   else if(normal< -Math.sin(angle*Math.PI/180))s.area+=area;
  }
 }
 const samples=wallSamples(clean,1200);
 return {nozzle,angle,layer,minWall,scores:scores.sort((a,b)=>a.area-b.area||b.contact-a.contact||a.height-b.height),total,thin:samples.samples.filter(s=>s.t<minWall).length,sampleCount:samples.samples.length,minimum:samples.samples.reduce((m,s)=>Math.min(m,s.t),Infinity),repaired};
}
