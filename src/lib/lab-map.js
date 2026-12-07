// Explicit user-initiated requests only. The map is independent of the
// CAD compiler, and the raw coordinates are never sent to DAHLAN servers.
import {decodeMapData} from './lab-data.js';
import {VectorTile} from '@mapbox/vector-tile';
import Pbf from 'pbf';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const mercator=(lat,lon,z)=>{const size=256*2**z,phi=clamp(lat,-85,85)*Math.PI/180;return [(lon+180)/360*size,(1-Math.log(Math.tan(phi)+1/Math.cos(phi))/Math.PI)/2*size];};
export const unmercator=(x,y,z)=>{const size=256*2**z;return [180/Math.PI*Math.atan(Math.sinh(Math.PI*(1-2*y/size))),((x/size*360)%360+360)%360-180];};
export function areaBounds(lat,lon,meters){
 const dy=meters/222640,dx=dy/Math.max(.10,Math.cos(lat*Math.PI/180));
 return [lat-dy,lon-dx,lat+dy,lon+dx];
}
function clipPolygon(poly,margin=.004){
 const clip=(p,axis,bound,greater)=>{
  const result=[];if(!p.length)return result;
  const inside=v=>greater?v[axis]>=bound:v[axis]<=bound;
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ia=inside(a),ib=inside(b);
   if(ia)result.push(a);if(ia!==ib){const t=(bound-a[axis])/(b[axis]-a[axis]);result.push(a.map((x,k)=>k===axis?bound:x+(b[k]-x)*t));}}
  return result;
 };
 for(const [axis,bound,greater] of [[0,margin,true],[0,1-margin,false],[1,margin,true],[1,1-margin,false]])poly=clip(poly,axis,bound,greater);
 return poly;
}
const area=p=>Math.abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1]},0)/2);
export function footprints(elements,bounds,meters,width=140){
 const [s,w,n,e]=bounds,list=[];
 for(const el of elements||[]){
  if(el.type!=='way'||!Array.isArray(el.geometry)||el.geometry.length<4)continue;
  let poly=el.geometry.filter(v=>Number.isFinite(v.lon)&&Number.isFinite(v.lat)).map(v=>[(v.lon-w)/(e-w),(v.lat-s)/(n-s)]);
  if(poly.length<4)continue;if(poly[0].every((v,k)=>v===poly.at(-1)[k]))poly.pop();poly=clipPolygon(poly);
  if(poly.length>32)poly=poly.filter((_,i)=>i%Math.ceil(poly.length/32)===0);
  poly=poly.map(v=>v.map(x=>Math.round(x*100000)/100000)).filter((v,i,a)=>!i||v.some((x,k)=>x!==a[i-1][k]));
  const a=area(poly);if(poly.length<3||a*Math.pow(width-12,2)<.65)continue;
  const tags=el.tags||{},height=parseFloat(tags.height)||parseFloat(tags['building:levels'])*3||7.5;
  list.push({poly,h:clamp(height*(width-12)/meters,.8,30),area:a});
 }
 return list.sort((a,b)=>b.area-a.area).slice(0,140).map(v=>[v.poly,Math.round(v.h*1000)/1000,0]);
}
// Same vector building layer that OpenFreeMap renders. Retrieve only the
// detail tiles intersecting the explicitly chosen area (not the whole viewport).
const TILEJSON='https://tiles.openfreemap.org/planet';
const osmQuery=bounds=>'[out:json][timeout:15];(way["building"]('+bounds.map(n=>n.toFixed(6)).join(',')+');way["building:part"]('+bounds.map(n=>n.toFixed(6)).join(',')+'););out geom 1200;';
const timed=(signal,ms)=>signal?AbortSignal.any([signal,AbortSignal.timeout(ms)]):AbortSignal.timeout(ms);
async function request(url,signal,format='json',ms=14000){
 const res=await fetch(url,{signal:timed(signal,ms)});if(!res.ok)throw Error('HTTP '+res.status);return format==='binary'?res.arrayBuffer():res.json();
}
export function tileRange(bounds,z){
 const [s,w,n,e]=bounds,[x0,y0]=mercator(n,w,z).map(v=>Math.floor(v/256)),[x1,y1]=mercator(s,e,z).map(v=>Math.floor(v/256)),out=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(y>=0&&y<2**z)out.push({x,y,z});
 return out;
}
function intersect(a,b){return [Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];}
function vectorRings(feature){const g=feature?.geometry;return g?.type==='Polygon'?[g.coordinates[0]]:g?.type==='MultiPolygon'?g.coordinates.map(p=>p[0]):[];}
export function vectorElements(features,bounds,tile){
 const [s,w,n,e]=bounds,clipBounds=tile?intersect(bounds,[...unmercator(tile.x*256,(tile.y+1)*256,tile.z),...unmercator((tile.x+1)*256,tile.y*256,tile.z)]):bounds;
 // A tile's non-buffered core avoids duplicate buffered outlines. Clip to
 // selected region and retain all polygon rings' exteriors, not hole rings.
 const [cs,cw,cn,ce]=clipBounds;
 if(!(cs<cn&&cw<ce))return [];
 return features.flatMap(f=>vectorRings(f).flatMap(ring=>{
  if(!Array.isArray(ring)||ring.length<4)return [];
  const normalized=ring.filter(p=>Array.isArray(p)&&p.every(Number.isFinite)).map(([lon,lat])=>[(lon-cw)/(ce-cw),(lat-cs)/(cn-cs)]);
  const clipped=clipPolygon(normalized.slice(0,-1),0);if(clipped.length<3)return [];
  const props=f.properties||{},height=Number(props.render_height)||Number(props.height)||Number(props['building:levels'])*3||7.5;
  const geometry=clipped.map(([x,y])=>({lon:cw+x*(ce-cw),lat:cs+y*(cn-cs)}));geometry.push(geometry[0]);
  return [{type:'way',geometry,tags:{height}}];
 }));
}
export async function vectorBuildingData(bounds,meters,width,signal){
 const metadata=await request(TILEJSON,signal);const template=metadata.tiles?.[0],z=Math.min(14,Math.floor(Number(metadata.maxzoom)||14));
 if(typeof template!=='string'||!template.startsWith('https://tiles.openfreemap.org/')||!template.includes('{z}')||!template.includes('{x}')||!template.includes('{y}'))throw Error('Invalid building tile source');
 const tiles=tileRange(bounds,z);if(!tiles.length||tiles.length>32)throw Error('Selected tile area too large');
 const loaded=await Promise.allSettled(tiles.map(async t=>{
  const x=((t.x%2**z)+2**z)%2**z,y=metadata.scheme==='tms'?2**z-1-t.y:t.y,url=template.replace('{z}',z).replace('{x}',x).replace('{y}',y);
  const bytes=await request(url,signal,'binary');const layer=new VectorTile(new Pbf(new Uint8Array(bytes))).layers.building;
  if(!layer)return [];
  const features=[];for(let i=0;i<layer.length;i++){const f=layer.feature(i);if(f.type===3)features.push(f.toGeoJSON(x,t.y,z));}
  return vectorElements(features,bounds,t);
 }));
 const valid=loaded.filter(r=>r.status==='fulfilled');if(!valid.length)throw Error('Building tiles unavailable');
 return {buildings:footprints(valid.flatMap(r=>r.value),bounds,meters,width),complete:valid.length===tiles.length};
}
export async function fetchLocationData(lat,lon,meters,width=140,signal,visibleFeatures=[]){
 lat=Number(lat);lon=Number(lon);meters=Number(meters);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>80||Math.abs(lon)>179.8||meters<150||meters>1800)throw Error('Invalid coordinates or area');
 const bounds=areaBounds(lat,lon,meters),[s,w,n,e]=bounds,N=8,lats=[],lons=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){lats.push((s+(n-s)*y/(N-1)).toFixed(6));lons.push((w+(e-w)*x/(N-1)).toFixed(6));}
 const elevation=request('https://api.open-meteo.com/v1/elevation?latitude='+lats.join(',')+'&longitude='+lons.join(','),signal,'json',18000).catch(()=>null);
 let buildings=[],buildingSource='',complete=false,verified=false;
 try{const r=await vectorBuildingData(bounds,meters,width,signal);buildings=r.buildings;complete=r.complete;verified=r.complete;buildingSource='OpenFreeMap';}catch{}
 // If vector tiles are unreachable, use the map's locally loaded features
 // rather than returning a falsely empty tile. Prefer complete Overpass data
 // when possible, including locations outside the visible map viewport.
 if(!buildings.length||!complete){
  const cached=footprints(vectorElements(visibleFeatures,bounds),bounds,meters,width);
  if(cached.length>buildings.length){buildings=cached;buildingSource='OpenFreeMap';verified=true;complete=false;}
  if(!buildings.length||!complete)try{
   const result=await request('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(osmQuery(bounds)),signal,'json',20000);
   if(Array.isArray(result.elements)){const fallback=footprints(result.elements,bounds,meters,width);if(fallback.length>buildings.length||!buildingSource){buildings=fallback;buildingSource='OpenStreetMap';complete=true;}verified=true;}
  }catch{}
 }
 if(signal?.aborted)throw Error('Cancelled');
 // A data-provider error is not a valid empty area: do not replace an existing
 // relief with a blank slab just because the elevation request succeeded.
 if(!verified&&!buildings.length)throw Error('BUILDINGS_UNAVAILABLE');
 const raw=(await elevation)?.elevation,elevationAvailable=Array.isArray(raw)&&raw.length===N*N&&raw.every(Number.isFinite);
 const min=elevationAvailable?Math.min(...raw):0,max=elevationAvailable?Math.max(...raw):0;
 const elevations=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>elevationAvailable?Math.round((raw[y*N+x]-min)/Math.max(1,max-min)*10000)/10000:0));
 const data={elevations,buildings,source:buildingSource==='OpenFreeMap'?'OpenStreetMap / OpenFreeMap / Open-Meteo':'OpenStreetMap / Open-Meteo',latitude:lat,longitude:lon,elevationAvailable};
 if(!decodeMapData(data))throw Error('Invalid geographic data');
 return {data,osm:verified||buildings.length>0,elevationAvailable,reliefMeters:max-min,buildingSource,complete};
}
