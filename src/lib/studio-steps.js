import {badgeTypePatch} from './business-badges.js';
// Keep every visible parameter reachable exactly once. Classify by its role,
// not the SCAD file's legacy group headings or an English-only label.
const advanced=/^(?:snap_fit_tolerance|export_part|render_quality|terms_agreement|clearance|.*_clearance|.*_tolerance|.*_embed_depth|.*_thickening|.*_boldness|.*_weld|fuse_.*|frame_fit_scale|bottom_flat_cut|.*_wall_threshold|.*_samples|.*_offset_[xyz]|.*_tilt_angle)$/;
const primarySizes=/^(?:width|height|depth|diameter|length|size|font_size|text_size|initial_size|initial_thickness|thickness|name_width_percent|custom_width_mm|stand_height|stand_thickness)$/;
export function parameterSteps(params,model){
 const result={design:[],dimensions:[],colors:[],advanced:[]};
 for(const p of params){
  if(p.hidden)continue;
  if(p.type==='color'||model==='lab_sweep'&&p.name==='sweep_color_mode'||model==='lab_crazy'&&p.name==='fusion_color_mode')result.colors.push(p);
  else if(model==='lab_crazy'){if(p.section==='Text')result.design.push(p);else if(p.section==='Dimensions')result.dimensions.push(p);else result.advanced.push(p);}
  else if(model==='lab_sweep'){
   if(p.section==='Text'||['part_to_generate','sweep_direction','side_icon','sweep_icon','distance_special_char'].includes(p.name)||p.section==='Direct editing')result.design.push(p);
   else if(p.section==='Dimensions'||['letter_caps_thickness'].includes(p.name))result.dimensions.push(p);
   else result.advanced.push(p);
  }
  else if(model==='business_station'){
   if(p.name==='clearance'||p.name==='logo_height'||p.name==='cap_thickness'||p.name==='tag_depth')result.advanced.push(p);
   else if(p.section==='Dimensions')result.dimensions.push(p);
   else result.design.push(p);
  }
  else if(model==='calligraphy_name'){
   if(['display_mode','main_name','arabic_font','show_second_name','sub_text','secondary_font'].includes(p.name))result.design.push(p);
   else if(p.section==='Smart'||['primary_x','primary_y','primary_tilt','secondary_x','secondary_y','secondary_tilt','stroke_boldness','secondary_boldness','support_margin','join_overlap','edge_radius','detail_min_size'].includes(p.name))result.advanced.push(p);
   else result.dimensions.push(p);
  }
  else if(advanced.test(p.name)||/advanced|متقدم|expert|engineering|joint welding/i.test(p.section||''))result.advanced.push(p);
  else if(['range','number'].includes(p.type)&&!primarySizes.test(p.name))result.dimensions.push(p);
  else result.design.push(p);
 }
 if(model==='calligraphy_name')result.design.sort((a,b)=>Number(b.name==='display_mode')-Number(a.name==='display_mode'));
 return result;
}
export const studioPresets={
 clicker_studio:[['Mini row','صف صغير',{columns:4,rows:1}],['Single','زر واحد',{columns:1,rows:1}],['Six keys','ستة أزرار',{columns:3,rows:2}]],
 puffy_names:[['Balloon','بالون',{surface:'Bubble'}],['Pillow','وسادة',{surface:'Pillow'}],['Faceted','مضلّع',{surface:'Faceted'}],['Ripple','تموج',{surface:'Ripple'}]],
 name_garland:[['Pennants','رايات',{layout:'Letters',tile_shape:'Pennant'}],['Rounded badges','شارات مستديرة',{layout:'Letters',tile_shape:'Badge'}],['Full name','اسم كامل',{layout:'Word',tile_shape:'Rounded'}]],
 business_station:[["Social trio","ثلاث شارات تواصل",{columns:3,width:112,...badgeTypePatch(1,'Instagram'),...badgeTypePatch(2,'Snapchat'),...badgeTypePatch(3,'WhatsApp')}],["Instagram solo","إنستغرام",{columns:1,width:80,...badgeTypePatch(1,'Instagram')}],["Instagram & Snap","إنستغرام وسناب",{columns:2,width:100,...badgeTypePatch(1,'Instagram'),...badgeTypePatch(2,'Snapchat')}],["Social & web","التواصل والموقع",{columns:3,width:145,...badgeTypePatch(1,'Instagram'),...badgeTypePatch(2,'TikTok'),...badgeTypePatch(3,'Website')}],["Contact trio","الاتصال والموقع",{columns:3,width:145,...badgeTypePatch(1,'Phone'),...badgeTypePatch(2,'Location'),...badgeTypePatch(3,'WhatsApp')}]],
 coffee_station:[['Espresso','إسبريسو',{width:184,depth:114,cup_diameter:74,tamper_diameter:58}],['Compact','مدمج',{width:150,depth:95,cup_diameter:60,tamper_diameter:51}],['Wide','واسع',{width:205,depth:140,cup_diameter:90,tamper_diameter:64}]],
 puzzle_tiles:[['Four shapes','أربعة أشكال',{columns:4}],['Three shapes','ثلاثة أشكال',{columns:3}],['Six shapes','ستة أشكال',{columns:6}]],
 mesh_mount:[['Desk rail','سكة مكتبية',{width:120,depth:28,hook_length:25}],['Small rail','سكة صغيرة',{width:70,depth:25,hook_length:20}],['Long rail','سكة طويلة',{width:180,depth:32,hook_length:35}]],
 sculptural_vase:[['Twisted','ملتفة',{surface:'Wave',twist:35,ribs:12,wave_depth:3}],['Fluted','محززة',{surface:'Fluted',twist:0,ribs:16,wave_depth:4}],['Faceted','مضلّعة',{surface:'Faceted',twist:20,ribs:8,wave_depth:0}]],
 flex_name:[['Classic links','قطع كلاسيكية',{width:24,height:20,thickness:6}],['Compact links','قطع صغيرة',{width:20,height:17,thickness:5}],['Large links','قطع كبيرة',{width:30,height:26,thickness:7}]],
 mechanical_joint:[['Standard','متوسط',{width:34,height:42,pin_diameter:4}],['Small','صغير',{width:24,height:30,pin_diameter:3}],['Large','كبير',{width:46,height:60,pin_diameter:5}]]
};
