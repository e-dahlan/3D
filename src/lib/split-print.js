// Split an oversized physical print group by exact Manifold CSG and, where
// the seam has sampled solid material, make matching sockets and either
// separate printable keys or a male key integrated directly into one piece.
import {compile} from './compiler.js';
import {bounds,packAssemblies,splitIndependentMesh} from './three-mf.js';
import {cutSpec,planJoints,chooseCutPlane,seamMarkPosition,pinPrimitive,jointBed,jointMounts} from './joint-planner.js';
const fits=(g,bed)=>bounds(g).size.every((n,i)=>n<=bed[i]+.01);
export async function splitOversizedPlan(plan,bed,clearance=.25,log=()=>{},options={}){
 const out=[],pins=[],warnings=[],jointDetails=[];let steps=0,manual=options.manual;
 const mount=options.connectors!==false&&jointMounts.includes(options.jointMount)?options.jointMount:'separate',maleSide=mount==='lower'?0:mount==='upper'?1:-1;
 async function trim(group,path){
  const forced=manual;manual=null;
  const replay=options.seamReplay?.find(j=>j.path===path),override=options.seamOverrides?.[path];
  if(!forced&&!replay&&fits(group,bed)){out.push(group.map(m=>({...m,piecePath:path})));return;}
  if(options.seamReplay&&!replay&&!fits(group,bed))throw Error('Edited piece no longer fits the selected printer.');
  if(++steps>30)throw Error('Model requires too many pieces; reduce its dimensions.');
  let {box,axis,count,fraction,cut}=cutSpec(group,bed,forced,!!options.efficient,mount);
  if(![0,1,2].includes(axis)||!Number.isFinite(cut)||fraction<=0||fraction>=1)throw Error("Invalid cutting plane");
  options.onProgress?.(steps);
  const main=[...group].sort((a,b)=>bounds([b]).size.reduce((x,y)=>x*y,1)-bounds([a]).size.reduce((x,y)=>x*y,1))[0];
  const originalBox=replay?.box;
  if(replay){axis=replay.axis;cut=replay.cut;fraction=(cut-box.min[axis])/box.size[axis];if(fraction<=0||fraction>=1)throw Error('Saved cut is no longer inside the model.');}
  else if(!forced&&options.efficient&&options.optimizeCuts!==false){const best=chooseCutPlane(main.buffer,{box,axis,count,fraction,cut},bed,mount);fraction=best.fraction;cut=best.cut;}
  const requested=override??(replay?replay.joints.map(j=>j.uv):steps===1?options.jointPoints:undefined);
  const planBox=originalBox||box;
  let planned=null;
  if(options.connectors!==false){
   const opts={type:options.jointType,diameter:options.diameter,count:options.jointCount,points:requested,fixedJoints:replay&&!override?replay.joints:undefined,box:planBox,safety:!!options.editorDetails};
   planned=planJoints(main.buffer,axis,cut,clearance,opts);
   if(requested&&((!requested.length&&!override&&!replay)||planned.invalid.length)){
    const e=Error('Manual joint position(s) do not have enough solid material: '+(planned.invalid.map(i=>i+1).join(', ')||'none'));e.code='manual-joints';throw e;
   }
   // If the suggested automatic seam is hollow, try nearby planes without
   // exceeding the planned number of printer-sized sections.
   if(!forced&&!replay&&!requested&&!planned.joints.length){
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
  const mark=options.engrave?seamMarkPosition(main.buffer,axis,cut,joints,steps):null;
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
    if(m===main&&mark){
     // Seven-segment numeric cutter (0.35 mm deep), with A/B side indicated
     // by one/two short dashes. Map digits directly to the seam plane.
     const digits=['abcedf','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd'],segments={a:[0,1.25,1.55,.38],b:[.77,.65,.38,1.25],c:[.77,-.65,.38,1.25],d:[0,-1.25,1.55,.38],e:[-.77,-.65,.38,1.25],f:[-.77,.65,.38,1.25],g:[0,0,1.55,.38]};
     const text=String(steps),shapes=[];
     const add=(u,v,w,h)=>{const p=[...mark],d=[0,0,0];p[(axis+1)%3]+=u;p[(axis+2)%3]+=v;p[axis]+=(side===0?-1:1)*.13;d[axis]=.54;d[(axis+1)%3]=w;d[(axis+2)%3]=h;shapes.push('translate('+JSON.stringify(p)+')cube('+JSON.stringify(d)+',center=true);')};
     const flip=side===0?1:-1;
     [...text].forEach((n,i)=>{for(const k of digits[+n]){const [u,v,w,h]=segments[k];add(flip*(u+2.1*(i-(text.length-1)/2)-.9),v,w,h)}});
     for(let i=0;i<=side;i++)add(flip*(text.length*1.05+.55),.6-i*1.2,.9,.38);
     code='difference(){'+code+shapes.join('')+'}';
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
   pins.push(...splitIndependentMesh({part:main.part,buffer,joiner:true,seamPath:path}).map(m=>[{...m,seamPath:path}]));
   }
  }
  jointDetails.push({step:steps,path,axis,cut,mount,marked:!!mark,box:planBox,target:planned?.target||0,coverage:planned?.coverage,joints:joints.map(({type,w,h,depth,uv,margin})=>({type,w,h,depth,uv,margin})),...(options.editorDetails&&planned?{section:{...planned,joints}}:{})});
  for(let side=0;side<halves.length;side++)await trim(halves[side],path+'.'+side);
 }
 for(let i=0;i<plan.length;i++)await trim(plan[i],String(i));
 if(pins.length){const packed=packAssemblies(pins,bed);if(packed.some(g=>!fits(g,bed)))throw Error("A connector exceeds the print bed; select a smaller joint size.");out.push(...packed);}
 if(out.length>36)throw Error('Too many print beds.');
 return {groups:out,joined:steps-warnings.length,plain:warnings.length,cuts:steps,jointDetails,pinCount:maleSide===-1?jointDetails.reduce((n,j)=>n+j.joints.length,0):0,integratedCount:maleSide!==-1?jointDetails.reduce((n,j)=>n+j.joints.length,0):0,partial:jointDetails.filter(j=>j.joints.length<j.target||j.coverage?.uncovered).length};
}
