// Font files are original, openly licensed upstream releases in public/fonts.
export const coreFonts=['Cairo','Amiri','Tajawal','LiberationSans','ArefRuqaa-Regular','ArefRuqaa-Bold','LiberationSans-Bold','LiberationSerif-Bold','DejaVuSerif-Bold','NotoKufiArabic-Bold','NotoNaskhArabic-Bold','BarlowCondensed-Bold','Amiri-Bold','ReemKufi','Bangers-Regular','NotoSansMono-Black'];
export const extraFonts=[
 {family:'Almarai',file:'Almarai-Bold',arabic:true},
 {family:'IBM Plex Sans Arabic',file:'IBMPlexSansArabic-Bold',arabic:true},
 {family:'Noto Sans Arabic',file:'NotoSansArabic',arabic:true},
 {family:'Changa',file:'Changa',arabic:true},
 {family:'El Messiri',file:'ElMessiri',arabic:true},
 {family:'Mada',file:'Mada',arabic:true},
 {family:'Lalezar',file:'Lalezar-Regular',arabic:true},
 {family:'Baloo Bhaijaan 2',file:'BalooBhaijaan2',arabic:true},
 {family:'Lobster',file:'Lobster-Regular',arabic:false},
 {family:'Montserrat',file:'Montserrat',arabic:false},
 {family:'Fredoka',file:'Fredoka',arabic:false},
 {family:'Sedgwick Ave Display',file:'SedgwickAveDisplay-Regular',arabic:false},
 {family:'Poppins',file:'Poppins-Bold',arabic:false},
 {family:'Oswald',file:'Oswald',arabic:false},
 {family:'Playfair Display',file:'PlayfairDisplay',arabic:false},
 {family:'Bebas Neue',file:'BebasNeue-Regular',arabic:false},
 {family:'Roboto',file:'Roboto',arabic:false},
];
export const arabicFamilies=['Cairo','Amiri','Tajawal','Aref Ruqaa','Noto Kufi Arabic','Noto Naskh Arabic','Reem Kufi',...extraFonts.filter(f=>f.arabic).map(f=>f.family)];
export const englishFamilies=['Liberation Sans','Liberation Serif','DejaVu Serif','Barlow Condensed','Bangers','Noto Sans Mono',...extraFonts.filter(f=>!f.arabic).map(f=>f.family)];
export const allFontFiles=[...coreFonts,'LiberationSerif-BoldItalic',...extraFonts.map(f=>f.file)];
// The worker fetches additional font families only when selected. The core
// remains available for built-in label text and safe fallbacks.
export function fontFilesForParams(params={}){
 const selected=new Set(Object.entries(params).filter(([k,v])=>/font/i.test(k)&&typeof v==='string').map(([,v])=>v.split(':')[0]));
 return [...coreFonts,...(selected.has('Liberation Serif')?['LiberationSerif-BoldItalic']:[]),...extraFonts.filter(f=>selected.has(f.family)).map(f=>f.file)];
}
export function expandFontParameter(p,englishOnly=false){
 if(p.hidden||!['font_name','arabic_font','arabic_font_preset','english_font','initial_font','secondary_font'].includes(p.name))return p;
 const generic=p.name==='font_name'||p.name==='secondary_font',arabic=p.name.startsWith('arabic'),families=generic?(englishOnly===true?englishFamilies:[...arabicFamilies,...englishFamilies]):arabic?arabicFamilies:englishFamilies;
 const pattern=p.name==='arabic_font_preset'||String(p.value).includes(':style=');
 const original=p.options||[{value:p.value,label:String(p.value)}];
 const options=[...original];
 for(const family of families){
  const value=pattern?family+':style=Bold':family;
  if(!options.some(o=>o.value===value))options.push({value,label:family});
 }
 return {...p,type:'select',options};
}
