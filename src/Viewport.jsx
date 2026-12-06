import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {meshFrom,dispose} from './lib/mesh.js';
import {procedural} from './lib/preview.js';
export default function Viewport({model,modelId,params,exact,colors,wire,rotate,reset,view,onDimensions,onError,bed=[256,256,256],visibility={}}){
  const host=useRef(),state=useRef(),callback=useRef(onDimensions);callback.current=onDimensions;
  const cameraDirection=useRef([1,-1,1.18]);cameraDirection.current=modelId==='parking'?[.30,1,.75]:[1,-1,1.18];
  const activeView=useRef(view);activeView.current=view;
  const directionFor=type=>type==='top'?[0,-.0001,1]:type==='bottom'?[0,-.0001,-1]:type==='front'?[0,modelId==='parking'?1:-1,.001]:cameraDirection.current;
  const activeDirection=useRef(directionFor);activeDirection.current=directionFor;
  const [error,setError]=useState(false);
  useEffect(()=>{
    const node=host.current;let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setError(true);onError?.();return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor(0x11151b,1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
    node.appendChild(renderer.domElement);
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1,.1,15000);camera.up.set(0,0,1);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=10;controls.maxDistance=12000;controls.maxPolarAngle=Math.PI-.0001;controls.autoRotateSpeed=1.1;
    scene.add(new THREE.HemisphereLight(0xeaf1ff,0x4c4b43,2.3));
    for(const [pos,intensity,color] of [[[90,-80,130],3.5,0xffedd7],[[-60,80,100],1.8,0x92b8ff],[[0,110,120],1.4,0xffffff]]){const l=new THREE.DirectionalLight(color,intensity);l.position.set(...pos);scene.add(l);}
    // A little fill from below keeps bottom faces readable when inspecting a print.
    const undersideLight=new THREE.DirectionalLight(0xdbe8ff,1.25);undersideLight.position.set(0,-40,-120);scene.add(undersideLight);
    const platform=new THREE.Group();scene.add(platform);
    const axes=new THREE.AxesHelper(15);scene.add(axes);
    const group=new THREE.Group();scene.add(group);
    const fit=(direction=cameraDirection.current,wholeBed=false)=>{
      const box=new THREE.Box3().setFromObject(group);
      if(wholeBed||box.isEmpty())box.union(new THREE.Box3().setFromObject(platform));
      const center=box.isEmpty()?new THREE.Vector3():box.getCenter(new THREE.Vector3());
      const size=box.isEmpty()?new THREE.Vector3(80,80,40):box.getSize(new THREE.Vector3());
      const d=Math.max(size.length(),24)*1.45/Math.min(1,camera.aspect||1);
      controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(...direction).normalize().multiplyScalar(d));camera.near=Math.max(.03,d/3000);camera.updateProjectionMatrix();controls.update();
    };
    state.current={renderer,camera,controls,group,platform,axes,fit,model:null};
    const resize=()=>{const w=node.clientWidth,h=node.clientHeight;if(!w||!h)return;renderer.setSize(w,h);const old=camera.aspect;camera.aspect=w/h;camera.updateProjectionMatrix();if(group.children.length&&Math.abs(old-camera.aspect)>.25){const v=camera.position.clone().sub(controls.target).normalize();fit(v.toArray());}};
    const ro=new ResizeObserver(resize);ro.observe(node);resize();fit();
    let frame;const draw=()=>{frame=requestAnimationFrame(draw);controls.update();
      // The build plate is a guide, not an occluding object. Keep it visible
      // from above; hide both its surface and grid when the camera is underneath.
      const above=camera.position.z>=-.18;
      platform.visible=above;axes.visible=above;
      renderer.render(scene,camera);};draw();
    return()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();group.children.forEach(dispose);platform.children.forEach(dispose);axes.geometry.dispose();axes.material.dispose();renderer.dispose();renderer.domElement.remove();state.current=null;};
  },[]);
  useEffect(()=>{
    const s=state.current;if(!s)return;
    const [w,d]=bed,step=Math.max(10,Math.ceil(Math.max(w,d)/500)*10);
    s.platform.children.slice().forEach(m=>{s.platform.remove(m);dispose(m);});
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:0x1d242e,side:THREE.FrontSide}));floor.position.z=-.18;s.platform.add(floor);
    const grid=[],border=[];
    for(let x=-w/2;x<=w/2;x+=step)grid.push(x,-d/2,-.10,x,d/2,-.10);
    for(let y=-d/2;y<=d/2;y+=step)grid.push(-w/2,y,-.10,w/2,y,-.10);
    const corners=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
    corners.forEach(([x,y],i)=>{const [a,b]=corners[(i+1)%4];border.push(x,y,-.08,a,b,-.08);});
    const lines=(points,color)=>new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3)),new THREE.LineBasicMaterial({color}));
    s.platform.add(lines(grid,0x384655),lines(border,0x778ca5));s.axes.position.set(-w/2,-d/2,0);
    s.fit(undefined,true);
  },[bed]);
  useEffect(()=>{
    const s=state.current;if(!s)return;
    s.group.position.set(0,0,0);s.group.children.slice().forEach(m=>{s.group.remove(m);dispose(m);});
    const meshes=exact?exact.map(({part,buffer})=>meshFrom(buffer,part,colors[part]||'#a3adbf')):procedural(model,params);
    meshes.forEach(m=>{m.material.wireframe=wire;m.visible=visibility[m.name]!==false;s.group.add(m);});
    const b=new THREE.Box3().setFromObject(s.group);
    callback.current(b.isEmpty()?null:b.getSize(new THREE.Vector3()).toArray());
    if(!b.isEmpty()){const center=b.getCenter(new THREE.Vector3());s.group.position.set(-center.x,-center.y,-b.min.z);}
    const size=b.isEmpty()?0:b.getSize(new THREE.Vector3()).length();
    if(s.model!==model||!s.hadMesh&&meshes.length||(s.lastSize>0&&size/s.lastSize>1.45)){s.fit(activeDirection.current(activeView.current?.type),!s.hadMesh&&activeView.current?.type!=='bottom');s.model=model;}s.hadMesh=!!meshes.length;s.lastSize=size;
  },[model,params,exact]); // material changes use the lightweight effect below
  useEffect(()=>{const s=state.current;if(!s)return;s.group.children.forEach(m=>{m.visible=visibility[m.name]!==false;m.material.wireframe=wire;if(!m.material.map&&colors[m.name])m.material.color.set(colors[m.name]);});s.controls.autoRotate=rotate;},[colors,wire,rotate,model,params,exact,visibility]);
  useEffect(()=>{state.current?.fit();},[reset]);
  useEffect(()=>{if(view?.type){state.current?.fit(activeDirection.current(view.type),view.type==='bed');}},[view]);
  return <div className="canvas-host" ref={host}>{error&&<div className="webgl-error">WebGL unavailable</div>}</div>;
}
