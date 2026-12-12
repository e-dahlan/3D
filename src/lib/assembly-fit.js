// Separate-color manufacturing: use the very same 2D contours as the visible
// art, but give them a buried insertion foot and matching female socket.
// AMS/ordinary STL source is intentionally untouched. Every multi-part model
// is explicitly classified; a new model cannot silently acquire fake joints.
export const fittedModels = new Set([
 'keychain','dual','bookmark','topper','cable','parking','name','monogram','bin',
 'gridfinity','desk_sign','house_sign','national_address','qr_sign','luggage',
 'nozzle_organizer','screw_organizer','office_sign','name_magnet','lightbox',
 'flip_parking','plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate',
 'kuwait_plate','jordan_plate','lab_sweep','calligraphy_name'
]);
export const existingFitModels = new Set(['electronics','silica','modular_drawer','wax_stamp','ramadan_lantern','lab_cryptex','lab_shadow','lab_family','lab_heritage','lab_rose','lab_voice','lab_maze','lab_map',
 // Physical parts: MX stem sockets, replaceable card slot, puzzle pockets,
 // dovetail rail, separate articulated pins and a common-axis hinge.
 'clicker_studio','business_station','puzzle_tiles','mesh_mount','flex_name','mechanical_joint']);
// The dual-view sculpture and hanging name tiles retain their flat bonding interfaces.
// On name_garland the raised lettering is printed aligned in AMS mode;
// when printed separately, the face lettering is bonded to the tiles.
export const flatBondingModels = new Set(['lab_illusion','name_garland','puffy_names','lab_crazy']);
export const fitClearance = n => Number.isFinite(+n) ? Math.min(.4,Math.max(.05,+n)) : .15;
const replace=(source,needle,value)=>{
 if(!source.includes(needle))throw Error('Assembly fit: source geometry marker missing: '+needle.slice(0,60));
 return source.replace(needle,value);
};
const after=(source,needle,value)=>{
 const at=source.indexOf(needle);if(at<0)throw Error('Assembly fit: scene marker missing: '+needle);
 return source.slice(0,at)+value;
};
const prefix=c=>`
// D3 separate-color assembly geometry (mm)
d3_clearance=${fitClearance(c)};
// Maintain a solid floor even on thin bookmarks or small plaques.
function d3_depth(t)=min(.8,t*.45);
module d3_socket(z,d){translate([0,0,z-d])linear_extrude(d+.06)offset(delta=d3_clearance)children();}
module d3_peg(z,d){translate([0,0,z-d])linear_extrude(d+.06)children();}
module d3_layer(z,h){translate([0,0,z])linear_extrude(h)children();}
`;
function flatScene(source,marker,{base,art,thick='thickness',height='text_height',basePart='part_1',artPart='part_2',safe,safeMargin=.18,baseColor='base_color',artColor='text_color',pose=''}){
 return after(source,marker,`
module d3_art(){${art}}
module d3_foot(){${safe?'intersection(){d3_art();offset(delta=-(d3_clearance+'+safeMargin+'))'+safe+';}':'d3_art();'}}
d3_inset=d3_depth(${thick});
if(export_part=="${basePart}")color(${baseColor})${pose}difference(){union(){${base}}d3_socket(${thick},d3_inset)d3_foot();d3_layer(${thick},${height}+.06)offset(delta=d3_clearance)d3_art();}
if(export_part=="${artPart}")color(${artColor})${pose}union(){d3_layer(${thick},${height})d3_art();d3_peg(${thick},d3_inset)d3_foot();}
`);
}
const mainScene='if(export_part=="all"||export_part=="part_1")';
const oldScene='if (export_part == "All" || export_part == ';
const plane=(angle,position='[0,0,0]')=>`translate(${position})rotate([${angle},0,0])`;
function verticalScene(source,marker,{body,art,transform,material,height,basePart='part_1',artPart='part_2',baseColor='base_color',artColor='text_color',negative=false}){
 // Orient the local exterior at +Z for every socket, even when the original
 // tilted plaque shows its lower face. Geometry is kept in assembly position.
 const local=negative?`${transform}rotate([180,0,0])`:transform;
 const drawing=negative?`mirror([0,1,0])${art}`:art;
 return after(source,marker,`
module d3_face_art(){${drawing}}
d3_inset=d3_depth(${material});
if(export_part=="${basePart}")color(${baseColor})difference(){union(){${body}}${local}union(){d3_socket(0,d3_inset)d3_face_art();d3_layer(0,${height}+.06)offset(delta=d3_clearance)d3_face_art();}}
if(export_part=="${artPart}")color(${artColor})${local}union(){d3_layer(0,${height})d3_face_art();d3_peg(0,d3_inset)d3_face_art();}
`);
}
function ringScene(source,model){
 const bin=model==='bin',thick=bin?'height-rim_height':'h-rim',outer=bin?'outline(width,depth,r)':'rr(w,d,3.75)',inner=bin?'outline(width-2*wall,depth-2*wall,max(.5,r-wall))':'rr(w-2*wall,d-2*wall,2)';
 const base=bin?'body()':'main()',rim=bin?'rim()':'lip()';
 return after(source,bin?'if(export_part=="all" || export_part=="part_1")':mainScene,`
d3_rim_c=min(d3_clearance,max(.05,(wall-.4)/2-.34));
d3_rim_margin=d3_rim_c+.34;
d3_rim_d=d3_depth(wall);
module d3_ring(){difference(){${outer};${inner};}}
module d3_rim_tongue(){offset(delta=-d3_rim_margin)d3_ring();}
module d3_rim_socket(){translate([0,0,${thick}-d3_rim_d])linear_extrude(d3_rim_d+.06)offset(delta=d3_rim_c)d3_rim_tongue();}
${bin?`module d3_side_art(){if(front_label&&len(label)>0)ff_fit_label(label,font_name,text_size,width-10,height-rim_height-6,direction="ltr" /* AUTO_DIRECTION */);}
module d3_side_place(){translate([0,-depth/2,height/2])rotate([90,0,0])children();}`:''}
if(export_part=="part_1")color(base_color)difference(){${base};d3_rim_socket();${bin?'d3_side_place()d3_socket(0,d3_depth(wall))d3_side_art();':''}}
if(export_part=="part_2")color(rim_color)union(){${rim};d3_peg(${thick},d3_rim_d)d3_rim_tongue();${bin?'d3_side_place()union(){d3_layer(0,.9)d3_side_art();d3_peg(0,d3_depth(wall))d3_side_art();}':''}}
`);
}
export function assemblySource(model,source,clearance=.15){
 let s=source;
 if(!fittedModels.has(model))return s;
 switch(model){
 case 'lab_sweep': // Native sweep joints use the actual cross sections and shared clearance.
  break;
 case 'calligraphy_name':
  s=flatScene(s,mainScene,{base:'calligraphy_body();',art:'secondary_art();',thick:'body_depth',safe:'calligraphy_outline()',safeMargin:.08,pose:'calligraphy_pose()'});
  break;
 case 'keychain':
  s=flatScene(s,'if(export_part=="all" || export_part=="part_1")',{base:'base();',art:`difference(){union(){if(border>0)difference(){outline(.5);outline(.5+border);}translate([label_x,0])ff_fit_label(label,font_name,text_size,safe_w,safe_h,direction="rtl" /* AUTO_DIRECTION */);}if(add_hole)translate([hole_x,0])circle(d=hole_diameter);}`,height:'raised_height',safe:'difference(){outline();if(add_hole)translate([hole_x,0])circle(d=hole_diameter);}'});
  break;
 case 'dual':
  s=flatScene(s,oldScene,{base:'linear_extrude(base_thickness)base_shape_2d();',art:'intersection(){fused_key_text_2d();offset(r=-1.8)base_shape_2d();}if(tag_shape!="Contour_Hug")difference(){base_shape_2d();offset(r=-1.4)base_shape_2d();}',thick:'base_thickness',basePart:'Base_Tag',artPart:'Raised_Text',safe:'base_shape_2d()',safeMargin:.30,baseColor:'"#264653"',artColor:'"#F4A261"'});
  break;
 case 'bookmark':
  s=flatScene(s,oldScene,{base:'linear_extrude(base_thickness)bookmark_base_2d();',art:'intersection(){raised_layer_2d();bookmark_base_2d();}',thick:'base_thickness',height:'raised_height',basePart:'Base_Plate',artPart:'Raised_Art',safe:'bookmark_base_2d()',safeMargin:.30,baseColor:'"#1D3557"',artColor:'"#E9C46A"'});
  break;
 case 'topper':
  s=flatScene(s,oldScene,{base:'linear_extrude(base_thickness)topper_backing_2d();',art:'topper_text_2d();',thick:'base_thickness',height:'text_protrusion',basePart:'Backing_Stick',artPart:'Front_Text',baseColor:'"#D4AF37"',artColor:'"#FFFFFF"'});
  break;
 case 'cable':
  s=flatScene(s,oldScene,{base:'linear_extrude(plate_thickness)label_plate_2d();translate([0,-plate_width/2-cable_diameter/2+.2,0])linear_extrude(cable_diameter+3.2)side_c_clip_2d();',art:'label_text_2d();',thick:'plate_thickness',basePart:'Clip_Body',artPart:'Label_Text',baseColor:'"#2B2D42"',artColor:'"#FFD166"'});
  break;
 case 'house_sign': case 'national_address': case 'luggage': case 'qr_sign':
  {const config={
   house_sign:{base:'linear_extrude(thickness)outline();',art:'decor();',safe:'outline()'},
   national_address:{base:'linear_extrude(thickness)plaque_outline();',art:'details();',safe:'plaque_outline()'},
   luggage:{base:'linear_extrude(thickness)outline();',art:'intersection(){lettering();offset(r=-2)outline();}'},
   qr_sign:{base:'linear_extrude(thickness)rr(width,width,3);',art:'offset(r=.035,$fn=12)qr();'}
  }[model];s=flatScene(s,mainScene,config);break;}
 case 'office_sign':
  // Existing socket in this model; run the common profile and adjustable fit.
  s=flatScene(s,mainScene,{base:'linear_extrude(thickness)difference(){face();holes();}',art:'art();',safe:'difference(){face();holes();}'});
  break;
 case 'desk_sign':
  s=verticalScene(s,mainScene,{body:'plate();foot();',art:'mirror([1,0,0])letters();',transform:plane('angle'),material:'thickness',height:'text_height',negative:true});
  break;
 case 'parking':
  s=verticalScene(s,oldScene,{body:'rotate([tilt_angle,0,0])linear_extrude(wall_thickness)front_face_2d();translate([-plate_width/2+6,-base_depth,0])cube([plate_width-12,base_depth+2,wall_thickness]);for(sx=[-plate_width/2+16,plate_width/2-16-wall_thickness])translate([sx,0,0])rotate([0,-90,0])linear_extrude(wall_thickness)polygon([[.3,0],[.3,-base_depth*.88],[plate_height*sin(tilt_angle)*.65,plate_height*cos(tilt_angle)*.65-1.15]]);',art:'mirror([1,0,0])plate_text_2d();',transform:plane('tilt_angle'),material:'wall_thickness',height:'text_protrusion',basePart:'Stand_Body',artPart:'Raised_Text',baseColor:'"#1E1E24"',artColor:'"#FFD166"',negative:true});
  break;
 case 'nozzle_organizer':case 'screw_organizer':
  s=verticalScene(s,mainScene,{body:'body();',art:model==='nozzle_organizer'?'d3_fit(label,font_name,text_size,w-12,h-4,"ltr" /* AUTO_DIRECTION */);':'d3_fit(label,font_name,11,w-12,height-5,"ltr" /* AUTO_DIRECTION */);',transform:plane(90,model==='nozzle_organizer'?'[0,-d/2,h/2]':'[0,-d/2,height/2]'),material:'wall',height:model==='nozzle_organizer'?'.8':'1'});
  break;
 case 'bin':case 'gridfinity':s=ringScene(s,model);break;
 case 'name':s=replace(s,'name_solid_3d();\n    }\n}', 'name_solid_3d(d3_clearance);\n    }\n}');break;
 case 'monogram':
  s=replace(s,'(export_part=="Side_By_Side_SnapFit"||export_part=="SnapFit_Initial")?snap_fit_tolerance:0', 'd3_clearance');
  // A short enlarged entry helps start each insert. Keep the full-depth
  // socket and its floor, and do not change AMS or ordinary STL.
  s=replace(s,'if(export_part!="All")\n            face_solid_3d(d3_clearance) foreground_2d();','if(export_part!="All"){face_solid_3d(d3_clearance) foreground_2d();translate([0,0,initial_thickness-.28])linear_extrude(.30)offset(delta=d3_clearance+.10)foreground_2d();}');
  break;
 case 'name_magnet':
  s=replace(s,'offset(delta=name_surface=="Inlay"?assembly_clearance:0)art();','offset(delta=name_surface=="Inlay"?d3_clearance:0)art();if(name_surface=="Raised")d3_socket(thickness,d3_depth(thickness))art();');
  s=replace(s,'if(name_surface=="Raised")translate([0,0,thickness-(export_part=="all"?.05:0)])linear_extrude(text_height+(export_part=="all"?.05:0))art();','if(name_surface=="Raised")union(){d3_layer(thickness,text_height)art();d3_peg(thickness,d3_depth(thickness))art();}');
  // The original magnet bores reserve cut_depth. Do not deepen beyond that.
  s=s.replaceAll('d3_depth(thickness))art()','min(cut_depth,d3_depth(thickness)))art()');break;
 case 'lightbox':
  s=replace(s,'module face(){translate([0,0,depth-face_thickness])linear_extrude(face_thickness)difference(){face2();word();}}','d3_face_d=min(.8,face_thickness*.65);module face(){difference(){translate([0,0,depth-face_thickness])linear_extrude(face_thickness)face2();d3_socket(depth,d3_face_d)word();}}');
  s=replace(s,'module lettering(){translate([0,0,depth-face_thickness])linear_extrude(face_thickness)word();}','module lettering(){translate([0,0,depth-d3_face_d])linear_extrude(d3_face_d)word();}');break;
 case 'flip_parking':
  s=replace(s,'module card(){translate([0,0,thickness+(privacy_mode?text_height:0)])linear_extrude(2)rr(fw,fh,2);}',`module d3_number_art(){if(privacy_mode)mirror([1,0,0])d3_fit(phone_number,font_name,fh*.7,fw-5,fh-4);else d3_fit(phone_number,font_name,fh*.7,fw-5,fh-4);}
module d3_card_place(){if(privacy_mode)translate([0,0,thickness+text_height])rotate([180,0,0])children();else translate([0,0,thickness+2])children();}
module d3_card_art(){if(privacy_mode)mirror([0,1,0])d3_number_art();else d3_number_art();}
module card(){difference(){translate([0,0,thickness+(privacy_mode?text_height:0)])linear_extrude(2)rr(fw,fh,2);d3_card_place()d3_socket(0,.8)d3_card_art();}}`);
  s=after(s,'module numbers(){',`module numbers(){d3_card_place()union(){d3_layer(0,text_height)d3_card_art();d3_peg(0,.8)d3_card_art();}}
if(export_part=="part_1")color(base_color)cradle();
else if(export_part=="part_2")color(text_color)card();
else if(export_part=="part_3")color(part_3_color)numbers();
`);break;
 case 'plate':
  s=replace(s,'scale([active_scale, active_scale]) union() {','offset(delta=d3_clearance) scale([active_scale, active_scale]) union() {');break;
 case 'egypt_plate':
  s=replace(s,'linear_extrude(z_embed+.1)union(){black_art();colored_stripe();}','linear_extrude(z_embed+.1)offset(delta=d3_clearance)union(){black_art();colored_stripe();}');
  // Shrink broad stripe away from adjacent black inlays; keep tiny lettering.
  s=replace(s,'linear_extrude(z_embed+detail_height*.4)colored_stripe();','linear_extrude(z_embed+detail_height*.4)offset(delta=-min(.1,d3_clearance/2))colored_stripe();');break;
 default: // All five supplied regional designs already have color inlay pockets.
  s=replace(s,'linear_extrude(z_embed+.1)art_mask();','linear_extrude(z_embed+.1)offset(delta=d3_clearance)art_mask();');
  break;
 }
 return prefix(clearance)+s;
}
// Exact print-plane orientation of intentionally tilted/underside inserts.
// No visual transformation in assembled preview; only in separate bed layout.
export function fitPrintRotation(model,part,params){
 if(model==='calligraphy_name'&&params.display_mode==='stand')return -90;
 if(model==='lab_sweep')return part==='caps'&&params.part_to_generate!=='text_caps'?180-(params.sweep_direction==='down'?-1:1)*Number(params.sweep_angle??65):0;
 if(model==='desk_sign'&&part==='part_2')return 110;
 if(model==='parking'&&part==='Raised_Text')return 112;
 if(model==='flip_parking'&&part==='part_3'&&params.privacy_mode)return 180;
 if(['nozzle_organizer','screw_organizer'].includes(model)&&part==='part_2')return -90;
 return null;
}
