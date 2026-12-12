import JSZip from 'jszip';
import {colorAt,countFaces} from './face-colors.js';
import {meshDimensions} from './mesh.js';
import {LAB_MECHANICAL,mapExportCredits} from './lab-data.js';
import {isAlternateAssembly} from './parser.js';

// Assembled printing preserves aligned volumes. Explicit color separation
// groups printable components by filament, including disconnected lettering.
const splitCache=new WeakMap();
// Split genuinely independent closed STL shells; preserve their coordinates.
export function splitIndependentMesh(mesh){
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
// A rigid transform preserves dimensions, normals and winding. Move planar
// lettering onto its back, without scaling or breaking the glyph geometry.
export function moved(mesh,axis=2,offset=[0,0,0],turn=false){
 const buffer=mesh.buffer.slice(0),v=new DataView(buffer),count=v.getUint32(80,true);
 const orient=([x,y,z])=>{const p=axis===0?[z,y,-x]:axis===1?[x,z,-y]:[x,y,z];return turn?[-p[1],p[0],p[2]]:p;};
 for(let i=0;i<count;i++)for(let j=0;j<4;j++){
  const at=84+i*50+j*12,p=orient([0,1,2].map(k=>v.getFloat32(at+k*4,true)));
  for(let k=0;k<3;k++)v.setFloat32(at+k*4,p[k]+(j?offset[k]:0),true);
 }
 return {...mesh,buffer};
}
export function bounds(meshes){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const {buffer} of meshes){
  const v=new DataView(buffer),count=v.getUint32(80,true);
  for(let i=0;i<count;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
   const x=v.getFloat32(84+i*50+12+j*12+k*4,true);
   min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x);
  }
 }
 return {min,max,size:max.map((n,i)=>n-min[i])};
}
function rotatePrintX(mesh,angle){
 const buffer=mesh.buffer.slice(0),v=new DataView(buffer),a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 for(let i=0;i<v.getUint32(80,true);i++)for(let j=0;j<4;j++){
  const at=84+i*50+j*12,y=v.getFloat32(at+4,true),z=v.getFloat32(at+8,true);
  v.setFloat32(at+4,y*c-z*s,true);v.setFloat32(at+8,y*s+z*c,true);
 }
 return {...mesh,buffer};
}
function sweepPrintOrientation(model,params,mesh){
 if(model==='calligraphy_name'&&params.display_mode==='stand')return {...mesh,printRotationX:-90};
 if(model!=='lab_sweep')return mesh;
 // The new face parts are already aligned with the original sculpture.
 // Fitted caps are printed face-down with their insertion tongues up.
 // Unfitted caps keep the original flat rear orientation.
 return {...mesh,printRotationX:Number.isFinite(mesh.printRotationX)?mesh.printRotationX:mesh.part==='caps'&&params.part_to_generate!=='text_caps'?-(params.sweep_direction==='down'?-1:1)*Number(params.sweep_angle??65):0};
}
function colorClusters(mesh){
 const explicit=Number.isFinite(mesh.printRotationX);
 if(explicit)mesh=rotatePrintX(mesh,mesh.printRotationX);
 const shells=splitIndependentMesh(mesh).map(m=>({...m,...bounds([m])}));
 // Detect thin vertical face details; use the same support plane for dots
 // and smaller disconnected glyphs as for the larger characters.
 const sidePlanes=[];
 for(const s of shells)for(const axis of explicit?[]:[0,1]){
  if(s.size[axis]<=2.5&&s.size[axis]<s.size[2]*.65&&s.size[axis]<s.size[1-axis]*.65)
   sidePlanes.push({axis,min:s.min[axis],max:s.max[axis]});
 }
 const clusters=new Map();
 for(const s of shells){
  const forcedSide=Number.isFinite(mesh.printSideY)&&s.min[1]>=mesh.printSideY-1.1&&s.max[1]<=mesh.printSideY+1;
  const side=forcedSide?{axis:1}:sidePlanes.find(p=>Math.abs(s.min[p.axis]-p.min)<.08&&Math.abs(s.max[p.axis]-p.max)<.08);
  const axis=side?.axis??2;
  // Keep the overall layout of a name, border/symbols or a complete inlay
  // when its disconnected shells have the same original support plane.
  const plane=Math.round(s.min[axis]*20);
  const key=axis+':'+plane;
  if(!clusters.has(key))clusters.set(key,{axis,meshes:[]});
  const {min,max,size,...m}=s;clusters.get(key).meshes.push(m);
 }
 return [...clusters.values()].map(({axis,meshes})=>{
  const flat=axis===2?meshes:meshes.map(m=>moved(m,axis));
  return {meshes:flat,...bounds(flat)};
 });
}
// Keep all clusters of a chosen filament on one bed. Shelf pack with a small
// clearance, retaining the original layout within each coplanar cluster.
// Try two shelf orders and 90° rotation before reporting a bed-size warning.
function packColor(clusters,bed){
 const gap=3;
 function layout(order,rotate){
  let x=0,y=0,rowH=0;const items=[];
  for(const c of order){
   let turn=rotate&&c.size[0]>bed[0]&&c.size[1]<=bed[0];
   let w=c.size[turn?1:0],h=c.size[turn?0:1];
   if(rotate&&x>0&&x+w>bed[0]&&x+c.size[1]<=bed[0]&&c.size[0]<=rowH){turn=true;w=c.size[1];h=c.size[0];}
   if(x>0&&x+w>bed[0]+.001){x=0;y+=rowH+gap;rowH=0;}
   items.push({c,x,y,turn});x+=w+gap;rowH=Math.max(rowH,h);
  }
  const width=Math.max(0,...items.map(i=>i.x+i.c.size[i.turn?1:0])),height=y+rowH;
  return {items,width,height,score:Math.max(width/bed[0],height/bed[1])};
 }
 const orders=[clusters,[...clusters].sort((a,b)=>b.size[1]-a.size[1]),[...clusters].sort((a,b)=>b.size[0]*b.size[1]-a.size[0]*a.size[1])];
 const plan=orders.flatMap(o=>[layout(o,false),layout(o,true)]).sort((a,b)=>a.score-b.score)[0];
 return plan.items.flatMap(({c,x,y,turn})=>{
  const offset=turn?[x+c.max[1],y-c.min[0],-c.min[2]]:[x-c.min[0],y-c.min[1],-c.min[2]];
  return c.meshes.map(m=>moved(m,2,offset,turn));
 });
}
export function printGroups(model,params,meshes,{mode='ams',colors={},bed=[256,256,256]}={}){
 if(model==='calligraphy_name'&&params.display_mode==='stand'&&meshes.length){
  if(mode==='separate'&&meshes.length>1)meshes=meshes.map(m=>({...m,printRotationX:-90}));
  else {
   const flat=meshes.map(m=>rotatePrintX(m,-90)),z=bounds(flat).min[2];
   return [flat.map(m=>moved(m,2,[0,0,-z]))];
  }
 }
 if(model==='business_station'){
  const groups=[meshes.filter(m=>m.part==='part_1'),meshes.filter(m=>['Card','part_2'].includes(m.part)),...Array.from({length:3},(_,i)=>meshes.filter(m=>m.part==='Badge_'+(i+1)||m.part==='Logo_'+(i+1)))].filter(g=>g.length);
  if(mode==='separate'){const byColor=new Map();for(const m of groups.flat()){const c=rgba(colors[m.part]);if(!byColor.has(c))byColor.set(c,[]);byColor.get(c).push([m]);}return [...byColor.values()].flatMap(gs=>packAssemblies(gs,bed));}
  return packAssemblies(groups,bed);
 }
 if(['clicker_studio','flex_name','mechanical_joint','mesh_mount','puzzle_tiles'].includes(model)){
  const pieces=meshes.flatMap(m=>splitIndependentMesh(m).map(p=>[p]));
  if(mode==='separate'){const byColor=new Map();for(const g of pieces){const c=rgba(colors[g[0].part]);if(!byColor.has(c))byColor.set(c,[]);byColor.get(c).push(g);}return [...byColor.values()].flatMap(gs=>packAssemblies(gs,bed));}
  return packAssemblies(pieces,bed);
 }
 if(LAB_MECHANICAL.has(model)){
  const physical=meshes.flatMap(m=>splitIndependentMesh(m).map(p=>{
   const angle=(model==='lab_rose'&&p.part==='petals'||model==='lab_maze'&&p.part==='maze_cap')?180:model==='lab_shadow'&&p.part==='mask'?-90:0;
   return [angle?rotatePrintX(p,angle):p];
  }));
  {
   const byColor=new Map();for(const g of physical){const c=rgba(colors[g[0].part]);if(!byColor.has(c))byColor.set(c,[]);byColor.get(c).push(g);}
   return [...byColor.values()].flatMap(gs=>packAssemblies(gs,bed));
  }

 }
 if(model.startsWith('lab_')&&mode==='separate'){
  const groups=new Map();
  for(const mesh of meshes){const c=rgba(colors[mesh.part]);if(!groups.has(c))groups.set(c,[]);const p=sweepPrintOrientation(model,params,mesh);groups.get(c).push(...colorClusters(p).map(x=>x.meshes));}
  return [...groups.values()].flatMap(gs=>packAssemblies(gs,bed));
 }
 if(model==='puffy_names'){
  // Preserve the original glyph arrangement and flat Z contact for both colors.
  if(mode==='separate'&&meshes.length>1){const byColor=new Map();for(const m of meshes){const c=rgba(colors[m.part]);if(!byColor.has(c))byColor.set(c,[]);byColor.get(c).push(m);}return [...byColor.values()].flatMap(g=>packAssemblies(g.map(m=>[m]),bed));}
  return meshes.length?[meshes]:[];
 }
 if(mode==='separate'&&meshes.length>1){
  const groups=new Map();
  for(const mesh of meshes){
   const color=rgba(colors[mesh.part]);
   if(!groups.has(color))groups.set(color,[]);
   groups.get(color).push(...colorClusters(mesh));
  }
  return [...groups.values()].map(clusters=>packColor(clusters,bed));
 }
 // A snap-fit name can consist of disconnected Arabic letters and dots.
 // Keep the entire name as one object on one plate, preserving its arrangement.
 if(model==='monogram'&&isAlternateAssembly(params.export_part))return meshes.map(mesh=>[mesh]);
 if(['lightbox','flip_parking'].includes(model))return [meshes.filter(m=>m.part==='part_1'),meshes.filter(m=>m.part!=='part_1')].filter(g=>g.length);
 if(['modular_drawer','wax_stamp','ramadan_lantern'].includes(model))return meshes.map(m=>[m]);
 const separate=['electronics','silica'].includes(model);
 if(separate||(meshes.length===1&&meshes[0].part==='unified'))return meshes.flatMap(splitIndependentMesh).map(mesh=>[mesh]);
 return meshes.length?[meshes]:[];
}
// Pack whole physical assemblies as rigid clusters (colors stay aligned).
// Distinct designs or copies may spill onto additional beds rather than overlap.
export function packAssemblies(groups,bed){
 const beds=[],gap=3;
 for(const group of groups){
  const b=bounds(group);let target=null,turn=false;
  for(const plate of beds){
   for(const rt of [false,true]){
    const w=b.size[rt?1:0],h=b.size[rt?0:1];
    const x=plate.x+w<=bed[0]+.001?plate.x:0,y=x===0&&plate.x>0?plate.y+plate.rowH+gap:plate.y;
    if(x+w<=bed[0]+.001&&y+h<=bed[1]+.001){target={plate,x,y,w,h};turn=rt;break;}
   }if(target)break;
  }
  if(!target){
   const plate={x:0,y:0,rowH:0,meshes:[]};beds.push(plate);
   turn=b.size[0]>bed[0]&&b.size[1]<=bed[0]&&b.size[0]<=bed[1];
   target={plate,x:0,y:0,w:b.size[turn?1:0],h:b.size[turn?0:1]};
  }
  const {plate,x,y,w,h}=target;
  if(y!==plate.y)plate.rowH=0;
  const offset=turn?[x+b.max[1],y-b.min[0],-b.min[2]]:[x-b.min[0],y-b.min[1],-b.min[2]];
  plate.meshes.push(...group.map(m=>moved(m,2,offset,turn)));
  plate.x=x+w+gap;plate.y=y;plate.rowH=Math.max(plate.rowH,h);
 }
 return beds.map(b=>b.meshes);
}
export function makePrintPlan(model,params,meshes,{mode='ams',colors={},bed=[256,256,256],copies=1}={}){
 const variants=new Map();
 for(const m of meshes){const i=m.copyIndex??0;if(!variants.has(i))variants.set(i,[]);variants.get(i).push(m);}
 if(variants.size===1&&copies===1)return printGroups(model,params,meshes,{mode,colors,bed});
 const sets=[...variants.values()],all=Array.from({length:copies>0?copies:1},()=>sets).flat();
 if(LAB_MECHANICAL.has(model)){const gs=all.flatMap(set=>printGroups(model,params,set,{mode,colors,bed}));const by=new Map();for(const g of gs){const c=rgba(colors[g[0].part]);if(!by.has(c))by.set(c,[]);by.get(c).push(g);}return [...by.values()].flatMap(x=>packAssemblies(x,bed));}
 if(mode==='separate'){
  const grouped=new Map();
  for(const set of all)for(const m of set){
   const color=rgba(colors[m.part]);if(!grouped.has(color))grouped.set(color,[]);
   grouped.get(color).push(...colorClusters(sweepPrintOrientation(model,params,m)).map(c=>c.meshes));
  }
  return [...grouped.values()].flatMap(groups=>packAssemblies(groups,bed));
 }
 return packAssemblies(all.flatMap(set=>printGroups(model,params,set,{mode,colors,bed})),bed);
}
export function fitsPrintBed(model,params,meshes,bed,options={}){
 const groups=printGroups(model,params,meshes,{...options,bed});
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
 const vertices=[],triangles=[],faceIndices=[],ids=new Map(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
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
  if(new Set(indices).size===3){triangles.push(indices);faceIndices.push(i);}
 }
 if(!triangles.length)throw Error('No printable triangles');
 return {vertices,triangles,min,max,faceIndices};
}
const meshXML=(m,properties)=>'<mesh><vertices>'+m.vertices.map(([x,y,z])=>'<vertex x="'+num(x)+'" y="'+num(y)+'" z="'+num(z)+'"/>').join('')+'</vertices><triangles>'+m.triangles.map(([a,b,c],i)=>{const p=properties?.[i];return '<triangle v1="'+a+'" v2="'+b+'" v3="'+c+'"'+(p==null?'':' pid="1" p1="'+p+'" p2="'+p+'" p3="'+p+'"')+'/>';}).join('')+'</triangles></mesh>';
const modelRelationships=xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>';
const contentTypes=xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/octet-stream"/></Types>';

// 3MF Core + Bambu/Orca project metadata. The 3MF core has no standardized
// multi-bed concept, so both the build-item placement and explicit per-plate
// model_instance records follow the slicers' project layout (20% bed gap).
// No G-code, temperatures, supports or other machine-specific settings.
export async function exportThreeMF({model,params={},meshes,colors={},bed=[256,256,256],name=model,partLabel=p=>p,printMode='ams',groups:plannedGroups,portable=false}){
 const groups=plannedGroups||printGroups(model,params,meshes,{mode:printMode,colors,bed});
 if(!groups.length)throw Error('No model to export');
 if(groups.length>36)throw Error('More than 36 physical pieces; split the project before exporting.');
 if(!bed.every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid build plate');
 const defaultFor=m=>{if(m.faceColors instanceof ArrayBuffer&&m.faceColors.byteLength===countFaces(m.buffer)*4){const a=new Uint32Array(m.faceColors);if(a.length&&a.every(v=>v===a[0]&&v<=0xffffff))return '#'+a[0].toString(16).padStart(6,'0').toUpperCase();}return rgba(colors[m.part]);};
 const colorSet=new Set(groups.flat().map(defaultFor));
 for(const m of groups.flat())if(m.faceColors instanceof ArrayBuffer){
  if(m.faceColors.byteLength!==countFaces(m.buffer)*4)throw Error('Invalid face colors');
  for(const v of new Uint32Array(m.faceColors))if(v<=0xffffff)colorSet.add('#'+v.toString(16).padStart(6,'0').toUpperCase());
 }
 const palette=[...colorSet];
 if(palette.length>256)throw Error('More than 256 distinct colors. Reduce the palette before exporting.');
 const resources=['<basematerials id="1">'+palette.map((c,i)=>'<base name="Filament '+(i+1)+'" displaycolor="'+c+'FF"/>').join('')+'</basematerials>'];
 const builds=[],objects=[],plates=[],assemblies=[];
 let id=2;
 const columns=Math.ceil(Math.sqrt(groups.length));
 groups.forEach((group,index)=>{
  const parts=group.map(({part,partName,buffer,faceColors,componentIndex,componentCount})=>{
   const mesh=indexedMesh(buffer),fallback=defaultFor({part,buffer,faceColors}),properties=faceColors?mesh.faceIndices.map(i=>palette.indexOf(rgba(colorAt(faceColors,i,fallback)))):null;
   return {id:id++,part,name:partName||partLabel(part)+(componentCount>1?' '+(componentIndex+1)+'/'+componentCount:''),mesh,properties,filament:palette.indexOf(fallback)+1};
  });
  const objectId=id++,objectName=groups.length===1?name:name+' - '+(printMode==='separate'?'Filament '+parts[0].filament:parts[0].name);
  const lo=[0,1,2].map(k=>Math.min(...parts.map(p=>p.mesh.min[k]))),hi=[0,1,2].map(k=>Math.max(...parts.map(p=>p.mesh.max[k])));
  const offset=[bed[0]*(.5+1.2*(index%columns))-(lo[0]+hi[0])/2,bed[1]*(.5-1.2*Math.floor(index/columns))-(lo[1]+hi[1])/2,-lo[2]];
  const placement=transform(...offset);
  for(const p of parts)resources.push('<object id="'+p.id+'" type="model" name="'+esc(p.name)+'" pid="1" pindex="'+(p.filament-1)+'">'+meshXML(p.mesh,p.properties)+'</object>');
  resources.push('<object id="'+objectId+'" type="model" name="'+esc(objectName)+'"><components>'+parts.map(p=>'<component objectid="'+p.id+'"/>').join('')+'</components></object>');
  builds.push('<item objectid="'+objectId+'" transform="'+placement+'" printable="1"/>');
  objects.push('<object id="'+objectId+'">'+meta('name',objectName)+meta('extruder',parts[0].filament)+'<metadata face_count="'+parts.reduce((s,p)=>s+p.mesh.triangles.length,0)+'"/>'+
   parts.map(p=>'<part id="'+p.id+'" subtype="normal_part">'+meta('name',p.name)+meta('matrix',identity4)+meta('extruder',p.filament)+'<mesh_stat face_count="'+p.mesh.triangles.length+'" edges_fixed="0" degenerate_facets="0" facets_removed="0" facets_reversed="0" backwards_edges="0"/></part>').join('')+'</object>');
  plates.push('<plate>'+meta('plater_id',index+1)+meta('plater_name',groups.length===1?'Plate 1':printMode==='separate'?'Filament '+parts[0].filament:parts[0].name)+meta('locked','false')+'<model_instance>'+meta('object_id',objectId)+meta('instance_id',0)+meta('identify_id',objectId)+'</model_instance></plate>');
  assemblies.push('<assemble_item object_id="'+objectId+'" instance_id="0" transform="'+placement+'" offset="0 0 0"/>');
 });
 // Application compatibility identifier activates the Bambu project loader;
 // actual generator is explicitly identified by Designer and Title.
 const credits=model==='lab_map'?mapExportCredits(params):'';
 const root=xml+'<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"'+(portable?'':' xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"')+'>'+
 (portable?'<metadata name="Application">MeshMakery</metadata>':'<metadata name="Application">BambuStudio-01.09.07.52</metadata><metadata name="BambuStudio:3mfVersion">1</metadata>')+'<metadata name="Designer">MeshMakery</metadata><metadata name="Title">'+esc(name)+'</metadata><metadata name="Description">Created by MeshMakery. Unsliced print project; verify your printer and filament profiles before slicing.'+(credits?' Map data: '+esc(credits)+'.':'')+'</metadata><resources>'+resources.join('')+'</resources><build>'+builds.join('')+'</build></model>';
 const config=xml+'<config>'+objects.join('')+plates.join('')+'<assemble>'+assemblies.join('')+'</assemble></config>';
 // Minimal project settings retain plate dimensions and filament slots without
 // prescribing a real printer/nozzle choice or process/temperature profile.
 const settings={name:'MeshMakery',from:'project',type:'project',version:'01.09.07.52',printer_technology:'FFF',printable_area:['0x0',bed[0]+'x0',bed[0]+'x'+bed[1],'0x'+bed[1]],printable_height:String(bed[2]),filament_colour:palette,extruder_colour:palette,filament_settings_id:palette.map(()=> 'Generic PLA'),filament_type:palette.map(()=> 'PLA')};
 const zip=new JSZip();
 zip.file('[Content_Types].xml',contentTypes);zip.file('_rels/.rels',modelRelationships);zip.file('3D/3dmodel.model',root);if(!portable){zip.file('Metadata/model_settings.config',config);zip.file('Metadata/project_settings.config',JSON.stringify(settings,null,2));}
 return zip.generateAsync({type:'uint8array',compression:'DEFLATE',compressionOptions:{level:5}});
}

// Keep mechanically independent shells spaced and grounded in a single STL.
export function stlFromPrintPlan(groups,bed){
 const parts=[];let x=0;
 for(const group of groups){const b=bounds(group);parts.push(...group.map(m=>moved(m,2,[x-b.min[0],-b.min[1],-b.min[2]])));x+=Math.max(b.size[0],bed[0])+4;}
 const n=parts.reduce((sum,m)=>sum+new DataView(m.buffer).getUint32(80,true),0),out=new ArrayBuffer(84+n*50),bytes=new Uint8Array(out);new DataView(out).setUint32(80,n,true);let at=84;
 for(const m of parts){const src=new Uint8Array(m.buffer,84);bytes.set(src,at);at+=src.length;}return out;
}

// Portable slicers get standard 3MF geometry, with separate files for independent beds.
export async function exportSlicerPackage({target,...options}){
 const targets=['bambu','orca','creality','prusa','cura','generic'];if(!targets.includes(target))throw Error('Unsupported slicer');
 const groups=options.groups||printGroups(options.model,options.params||{},options.meshes,{mode:options.printMode,colors:options.colors,bed:options.bed});
 if(!groups.length)throw Error('No printable geometry');
 const name=(options.name||'MeshMakery').replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,70)||'MeshMakery';
 if(['bambu','orca'].includes(target))return {data:await exportThreeMF({...options,groups}),name:name+'.3mf',type:'model/3mf',format:'3mf'};
 const single=async group=>exportThreeMF({...options,groups:[group],portable:true});
 if(groups.length===1)return {data:await single(groups[0]),name:name+'.3mf',type:'model/3mf',format:'3mf'};
 const zip=new JSZip();for(const [i,g] of groups.entries())zip.file(name+'-plate-'+(i+1)+'.3mf',await single(g));
 return {data:await zip.generateAsync({type:'uint8array'}),name:name+'-plates.zip',type:'application/zip',format:'zip'};
}
