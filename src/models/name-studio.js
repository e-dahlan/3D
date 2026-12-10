import {hasArabic} from '../lib/arabic.js';
export const nameStyles=[
 {id:'keychain',field:'label',ar:'ميدالية',en:'Keychain'},
 {id:'desk_sign',field:'main_name',ar:'اسم مكتبي',en:'Desk name'},
 {id:'monogram',field:'arabic_name',ar:'حرف واسم',en:'Initial & name'},
 {id:'lightbox',field:'label',ar:'لوحة مضيئة',en:'Lightbox'},
 {id:'name_magnet',field:'label',ar:'مغناطيس',en:'Magnet'},
 {id:'topper',field:'bottom_line',ar:'زينة كيك',en:'Cake topper'},
 {id:'office_sign',field:'main_name',ar:'لوحة غرفة',en:'Room sign'},
 {id:'calligraphy_name',field:'main_name',ar:'ستاند أسم عربي أنجليزي',en:'Arabic–English Name Stand'},
 {id:'standalone_name',field:'label',ar:'اسم مستقل',en:'Freestanding name'},
];
export function namePreset(style,name,font,initial,baseColor,textColor){
 const config=nameStyles.find(s=>s.id===style);if(!config)return {};
 const p={[config.field]:name,base_color:baseColor,text_color:textColor};
 if(style==='lightbox'){p.part_3_color=textColor;p.text_color='#F6F0DB';}
 if(style==='calligraphy_name'){p.arabic_font=hasArabic(name)?font:'Amiri:style=Bold';p.show_second_name=false;p.sub_text='';}
 else if(['monogram'].includes(style)){p.initial_letter=initial||'D';p.arabic_font=font;}
 else if(style==='topper'){p.language=hasArabic(name)?'Arabic':'English';p.top_line=hasArabic(name)?'مبروك':'Congratulations';p[hasArabic(name)?'arabic_font':'english_font']=font;}
 else {p.font_name=font;if(style==='desk_sign'||style==='office_sign')p.sub_text='';}
 return p;
}
export const batchField=model=>({puffy_names:'label',name_garland:'label',flex_name:'label',clicker_studio:'label',business_station:'label',puzzle_tiles:'label',keychain:'label',dual:'main_name',monogram:'arabic_name',name:'arabic_name',topper:'bottom_line',desk_sign:'main_name',house_sign:'label',office_sign:'main_name',lightbox:'label',wax_stamp:'label',name_magnet:'label',standalone_name:'label',calligraphy_name:'main_name',luggage:'main_name'})[model];
