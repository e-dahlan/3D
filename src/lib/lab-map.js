// Explicit user-initiated requests only. The map is independent of the
// CAD compiler, and the raw coordinates are never sent to DAHLAN servers.
import {decodeMapData} from './lab-data.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const mercator=(lat,lon,z)=>{const size=256*2**z,phi=clamp(lat,-85,85)*Math.PI/180;return [(lon+180)/360*size,(1-Math.log(Math.tan(phi)+1/Math.cos(phi))/Math.PI)/2*size];};
export const unmercator=(x,y,z)=>{const size=256*2**z;return [180/Math.PI*Math.atan(Math.sinh(Math.PI*(1-2*y/size))),((x/size*360)%360+360)%360-180];};
export function areaBounds(lat,lon,meters){
 const dy=meters/222640,dx=dy/Math.max(.10,Math.cos(lat*Math.PI/180));
 return [lat-dy,lon-dx,lat+dy,lon+dx];
}
function clipPolygon(poly){
 const clip=(p,axis,bound,greater)=>{
  const result=[];if(!p.length)return result;
  const inside=v=>greater?v[axis]>=bound:v[axis]<=bound;
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ia=inside(a),ib=inside(b);
   if(ia)result.push(a);if(ia!==ib){const t=(bound-a[axis])/(b[axis]-a[axis]);result.push(a.map((x,k)=>k===axis?bound:x+(b[k]-x)*t));}}
  return result;
 };
 for(const [axis,bound,greater] of [[0,.004,true],[0,.996,false],[1,.004,true],[1,.996,false]])poly=clip(poly,axis,bound,greater);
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
  const a=area(poly);if(poly.length<3||a*Math.pow(width-12,2)<2.8)continue;
  const tags=el.tags||{},height=parseFloat(tags.height)||parseFloat(tags['building:levels'])*3||7.5;
  list.push({poly,h:clamp(height*(width-12)/meters,.8,30),area:a});
 }
 return list.sort((a,b)=>b.area-a.area).slice(0,140).map(v=>[v.poly,Math.round(v.h*1000)/1000,0]);
}
export async function fetchLocationData(lat,lon,meters,width=140,signal){
 lat=Number(lat);lon=Number(lon);meters=Number(meters);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>80||Math.abs(lon)>179.8||meters<150||meters>1800)throw Error('Invalid coordinates or area');
 const bounds=areaBounds(lat,lon,meters),[s,w,n,e]=bounds,N=8,lats=[],lons=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){lats.push((s+(n-s)*y/(N-1)).toFixed(6));lons.push((w+(e-w)*x/(N-1)).toFixed(6));}
 const withTimeout=async(url)=>{const response=await fetch(url,{signal:signal?AbortSignal.any([signal,AbortSignal.timeout(35000)]):AbortSignal.timeout(35000)});if(!response.ok)throw Error('HTTP '+response.status);return response.json();};
 const query='[out:json][timeout:25];way["building"]('+bounds.map(n=>n.toFixed(6)).join(',')+');out geom 800;';
 const results=await Promise.allSettled([
  withTimeout('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query)),
  withTimeout('https://api.open-meteo.com/v1/elevation?latitude='+lats.join(',')+'&longitude='+lons.join(','))
 ]);
 if(signal?.aborted)throw Error('Cancelled');
 const raw=results[1].status==='fulfilled'?results[1].value.elevation:null,elevationAvailable=Array.isArray(raw)&&raw.length===N*N&&raw.every(Number.isFinite);
 const osm=results[0].status==='fulfilled'&&Array.isArray(results[0].value.elements);
 if(!osm&&!elevationAvailable)throw Error('Both map data services unavailable');
 const min=elevationAvailable?Math.min(...raw):0,max=elevationAvailable?Math.max(...raw):0;
 const elevations=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>elevationAvailable?Math.round((raw[y*N+x]-min)/Math.max(1,max-min)*10000)/10000:0));
 const buildings=osm?footprints(results[0].value.elements,bounds,meters,width):[];
 const data={elevations,buildings,source:'OpenStreetMap / Open-Meteo',latitude:lat,longitude:lon,elevationAvailable};
 if(!decodeMapData(data))throw Error('Invalid geographic data');
 return {data,osm,elevationAvailable,reliefMeters:max-min};
}
