import React,{useEffect,useRef,useState} from 'react';
import {Map as LibreMap,Marker,NavigationControl} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {MapPin,Plus,Minus} from 'lucide-react';
import {mercator,unmercator,areaBounds} from './lib/lab-map.js';
const tr=(lang,ar,en)=>lang==='ar'?ar:en;
const STYLE='https://tiles.openfreemap.org/styles/liberty';
function RasterMap({point,onChoose,lang,center,zoom,onZoom,meters}){
 const frame=320,[[lat,lon],setCenter]=useState(center),[failed,setFailed]=useState(false);
 const [cx,cy]=mercator(lat,lon,zoom),size=2**zoom,offsetX=frame/2-cx,offsetY=frame/2-cy,tiles=[];
 useEffect(()=>{setCenter(center);setFailed(false)},[center[0],center[1],zoom]);
 for(let y=Math.floor(-offsetY/256);y<=Math.floor((frame-offsetY)/256);y++)for(let x=Math.floor(-offsetX/256);x<=Math.floor((frame-offsetX)/256);x++)if(y>=0&&y<size)tiles.push({x,y,url:`https://tile.openstreetmap.org/${zoom}/${((x%size)+size)%size}/${y}.png`});
 const [s,w,n,e]=areaBounds(...point,meters),[x0,y0]=mercator(n,w,zoom),[x1,y1]=mercator(s,e,zoom);
 const [px,py]=mercator(...point,zoom),pinX=(px+offsetX)/frame*100,pinY=(py+offsetY)/frame*100;
 const choose=e=>{const rect=e.currentTarget.getBoundingClientRect();onChoose(unmercator((e.clientX-rect.left)/rect.width*frame-offsetX,(e.clientY-rect.top)/rect.height*frame-offsetY,zoom));};
 return <><div className="lab-map-frame" onClick={choose} role="img" aria-label={tr(lang,'اضغط على الخريطة لاختيار الموقع','Click map to select location')}><div className="lab-map-content">{tiles.map(t=><img draggable="false" key={t.x+':'+t.y+':'+t.url} src={t.url} referrerPolicy="origin" onError={()=>setFailed(true)} alt="" style={{left:(t.x*256+offsetX)/frame*100+'%',top:(t.y*256+offsetY)/frame*100+'%',width:256/frame*100+'%',height:256/frame*100+'%'}}/>)}<div className="lab-map-selection" style={{left:(x0+offsetX)/frame*100+'%',top:(y0+offsetY)/frame*100+'%',width:(x1-x0)/frame*100+'%',height:(y1-y0)/frame*100+'%'}}/>{pinX>=0&&pinX<=100&&pinY>=0&&pinY<=100&&<div className="lab-map-pin" style={{left:pinX+'%',top:pinY+'%'}}><MapPin size={25} fill="#e56830" color="#fff"/></div>}</div></div><div className="lab-map-tools"><button aria-label={tr(lang,'تصغير','Zoom out')} onClick={()=>onZoom(z=>Math.max(3,z-1))}><Minus size={16}/></button><button aria-label={tr(lang,'تكبير','Zoom in')} onClick={()=>onZoom(z=>Math.min(19,z+1))}><Plus size={16}/></button><button onClick={()=>setCenter(point)}>{tr(lang,'توسيط النقطة','Center pin')}</button><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></div>{failed&&<p role="status" className="lab-error">{tr(lang,'تعذر تحميل بعض الخرائط. جرب المصدر التفاعلي أو افتح الخريطة الخارجية.','Some map tiles could not load. Try the interactive source or the external map.')}</p>}</>;
}
const region=(point,meters)=>{const [s,w,n,e]=areaBounds(...point,meters);return {type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[w,s],[e,s],[e,n],[w,n],[w,s]]]}}};
export default function LocationMap({point,onChoose,lang,meters=550,featuresRef}){
 const host=useRef(null),mapRef=useRef(null),markerRef=useRef(null),chooseRef=useRef(onChoose);chooseRef.current=onChoose;const regionRef=useRef({point,meters});regionRef.current={point,meters};
 const [mode,setMode]=useState('vector'),[status,setStatus]=useState('loading'),[zoom,setZoom]=useState(16),[initial,setInitial]=useState(point),[retry,setRetry]=useState(0),[notice,setNotice]=useState(false);
 useEffect(()=>{
  if(mode!=='vector'||!host.current)return;
  let map,marker,alive=true,loaded=false,timer;
  const fallback=()=>{if(!alive||loaded)return;setNotice(true);setInitial(point);setMode('raster');};
  try{
   map=new LibreMap({container:host.current,style:STYLE,center:[point[1],point[0]],zoom:16,maxZoom:20,minZoom:2,dragRotate:false,pitchWithRotate:false,touchPitch:false,attributionControl:{compact:true},cooperativeGestures:false});
   mapRef.current=map;map.addControl(new NavigationControl({showCompass:false}),'top-right');
   marker=new Marker({color:'#e56830',draggable:true}).setLngLat([point[1],point[0]]).addTo(map);markerRef.current=marker;
   const pick=ll=>chooseRef.current([ll.lat,ll.lng]);map.on('click',e=>pick(e.lngLat));marker.on('dragend',()=>pick(marker.getLngLat()));
   map.on('load',()=>{if(!alive)return;loaded=true;clearTimeout(timer);setStatus('ready');
    const current=regionRef.current;map.addSource('d3-selected-area',{type:'geojson',data:region(current.point,current.meters)});
    map.addLayer({id:'d3-area-fill',type:'fill',source:'d3-selected-area',paint:{'fill-color':'#ff6b24','fill-opacity':.09}});
    map.addLayer({id:'d3-area-outline',type:'line',source:'d3-selected-area',paint:{'line-color':'#ff6b24','line-width':2,'line-dasharray':[3,2]}});
    if(featuresRef)featuresRef.current=()=>{try{const sources=new Set(map.getStyle().layers.filter(l=>l['source-layer']==='building').map(l=>l.source));return [...sources].flatMap(id=>map.querySourceFeatures(id,{sourceLayer:'building'}));}catch{return [];}};
   });
   map.on('error',e=>{if(!loaded&&!map.isStyleLoaded()&&e.error?.status>=400)fallback();});
   timer=setTimeout(fallback,16000);
  }catch{fallback();}
  return()=>{alive=false;clearTimeout(timer);marker?.remove();map?.remove();mapRef.current=null;markerRef.current=null;if(featuresRef)featuresRef.current=null;};
 },[mode,retry]);
 useEffect(()=>{markerRef.current?.setLngLat([point[1],point[0]]);mapRef.current?.getSource('d3-selected-area')?.setData(region(point,meters));},[point[0],point[1],meters]);
 const switchMode=()=>{setInitial(point);setNotice(false);setStatus('loading');setMode(m=>m==='vector'?'raster':'vector');setRetry(v=>v+1)};
 const href=`https://www.openstreetmap.org/?mlat=${point[0].toFixed(6)}&mlon=${point[1].toFixed(6)}#map=16/${point[0].toFixed(6)}/${point[1].toFixed(6)}`;
 return <><small>{tr(lang,'اسحب الخريطة أو اضغط على المكان المطلوب لتحريك العلامة.','Pan the map or click a place to move the pin.')}</small>{mode==='vector'?<><div className="lab-map-frame lab-vector-frame" ref={host} aria-label={tr(lang,'خريطة تفاعلية لاختيار الموقع','Interactive location picker')}/>{status!=='ready'&&<small role="status">{tr(lang,'جارٍ تحميل الخريطة…','Loading map…')}</small>}<div className="lab-map-tools"><button onClick={()=>mapRef.current?.flyTo({center:[point[1],point[0]],zoom:16})}>{tr(lang,'توسيط النقطة','Center pin')}</button><a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a></div></>:<RasterMap point={point} onChoose={onChoose} lang={lang} center={initial} zoom={zoom} onZoom={setZoom} meters={meters}/>}<div className="lab-map-tools"><button onClick={switchMode}>{mode==='vector'?tr(lang,'الخريطة البديلة','Alternative map'):tr(lang,'الخريطة التفاعلية','Interactive map')}</button><a href={href} target="_blank" rel="noreferrer">{tr(lang,'فتح الخريطة الخارجية','Open external map')}</a></div>{notice&&<small role="status">{tr(lang,'تعذر تحميل الخريطة التفاعلية؛ تم فتح الخريطة البديلة.','Interactive map unavailable; switched to the alternative map.')}</small>}</>;
}
