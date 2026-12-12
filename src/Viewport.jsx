import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {meshFrom,dispose} from './lib/mesh.js';
import {procedural} from './lib/preview.js';
import {nameScale,rotationAngle,angularDelta,ornamentSize} from './lib/monogram-resize.js';
import {ornamentId,ornamentPrefix,monogramLocked} from './lib/monogram-controls.js';
import {calligraphyPart} from './lib/calligraphy-edit.js';
import {sweepPrefix,sweepLocked} from './lib/sweep-edit.js';
import {illusionPartSlot,illusionPartLocked} from './lib/illusion-symbols.js';
import {bedDimensionGuides,dimensionReferencePlate,rectanglesOverlap} from './lib/bed-dimensions.js';
export default function Viewport({model,modelId,params,exact,colors,wire,rotate,reset,view,onDimensions,onError,bed=[256,256,256],visibility={},exploded=false,measures=false,cutPlane=null,uploaded=false,plates=null,showBedDimensions=true,bedLabel="Bed",onPlateSelect,onMeasurePoint,pickedPoints,riskMap=null,onPaintFace,onDragPart,onTransformPart,selectedPart,onSelectPart,editableParts,resizeLabel='Resize selected part proportionally',rotateLabel='Rotate selected part',captureRef}){
  const host=useRef(),state=useRef(),callback=useRef(onDimensions);callback.current=onDimensions;
  const cameraDirection=useRef([1,-1,1.18]);cameraDirection.current=['parking','desk_sign'].includes(modelId)?[.30,1,.75]:[1,-1,1.18];
  const dragPick=useRef(onDragPart);dragPick.current=onDragPart;
  const resizePick=useRef();resizePick.current={onTransformPart,selectedPart,onSelectPart,params,editableParts};
  const resizeUI=useRef(null);
  const pointPick=useRef(onMeasurePoint);pointPick.current=onMeasurePoint;const paintPick=useRef(onPaintFace);paintPick.current=onPaintFace;
  const activeView=useRef(view);activeView.current=view;const platePick=useRef();platePick.current={plates,bed,onPlateSelect};
  const directionFor=type=>type==='back'?[0,1,.001]:type==='left'?[-1,0,.001]:type==='top'?[0,-.0001,1]:type==='bottom'?[0,-.0001,-1]:type==='front'?(modelId==='lab_illusion'?[-1,-1,.0001]:[0,['parking','desk_sign'].includes(modelId)?1:-1,.001]):type==='side'?(modelId==='lab_illusion'?[1,-1,.0001]:[1,0,.0001]):cameraDirection.current;
  const activeDirection=useRef(directionFor);activeDirection.current=directionFor;
  const [error,setError]=useState(false);
  const showBedGuides=useRef(showBedDimensions);showBedGuides.current=showBedDimensions;
  useEffect(()=>{
    const node=host.current;let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setError(true);onError?.();return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor(0x11151b,1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
    node.appendChild(renderer.domElement);
    const lost=e=>{e.preventDefault();setError(true);onError?.()};renderer.domElement.addEventListener('webglcontextlost',lost);
    const scene=new THREE.Scene(),orthographic=modelId==='lab_illusion',camera=orthographic?new THREE.OrthographicCamera(-50,50,50,-50,.1,15000):new THREE.PerspectiveCamera(39,1,.1,15000);camera.up.set(0,0,1);
    let aspect=1,orthoHeight=100;
    const updateFrustum=()=>{if(orthographic){camera.left=-orthoHeight*aspect/2;camera.right=orthoHeight*aspect/2;camera.top=orthoHeight/2;camera.bottom=-orthoHeight/2;}else camera.aspect=aspect;camera.updateProjectionMatrix();};
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=uploaded?.001:10;controls.maxDistance=uploaded?1e12:12000;controls.maxPolarAngle=Math.PI-.0001;controls.autoRotateSpeed=1.1;
    // A short click (not an orbit drag) on any visible bed selects it.
    let down=null;
    const pickDown=e=>{if(e.button===0)down=[e.clientX,e.clientY]};
    const pickUp=e=>{const opts=platePick.current,p=down;down=null;if(!p||Math.hypot(e.clientX-p[0],e.clientY-p[1])>5 )return;const r=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),camera);if(pointPick.current||paintPick.current){group.updateMatrixWorld(true);const hits=ray.intersectObjects(group.children.filter(m=>m.visible),true);if(hits.length){if(paintPick.current)paintPick.current(hits[0].faceIndex);else pointPick.current(hits[0].point.toArray());}return;}if(!opts?.onPlateSelect||!(opts.plates?.length>1)||camera.position.z<0)return;const hit=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,0,1),0),new THREE.Vector3());if(hit){const plate=opts.plates.find(b=>Math.abs(hit.x-b.center[0])<=opts.bed[0]/2&&Math.abs(hit.y-b.center[1])<=opts.bed[1]/2);if(plate)opts.onPlateSelect(plate.index);}};
    renderer.domElement.addEventListener('pointerdown',pickDown);renderer.domElement.addEventListener('pointerup',pickUp);
    // Monogram parts lie in XY, so drag in the actual model plane, not
    // screen pixels. Capture before OrbitControls; only commit on release.
    let drag=null;
    const rayAt=e=>{const r=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),camera);return ray;};
    const dragDown=e=>{
      if(!dragPick.current||e.button!==0||drag)return;
      group.updateMatrixWorld(true);camera.updateMatrixWorld();
      const hit=rayAt(e).intersectObjects(group.children.filter(m=>m.visible),false)[0];
      if(!hit||!(resizePick.current.editableParts?resizePick.current.editableParts.includes(hit.object.name):/^(Arabic_Name|Decor_(?:[1-9]|1[0-2]))$/.test(hit.object.name))){resizePick.current.onSelectPart?.(null);return;}
      resizePick.current.onSelectPart?.(hit.object.name);
      if(monogramLocked(resizePick.current.params,hit.object.name)||sweepLocked(resizePick.current.params,hit.object.name)||illusionPartLocked(resizePick.current.params,hit.object.name))return;
      const plane=new THREE.Plane(new THREE.Vector3(0,0,1),-hit.point.z);
      const start=rayAt(e).ray.intersectPlane(plane,new THREE.Vector3());if(!start)return;
      e.preventDefault();e.stopImmediatePropagation();controls.enabled=false;
      drag={mesh:hit.object,part:hit.object.name,plane,start,original:hit.object.position.clone(),id:e.pointerId,dx:0,dy:0};
      renderer.domElement.setPointerCapture(e.pointerId);renderer.domElement.style.cursor='grabbing';
    };
    const dragMove=e=>{
      if(!drag||drag.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();
      const p=rayAt(e).ray.intersectPlane(drag.plane,new THREE.Vector3());if(!p)return;
      drag.dx=p.x-drag.start.x;drag.dy=p.y-drag.start.y;
      if(illusionPartSlot(drag.part)){const k=drag.part+'_',params=resizePick.current.params,sign=params[k+'side']==='left'?-1:1,gap=Number(params[k+'gap'])||0;drag.dx=sign*(Math.max(0,Math.min(12,gap+sign*drag.dx))-gap);drag.dy=0;}
      drag.mesh.position.copy(drag.original).add(new THREE.Vector3(drag.dx,drag.dy,0));
    };
    const dragEnd=e=>{
      if(!drag||drag.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();
      const d=drag;drag=null;controls.enabled=true;renderer.domElement.style.cursor='';
      if(renderer.domElement.hasPointerCapture(e.pointerId))renderer.domElement.releasePointerCapture(e.pointerId);
      if(illusionPartSlot(d.part))d.mesh.position.copy(d.original);
      if(e.type==='pointerup'&&dragPick.current&&Math.hypot(d.dx,d.dy)>.20)dragPick.current(d.part,d.dx,d.dy);
      else d.mesh.position.copy(d.original);
    };
    const canvas=renderer.domElement;
    const overlay=resizeUI.current,handles=[...overlay.querySelectorAll('button')],outline=overlay.querySelector('polygon'),stem=overlay.querySelector('line');
    let sizing=null;
    const selectedMesh=()=>group.children.find(m=>m.name===resizePick.current.selectedPart&&m.visible);
    const partBounds=m=>{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();m.updateWorldMatrix(true,false);return {local:m.geometry.boundingBox,world:m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)};};
    function refreshResize(){
      const m=resizePick.current.onTransformPart&&selectedMesh();
      if(!m||monogramLocked(resizePick.current.params,m.name)||sweepLocked(resizePick.current.params,m.name)||illusionPartLocked(resizePick.current.params,m.name)||camera.position.z<-.01){overlay.style.display='none';return;}
      const {local:b}=partBounds(m);if(b.isEmpty()){overlay.style.display='none';return;}
      camera.updateMatrixWorld();
      const corners=[[b.min.x,b.min.y],[b.max.x,b.min.y],[b.max.x,b.max.y],[b.min.x,b.max.y]].map(([x,y])=>m.localToWorld(new THREE.Vector3(x,y,b.max.z+.03)).project(camera));
      if(corners.some(p=>p.z< -1||p.z>1||Math.abs(p.x)>1.01||Math.abs(p.y)>1.01)){overlay.style.display='none';return;}
      const width=node.clientWidth,height=node.clientHeight,xy=corners.map(p=>[(p.x+1)*width/2,(1-p.y)*height/2]);
      const center=xy.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);
      // Give even tiny ornaments usable handles without enlarging the mesh.
      const edge1=Math.hypot(xy[0][0]-xy[1][0],xy[0][1]-xy[1][1]),edge2=Math.hypot(xy[1][0]-xy[2][0],xy[1][1]-xy[2][1]);
      if(Math.min(edge1,edge2)<2){overlay.style.display='none';return;}
      const u=[(xy[1][0]-xy[0][0])/edge1,(xy[1][1]-xy[0][1])/edge1],w=[(xy[3][0]-xy[0][0])/edge2,(xy[3][1]-xy[0][1])/edge2];
      const pad1=Math.max(4,(28-edge1)/2),pad2=Math.max(4,(28-edge2)/2);
      for(let i=0;i<4;i++){const sx=i===0||i===3?-1:1,sy=i<2?-1:1;xy[i][0]+=sx*u[0]*pad1+sy*w[0]*pad2;xy[i][1]+=sx*u[1]*pad1+sy*w[1]*pad2;}
      const sides=xy.map((p,i)=>[(p[0]+xy[(i+1)%4][0])/2,(p[1]+xy[(i+1)%4][1])/2]);
      let anchor=sides.reduce((a,b)=>a[1]<b[1]?a:b),dx=anchor[0]-center[0],dy=anchor[1]-center[1],len=Math.hypot(dx,dy)||1;
      let rotation=[anchor[0]+dx/len*30,anchor[1]+dy/len*30];
      if(rotation[1]<15||rotation[0]<15||rotation[0]>width-15){anchor=sides.reduce((a,b)=>a[1]>b[1]?a:b);dx=anchor[0]-center[0];dy=anchor[1]-center[1];len=Math.hypot(dx,dy)||1;rotation=[anchor[0]+dx/len*30,anchor[1]+dy/len*30];}
      overlay.style.display='block';overlay.dataset.part=m.name;
      outline.setAttribute('points',xy.map(p=>p.join(',')).join(' '));
      stem.setAttribute('x1',anchor[0]);stem.setAttribute('y1',anchor[1]);stem.setAttribute('x2',rotation[0]);stem.setAttribute('y2',rotation[1]);
      handles.forEach((h,i)=>{const p=i===4?rotation:xy[i];h.style.left=p[0]+'px';h.style.top=p[1]+'px';});
    }
    function gestureDown(e){
      if(!resizePick.current.onTransformPart||e.button!==0||sizing||drag)return;
      const mesh=selectedMesh();if(!mesh||monogramLocked(resizePick.current.params,mesh.name)||sweepLocked(resizePick.current.params,mesh.name)||illusionPartLocked(resizePick.current.params,mesh.name))return;
      const {local,world}=partBounds(mesh),localCenter=local.getCenter(new THREE.Vector3()),center=mesh.localToWorld(localCenter.clone());
      const plane=new THREE.Plane(new THREE.Vector3(0,0,1),-world.max.z-.03);
      const start=rayAt(e).ray.intersectPlane(plane,new THREE.Vector3());if(!start)return;
      e.preventDefault();e.stopPropagation();controls.enabled=false;
      const part=mesh.name,p=resizePick.current.params,slot=ornamentId(part),prefix=slot?ornamentPrefix(slot):null,call=resizePick.current.editableParts?calligraphyPart(part):null,sweep=sweepPrefix(part),illusion=illusionPartSlot(part);
      sizing={mesh,part,plane,center,localCenter,start:[start.x-center.x,start.y-center.y],base:illusion?Math.max(.5,Math.min(1.5,Number(p[part+'_scale'])||1)):sweep?nameScale(p[sweep+'_scale']):call?nameScale(p[call+'_edit_scale']):prefix?ornamentSize(p[prefix+'_size']):nameScale(p.name_drag_scale),illusion:!!illusion,proportional:!!illusion||!!sweep||!!call||part==='Arabic_Name',angle:Number(call?p[call+'_edit_tilt']:prefix?p[prefix+'_rotation']:p.name_tilt_angle)||0,position:mesh.position.clone(),scale:mesh.scale.clone(),rotation:mesh.rotation.clone(),ratio:1,delta:0,kind:e.currentTarget.dataset.kind,id:e.pointerId,target:e.currentTarget};
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    function gestureMove(e){
      if(!sizing||sizing.id!==e.pointerId)return;e.preventDefault();e.stopPropagation();
      const d=sizing,p=rayAt(e).ray.intersectPlane(d.plane,new THREE.Vector3());if(!p)return;
      const now=[p.x-d.center.x,p.y-d.center.y];
      if(d.kind==='rotate'){
        d.delta=rotationAngle(0,angularDelta(d.start,now));
        d.mesh.rotation.copy(d.rotation);d.mesh.rotation.z+=d.delta*Math.PI/180;
      }else{
        const q=d.start[0]**2+d.start[1]**2;
        const raw=q>.000001?Math.max(.001,(d.start[0]*now[0]+d.start[1]*now[1])/q):1;
        d.ratio=(d.illusion?Math.max(.5,Math.min(1.5,Math.round(d.base*raw*100)/100)):d.proportional?nameScale(d.base,raw):ornamentSize(d.base,raw))/d.base;
        d.mesh.scale.set(d.scale.x*d.ratio,d.scale.y*d.ratio,d.scale.z);
      }
      // Preserve the center in live preview. Commit only the corresponding
      // parameter; no per-frame recompilation, auto placement or axis stretching.
      d.mesh.position.copy(d.position);
      const original=d.localCenter.clone().multiply(d.scale).applyEuler(d.rotation);
      const transformed=d.localCenter.clone().multiply(d.mesh.scale).applyEuler(d.mesh.rotation);
      d.mesh.position.add(original.sub(transformed));refreshResize();
    }
    function gestureEnd(e){
      if(!sizing||sizing.id!==e.pointerId)return;e.preventDefault();e.stopPropagation();
      const d=sizing;sizing=null;controls.enabled=true;
      if(d.target.hasPointerCapture(e.pointerId))d.target.releasePointerCapture(e.pointerId);
      d.mesh.scale.copy(d.scale);d.mesh.position.copy(d.position);d.mesh.rotation.copy(d.rotation);
      if(e.type==='pointerup'){
        if(d.kind==='rotate'&&Math.abs(d.delta)>=1)resizePick.current.onTransformPart?.(d.part,{delta:d.delta});
        if(d.kind==='resize'&&Math.abs(d.ratio-1)>.001)resizePick.current.onTransformPart?.(d.part,{ratio:d.ratio});
      }
    }
    function gestureKey(e){
      const part=resizePick.current.selectedPart;if(!part)return;
      if(e.currentTarget.dataset.kind==='rotate'){
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();resizePick.current.onTransformPart?.(part,{delta:['ArrowLeft','ArrowDown'].includes(e.key)?-5:5});
      }else{
        if(!['+','=','-','ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();resizePick.current.onTransformPart?.(part,{ratio:['-','ArrowDown'].includes(e.key)?.9:1.1});
      }
    }
    for(const h of handles){h.addEventListener('pointerdown',gestureDown);h.addEventListener('pointermove',gestureMove);h.addEventListener('pointerup',gestureEnd);h.addEventListener('pointercancel',gestureEnd);h.addEventListener('lostpointercapture',gestureEnd);h.addEventListener('keydown',gestureKey);}

    canvas.addEventListener('pointerdown',dragDown,true);canvas.addEventListener('pointermove',dragMove,true);canvas.addEventListener('pointerup',dragEnd,true);canvas.addEventListener('pointercancel',dragEnd,true);canvas.addEventListener('lostpointercapture',dragEnd,true);
    scene.add(new THREE.HemisphereLight(0xeaf1ff,0x4c4b43,2.3));
    for(const [pos,intensity,color] of [[[90,-80,130],3.5,0xffedd7],[[-60,80,100],1.8,0x92b8ff],[[0,110,120],1.4,0xffffff]]){const l=new THREE.DirectionalLight(color,intensity);l.position.set(...pos);scene.add(l);}
    // A little fill from below keeps bottom faces readable when inspecting a print.
    const undersideLight=new THREE.DirectionalLight(0xdbe8ff,1.25);undersideLight.position.set(0,-40,-120);scene.add(undersideLight);
    const platform=new THREE.Group();scene.add(platform);
    const axes=new THREE.AxesHelper(15);scene.add(axes);
    const group=new THREE.Group();scene.add(group);const dimensionGroup=new THREE.Group();scene.add(dimensionGroup);const cutGroup=new THREE.Group();scene.add(cutGroup);const pickGroup=new THREE.Group();scene.add(pickGroup);
    const fit=(direction=cameraDirection.current,wholeBed=false)=>{
      const box=new THREE.Box3().setFromObject(group);
      if(wholeBed||box.isEmpty())box.union(new THREE.Box3().setFromObject(platform));
      const center=box.isEmpty()?new THREE.Vector3():box.getCenter(new THREE.Vector3());
      const size=box.isEmpty()?new THREE.Vector3(80,80,40):box.getSize(new THREE.Vector3());
      let d=Math.max(size.length(),uploaded?.001:24)*1.65/Math.min(1,aspect);
      if(!box.isEmpty()){
        const dir=new THREE.Vector3(...direction).normalize(),right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,0,1),dir).normalize(),up=new THREE.Vector3().crossVectors(dir,right),tan=Math.tan(39*Math.PI/360);
        let needed=0;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new THREE.Vector3(x,y,z).sub(center);needed=Math.max(needed,p.dot(dir)+Math.max(Math.abs(p.dot(right))/(tan*aspect),Math.abs(p.dot(up))/tan));}
        d=Math.max(uploaded?.001:12,needed*(wholeBed?1.08:1.12));
      }
      if(orthographic){orthoHeight=Math.max(size.length(),24)*1.12/Math.min(1,aspect);camera.zoom=1;updateFrustum();}
      controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(...direction).normalize().multiplyScalar(d));camera.near=Math.max(uploaded?1e-7:.03,d/3000);if(uploaded){camera.far=Math.max(15000,d*100,Math.max(...bed)*10);controls.maxDistance=camera.far*.8;}camera.updateProjectionMatrix();controls.update();
    };
    state.current={renderer,camera,controls,group,platform,axes,dimensionGroup,cutGroup,pickGroup,fit,model:null};
    if(captureRef)captureRef.current=callback=>{
      const objects=[platform,axes,dimensionGroup,cutGroup,pickGroup],visible=objects.map(o=>o.visible),oldColor=renderer.getClearColor(new THREE.Color()),alpha=renderer.getClearAlpha();
      objects.forEach(o=>o.visible=false);renderer.setClearColor(0xe8edf2,1);renderer.render(scene,camera);
      try{renderer.domElement.toBlob(callback,'image/png');}finally{objects.forEach((o,i)=>o.visible=visible[i]);renderer.setClearColor(oldColor,alpha);}
    };
    const resize=()=>{const w=node.clientWidth,h=node.clientHeight;if(!w||!h)return;const before=aspect;renderer.setSize(w,h);aspect=w/h;updateFrustum();if(state.current?.fitted&&aspect<before*.8){const delta=camera.position.clone().sub(controls.target);if(!orthographic)camera.position.copy(controls.target).addScaledVector(delta,before/aspect);controls.update();}};
    const ro=new ResizeObserver(resize);ro.observe(node);resize();fit();
    let frame;const draw=()=>{frame=requestAnimationFrame(draw);controls.update();
      // The build plate is a guide, not an occluding object. Keep it visible
      // from above; hide both its surface and grid when the camera is underneath.
      const above=camera.position.z>=-.18;
      platform.visible=true;axes.visible=above&&!state.current?.multiplePlates;
      for(const obj of platform.children)if(obj.userData.bedSurface)obj.material.opacity=above?.34:.10;
      for(const obj of platform.children)if(obj.userData.bedGrid)obj.material.opacity=above?.75:.22;
      // Labels are billboards, so depth testing alone can let their edges
      // obscure a model. Suppress a label when its screen rectangle intersects
      // a visible mesh's projected bounds. Lines remain depth-tested.
      const guides=platform.children.filter(o=>o.userData.bedGuide);
      for(const o of guides)o.visible=above&&showBedGuides.current;
      if(above&&showBedGuides.current&&guides.length){
        camera.updateMatrixWorld();group.updateMatrixWorld(true);platform.updateMatrixWorld(true);
        const rects=[],p=new THREE.Vector3(),world=new THREE.Box3();
        for(const mesh of group.children){
          if(!mesh.visible||!mesh.geometry)continue;
          if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
          world.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
          if(world.isEmpty())continue;
          let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,unsafe=false;
          for(const x of [world.min.x,world.max.x])for(const y of [world.min.y,world.max.y])for(const z of [world.min.z,world.max.z]){
            p.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
            if(p.z>=-camera.near){unsafe=true;continue;}
            p.applyMatrix4(camera.projectionMatrix);
            left=Math.min(left,p.x);right=Math.max(right,p.x);top=Math.min(top,-p.y);bottom=Math.max(bottom,-p.y);
          }
          if(unsafe)rects.push({left:-Infinity,right:Infinity,top:-Infinity,bottom:Infinity});
          else rects.push({left,right,top,bottom});
        }
        const center=new THREE.Vector3(),edge=new THREE.Vector3(),camRight=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),camUp=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
        for(const sprite of guides.filter(o=>o.isSprite)){
          sprite.getWorldPosition(center);
          const p=center.clone().project(camera);
          const dx=Math.abs(edge.copy(center).addScaledVector(camRight,sprite.scale.x/2).project(camera).x-p.x);
          const dy=Math.abs(edge.copy(center).addScaledVector(camUp,sprite.scale.y/2).project(camera).y-p.y);
          const rect={left:p.x-dx,right:p.x+dx,top:-p.y-dy,bottom:-p.y+dy};
          sprite.visible=p.z>=-1&&p.z<=1&&!rects.some(r=>rectanglesOverlap(rect,r,.018));
        }
      }
      refreshResize();renderer.render(scene,camera);};draw();
    return()=>{if(captureRef)captureRef.current=null;cancelAnimationFrame(frame);ro.disconnect();controls.dispose();group.children.forEach(dispose);platform.children.forEach(dispose);dimensionGroup.children.forEach(dispose);cutGroup.children.forEach(dispose);pickGroup.children.forEach(dispose);axes.geometry.dispose();axes.material.dispose();renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.removeEventListener('pointerdown',pickDown);renderer.domElement.removeEventListener('pointerup',pickUp);canvas.removeEventListener('pointerdown',dragDown,true);canvas.removeEventListener('pointermove',dragMove,true);canvas.removeEventListener('pointerup',dragEnd,true);canvas.removeEventListener('pointercancel',dragEnd,true);canvas.removeEventListener('lostpointercapture',dragEnd,true);for(const h of handles){h.removeEventListener('pointerdown',gestureDown);h.removeEventListener('pointermove',gestureMove);h.removeEventListener('pointerup',gestureEnd);h.removeEventListener('pointercancel',gestureEnd);h.removeEventListener('lostpointercapture',gestureEnd);h.removeEventListener('keydown',gestureKey);}renderer.dispose();renderer.domElement.remove();state.current=null;};
  },[]);
  useEffect(()=>{
    const s=state.current;if(!s)return;
    const [w,d]=bed,step=Math.max(10,Math.ceil(Math.max(w,d)/500)*10);
    const reference=dimensionReferencePlate(plates);
    s.platform.children.slice().forEach(m=>{s.platform.remove(m);dispose(m);});
    for(const plate of plates||[{center:[0,0,0]}]){
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:0x435670,side:THREE.DoubleSide,transparent:true,opacity:.34,depthWrite:false}));floor.position.z=-.18;floor.userData.bedSurface=true;floor.renderOrder=2;s.platform.add(floor);
    const grid=[],border=[];
    for(let x=-w/2;x<=w/2;x+=step)grid.push(x,-d/2,-.08,x,d/2,-.08);
    for(let y=-d/2;y<=d/2;y+=step)grid.push(-w/2,y,-.08,w/2,y,-.08);
    const corners=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
    corners.forEach(([x,y],i)=>{const [a,b]=corners[(i+1)%4];border.push(x,y,-.08,a,b,-.08);});
    const lines=(points,color)=>new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3)),new THREE.LineBasicMaterial({color,transparent:true,opacity:.75,depthWrite:false}));
    const g=lines(grid,0x52657b),b=lines(border,0x9aafc4);for(const line of [g,b]){line.userData.bedGrid=true;line.renderOrder=3;}s.platform.add(g,b);
    for(const obj of [floor,g,b]){obj.position.x=plate.center[0];obj.position.y=plate.center[1];}
    if(plates){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='#242d3b';ctx.fillRect(0,0,256,64);ctx.font='bold 32px sans-serif';ctx.fillStyle='#dbe8f7';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bedLabel+' '+(plate.index+1),128,32);const label=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));label.position.set(plate.center[0],plate.center[1]+(reference===plate?d*.53:-d*.53),Math.max(.5,Math.min(w,d)*.015));label.scale.set(w*.31,w*.0775,1);s.platform.add(label);}
    }
    if(reference){
      const labelWidth=Math.min(w,d)*.34;
      for(const guide of bedDimensionGuides(bed,reference.center)){
        const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(guide.segments.flat(),3));
        const line=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:guide.color,transparent:true,opacity:1,depthTest:true,depthWrite:false}));line.renderOrder=5;line.userData.bedGuide=true;s.platform.add(line);
        const canvas=document.createElement('canvas');canvas.width=320;canvas.height=88;
        const ctx=canvas.getContext('2d');ctx.fillStyle='#18212df2';ctx.strokeStyle=guide.color;ctx.lineWidth=3;
        ctx.beginPath();if(ctx.roundRect)ctx.roundRect(2,2,316,84,12);else ctx.rect(2,2,316,84);ctx.fill();ctx.stroke();
        ctx.font='bold 36px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=guide.color;ctx.fillText(guide.label,160,44,298);
        const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
        const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
        sprite.position.set(...guide.position);sprite.scale.set(labelWidth,labelWidth*88/320,1);sprite.renderOrder=6;sprite.userData.bedGuide=true;s.platform.add(sprite);
      }
    }
    s.multiplePlates=!!plates;s.axes.visible=!plates;s.axes.position.set(-w/2,-d/2,0);
    // Changing a printer or rebuilding the bed must not reset the user camera.
  },[bed,plates,bedLabel]);
  useEffect(()=>{
    const s=state.current;if(!s)return;
    s.group.position.set(0,0,0);s.group.children.slice().forEach(m=>{s.group.remove(m);dispose(m);});
    const meshes=exact?exact.map(({part,buffer,previewOffset,faceColors})=>{const m=meshFrom(buffer,part,colors[part]||'#a3adbf',uploaded);m.userData.faceColors=faceColors;if(previewOffset)m.position.set(...previewOffset);return m;}):procedural(model,params);
    meshes.forEach(m=>{m.material.wireframe=wire;m.visible=visibility[m.name]!==false;s.group.add(m);});
    if(exploded&&meshes.length>1){
      const b0=new THREE.Box3().setFromObject(s.group),c0=b0.getCenter(new THREE.Vector3()),size0=b0.getSize(new THREE.Vector3()),baseGap=Math.max(8,Math.min(28,size0.length()*.16)),gap=baseGap*(typeof exploded==='number'?exploded:1);
      meshes.forEach((m,i)=>{const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),d=c.sub(c0);if(Math.hypot(d.x,d.y)<baseGap*.6)m.position.z+=i*gap;else{d.normalize();m.position.addScaledVector(d,gap*(1+i*.12));}});
    }
    const b=new THREE.Box3().setFromObject(s.group);
    callback.current(b.isEmpty()?null:b.getSize(new THREE.Vector3()).toArray());
    if(!plates&&!b.isEmpty()){const center=b.getCenter(new THREE.Vector3());s.group.position.set(-center.x,-center.y,-b.min.z);}
    // Fit once upon opening a different model, never during parameter edits,
    // temporary compilation gaps, color changes or print-bed selection.
    if(s.model!==modelId){s.model=modelId;s.fitted=false;s.lastSize=null;}
    if(meshes.length&&!b.isEmpty()){
      const size=b.getSize(new THREE.Vector3()).length();
      if(!s.fitted){s.fit(activeDirection.current(activeView.current?.type),!!plates||activeView.current?.type==='bed');s.fitted=true;}
      else if(uploaded&&s.lastSize&&size>0&&activeView.current?.type!=='bed'&&(size/s.lastSize>1.15||size/s.lastSize<.87)){
        // Maintain the user's orbit direction; only reframe after size changes.
        const direction=s.camera.position.clone().sub(s.controls.target).normalize().toArray();s.fit(direction);
      }
      s.lastSize=size;
    }
  },[model,modelId,params,exact,exploded,plates]); // material changes use the lightweight effect below
  useEffect(()=>{const s=state.current;if(!s)return;s.group.children.forEach(m=>{m.visible=visibility[m.name]!==false;m.material.wireframe=wire;if(!m.material.map&&colors[m.name]&&!m.material.vertexColors)m.material.color.set(colors[m.name]);});s.controls.autoRotate=rotate;},[colors,wire,rotate,model,params,exact,visibility]);
  useEffect(()=>{
    const s=state.current;if(!s)return;const g=s.dimensionGroup;
    g.children.slice().forEach(m=>{g.remove(m);dispose(m);});
    if(!measures||!exact||plates?.length>1)return;
    const b=new THREE.Box3().setFromObject(s.group);if(b.isEmpty())return;const {min,max}=b,sz=b.getSize(new THREE.Vector3()),pad=Math.max(3,sz.length()*.035);
    const line=(points,color)=>{const m=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3)),new THREE.LineBasicMaterial({color,depthTest:false}));m.renderOrder=8;g.add(m);};
    const labels=[
      {from:[min.x,min.y-pad,min.z+1],to:[max.x,min.y-pad,min.z+1],color:0xff9870,axis:'X'},
      {from:[max.x+pad,min.y,min.z+1],to:[max.x+pad,max.y,min.z+1],color:0x79e0c5,axis:'Y'},
      {from:[min.x-pad,min.y-pad,min.z],to:[min.x-pad,min.y-pad,max.z],color:0x81b9ff,axis:'Z'},
    ];
    labels.forEach(({from,to,color,axis},i)=>{
      const a=new THREE.Vector3(...from),z=new THREE.Vector3(...to);line([...from,...to],color);
      const tick=pad*.4,k=(i+1)%3;for(const p of [a,z]){const u=p.toArray(),v=p.toArray();u[k]-=tick;v[k]+=tick;line([...u,...v],color);}
      const canvas=document.createElement('canvas');canvas.width=256;canvas.height=72;const ctx=canvas.getContext('2d');ctx.fillStyle='#101820e8';ctx.fillRect(0,0,256,72);ctx.font='bold 29px sans-serif';ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(axis+' '+sz.getComponent(i).toFixed(1)+' mm',128,36);
      const texture=new THREE.CanvasTexture(canvas),sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false}));sprite.position.copy(a.add(z).multiplyScalar(.5));const w=Math.max(26,sz.length()*.26);sprite.scale.set(w,w*72/256,1);sprite.renderOrder=10;g.add(sprite);
    });
  },[measures,exact,exploded,params]);
  // Visual guide only. The cutting plane is not exported or included in fit bounds.
  useEffect(()=>{
    const s=state.current;if(!s)return;const g=s.cutGroup;
    g.children.slice().forEach(m=>{g.remove(m);dispose(m);});
    if(!cutPlane||!exact?.length)return;
    const b=new THREE.Box3().setFromObject(s.group);if(b.isEmpty())return;
    const a=cutPlane.axis,sz=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3()),axes=[0,1,2].filter(i=>i!==a),pad=Math.max(3,sz.length()*.045);
    p.setComponent(a,b.min.getComponent(a)+sz.getComponent(a)*cutPlane.fraction);
    const geom=new THREE.PlaneGeometry(sz.getComponent(axes[0])+pad*2,sz.getComponent(axes[1])+pad*2);
    const plane=new THREE.Mesh(geom,new THREE.MeshBasicMaterial({color:0xff9554,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));
    if(a===0){plane.rotation.y=Math.PI/2;plane.rotation.z=Math.PI/2;}else if(a===1)plane.rotation.x=Math.PI/2;
    plane.position.copy(p);plane.renderOrder=3;g.add(plane);
    const border=new THREE.LineSegments(new THREE.EdgesGeometry(geom),new THREE.LineBasicMaterial({color:0xffb679,transparent:true,opacity:.95,depthTest:false}));border.rotation.copy(plane.rotation);border.position.copy(p);border.renderOrder=7;g.add(border);
  },[cutPlane?.axis,cutPlane?.fraction,exact,exploded]);
  useEffect(()=>{
    const s=state.current;if(!s)return;
    for(const m of s.group.children){
      if(!m.geometry||!m.material)continue;
      const g=m.geometry,pos=g.getAttribute('position'),norm=g.getAttribute('normal');
      if(!riskMap||!pos||!norm){
        if(m.userData.faceColors instanceof ArrayBuffer&&pos&&m.userData.faceColors.byteLength===pos.count/3*4){const data=new Uint32Array(m.userData.faceColors),rgb=new Float32Array(pos.count*3),c=new THREE.Color();for(let i=0;i<data.length;i++){c.set(data[i]<=0xffffff?data[i]:colors[m.name]||'#a3adbf');for(let j=0;j<3;j++)rgb.set([c.r,c.g,c.b],(i*3+j)*3);}g.setAttribute('color',new THREE.BufferAttribute(rgb,3));m.material.color.set('white');m.material.vertexColors=true;m.material.needsUpdate=true;}else{if(g.hasAttribute('color')){g.deleteAttribute('color');m.material.vertexColors=false;m.material.needsUpdate=true;}if(colors[m.name]&&!m.material.map)m.material.color.set(colors[m.name]);}
        continue;
      }
      g.computeBoundingBox();
      const floor=g.boundingBox.min.z,threshold=-Math.sin(riskMap.angle*Math.PI/180),tolerance=Math.max(.0001,riskMap.layer*.1);
      const rgb=new Float32Array(pos.count*3),bad=new THREE.Color('#f16b65'),ground=new THREE.Color('#81c9e8'),ok=new THREE.Color('#78c7a5');
      for(let i=0;i<pos.count;i+=3){
        const onBed=pos.getZ(i)<=floor+tolerance&&pos.getZ(i+1)<=floor+tolerance&&pos.getZ(i+2)<=floor+tolerance&&norm.getZ(i)<-.95;
        const col=onBed?ground:norm.getZ(i)<threshold?bad:ok;
        for(let j=0;j<3;j++){rgb[(i+j)*3]=col.r;rgb[(i+j)*3+1]=col.g;rgb[(i+j)*3+2]=col.b;}
      }
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3));m.material.color.set('white');m.material.vertexColors=true;m.material.needsUpdate=true;
    }
  },[riskMap,exact,model,params,colors]);
  useEffect(()=>{
    const s=state.current;if(!s)return;const g=s.pickGroup;
    g.children.slice().forEach(m=>{g.remove(m);dispose(m);});
    if(!pickedPoints?.length)return;
    const r=Math.max(.08,new THREE.Box3().setFromObject(s.group).getSize(new THREE.Vector3()).length()*.007);
    const pts=pickedPoints.map(p=>new THREE.Vector3(...p));
    for(const p of pts){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),new THREE.MeshBasicMaterial({color:0xffc56e,depthTest:false}));m.position.copy(p);m.renderOrder=30;g.add(m);}
    if(pts.length>1){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xffc56e,depthTest:false}));l.renderOrder=30;g.add(l);}
  },[pickedPoints]);
  useEffect(()=>{state.current?.fit(cameraDirection.current,!!plates);},[reset]);
  useEffect(()=>{if(view?.type){state.current?.fit(activeDirection.current(view.type),!!plates||view.type==='bed');}},[view,plates?.map(p=>p.index).join(','),bed]);
  return <div className="canvas-host" ref={host}>{error&&<div className="webgl-error">WebGL unavailable</div>}<div className="mono-resize-overlay" ref={resizeUI} style={{display:'none'}}><svg aria-hidden="true"><polygon fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 4"/><line stroke="currentColor" strokeWidth="1.4"/></svg>{[0,1,2,3].map(i=><button key={i} type="button" className="mono-resize-handle" data-kind="resize" aria-label={resizeLabel+' '+(i+1)} title={resizeLabel}/>)}<button type="button" className="mono-rotate-handle" data-kind="rotate" aria-label={rotateLabel} title={rotateLabel}>↻</button></div></div>;
}
