// The same mapping drives the editors, preview, filament assignment and saved designs.
export const sweepParts=['base','lettering','caps'];
const independent={single:[],face:['caps'],base:['base'],body:['lettering'],all:sweepParts};
export const sweepColorKeys=['sweep_color_mode','sweep_main_color','base_color','lettering_color','caps_color'];
const fallbackMain='#C88149';
export function sweepColorField(part,params){
 if(params.part_to_generate==='text_caps')return 'caps_color';
 return (independent[params.sweep_color_mode]||independent.face).includes(part)?part+'_color':'sweep_main_color';
}
export function sweepPartColors(params){
 const parts=params.part_to_generate==='text_caps'?['caps']:sweepParts;
 return Object.fromEntries(parts.map(part=>[part,params[sweepColorField(part,params)]||params.sweep_main_color||fallbackMain]));
}
export function sweepColorControlVisible(name,params){
 if(!sweepColorKeys.includes(name))return true;
 if(params.part_to_generate==='text_caps')return name==='caps_color';
 if(name==='sweep_color_mode')return true;
 const active=new Set(sweepParts.map(part=>sweepColorField(part,params)));
 return active.has(name);
}
// Older monochrome links stored just base_color or a unified filament chip.
export function migrateSweepParams(params,colors={}){
 if(Object.hasOwn(params,'sweep_color_mode'))return params;
 const previous=colors.unified||params.base_color;
 return previous?{...params,sweep_color_mode:'single',sweep_main_color:previous}:params;
}
