// Split an oversized physical print group by exact Manifold CSG and, where
// the seam has sampled solid material, make matching sockets and either
// separate printable keys or a male key integrated directly into one piece.
import {compile} from './compiler.js';
import {bounds,packAssemblies,splitIndependentMesh} from './three-mf.js';
import {cutSpec,planJoints,pinPrimitive,jointBed,jointMounts} from './joint-planner.js';
const fits=(g,bed)=>bounds(g).size.every((n,i)=>n<=bed[i]+.01);
export async function splitOversizedPlan(plan,bed,clearance=.25,log=()=>{},options={}){
 const out=[],pins=[],warnings=[],jointDetails=[];let steps=0,manual=options.manual;
 const mount=options.connectors!==false&&jointMounts.includes(options.jointMount)?options.jointMount:'separate',maleSide=mount==='lower'?0:mount==='upper'?1:-1;
 async function trim(group){
  const forced=manual;manual=null;
  if(!forced&&fits(group,bed)){out.push(group);return;}
  if(++steps>30)throw Error('Model requires too many pieces; reduce its dimensions.');
  let {box,axis,count,fraction,cut}=cutSpec(group,bed,forced,!!options.efficient,mount);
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
    const effective=jointBed(bed,mount),left=Math.floor(count/2),min=Math.max(.06,1-(count-left)*effective[axis]/box.size[axis]),max=Math.min(.94,left*effective[axis]/box.size[axis]);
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
    if(m===main&&tools){
     if(side===maleSide){
      const male=joints.map(j=>{const projection=j.depth-.18,embed=Math.min(.8,j.depth*.5),p=[...j.p];p[axis]+=(side===0?1:-1)*(projection-embed)/2;return pinPrimitive(j,axis,0,projection+embed,p);}).join('');
      code='union(){'+code+male+'}';
     }else code='difference(){'+code+tools+'}';
    }
    const buffer=await compile(code,{},log,true,{'mesh.stl':m.buffer});
    if(buffer)halves[side].push({...m,buffer});
   }
  }
  if(halves.some(g=>!g.length))throw Error('No solid seam found for this cut.');
  if(joints.length){
   if(maleSide===-1){
   let x=0;
   const pinCode=joints.map(j=>{
    const length=2*j.depth-.36,dimensions=[j.w,j.h,length];
    // Independent rectangular keys print flat on their largest face.
    // Rotate only the printable key, never the socket or integrated pin.
    // Cylindrical dowels retain their existing upright orientation.
    const shortest=j.type==='round'?2:dimensions.indexOf(Math.min(...dimensions));
    const size=shortest===0?[length,j.h,j.w]:shortest===1?[j.w,length,j.h]:dimensions;
    const rotate=shortest===0?[0,90,0]:shortest===1?[90,0,0]:[0,0,0];
    const p=[x+size[0]/2,0,size[2]/2];x+=size[0]+3;
    return 'translate('+JSON.stringify(p)+')rotate('+JSON.stringify(rotate)+')'+pinPrimitive(j,2,0,length,[0,0,0]);
   }).join('');
   const buffer=await compile(pinCode,{},log);
   pins.push(...splitIndependentMesh({part:main.part,buffer,joiner:true}).map(m=>[m]));
   }
   jointDetails.push({step:steps,axis,cut,mount,target:planned.target,coverage:planned.coverage,joints:joints.map(({type,w,h,depth,uv,margin})=>({type,w,h,depth,uv,margin}))});
  }
  for(const half of halves)await trim(half);
 }
 for(const g of plan)await trim(g);
 if(pins.length){const packed=packAssemblies(pins,bed);if(packed.some(g=>!fits(g,bed)))throw Error("A connector exceeds the print bed; select a smaller joint size.");out.push(...packed);}
 if(out.length>36)throw Error('Too many print beds.');
 return {groups:out,joined:steps-warnings.length,plain:warnings.length,cuts:steps,jointDetails,pinCount:maleSide===-1?jointDetails.reduce((n,j)=>n+j.joints.length,0):0,integratedCount:maleSide!==-1?jointDetails.reduce((n,j)=>n+j.joints.length,0):0,partial:jointDetails.filter(j=>j.joints.length<j.target||j.coverage?.uncovered).length};
}
