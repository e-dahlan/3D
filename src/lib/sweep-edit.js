import {nameScale,rotationAngle} from './monogram-resize.js';
import {bounds,splitIndependentMesh} from './three-mf.js';
import {inspectTopology} from './print-analysis.js';
export const sweepRows=[1,2,3],sweepSymbols=[1,2,3,4];
export const sweepPrefix=part=>/^sweep_(?:line_[123]|symbol_[1234])$/.test(part||'')?part:null;
export const sweepLocked=(p,part)=>!!(sweepPrefix(part)&&p[part+'_locked']);
export function sweepEditPatch(p,part,{dx,dy,ratio,delta}={}){
 if(!sweepPrefix(part)||sweepLocked(p,part))return {};
 const out={};for(const [k,d] of [['x',dx],['y',dy]])if(Number.isFinite(d))out[part+'_'+k]=Math.round(Math.max(-200,Math.min(200,(Number(p[part+'_'+k])||0)+d))*2)/2;
 if(Number.isFinite(ratio))out[part+'_scale']=nameScale(p[part+'_scale'],ratio);
 if(Number.isFinite(delta))out[part+'_tilt']=rotationAngle(p[part+'_tilt'],delta);
 return out;
}
export function sweepActiveParts(p){
 return [...sweepRows.filter(i=>!!p[['label','caption','third_text'][i-1]]?.trim()&&(i===1||p['show_line_'+i]!==false)).map(i=>'sweep_line_'+i),
 ...sweepSymbols.filter(i=>i===1?p.side_icon!=='none':p['sweep_symbol_'+i+'_type']&&p['sweep_symbol_'+i+'_type']!=='none').map(i=>'sweep_symbol_'+i)];
}
export function sweepVisible(name,p){
 if(name==='sweep_style'||/^sweep_(line|symbol)_/.test(name)||['show_line_2','show_line_3','caption','third_text','side_icon','sweep_icon','distance_special_char','top_font_size','bottom_font_size','third_font_size'].includes(name))return false;
 if(p.part_to_generate==='text_caps'&&['sweep_radius','sweep_angle','sweep_direction','thickness','backing_padding','border_topdown','border_side','rounded_radius','base_edge_radius','underside_text','underside_font_size','magnettype','magnet_spacing','wiggle_around_magnet','wiggle_magnet_depth','magnet_closing_layer','faces_segment'].includes(name))return false;
 if(['magnet_spacing','wiggle_around_magnet','wiggle_magnet_depth','magnet_closing_layer'].includes(name)&&(!p.magnettype||p.magnettype==='None'))return false;
 if(name==='underside_font_size'&&!p.underside_text?.trim())return false;
 if(name==='rounded_radius'&&!['pedestal'].includes(p.sweep_style))return false;
 if(['border_topdown','border_side'].includes(name)&&['rounded','minimal'].includes(p.sweep_style))return false;
 if(name==='line_spacing'&&sweepActiveParts(p).filter(x=>x.startsWith('sweep_line_')).length<2)return false;
 return true;
}
export function sweepProfileSource(source){
 const start=source.indexOf('// D3_SWEEP_SCENE_BEGIN'),end=source.indexOf('// D3_SWEEP_SCENE_END');
 if(start<0||end<start)throw Error('Missing sweep profile markers');
 return source.slice(0,start)+'sweep_edit_profiles();\n'+source.slice(end);
}
// Split the exact tagged planar probe into independent view meshes without
// modifying any manufacturing part or changing the printable export router.
export function splitSweepProfiles(buffer){
 const v=new DataView(buffer),count=v.getUint32(80,true),groups=new Map();
 for(let i=0;i<count;i++){
  const at=84+i*50,z=v.getFloat32(at+20,true),slot=Math.floor((z+.01)/2);
  if(slot<0||slot>7)continue;
  if(!groups.has(slot))groups.set(slot,[]);groups.get(slot).push(i);
 }
 const src=new Uint8Array(buffer);
 return [...groups.entries()].sort(([a],[b])=>a-b).map(([slot,faces])=>{
  const out=new ArrayBuffer(84+faces.length*50),dst=new Uint8Array(out),d=new DataView(out);
  d.setUint32(80,faces.length,true);
  faces.forEach((i,j)=>{const at=84+j*50;dst.set(src.subarray(84+i*50,134+i*50),at);for(let k=0;k<3;k++){const off=at+20+k*12;d.setFloat32(off,d.getFloat32(off,true)-slot*2+(slot?.8:0),true);}});
  return {part:slot===0?'sweep_profile_base':slot<4?'sweep_line_'+slot:'sweep_symbol_'+(slot-3),buffer:out};
 });
}
const magnetData={Cube10x1:[10,1],Cylinder8x3:[8,3],Cylinder5x2c5:[5,2.5],Cylinder8x1c7:[8,1.7],Cylinder12x2c5:[12,2.5]};
export function sweepMagnetCheck(p){
 const m=magnetData[p.magnettype];if(!m||p.part_to_generate==='text_caps')return null;
 const diameter=m[0]+Number(p.wiggle_around_magnet||0),depth=m[1]+Number(p.wiggle_magnet_depth||0);
 const required=Math.ceil((depth+Number(p.magnet_closing_layer||0)+.8)*5-1e-8)/5;
 return {diameter,depth,required,thin:Number(p.thickness)+1e-6<required,close:Number(p.magnet_spacing)<diameter+1};
}
export function sweepQuality(meshes,p){
 if(!meshes?.length||p.part_to_generate==='text_caps'||meshes.some(m=>m.copyIndex!=null))return null;
 const base=meshes.find(m=>m.part==='base'),body=meshes.find(m=>m.part==='lettering');
 if(!base||!body)return null;
 const baseShells=splitIndependentMesh(base).length,root=p.thickness+(p.sweep_style==='pedestal'?.9:0);
 let floating=0,small=0;
 for(const m of splitIndependentMesh(body)){
  const b=bounds([m]);if(b.min[2]>root+.15)floating++;
  if(Math.min(...b.size)<.65)small++;
 }
 let overhang=0;
 const d=new DataView(body.buffer);
 for(let i=0;i<d.getUint32(80,true);i++){
  const at=84+i*50;if(d.getFloat32(at+8,true)<-.707&&(d.getFloat32(at+20,true)+d.getFloat32(at+32,true)+d.getFloat32(at+44,true))/3>root+.3)overhang++;
 }
 return {baseShells,floating,small,overhang,topology:inspectTopology([meshes],200000)};
}
