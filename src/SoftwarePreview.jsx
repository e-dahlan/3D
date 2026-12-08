import React,{useEffect,useRef} from 'react';
import {bounds} from './lib/three-mf.js';
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
// CPU-only fallback. It draws real mesh triangles, not a placeholder; for
// very dense meshes it uses a bounded uniform sample and labels that fact.
export default function SoftwarePreview({meshes,colors,view,wire,bed,lang,visibility={}}){
 const ref=useRef();
 const visible=meshes.filter(m=>visibility[m.part]!==false);
 const total=meshes.reduce((n,m)=>n+new DataView(m.buffer).getUint32(80,true),0),limit=100000;
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;const ctx=canvas.getContext('2d');
  const draw=()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;if(w<1||h<1)return;
   const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.fillStyle='#11151b';ctx.fillRect(0,0,w,h);
   if(!meshes.length)return;
   const b=bounds(meshes),center=b.min.map((n,i)=>n+b.size[i]/2);
   const direction=unit(({top:[0,0,1],bottom:[0,0,-1],front:[0,-1,0],side:[1,0,0]})[view?.type]||[1,-1,1.18]);
   const right=unit(cross(Math.abs(direction[2])>.999?[0,1,0]:[0,0,1],direction)),up=unit(cross(direction,right));
   const project=p=>{const a=sub(p,center);return [dot(a,right),-dot(a,up),dot(a,direction)]};
   const boxPoints=[];for(const x of [b.min[0],b.max[0]])for(const y of [b.min[1],b.max[1]])for(const z of [b.min[2],b.max[2]])boxPoints.push(project([x,y,z]));
   const ground=view?.type==='bed'?[[center[0]-bed[0]/2,center[1]-bed[1]/2,b.min[2]],[center[0]+bed[0]/2,center[1]-bed[1]/2,b.min[2]],[center[0]+bed[0]/2,center[1]+bed[1]/2,b.min[2]],[center[0]-bed[0]/2,center[1]+bed[1]/2,b.min[2]]].map(project):null;
   if(ground)boxPoints.push(...ground);
   const min=[0,1].map(k=>Math.min(...boxPoints.map(p=>p[k]))),max=[0,1].map(k=>Math.max(...boxPoints.map(p=>p[k]))),factor=Math.min(Math.max(8,w-36)/Math.max(1e-9,max[0]-min[0]),Math.max(8,h-36)/Math.max(1e-9,max[1]-min[1])),map=p=>[w/2+(p[0]-(min[0]+max[0])/2)*factor,h/2+(p[1]-(min[1]+max[1])/2)*factor];
   const path=pts=>{ctx.beginPath();pts.forEach((p,i)=>{const [x,y]=map(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();};
   if(ground){path(ground);ctx.fillStyle='#202933';ctx.fill();ctx.strokeStyle='#6d829b';ctx.stroke();}
   const faces=[],step=Math.max(1,Math.ceil(total/limit));
   for(const mesh of visible){
    const v=new DataView(mesh.buffer),count=v.getUint32(80,true),c=/^#[0-9a-f]{6}$/i.test(colors[mesh.part]||'')?colors[mesh.part]:'#c7d5e1',rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
    for(let i=0;i<count;i+=step){
     const at=84+i*50,p=[0,1,2].map(j=>[0,1,2].map(k=>v.getFloat32(at+12+j*12+k*4,true))),a=p.map(project);
     const normal=unit(cross(sub(p[1],p[0]),sub(p[2],p[0]))),light=.52+.48*Math.abs(dot(normal,unit([.35,-.5,1])));
     faces.push({p:a,depth:a.reduce((s,n)=>s+n[2],0)/3,color:'rgb('+rgb.map(v=>Math.round(v*light)).join(',')+')'});
    }
   }
   faces.sort((a,b)=>a.depth-b.depth);ctx.lineWidth=.5;
   for(const face of faces){path(face.p);ctx.fillStyle=face.color;ctx.strokeStyle=wire?'#92a5b5':face.color;if(!wire)ctx.fill();ctx.stroke();}
  };
  const ro=new ResizeObserver(draw);ro.observe(canvas);draw();return()=>ro.disconnect();
 },[meshes,colors,view,wire,bed,total,visibility]);
 return <div className="software-preview"><canvas ref={ref} aria-label={lang==='ar'?'معاينة المجسم من الزاوية المحددة':'Model preview from selected angle'}/><span>{lang==='ar'?(total>limit?'معاينة بديلة (عينة من المثلثات)':'معاينة هندسية بديلة · اختر زاوية العرض'):(total>limit?'Fallback preview (sampled triangles)':'Fallback geometry preview · choose a view')}</span></div>;
}
