import JSZip from 'jszip';
import {meshDimensions} from './mesh.js';
import {isAlternateAssembly} from './parser.js';

// One physical assembly may have several colored meshes. Only separate print
// components receive different plates (never split raised glyphs by color).
const splitCache=new WeakMap();
// Split genuinely independent closed STL shells only when the model is a
// separate-part assembly or a single already-unified mesh. Never separate
// colored volumes of a multi-color printable assembly into beds.
function splitIndependentMesh(mesh){
 const buffer=mesh.buffer;
 let components=splitCache.get(buffer);
 if(!components){
  const v=new DataView(buffer),n=v.getUint32(80,true),ids=new Map(),parent=[],triangles=[];
  const root=i=>{while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i];}return i;};
  for(let i=0;i<n;i++){
   const f=[];
   for(let j=0;j<3;j++){
    const k=[0,4,8].map(o=>v.getFloat32(84+i*50+12+j*12+o,true)).join(',');
    if(!ids.has(k)){ids.set(k,parent.length);parent.push(parent.length);}
    f.push(ids.get(k));
   }
   parent[root(f[1])]=root(f[0]);parent[root(f[2])]=root(f[0]);triangles.push(f[0]);
  }
  const buckets=new Map();
  for(let i=0;i<n;i++){const k=root(triangles[i]);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(i);}
  if(buckets.size<2)components=[buffer];
  else components=[...buckets.values()].map(faces=>{
   const b=new ArrayBuffer(84+faces.length*50),dst=new Uint8Array(b),src=new Uint8Array(buffer);
   dst.set(src.subarray(0,80));new DataView(b).setUint32(80,faces.length,true);
   faces.forEach((i,j)=>dst.set(src.subarray(84+i*50,134+i*50),84+j*50));return b;
  });
  splitCache.set(buffer,components);
 }
 return components.map((buffer,index)=>({...mesh,buffer,componentIndex:index,componentCount:components.length}));
}
export function printGroups(model,params,meshes){
 // A snap-fit name can consist of disconnected Arabic letters and dots.
 // Keep the entire name as one object on one plate, preserving its arrangement.
 if(model==='monogram'&&isAlternateAssembly(params.export_part))return meshes.map(mesh=>[mesh]);
 const separate=['electronics','silica'].includes(model);
 if(separate||(meshes.length===1&&meshes[0].part==='unified'))return meshes.flatMap(splitIndependentMesh).map(mesh=>[mesh]);
 return meshes.length?[meshes]:[];
}
export function fitsPrintBed(model,params,meshes,bed){
 const groups=printGroups(model,params,meshes);
 return groups.length>0&&groups.every(g=>meshDimensions(g).every((n,i)=>n<=bed[i]+.01));
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const xml='<?xml version="1.0" encoding="UTF-8"?>';
const ident='1 0 0 0 1 0 0 0 1';
const identity4='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1';
const num=n=>String(Object.is(n,-0)?0:n);
const rgba=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c.toUpperCase():'#FF5500';
const meta=(key,value)=>'<metadata key="'+esc(key)+'" value="'+esc(value)+'"/>';
const transform=(x,y,z)=>ident+' '+[x,y,z].map(num).join(' ');

// Convert existing exact binary STLs to indexed 3MF meshes. Coordinates are
// preserved for every color part; centering uses a shared assembly transform.
export function indexedMesh(buffer){
 const v=new DataView(buffer),count=v.getUint32(80,true);
 if(buffer.byteLength!==84+count*50||!count)throw Error('Invalid STL mesh');
 const vertices=[],triangles=[],ids=new Map(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<count;i++){
  const indices=[];
  for(let j=0;j<3;j++){
   const p=[0,1,2].map(k=>v.getFloat32(84+i*50+12+j*12+k*4,true));
   if(!p.every(Number.isFinite))throw Error('Non-finite mesh coordinate');
   const key=p.join(',');
   let idx=ids.get(key);
   if(idx===undefined){
    idx=vertices.length;ids.set(key,idx);vertices.push(p);
    for(let k=0;k<3;k++){min[k]=Math.min(min[k],p[k]);max[k]=Math.max(max[k],p[k]);}
   }
   indices.push(idx);
  }
  if(new Set(indices).size===3)triangles.push(indices);
 }
 if(!triangles.length)throw Error('No printable triangles');
 return {vertices,triangles,min,max};
}
const meshXML=m=>'<mesh><vertices>'+m.vertices.map(([x,y,z])=>'<vertex x="'+num(x)+'" y="'+num(y)+'" z="'+num(z)+'"/>').join('')+'</vertices><triangles>'+m.triangles.map(([a,b,c])=>'<triangle v1="'+a+'" v2="'+b+'" v3="'+c+'"/>').join('')+'</triangles></mesh>';
const modelRelationships=xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>';
const contentTypes=xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/octet-stream"/></Types>';

// 3MF Core + Bambu/Orca project metadata. The 3MF core has no standardized
// multi-bed concept, so both the build-item placement and explicit per-plate
// model_instance records follow the slicers' project layout (20% bed gap).
// No G-code, temperatures, supports or other machine-specific settings.
export async function exportThreeMF({model,params={},meshes,colors={},bed=[256,256,256],name=model,partLabel=p=>p}){
 const groups=printGroups(model,params,meshes);
 if(!groups.length)throw Error('No model to export');
 if(groups.length>36)throw Error('More than 36 physical pieces; split the project before exporting.');
 if(!bed.every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid build plate');
 const palette=[...new Set(meshes.map(m=>rgba(colors[m.part])))];
 const resources=['<basematerials id="1">'+palette.map((c,i)=>'<base name="Filament '+(i+1)+'" displaycolor="'+c+'FF"/>').join('')+'</basematerials>'];
 const builds=[],objects=[],plates=[],assemblies=[];
 let id=2;
 const columns=Math.ceil(Math.sqrt(groups.length));
 groups.forEach((group,index)=>{
  const parts=group.map(({part,buffer,componentIndex,componentCount})=>({id:id++,part,name:partLabel(part)+(componentCount>1?' '+(componentIndex+1)+'/'+componentCount:''),mesh:indexedMesh(buffer),filament:palette.indexOf(rgba(colors[part]))+1}));
  const objectId=id++,objectName=groups.length===1?name:name+' - '+parts[0].name;
  const lo=[0,1,2].map(k=>Math.min(...parts.map(p=>p.mesh.min[k]))),hi=[0,1,2].map(k=>Math.max(...parts.map(p=>p.mesh.max[k])));
  const offset=[bed[0]*(.5+1.2*(index%columns))-(lo[0]+hi[0])/2,bed[1]*(.5-1.2*Math.floor(index/columns))-(lo[1]+hi[1])/2,-lo[2]];
  const placement=transform(...offset);
  for(const p of parts)resources.push('<object id="'+p.id+'" type="model" name="'+esc(p.name)+'" pid="1" pindex="'+(p.filament-1)+'">'+meshXML(p.mesh)+'</object>');
  resources.push('<object id="'+objectId+'" type="model" name="'+esc(objectName)+'"><components>'+parts.map(p=>'<component objectid="'+p.id+'"/>').join('')+'</components></object>');
  builds.push('<item objectid="'+objectId+'" transform="'+placement+'" printable="1"/>');
  objects.push('<object id="'+objectId+'">'+meta('name',objectName)+meta('extruder',parts[0].filament)+'<metadata face_count="'+parts.reduce((s,p)=>s+p.mesh.triangles.length,0)+'"/>'+
   parts.map(p=>'<part id="'+p.id+'" subtype="normal_part">'+meta('name',p.name)+meta('matrix',identity4)+meta('extruder',p.filament)+'<mesh_stat face_count="'+p.mesh.triangles.length+'" edges_fixed="0" degenerate_facets="0" facets_removed="0" facets_reversed="0" backwards_edges="0"/></part>').join('')+'</object>');
  plates.push('<plate>'+meta('plater_id',index+1)+meta('plater_name',groups.length===1?'Plate 1':parts[0].name)+meta('locked','false')+'<model_instance>'+meta('object_id',objectId)+meta('instance_id',0)+meta('identify_id',objectId)+'</model_instance></plate>');
  assemblies.push('<assemble_item object_id="'+objectId+'" instance_id="0" transform="'+placement+'" offset="0 0 0"/>');
 });
 // Application compatibility identifier activates the Bambu project loader;
 // actual generator is explicitly identified by Designer and Title.
 const root=xml+'<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021">'+
 '<metadata name="Application">BambuStudio-01.09.07.52</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><metadata name="Designer">DAHLAN 3D</metadata><metadata name="Title">'+esc(name)+'</metadata><metadata name="Description">Created by DAHLAN 3D. Unsliced print project; verify your printer and filament profiles before slicing.</metadata><resources>'+resources.join('')+'</resources><build>'+builds.join('')+'</build></model>';
 const config=xml+'<config>'+objects.join('')+plates.join('')+'<assemble>'+assemblies.join('')+'</assemble></config>';
 // Minimal project settings retain plate dimensions and filament slots without
 // prescribing a real printer/nozzle choice or process/temperature profile.
 const settings={name:'DAHLAN 3D',from:'project',type:'project',version:'01.09.07.52',printer_technology:'FFF',printable_area:['0x0',bed[0]+'x0',bed[0]+'x'+bed[1],'0x'+bed[1]],printable_height:String(bed[2]),filament_colour:palette,extruder_colour:palette,filament_settings_id:palette.map(()=> 'Generic PLA'),filament_type:palette.map(()=> 'PLA')};
 const zip=new JSZip();
 zip.file('[Content_Types].xml',contentTypes);zip.file('_rels/.rels',modelRelationships);zip.file('3D/3dmodel.model',root);zip.file('Metadata/model_settings.config',config);zip.file('Metadata/project_settings.config',JSON.stringify(settings,null,2));
 return zip.generateAsync({type:'uint8array',compression:'DEFLATE',compressionOptions:{level:5}});
}
