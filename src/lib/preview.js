import * as THREE from 'three';
const mat=color=>new THREE.MeshStandardMaterial({color,roughness:0.68,metalness:0.04});
function polygon(points){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
function outline(w,h,shape='round',r=Math.min(w,h)/2){
  if(shape==='hex')return polygon([[-w/2,0],[-w/2+h/3,-h/2],[w/2-h/3,-h/2],[w/2,0],[w/2-h/3,h/2],[-w/2+h/3,h/2]]);
  if(shape==='square')return polygon([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]);
  const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
function hole(s,x,y,r){const path=new THREE.Path();path.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(path);}
function inner(s,shape){const path=new THREE.Path();path.setFromPoints(shape.getPoints(48).reverse());s.holes.push(path);}
const extrude=(s,depth)=>new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:28});
function canvasText(label,font,w,h,color){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,1024,256);ctx.font='600 158px "'+font+'", Cairo, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(label,512,128,970);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
}
export function procedural(kind,p){
  const meshes=[];
  function add(geometry,color,part,pos=[0,0,0]){const mesh=new THREE.Mesh(geometry,mat(color));mesh.name=part;mesh.position.set(...pos);meshes.push(mesh);return mesh;}
  if(kind==='keychain'){
    const {width:w,height:h,thickness:t,raised_height:z,border:b,base_shape:shape,add_hole:hasHole,hole_diameter:d}=p;
    const base=outline(w,h,shape);if(hasHole)hole(base,-w/2+h/2,0,d/2);
    add(extrude(base,t),p.base_color,'part_1');
    if(b>0){const border=outline(w-1,h-1,shape);inner(border,outline(w-1-2*b,h-1-2*b,shape));add(extrude(border,z),p.text_color,'part_2',[0,0,t]);}
    const margin=Math.max(b+3,shape==='square'?0:h/4),left=hasHole?Math.max(-w/2+margin,-w/2+h/2+d/2+3):-w/2+margin,right=w/2-margin;
    if(p.label.trim()){const label=canvasText(p.label,p.font_name,Math.max(1,right-left),Math.min(h-2*b-6,h*.72,p.text_size*1.6),p.text_color);label.name='part_2';label.position.set((left+right)/2,0,t+z+0.1);meshes.push(label);}
  }else if(kind==='bin'){
    const {width:w,depth:d,height:h,wall:t,floor_thickness:f,rim_height:r}=p;
    add(extrude(outline(w,d,'round',4),f),p.base_color,'part_1');
    for(const [color,height,z,part] of [[p.base_color,h-r-f,f,'part_1'],[p.rim_color,r,h-r,'part_2']]){
      const ring=outline(w,d,'round',4);inner(ring,outline(w-2*t,d-2*t,'round',Math.max(.5,4-t)));add(extrude(ring,height),color,part,[0,0,z]);
    }
    if(p.front_label){const m=canvasText(p.label,p.font_name,w-10,Math.min(h-r-6,p.text_size*1.6),p.rim_color);m.name='part_2';m.rotation.x=Math.PI/2;m.position.set(0,-d/2-.15,h/2);meshes.push(m);}
  }
  return meshes;
}
