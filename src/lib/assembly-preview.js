import {bounds,splitIndependentMesh} from './three-mf.js';
import {businessLayout} from './business-badges.js';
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
// Rotation is applied to normals as well as vertices. Keep manufacturing files unchanged.
function transform(mesh,fn,offset=[0,0,0]){
 const buffer=mesh.buffer.slice(0),v=new DataView(buffer);
 for(let i=0;i<v.getUint32(80,true);i++)for(let j=0;j<4;j++){const at=84+i*50+j*12,p=fn([0,1,2].map(k=>v.getFloat32(at+k*4,true)));for(let k=0;k<3;k++)v.setFloat32(at+4*k,p[k]+(j?offset[k]:0),true);}
 return {...mesh,buffer};
}
const center=m=>{const b=bounds([m]);return b.min.map((n,i)=>n+b.size[i]/2);};
const shells=meshes=>meshes.flatMap(m=>splitIndependentMesh(m));
export function assemblyPreview(model,params,meshes){
 if(!meshes?.length||meshes.some(m=>m.copyIndex!=null))return meshes;
 if(model==='clicker_studio'){
  const pitch=Math.max(+params.key_pitch,+params.switch_size+3),d=+params.rows*pitch+6,h=+params.height;
  // The actual switches are purchased hardware, not included in the printable mesh.
  return meshes.map(m=>m.part==='part_1'?rigid(m,[0,0,h],true):m.part==='part_2'?rigid(m,[0,d+8,h+10.5],true):m);
 }
 if(model==='business_station'){
  const l=businessLayout(params);
  // Card faces the front; caps sit on the shallow shelf over each NFC pocket.
  const place=m=>transform(m,([x,y,z])=>[x,-z,y],[0,l.slot+1.2,l.height-3.5-l.cardLower]);
  return meshes.map(m=>['Card','part_2'].includes(m.part)?place(m):/^(Badge|Logo)_\d+$/.test(m.part)?rigid(m,[0,l.badgeY-l.capY,l.height-.8]):m);
 }
 if(model==='puzzle_tiles'){
  const count=+params.columns,cols=count===4?2:Math.min(3,count),rows=Math.ceil(count/cols),bd=rows*(+params.width+7)+24;
  return meshes.map(m=>m.part==='part_2'?rigid(m,[0,-bd-7,2]):m);
 }
 if(model==='mesh_mount'){
  const d=+params.depth,h=+params.height,reach=+params.hook_length;
  return meshes.map(m=>m.part==='part_2'?rigid(m,[0,d/2+reach+10,h-4.5]):m);
 }
 if(model==='mechanical_joint'){
  const r=+params.pin_diameter/2+2.2,h=+params.height,w=+params.width;
  return shells(meshes).map(m=>m.part==='part_2'?transform(m,([x,y,z])=>[x,z,-y],[0,-h/2-2,r-h/2-12]):center(m)[0]<0?transform(m,([x,y,z])=>[-x,-y,z],[-w-3*r-8,0,0]):m);
 }
 if(model==='flex_name'){
  const n=Math.min(8,Math.max(1,Array.from(params.label||'').length)),lug=+params.pin_diameter/2+2,w=+params.width,h=+params.height,t=+params.thickness,pitch=w+2*lug+5,joined=w+2*lug-1.6;
  const parts=shells(meshes),tiles=parts.filter(m=>m.part==='part_1'),pins=parts.filter(m=>m.part==='part_2').sort((a,b)=>center(a)[0]-center(b)[0]);
  const moved=tiles.map(m=>{const [x,y]=center(m),row=Math.round(y/(h+7)),col=Math.round(x/pitch),i=row*4+col;return rigid(m,[i*joined-col*pitch,-row*(h+7),0]);});
  // Only the internal connecting pins are installed; extra pins remain in the print layout.
  for(let i=0;i<Math.min(n-1,pins.length);i++)moved.push(rigid(pins[i],[(i+.5)*joined-i*7,-h-4,t+1.5],true));
  return moved;
 }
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

// Direct editing uses the original XY design plane, even for the upright
// stand. These buffers are view-only: print planning and export keep the
// exact installed meshes. Rotate about X to lay the stand on its back.
export function calligraphyEditPreview(params,meshes){
 if(!meshes?.length||params.display_mode!=='stand')return meshes;
 return meshes.map(m=>transform(m,([x,y,z])=>[x,z,-y]));
}
