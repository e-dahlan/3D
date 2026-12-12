// Single source of truth for the visible picker, worker and export.
export const fusionFonts={
 fusion:{font_name:'Montserrat:style=Bold',arabic_font:'Cairo:style=Bold'},
 playful:{font_name:'Fredoka:style=Bold',arabic_font:'Baloo Bhaijaan 2:style=Bold'},
 graffiti:{font_name:'Sedgwick Ave Display',arabic_font:'Lalezar'}
};
export function fusionEffectiveParams(p){
 return p.fusion_font_mode==='custom'?p:{...p,...(fusionFonts[p.fusion_style]||fusionFonts.fusion)};
}
export function chooseFusionStyle(p,style){return fusionEffectiveParams({...p,fusion_style:style,fusion_font_mode:'style'});}
