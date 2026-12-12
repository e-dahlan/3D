import {defaults} from './parser.js';
import {fontPreview} from './font-preview.js';
export const PUFFY_SURFACES=['Bubble','Pillow','Faceted','Ripple'];
// This path is versioned whenever the geometry changes. A preset is an exact
// manufacturing STL, not an approximate screenshot or a placeholder model.
export function puffyPresetPath(surface){return 'previews/studios/puffy-v10-'+surface.toLowerCase()+'.stl';}
export function puffyPresetFor(source,params,parts,variants){
 if(!source.includes('// D3_PUFFY_SCENE')||parts.length!==1||parts[0]!=='unified'||variants?.length||params.color_mode==='Two'||!PUFFY_SURFACES.includes(params.surface))return null;
 const base=defaults(source);
 const geometry=['label','font_name','width','auto_height','thickness','inflation','join_mode','bridge_width','back_thickness','preserve_openings'];
 if(!params.auto_height)geometry.push('height');
 if(geometry.some(k=>params[k]!==base[k]))return null;
 return puffyPresetPath(params.surface);
}
// Other models keep their full font sets. Puffy uses its chosen face and the
// actual Arabic and Latin fallback fonts, rather than downloading 17 files.
export function puffyFontFiles(params){
 const selected=fontPreview(params.font_name)?.file;
 return [...new Set([selected,'Cairo','LiberationSans','LiberationSans-Bold'].filter(Boolean))];
}
export function validatePresetSTL(buffer){
 if(buffer.byteLength<84)return false;
 const count=new DataView(buffer).getUint32(80,true);
 return count>0&&buffer.byteLength===84+50*count;
}
