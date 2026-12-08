// Split an oversized physical print group by exact Manifold CSG and, where
// the seam has sampled solid material, embed paired dowel sockets. Pins are
// separate printable parts. No scaling or automatic cutting of the source file.
import {compile} from './compiler.js';
import {bounds,packAssemblies} from './three-mf.js';
import {cutSpec,planJoints,pinPrimitive} from './joint-planner.js';
const fits=(g,bed)=>bounds(g).size.every((n,i)=>n<=bed[i]+.01);
export async function splitOversizedPlan(plan,bed,clearance=.25,log=()=>{},options={}){
 const out=[],pins=[],warnings=[],jointDetails=[];let steps=0,manual=options.manual;
 async function trim(group){
  const forced=manual;manual=null;
  if(!forced&&fits(group,bed)){out.push(group);return;}
  if(++steps>30)throw Error('Model requires too many pieces; reduce its dimensions.');
  let {box,axis,count,fraction,cut}=cutSpec(group,bed,forced,!!options.efficient);
  if(![0,1,2].includes(axis)||!Number.isFinite(cut)||fraction<=0||fraction>=1)throw Error("Invalid cutting plane");
  options.onProgress?.(steps);
  const main=[...group].sort((a,b)=>bounds([b]).size.reduce((x,y)=>x*y,1)-bounds([a]).size.reduce((x,y)=>x*y,1))[0];
  const requested=steps===1?options.jointPoints:undefined;
  let planned=null;
  if(options.connectors!==false){
   const opts={type:options.jointType,diameter:options.diameter,count:options.jointCount,points:requested,box};
   planned=planJoints(main.buffer,axis,cut,clearance,opts);
   if(requested&&(!requested.length||planned.invalid.length)){
    const e=Error('Manual joint position(s) do not have enough solid material: '+(planned.invalid.map(i=>i+1).join(', ')||'none'));e.code='manual-joints';throw e;
   }
   // If the suggested automatic seam is hollow, try nearby planes without
   // exceeding the planned number of printer-sized sections.
   if(!forced&&!requested&&!planned.joints.length){
    const left=Math.floor(count/2),min=Math.max(.06,1-(count-left)*bed[axis]/box.size[axis]),max=Math.min(.94,left*bed[axis]/box.size[axis]);
    for(const delta of [.025,-.025,.05,-.05,.08,-.08]){
     const f=Math.max(min,Math.min(max,fraction+delta));
     if(Math.abs(f-fraction)<.001)continue;
     const c=box.min[axis]+box.size[axis]*f,alt=planJoints(main.buffer,axis,c,clearance,opts);
     if(alt.joints.length){planned=alt;fraction=f;cut=c;break;}
    }
   }
  }
  const joints=planned?.joints||[];
  if(!joints.length)warnings.push('plain-joint');
  const tools=joints.map(j=>pinPrimitive(j,axis,clearance)).join('\n');
  const halves=[[],[]];
  for(let side=0;side<2;side++){
   const min=box.min.map(x=>x-1),max=box.max.map(x=>x+1);if(side===0)max[axis]=cut;else min[axis]=cut;
   for(const m of group){
    const b=bounds([m]);if(b.max[axis]<=min[axis]+1e-6||b.min[axis]>=max[axis]-1e-6)continue;
    let code='intersection(){import("mesh.stl");translate('+JSON.stringify(min)+')cube('+JSON.stringify(max.map((x,i)=>x-min[i]))+');}';
    if(m===main&&tools)code='difference(){'+code+tools+'}';
    const buffer=await compile(code,{},log,true,{'mesh.stl':m.buffer});
    if(buffer)halves[side].push({...m,buffer});
   }
  }
  if(halves.some(g=>!g.length))throw Error('No solid seam found for this cut.');
  if(joints.length){
   let x=0;
   const pinCode=joints.map(j=>{const w=j.w,h=j.h,p=[x+w/2,0,j.depth-.18];x+=w+3;return pinPrimitive(j,2,0,2*j.depth-.36,p);}).join('');
   const buffer=await compile(pinCode,{},log);
   pins.push([{part:main.part,buffer,joiner:true}]);
   jointDetails.push({step:steps,axis,cut,joints:joints.map(({type,w,h,depth,uv})=>({type,w,h,depth,uv}))});
  }
  for(const half of halves)await trim(half);
 }
 for(const g of plan)await trim(g);
 if(pins.length)out.push(...packAssemblies(pins,bed));
 if(out.length>36)throw Error('Too many print beds.');
 return {groups:out,joined:steps-warnings.length,plain:warnings.length,cuts:steps,jointDetails,pinCount:jointDetails.reduce((n,j)=>n+j.joints.length,0)};
}
