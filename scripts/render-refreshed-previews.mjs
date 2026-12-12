// Real printable geometry, rasterized with an orthographic camera and depth
// buffer; no old photos or name overlays. The alternate shot is a model
// render, not a photographic usage scene.
import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
import {dirname} from 'node:path';
import {deflateSync} from 'node:zlib';
import {catalog} from '../src/models/catalog-meta.js';
import {refreshedModels,refreshedPhoto,isRefreshed} from '../src/models/refreshed-previews.js';
import {visualStyles,actionPhotoForPreset} from '../src/models/visual-styles.js';
import {nationalAddressPresets,addressPresetValues} from '../src/models/national-address-presets.js';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,allPartOf} from '../src/lib/parser.js';
import {triangles} from '../src/lib/advanced-geometry.js';
import {bounds} from '../src/lib/three-mf.js';
import {assemblyPreview} from '../src/lib/assembly-preview.js';
import {sweepPartColors} from '../src/lib/sweep-colors.js';
import {studioCamera} from './studio-camera.mjs';
const special={dual:'Dual_Name_Keychain_Generator',monogram:'FINAL_Monogram_Customizer',name:'Custom_Name_Generator'};
const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
function chunk(type,data){const t=Buffer.from(type),n=Buffer.alloc(4),c=Buffer.alloc(4);n.writeUInt32BE(data.length);c.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([n,t,data,c]);}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
function rgb(c){return /^#[0-9a-f]{6}$/i.test(c||'')?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):[130,150,165]}
export function studioPartColor(id,p,part,i){
 if(id==='lab_sweep')return sweepPartColors(p)[part];
 if(id==='lab_crazy')return part==='face'?p.face_color:p.base_color;
 const fallback={English_Initial:'#168F90',Arabic_Name:'#F7EEE4',Base_Tag:'#26364A',Raised_Text:'#F5C878'};
 return p[part+'_color']||({part_1:p.base_color,part_2:p.rim_color||p.text_color,part_3:p.part_3_color,unified:p.base_color||p.body_color||p.text_color,body:p.base_color,decor:p.text_color,art:p.text_color})[part]||fallback[part]||p[i===0?'base_color':'text_color']||['#536E75','#D9AD67','#F4E9D4','#557E70'][i%4];
}
// Project each real triangle onto the studio floor along the key light.
// Geometry-based directional shadows, rather than a floating oval.
export function floorShadowPoint(p,floor,light){
 const h=Math.max(0,p[2]-floor),k=h/Math.max(.001,light[2]);
 return [p[0]-light[0]*k,p[1]-light[1]*k,floor];
}
export function raster(meshes,id,params,angle=0,action=false){
 const W=800,H=600,depth=new Float32Array(W*H);depth.fill(-Infinity);
 const pixels=Buffer.alloc(H*(1+W*3)),box=bounds(meshes),center=box.min.map((n,i)=>n+box.size[i]/2);
 const {view,right,up}=studioCamera(id,params,angle);
 // Upper right key: the shadow falls toward the upper-left on the stage.
 const keyLight=unit(view.map((n,i)=>n*.65+right[i]*.75+up[i]*.12+(i===2?1.05:0)));
 const fillLight=unit(view.map((n,i)=>n*.8-right[i]*.6+up[i]*.25));
 const raw=p=>{const q=sub(p,center);return [dot(q,right),-dot(q,up),dot(q,view)]};
 const lo=[Infinity,Infinity],hi=[-Infinity,-Infinity],slo=[Infinity,Infinity],shi=[-Infinity,-Infinity];
 const prepared=meshes.map(mesh=>({color:mesh.color,faces:triangles(mesh.buffer)}));
 const shadowPoint=p=>floorShadowPoint(p,box.min[2],keyLight);
 for(const mesh of prepared)for(const face of mesh.faces)for(const p of face){
  const v=raw(p),s=raw(shadowPoint(p));
  for(let i=0;i<2;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i]);slo[i]=Math.min(slo[i],v[i],s[i]);shi[i]=Math.max(shi[i],v[i],s[i]);}
 }
 // Frame both the model and its shadow, with room for the card controls.
 const scale=Math.min((W-105)/Math.max(.01,hi[0]-lo[0]),(H-125)/Math.max(.01,hi[1]-lo[1]),(W-75)/Math.max(.01,shi[0]-slo[0]),(H-100)/Math.max(.01,shi[1]-slo[1]));
 const cx=(slo[0]+shi[0])/2,cy=(slo[1]+shi[1])/2;
 const project=p=>{const [x,y,z]=raw(p);return [(x-cx)*scale+W/2,(y-cy)*scale+H/2+5,z]};
 const edge=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
 function visit(a,b,c,fn){
  const area=edge(a,b,c[0],c[1]);if(Math.abs(area)<1e-7)return;
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const xx=x+.5,yy=y+.5,wa=edge(b,c,xx,yy)/area,wb=edge(c,a,xx,yy)/area,wc=1-wa-wb;
   if(wa>=-1e-6&&wb>=-1e-6&&wc>=-1e-6)fn(x,y,wa,wb,wc);
  }
 }
 const mask=new Uint8Array(W*H);
 for(const mesh of prepared)for(const face of mesh.faces){const [a,b,c]=face.map(p=>project(shadowPoint(p)));visit(a,b,c,(x,y)=>{mask[y*W+x]=255;});}
 // Small penumbra keeps the silhouette readable while softening raster edges.
 const horizontal=new Float32Array(W*H),blur=new Float32Array(W*H),weights=[1,2,3,2,1];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let n=0;for(let k=-2;k<=2;k++)if(x+k>=0&&x+k<W)n+=mask[y*W+x+k]*weights[k+2];horizontal[y*W+x]=n/9;}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let n=0;for(let k=-2;k<=2;k++)if(y+k>=0&&y+k<H)n+=horizontal[(y+k)*W+x]*weights[k+2];blur[y*W+x]=n/9;}
 // Match the reference matte warm grey: RGB 190,189,183.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=y*(1+W*3)+1+x*3,shadow=27*blur[y*W+x]/255;
  for(let j=0;j<3;j++)pixels[k+j]=Math.round([190,189,183][j]-shadow);
 }
 for(const mesh of prepared){
  const base=rgb(mesh.color);
  for(const face of mesh.faces){
   const n=unit(cross(sub(face[1],face[0]),sub(face[2],face[0])));
   const brightness=.64+.42*Math.max(0,dot(n,keyLight))+.14*Math.max(0,dot(n,fillLight));
   const [a,b,c]=face.map(project);
   visit(a,b,c,(x,y,wa,wb,wc)=>{
    const z=wa*a[2]+wb*b[2]+wc*c[2],di=y*W+x;if(z<depth[di])return;depth[di]=z;
    const k=y*(1+W*3)+1+x*3;for(let j=0;j<3;j++)pixels[k+j]=Math.min(255,Math.round(base[j]*brightness));
   });
  }
 }
 const hdr=Buffer.alloc(13);hdr.writeUInt32BE(W,0);hdr.writeUInt32BE(H,4);hdr[8]=8;hdr[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]);
}
export async function renderRefreshedPreviews(){
 const fontData=Object.fromEntries(await Promise.all(fonts.map(async f=>[f,await readFile('public/fonts/'+f+'.ttf')])));
 const outputs=new Set();
 for(const id of refreshedModels){
  const m=catalog.find(v=>v.id===id);if(!m)throw Error('Missing model '+id);
  const source=await readFile('src/models/'+(special[id]||id)+'.scad','utf8'),base=defaults(source),styles=visualStyles[id]||[],jobs=new Map();
  const add=(path,params,angle=0,action=false)=>{if(isRefreshed(path))jobs.set(path,{params,angle,action});};
  const hero={...styles[0]?.params};
  for(const [i,path] of (m.photos||[]).entries())add(path,id==='lab_crazy'&&i===2?{...hero,fusion_style:'graffiti',label:'كيمو',crazy_icon:'heart'}:id==='lab_crazy'&&i===1?{...hero,fusion_style:'playful'}:hero,i%4);
  add(m.thumbnail,hero);
  add(m.actionPhoto,hero,3,true);
  for(const p of styles){add(p.photo,p.params,id==='lab_crazy'?1:0);add(actionPhotoForPreset(id,p),p.params,3,true);}
  if(id==='national_address')for(const p of nationalAddressPresets){const params=addressPresetValues(p);for(let i=0;i<3;i++)add(refreshedPhoto('thumbnails/'+p.id+(i?'-'+(i+1):'')+'.webp'),params,i);}
  const groups=new Map();
  for(const [path,j] of jobs){const k=JSON.stringify(j.params);if(!groups.has(k))groups.set(k,[]);groups.get(k).push([path,j]);}
  for(const group of groups.values()){
   const params={...base,...group[0][1].params},parts=partsOf(source),meshes=[];
   for(const [i,part] of (parts.length?parts:['unified']).entries()){
    const buffer=await compile(prepareSource(source,{...params,export_part:part==='unified'?allPartOf(source):part}),fontData,()=>{},true);
    if(buffer)meshes.push({part,buffer,color:studioPartColor(id,params,part,i)});
   }
   if(!meshes.length)throw Error('No geometry for '+id);
   for(const [path,j] of group){const dest='dist/'+path;await mkdir(dirname(dest),{recursive:true});await writeFile(dest,raster(assemblyPreview(id,params,meshes),id,params,j.angle,j.action));outputs.add(path);}
  }
  console.log('Refreshed exact geometry previews',id,jobs.size);
 }
 // Old images of personalized models must not be served under legacy paths.
 for(const dir of ['thumbnails','actions'])for(const file of await readdir('dist/'+dir)){const path=dir+'/'+file;if(isRefreshed(refreshedPhoto(path)))await unlink('dist/'+path);}
 console.log('Refreshed '+outputs.size+' model renders; vehicle imagery untouched.');
}
