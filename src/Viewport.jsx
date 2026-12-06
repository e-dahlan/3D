import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {meshFrom,dispose} from './lib/mesh.js';
import {procedural} from './lib/preview.js';
export default function Viewport({model,params,exact,colors,wire,rotate,reset,view,onDimensions,onError}){
  const host=useRef(),state=useRef(),callback=useRef(onDimensions);callback.current=onDimensions;
  const [error,setError]=useState(false);
  useEffect(()=>{
    const node=host.current;let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setError(true);onError?.();return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor(0x11151b,1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
    node.appendChild(renderer.domElement);
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1,.1,3000);camera.up.set(0,0,1);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=10;controls.maxDistance=1500;controls.maxPolarAngle=Math.PI*.94;controls.autoRotateSpeed=1.1;
    scene.add(new THREE.HemisphereLight(0xeaf1ff,0x4c4b43,2.3));
    for(const [pos,intensity,color] of [[[90,-80,130],3.5,0xffedd7],[[-60,80,100],1.8,0x92b8ff],[[0,110,120],1.4,0xffffff]]){const l=new THREE.DirectionalLight(color,intensity);l.position.set(...pos);scene.add(l);}
    const plate=new THREE.GridHelper(400,40,0x43515f,0x27313f);plate.rotation.x=Math.PI/2;plate.position.z=-.06;scene.add(plate);
    const axes=new THREE.AxesHelper(18);axes.position.set(-185,-185,0);scene.add(axes);
    const group=new THREE.Group();scene.add(group);
    const fit=(direction=[1,-1,1.18])=>{
      const box=new THREE.Box3().setFromObject(group),center=box.isEmpty()?new THREE.Vector3():box.getCenter(new THREE.Vector3());
      const size=box.isEmpty()?new THREE.Vector3(80,80,40):box.getSize(new THREE.Vector3());
      const d=Math.max(size.length(),24)*1.68/Math.min(1,camera.aspect||1);
      controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(...direction).normalize().multiplyScalar(d));camera.near=Math.max(.03,d/2000);camera.updateProjectionMatrix();controls.update();
    };
    state.current={renderer,camera,controls,group,fit,model:null};
    const resize=()=>{const w=node.clientWidth,h=node.clientHeight;if(!w||!h)return;renderer.setSize(w,h);const old=camera.aspect;camera.aspect=w/h;camera.updateProjectionMatrix();if(group.children.length&&Math.abs(old-camera.aspect)>.25){const v=camera.position.clone().sub(controls.target).normalize();fit(v.toArray());}};
    const ro=new ResizeObserver(resize);ro.observe(node);resize();fit();
    let frame;const draw=()=>{frame=requestAnimationFrame(draw);controls.update();renderer.render(scene,camera);};draw();
    return()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();group.children.forEach(dispose);plate.geometry.dispose();plate.material.dispose();axes.geometry.dispose();axes.material.dispose();renderer.dispose();renderer.domElement.remove();state.current=null;};
  },[]);
  useEffect(()=>{
    const s=state.current;if(!s)return;
    s.group.children.slice().forEach(m=>{s.group.remove(m);dispose(m);});
    const meshes=exact?exact.map(({part,buffer})=>meshFrom(buffer,part,colors[part]||'#a3adbf')):procedural(model,params);
    meshes.forEach(m=>{m.material.wireframe=wire;s.group.add(m);});
    const b=new THREE.Box3().setFromObject(s.group);
    callback.current(b.isEmpty()?null:b.getSize(new THREE.Vector3()).toArray());
    const size=b.isEmpty()?0:b.getSize(new THREE.Vector3()).length();
    if(s.model!==model||!s.hadMesh&&meshes.length||(s.lastSize>0&&size/s.lastSize>1.45)){s.fit();s.model=model;}s.hadMesh=!!meshes.length;s.lastSize=size;
  },[model,params,exact]); // material changes use the lightweight effect below
  useEffect(()=>{const s=state.current;if(!s)return;s.group.children.forEach(m=>{m.material.wireframe=wire;if(!m.material.map&&colors[m.name])m.material.color.set(colors[m.name]);});s.controls.autoRotate=rotate;},[colors,wire,rotate,model,params,exact]);
  useEffect(()=>{state.current?.fit();},[reset]);
  useEffect(()=>{if(view?.type){state.current?.fit(view.type==='top'?[0,-.0001,1]:view.type==='front'?[0,-1,.001]:[1,-1,1.18]);}},[view]);
  return <div className="canvas-host" ref={host}>{error&&<div className="webgl-error">WebGL unavailable</div>}</div>;
}
