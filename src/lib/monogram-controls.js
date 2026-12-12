export const MONOGRAM_MAX_DECORATIONS=12;
export const ornamentTypes=['Butterfly','Heart','Star','Flower','Moon','Crown'];
export const ornamentPrefix=i=>i===1?'decoration':'decoration_'+i;
export const ornamentSlots=Array.from({length:MONOGRAM_MAX_DECORATIONS},(_,i)=>i+1);
export const activeOrnaments=p=>ornamentSlots.filter(i=>ornamentTypes.includes(p[ornamentPrefix(i)+'_type']));
export const ornamentId=part=>{const i=Number(/^Decor_(\d+)$/.exec(part)?.[1]);return ornamentSlots.includes(i)?i:null;};
export function newOrnament(params,type,copyId=null){
 if(!ornamentTypes.includes(type))return null;
 const used=activeOrnaments(params),slot=ornamentSlots.find(i=>!used.includes(i));if(!slot)return null;
 const k=ornamentPrefix(slot),from=copyId?ornamentPrefix(copyId):null,scale=(Number(params.initial_size)||85)/85;
 const positions=[[-12,18],[12,-18],[12,18],[-12,-18],[0,24],[0,-24],[-20,5],[20,5],[-20,-8],[20,-8],[0,14],[0,-14]];
 const occupied=(x,y)=>used.some(i=>{const p=ornamentPrefix(i);return Math.hypot(x-Number(params[p+'_x']||0),y-Number(params[p+'_y']||0))<8;});
 const options=positions.map(([x,y])=>[Math.round(x*scale*2)/2,Math.round(y*scale*2)/2]);const [x,y]=options.find(([x,y])=>!occupied(x,y))||options[used.length%options.length];
 return {slot,patch:{[k+'_type']:type,[k+'_size']:from?params[from+'_size']??12:12,[k+'_rotation']:from?params[from+'_rotation']??0:0,[k+'_mirror_x']:from?!!params[from+'_mirror_x']:false,[k+'_mirror_y']:from?!!params[from+'_mirror_y']:false,[k+'_locked']:false,[k+'_x']:x,[k+'_y']:y}};
}

export const monogramLockKey=part=>part==='Arabic_Name'?'name_locked':ornamentId(part)?ornamentPrefix(ornamentId(part))+'_locked':null;
export const monogramLocked=(params,part)=>!!params[monogramLockKey(part)];
