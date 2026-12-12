import {refreshedPhoto} from './refreshed-previews.js';
import {studioPresets} from '../lib/studio-steps.js';
// Images represent actual parameter presets, not different camera angles.
import {nationalAddressPresets,addressPresetValues} from './national-address-presets.js';
import {egyptPlateColors} from '../lib/egypt-plate.js';
const img=(id,n=1)=>'thumbnails/'+id+(n===1?'':'-'+n)+'.webp';
const style=(key,ar,en,params,photo)=>({key,ar,en,params,photo});
const generated=(id,key,ar,en,params)=>style(key,ar,en,params,img('style-'+id+'-'+key));
const base=(id,key,ar,en,params)=>style(key,ar,en,params,img(id));
const pairs=(id)=>[base(id,'wide','طويلة','Wide',{plate_format:'Wide'}),style('compact','قصيرة','Compact',{plate_format:'Compact'},img(id,3))];
export const visualStyles={
 lab_illusion:[base('lab_illusion','rounded','قاعدة مستديرة','Rounded base',{illusion_base_style:'rounded'}),generated('lab_illusion','square','قاعدة مستقيمة','Straight base',{illusion_base_style:'square'}),generated('lab_illusion','capsule','قاعدة كبسولة','Capsule base',{illusion_base_style:'capsule'})],
 lab_sweep:[base('lab_sweep','rounded','قاعدة تتبع الحروف','Contour base',{sweep_style:'rounded'}),generated('lab_sweep','arc','كبسولة','Capsule',{sweep_style:'arc'}),generated('lab_sweep','minimal','مدمجة','Compact',{sweep_style:'minimal'}),generated('lab_sweep','pedestal','مدرجة','Stepped plinth',{sweep_style:'pedestal'}),generated('lab_sweep','chamfered','مشطوفة','Chamfered',{sweep_style:'chamfered'}),generated('lab_sweep','fan','مستقيمة','Straight base',{sweep_style:'fan'})],
 lab_crazy:[base('lab_crazy','wave','متموج','Wave',{crazy_style:'wave',label:'KIMO',crazy_icon:'robot',connect_art:true}),style('arabic','عربي','Arabic',{label:'سارة',crazy_style:'wave',crazy_icon:'none',connect_art:true},img('lab_crazy-arabic')),style('play','مرح','Playful',{crazy_style:'play',crazy_icon:'heart',label:'LUNA'},img('lab_crazy-play'))],
 lab_family:[base("lab_family","classic","كلاسيكي","Classic",{family_style:"classic"}),style("leaf","أوراق","Leaves",{family_style:"leaf"},img("lab_family-leaf"))],
 lab_heritage:[base('lab_heritage','najdi','نجدي','Najdi',{heritage_style:'najdi'}),style('hejazi','حجازي','Hejazi',{heritage_style:'hejazi'},img('lab_heritage-hejazi')),style('asiri','عسيري','Asiri',{heritage_style:'asiri'},img('lab_heritage-asiri'))],
 lab_shadow:[base('lab_shadow','arch','قوس','Arch',{shadow_style:'arch'}),style('moon','هلال','Moon',{shadow_style:'moon'},img('lab_shadow-moon')),style('rectangle','مستطيل','Rectangle',{shadow_style:'rectangle'},img('lab_shadow-rectangle'))],
 lab_rose:[base('lab_rose','closed','مغلقة','Closed',{open_angle:0}),style('open','متفتحة','Open',{open_angle:30},img('lab_rose-open'))],
 lab_voice:[base('lab_voice','bars','أعمدة','Bars',{wave_style:'bars'}),style('ribbon','موجة متصلة','Ribbon',{wave_style:'ribbon'},img('lab_voice-ribbon'))],
 lab_maze:[base('lab_maze','closed','مغلق','Closed',{maze_preview:'closed'}),style('open','مفتوح','Open',{maze_preview:'open'},img('lab_maze-open'))],
 lab_cryptex:[base('lab_cryptex','locked','مغلق','Locked',{locked_preview:true}),style('unlocked','الكلمة الصحيحة','Aligned',{locked_preview:false},img('lab_cryptex-unlocked'))],

 national_address:nationalAddressPresets.map(p=>style(p.style,p.ar,p.en,addressPresetValues(p),img(p.id))),
 uae_plate:[
  base('uae_plate','dubai','دبي','Dubai',{emirate:'Dubai',plate_format:'Wide',accent_color:'#0090D7',secondary_color:'#BA2C87'}),
  style('abu-wide','أبوظبي طويلة','Abu Dhabi wide',{emirate:'AbuDhabi',plate_format:'Wide',accent_color:'#4C4C4E',secondary_color:'#C32032'},img('uae_plate',3)),
  style('abu-compact','أبوظبي قصيرة','Abu Dhabi compact',{emirate:'AbuDhabi',plate_format:'Compact',accent_color:'#4C4C4E',secondary_color:'#C32032'},img('uae_plate',4))],
 qatar_plate:[
  base('qatar_plate','old-compact','قديمة قصيرة','Old compact',{qatar_style:'Classic',plate_format:'Compact'}),
  style('old-wide','قديمة طويلة','Old wide',{qatar_style:'Classic',plate_format:'Wide'},img('qatar_plate',2)),
  style('new-wide','جديدة طويلة','New wide',{qatar_style:'Modern',plate_format:'Wide'},img('qatar_plate',3)),
  style('new-compact','جديدة قصيرة','New compact',{qatar_style:'Modern',plate_format:'Compact'},img('qatar_plate',4))],
 plate:[base('plate','long','طويلة','Long',{plate_layout:'Long_Euro'}),generated('plate','short','قصيرة','Short',{plate_layout:'Standard_Short'}),generated('plate','special','شعار مميز','Special emblem',{plate_layout:'Absher_Special'})],
 bahrain_plate:pairs('bahrain_plate'),kuwait_plate:pairs('kuwait_plate'),jordan_plate:pairs('jordan_plate'),
 egypt_plate:Object.entries(egyptPlateColors).map(([key,color],i)=>{
  const labels=[['ملاكي','Private'],['أجرة','Taxi'],['نقل','Transport'],['جمارك','Customs'],['تجارية','Commercial'],['دبلوماسية','Diplomatic']][i];
  return (i===0?base:generated)('egypt_plate',key,...labels,{egypt_category:key,strip_color:color});
 }),
 keychain:[base('keychain','round','مستديرة','Rounded',{base_shape:'round'}),generated('keychain','hex','سداسية','Hexagon',{base_shape:'hex'}),generated('keychain','square','مستطيلة','Rectangle',{base_shape:'square'})],
 dual:[base('dual','pill','كبسولة','Capsule',{tag_shape:'Pill_Capsule'}),generated('dual','contour','حدود الاسم','Name contour',{tag_shape:'Contour_Hug'}),generated('dual','heart','قلب','Heart',{tag_shape:'Heart_Badge'}),generated('dual','rectangle','مستطيلة','Rectangle',{tag_shape:'Rounded_Rect'})],
 calligraphy_name:[base('calligraphy_name','bilingual','عربي وإنجليزي','Arabic & English',{main_name:'أحمد',sub_text:'Ahmed',show_second_name:true,secondary_font:'Liberation Serif:style=Bold Italic',base_color:'#384B65',text_color:'#ECC16D'}),generated('calligraphy_name','arabic-pair','اسمان بالعربية','Two Arabic names',{main_name:'روح',sub_text:'خالد',show_second_name:true,secondary_font:'Aref Ruqaa:style=Bold',base_color:'#9D6050',text_color:'#F5DFBB'}),generated('calligraphy_name','arabic-only','اسم عربي واحد','Single Arabic name',{main_name:'نور',show_second_name:false,base_color:'#4E8D83'})],
 bookmark:[base('bookmark','star','نجمة','Star',{head_shape:'Islamic_Star_8'}),generated('bookmark','circle','دائرة','Circle',{head_shape:'Circle'}),generated('bookmark','heart','قلب','Heart',{head_shape:'Heart'}),generated('bookmark','crescent','هلال','Crescent',{head_shape:'Crescent_Moon'})],
 parking:[base('parking','rounded','بطاقة ناعمة','Rounded card',{plate_style:'Rounded_Card'}),generated('parking','plate','نمط لوحة سيارة','Plate style',{plate_style:'License_Plate'}),generated('parking','sport','كبسولة','Capsule',{plate_style:'Sport_Capsule'})],
 topper:[base('topper','double','عودان','Two sticks',{double_sticks:true}),generated('topper','single','عود واحد','One stick',{double_sticks:false})],
 wall_grid:[base('wall_grid','panel','لوحة حائط','Wall panel',{wall_grid_mode:'panel'}),generated('wall_grid','hook','خطاف','Hook',{wall_grid_mode:'hook'})],
 cookie_tool:[base('cookie_tool','stamp','ختم','Stamp',{tool_mode:'stamp'}),generated('cookie_tool','cutter','قالب قص','Cutter',{tool_mode:'cutter'})],
 logo_cookie:[base('logo_cookie','cutter','قالب قص','Cutter',{tool_mode:'cutter'}),generated('logo_cookie','stamp','ختم','Stamp',{tool_mode:'stamp'})],
 ramadan_lantern:[base('ramadan_lantern','crescent','هلال ونجوم','Crescent & stars',{ornament_style:'crescent'}),generated('ramadan_lantern','arch','نوافذ مقوسة','Arch windows',{ornament_style:'arch'})]
};
// New studios share the actual editor presets. No placeholder variants or image-only settings.
for(const [id,presets] of Object.entries(studioPresets))visualStyles[id]=presets.map(([en,ar,params],i)=>({key:'studio-'+i,en,ar,params,photo:'previews/studios/'+id+(i?'-style-'+i:'')+'.png',studioPreset:true}));
for(const presets of Object.values(visualStyles))for(const p of presets)p.photo=refreshedPhoto(p.photo);
export const stylesFor=id=>visualStyles[id]||[];
const cosmetic=new Set(['base_color','text_color','accent_color','secondary_color','strip_color','width','height','mount_type','show_caption']);
const calligraphyKeys=new Set(['bilingual','arabic-pair','arabic-only']);
const arabicText=text=>/\p{Script=Arabic}/u.test(text||'');
const calligraphyStyle=params=>!params.show_second_name?'arabic-only':arabicText(params.sub_text)?'arabic-pair':'bilingual';
export const styleMatches=(preset,params)=>preset.studioPreset?Object.entries(preset.params).every(([k,v])=>params[k]===v):calligraphyKeys.has(preset.key)&&Object.hasOwn(params,'show_second_name')?preset.key===calligraphyStyle(params):Object.entries(preset.params).filter(([k])=>!cosmetic.has(k)).every(([k,v])=>params[k]===v);
// Content presets never change the orientation, dimensions or personalized main name.
export function applyCalligraphyPreset(params,preset){
 const next={...params,...preset.params,main_name:params.main_name||preset.params.main_name};
 if(preset.key==='arabic-only')return {...next,sub_text:params.sub_text,secondary_font:params.secondary_font};
 if(params.sub_text?.trim()&&arabicText(params.sub_text)===(preset.key==='arabic-pair')){
  next.sub_text=params.sub_text;next.secondary_font=params.secondary_font;
 }
 return next;
}
// Each gallery preset has its own contextual shot; a wall hook is shown
// attached to its matching panel instead of floating on its own.
function rawActionPhotoForPreset(id,preset){
 const styles=stylesFor(id),index=styles.findIndex(s=>s.key===preset?.key);
 if(id==='calligraphy_name')return preset?.key==='bilingual'||index<0?'actions/'+id+'.webp':'actions/'+id+'--'+preset.key+'.webp';
 if(index<0||id==='wall_grid'||index===0&&!['lab_rose','lab_maze'].includes(id))return 'actions/'+id+'.webp';
 return 'actions/'+id+'--'+preset.key+'.webp';
}

export const actionPhotoForPreset=(id,preset)=>preset?.studioPreset?preset.photo.replace(/\.png$/,'-alternate.png'):refreshedPhoto(rawActionPhotoForPreset(id,preset));
