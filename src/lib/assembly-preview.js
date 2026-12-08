// Show the freestanding name in its print-ready orientation by default; the
// assembled view remains available to inspect how it stands on the table.
export function defaultPreviewMode(model,params){
 return model==='calligraphy_name'&&params?.display_mode==='stand'?'beds':'assembled';
}
// The printable layout is not necessarily the installed layout. Apply these
// rigid transforms only to assembled/exploded previews, never to print exports.
function rigid(mesh,offset,flipX=false){
 const buffer=mesh.buffer.slice(0),view=new DataView(buffer),n=view.getUint32(80,true);
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){
  const at=84+i*50+j*12;
  const p=[0,1,2].map(k=>view.getFloat32(at+k*4,true));
  if(flipX){p[1]=-p[1];p[2]=-p[2];}
  for(let k=0;k<3;k++)view.setFloat32(at+k*4,p[k]+(j?offset[k]:0),true);
 }
 return {...mesh,buffer};
}
export function assemblyPreview(model,params,meshes){
 if(!meshes?.length||meshes.some(m=>m.copyIndex!=null))return meshes;
 if(model==='electronics'){
  const w=+params.inner_width+2*params.wall,top=+params.inner_height+ +params.floor_thickness+ +params.wall;
  return meshes.map(m=>m.part==='part_2'?rigid(m,[-w-8,0,top],true):m);
 }
 if(model==='silica'){
  return meshes.map(m=>m.part==='part_2'?rigid(m,[-(+params.outer_diameter+8),0,+params.height+ +params.wall],true):m);
 }
 if(model==='wax_stamp'){
  const stamp=meshes.find(m=>m.part==='part_1');
  if(!stamp)return meshes;
  const v=new DataView(stamp.buffer);let z=0;
  for(let i=0;i<v.getUint32(80,true);i++)for(let j=0;j<3;j++)z=Math.max(z,v.getFloat32(84+i*50+12+j*12+8,true));
  return meshes.map(m=>m.part==='part_1'?rigid(m,[0,0,z],true):m.part==='part_2'?rigid(m,[-params.diameter*.78,0,z+ +params.handle_height],true):m);
 }
 return meshes;
}
