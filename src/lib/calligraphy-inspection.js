// Analyze the installed (upright) solid, never the rotated print-bed copy.
// The center of mass assumes uniform density; it is a geometric estimate,
// not a guarantee of strength under force or of a specific infill pattern.
import {indexedMesh} from './three-mf.js';

export const thicknessPresets={
 slim:{stand_thickness:14,base_thickness:2.8,stroke_boldness:.15,secondary_boldness:.12},
 balanced:{stand_thickness:22,base_thickness:4,stroke_boldness:.25,secondary_boldness:.18},
 thick:{stand_thickness:32,base_thickness:6,stroke_boldness:.45,secondary_boldness:.28},
};
export function activeThickness(params){
 return Object.keys(thicknessPresets).find(k=>Object.entries(thicknessPresets[k]).every(([p,v])=>Math.abs(Number(params[p])-v)<1e-5))||null;
}
const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function supportHull(points){
 const sorted=[...new Map(points.map(p=>[p.map(v=>v.toFixed(5)).join(','),p])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const half=ps=>{const out=[];for(const p of ps){while(out.length>1&&cross2(out.at(-2),out.at(-1),p)<=1e-8)out.pop();out.push(p);}return out;};
 if(sorted.length<3)return sorted;
 return [...half(sorted).slice(0,-1),...half([...sorted].reverse()).slice(0,-1)];
}
export function supportMargin(hull,point){
 if(hull.length<3)return null;
 return Math.min(...hull.map((a,i)=>{const b=hull[(i+1)%hull.length];return cross2(a,b,point)/Math.hypot(b[0]-a[0],b[1]-a[1]);}));
}
function meshTopology(m){
 const parents=m.vertices.map((_,i)=>i),edges=new Map();
 const root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;};
 for(const t of m.triangles)for(let i=0;i<3;i++){
  const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);parents[root(b)]=root(a);
 }
 return {closed:[...edges.values()].every(n=>n===2),components:new Set(m.vertices.map((_,i)=>root(i))).size};
}
const dotCross=(a,b,c)=>a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);
function inspectGroup(meshes,stand){
 const ms=meshes.map(m=>({...indexedMesh(m.buffer),part:m.part}));
 const body=ms.filter(m=>m.part!=='part_2'),health=(body.length?body:ms).map(meshTopology);
 const connected=health.every(m=>m.closed)&&health.reduce((n,m)=>n+m.components,0)===1;
 if(!stand)return {connected,status:connected?'connected':'disconnected'};
 const floor=Math.min(...ms.map(m=>m.min[2]));
 let weight=0,center=[0,0,0],supportArea=0;const points=[];
 for(const m of ms){
  let vol=0,mom=[0,0,0];
  for(const tri of m.triangles){
   const [a,b,c]=tri.map(i=>m.vertices[i]);const v=dotCross(a,b,c)/6;
   vol+=v;for(let i=0;i<3;i++)mom[i]+=v*(a[i]+b[i]+c[i])/4;
   if([a,b,c].every(p=>Math.abs(p[2]-floor)<.025)){
    const area=Math.abs(cross2(a,b,c))/2;
    if(area>1e-8){supportArea+=area;points.push(a.slice(0,2),b.slice(0,2),c.slice(0,2));}
   }
  }
  if(Math.abs(vol)>1e-6){weight+=Math.abs(vol);for(let i=0;i<3;i++)center[i]+=mom[i]*Math.sign(vol);}
 }
 if(weight<=1e-6)return {connected,status:'unknown',supportArea,margin:null,tipAngle:null,centerHeight:null};
 center=center.map(v=>v/weight);const centerHeight=Math.max(.01,center[2]-floor),margin=supportMargin(supportHull(points),center);
 const tipAngle=margin===null?null:Math.atan2(margin,centerHeight)*180/Math.PI;
 // Conservative thresholds: a small positive margin still warrants caution.
 const status=!connected||margin===null||margin<=0?'unstable':tipAngle<8||margin<1.5||supportArea<12?'caution':'stable';
 return {connected,status,supportArea,margin,tipAngle,centerHeight,center};
}
export function inspectCalligraphy(meshes,params){
 if(!meshes?.length)return null;
 try{
  const groups=new Map();for(const m of meshes){const k=m.copyIndex??0;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m);}
  const reports=[...groups.values()].map(g=>inspectGroup(g,params.display_mode==='stand'));
  const rank={unstable:0,disconnected:0,unknown:1,caution:2,stable:3,connected:3};
  return {...reports.reduce((a,b)=>rank[b.status]<rank[a.status]||rank[b.status]===rank[a.status]&&(b.tipAngle??Infinity)<(a.tipAngle??Infinity)?b:a),connected:reports.every(x=>x.connected),count:reports.length};
 }catch{return {connected:false,status:'unknown',supportArea:null,margin:null,tipAngle:null,centerHeight:null,count:1};}
}
export function stabilityAdjustment(params,report){
 const height=report?.centerHeight??(Number(params.stand_height)||85)*.5;
 const depth=Number(params.stand_thickness)||22,desired=Math.ceil(2*height*Math.tan(10*Math.PI/180)+(Number(params.text_height)||0)+2*(Number(params.edge_radius)||0)+2);
 return {auto_balance:true,smart_join:true,smart_dots:true,stand_thickness:Math.min(50,Math.max(depth,desired)),foot_contact_width:Math.min(14,Math.max(7,Number(params.foot_contact_width)||Math.min(10,(Number(params.width)||140)*.065)))};
}
