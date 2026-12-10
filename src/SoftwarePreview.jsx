import React,{useEffect,useRef} from 'react';
import {bounds} from './lib/three-mf.js';
import {bedDimensionGuides,dimensionReferencePlate,rectanglesOverlap} from './lib/bed-dimensions.js';
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
// CPU-only fallback. It draws real mesh triangles, not a placeholder; for
// very dense meshes it uses a bounded uniform sample and labels that fact.
export default function SoftwarePreview({meshes,colors,view,wire,bed,lang,visibility={},plates=null,showBedDimensions=true,bedLabel="Bed",onPlateSelect}){
 const ref=useRef(),regions=useRef([]);
 const visible=meshes.filter(m=>visibility[m.part]!==false);
 const total=meshes.reduce((n,m)=>n+new DataView(m.buffer).getUint32(80,true),0),limit=100000;
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;const ctx=canvas.getContext('2d');
  const draw=()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;if(w<1||h<1)return;
   const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.fillStyle='#11151b';ctx.fillRect(0,0,w,h);
   if(!meshes.length)return;
   let b=bounds(meshes);if(plates){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const m of meshes){const box=bounds([m]);for(let k=0;k<3;k++){min[k]=Math.min(min[k],box.min[k]+(m.previewOffset?.[k]||0));max[k]=Math.max(max[k],box.max[k]+(m.previewOffset?.[k]||0));}}b={min,max,size:max.map((x,k)=>x-min[k])};}const center=b.min.map((n,i)=>n+b.size[i]/2);
   const direction=unit(({top:[0,0,1],bottom:[0,0,-1],front:[0,-1,0],back:[0,1,0],left:[-1,0,0],side:[1,0,0]})[view?.type]||[1,-1,1.18]);
   const right=unit(cross(Math.abs(direction[2])>.999?[0,1,0]:[0,0,1],direction)),up=unit(cross(direction,right));
   const project=p=>{const a=sub(p,center);return [dot(a,right),-dot(a,up),dot(a,direction)]};
   const boxPoints=[];for(const x of [b.min[0],b.max[0]])for(const y of [b.min[1],b.max[1]])for(const z of [b.min[2],b.max[2]])boxPoints.push(project([x,y,z]));
   const modelProjection=boxPoints.slice();
   const grounds=(plates||[{center:[center[0],center[1],b.min[2]]}]).map(p=>({p,polygon:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>project([p.center[0]+a*bed[0]/2,p.center[1]+c*bed[1]/2,p.center[2]]))}));
   for(const {polygon} of grounds)boxPoints.push(...polygon);
   const reference=grounds.length&&direction[2]>=0?dimensionReferencePlate(grounds.map(g=>g.p)):null;
   const guides=reference?bedDimensionGuides(bed,reference.center):[];
   for(const g of guides){boxPoints.push(project(g.position));for(const s of g.segments)boxPoints.push(project(s.slice(0,3)),project(s.slice(3,6)));}
   const min=[0,1].map(k=>Math.min(...boxPoints.map(p=>p[k]))),max=[0,1].map(k=>Math.max(...boxPoints.map(p=>p[k]))),factor=Math.min(Math.max(8,w-(guides.length?100:36))/Math.max(1e-9,max[0]-min[0]),Math.max(8,h-(guides.length?72:36))/Math.max(1e-9,max[1]-min[1])),map=p=>[w/2+(p[0]-(min[0]+max[0])/2)*factor,h/2+(p[1]-(min[1]+max[1])/2)*factor];
   const path=pts=>{ctx.beginPath();pts.forEach((p,i)=>{const [x,y]=map(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();};
   regions.current=grounds.map(({p,polygon})=>({index:p.index,polygon:polygon.map(map)}));
   const drawBeds=()=>{for(const {polygon} of grounds){path(polygon);ctx.fillStyle=direction[2]>=0?'rgba(82,109,140,.32)':'rgba(82,109,140,.10)';ctx.fill();ctx.strokeStyle='rgba(125,157,190,.65)';ctx.stroke();}};if(direction[2]>=0)drawBeds();
   const faces=[],step=Math.max(1,Math.ceil(total/limit));
   for(const mesh of visible){
    const v=new DataView(mesh.buffer),count=v.getUint32(80,true),c=/^#[0-9a-f]{6}$/i.test(colors[mesh.part]||'')?colors[mesh.part]:'#c7d5e1',rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
    for(let i=0;i<count;i+=step){
     const paint=mesh.faceColors instanceof ArrayBuffer&&mesh.faceColors.byteLength===count*4?new Uint32Array(mesh.faceColors)[i]:0xffffffff,faceRGB=paint<=0xffffff?[(paint>>16)&255,(paint>>8)&255,paint&255]:rgb;
     const at=84+i*50,p=[0,1,2].map(j=>[0,1,2].map(k=>v.getFloat32(at+12+j*12+k*4,true)+(mesh.previewOffset?.[k]||0))),a=p.map(project);
     const normal=unit(cross(sub(p[1],p[0]),sub(p[2],p[0]))),light=.52+.48*Math.abs(dot(normal,unit([.35,-.5,1])));
     faces.push({p:a,depth:a.reduce((s,n)=>s+n[2],0)/3,color:'rgb('+faceRGB.map(v=>Math.round(v*light)).join(',')+')'});
    }
   }
   faces.sort((a,b)=>a.depth-b.depth);ctx.lineWidth=.5;
   for(const face of faces){path(face.p);ctx.fillStyle=face.color;ctx.strokeStyle=wire?'#92a5b5':face.color;if(!wire)ctx.fill();ctx.stroke();}
   if(direction[2]<0)drawBeds();if(plates)for(const {p} of grounds){const [x,y]=map(project([p.center[0],p.center[1]+(p===reference?bed[1]*.53:-bed[1]*.52),p.center[2]]));ctx.font='bold 12px sans-serif';ctx.fillStyle='#dbe8f7';ctx.textAlign='center';ctx.fillText(bedLabel+' '+(p.index+1),x,y);}
   const modelPixels=modelProjection.map(map),modelRect={left:Math.min(...modelPixels.map(p=>p[0])),right:Math.max(...modelPixels.map(p=>p[0])),top:Math.min(...modelPixels.map(p=>p[1])),bottom:Math.max(...modelPixels.map(p=>p[1]))};
   if(showBedDimensions)for(const g of guides){
    ctx.strokeStyle=g.color;ctx.lineWidth=1.2;
    for(const s of g.segments){const a=map(project(s.slice(0,3))),b=map(project(s.slice(3,6)));ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(modelRect.left,modelRect.top,modelRect.right-modelRect.left,modelRect.bottom-modelRect.top);ctx.clip('evenodd');ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.restore();}
    const [x,y]=map(project(g.position));ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const bw=ctx.measureText(g.label).width+15,bh=24;
    if(rectanglesOverlap({left:x-bw/2,right:x+bw/2,top:y-bh/2,bottom:y+bh/2},modelRect,4))continue;
    ctx.fillStyle='#18212d';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-bw/2,y-bh/2,bw,bh,4);else ctx.rect(x-bw/2,y-bh/2,bw,bh);ctx.fill();ctx.stroke();
    ctx.fillStyle=g.color;ctx.fillText(g.label,x,y);
   }
  };
  const ro=new ResizeObserver(draw);ro.observe(canvas);draw();return()=>ro.disconnect();
 },[meshes,colors,view,wire,bed,total,visibility,plates,bedLabel,showBedDimensions]);
 return <div className="software-preview"><canvas ref={ref} onClick={e=>{if(!(plates?.length>1)||!onPlateSelect)return;const rect=e.currentTarget.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;const region=regions.current.find(r=>{let inside=false;for(let i=0,j=r.polygon.length-1;i<r.polygon.length;j=i++){const a=r.polygon[i],b=r.polygon[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside});if(region)onPlateSelect(region.index);}} aria-label={lang==='ar'?'معاينة المجسم من الزاوية المحددة':'Model preview from selected angle'}/><span>{lang==='ar'?(total>limit?'معاينة بديلة (عينة من المثلثات)':'معاينة هندسية بديلة · اختر زاوية العرض'):(total>limit?'Fallback preview (sampled triangles)':'Fallback geometry preview · choose a view')}</span></div>;
}
