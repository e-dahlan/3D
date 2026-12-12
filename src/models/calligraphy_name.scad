// MeshMakery Originals · layered calligraphy · mm
/* [Text] */
main_name="أحمد";
arabic_font="Aref Ruqaa:style=Bold"; // ["Aref Ruqaa:style=Bold","Amiri:style=Bold","Noto Naskh Arabic:style=Bold","Cairo:style=Bold","Reem Kufi:style=Bold"]
show_second_name=true;
sub_text="Ahmed";
secondary_font="Liberation Serif:style=Bold Italic"; // ["Liberation Serif:style=Bold Italic","Liberation Serif:style=Bold","Aref Ruqaa:style=Bold","Amiri:style=Bold","Cairo","Noto Naskh Arabic:style=Bold","Reem Kufi","Playfair Display","Montserrat"]
/* [Dimensions] */
display_mode="stand"; // ["stand","flat"]
width=140; // [35:1:250]
height=60; // [18:1:140]
base_thickness=4; // [1.6:.2:8]
stand_height=85; // [30:1:180]
stand_thickness=22; // [10:1:50]
text_height=1.2; // [.4:.2:3]
stroke_boldness=.25; // [0:.05:1.2]
edge_radius=.35; // [0:.05:2]
/* [Layout] */
primary_x=0; // [-30:1:30]
primary_y=0; // [-30:1:30]
primary_tilt=0; // [-20:1:20]
secondary_width=52; // [15:1:90]
secondary_height=32; // [10:1:70]
secondary_fit="proportional"; // ["proportional","stretch"]
secondary_x=0; // [-45:1:45]
secondary_y=-29; // [-48:1:40]
secondary_tilt=0; // [-25:1:25]
secondary_boldness=.18; // [0:.01:.8]
support_margin=.55; // [.3:.05:1.5]
join_overlap=.75; // [.4:.05:1.8]
/* [Manual editing] */
// Manual edits apply after the existing connected-glyph layout. No smart
// correction will move a directly edited name back to its original position.
primary_edit_x=0; // [-250:.5:250]
primary_edit_y=0; // [-250:.5:250]
primary_edit_tilt=0; // [-180:1:180]
primary_edit_scale=1; // [.25:.01:3]
secondary_edit_x=0; // [-250:.5:250]
secondary_edit_y=0; // [-250:.5:250]
secondary_edit_tilt=0; // [-180:1:180]
secondary_edit_scale=1; // [.25:.01:3]
/* [Smart] */
smart_join=true;
smart_dots=true;
detail_min_size=1.4; // [.6:.1:3]
auto_balance=true;
foot_contact_width=0; // [0:.5:14]
/* [Colors] */
base_color="#384B65";
text_color="#ECC16D";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2"]
$fn=48;
letter_height=display_mode=="stand"?stand_height:height;
body_depth=display_mode=="stand"?stand_thickness:base_thickness;
stand_floor=0; // D3_CALLIGRAPHY_FLOOR

module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}
module primary_raw(){
 if(len(main_name)>0)offset(delta=stroke_boldness)
 resize([max(1,width-2*stroke_boldness),max(1,letter_height-2*stroke_boldness),0])
 d3_fit(main_name,arabic_font,100,1000,1000,"rtl");
}
module secondary_raw(){
 if(show_second_name&&len(sub_text)>0)
 translate([width*secondary_x/100,letter_height*secondary_y/100])rotate(secondary_tilt)
 offset(delta=secondary_boldness){
  if(secondary_fit=="stretch") resize([width*secondary_width/100,letter_height*secondary_height/100,0])d3_fit(sub_text,secondary_font,100,1000,1000,"rtl");
  else d3_fit(sub_text,secondary_font,100,width*secondary_width/100,letter_height*secondary_height/100,"rtl");
 }
}
module primary_art(){ // D3_CALLIGRAPHY_PRIMARY
 primary_raw();
}
module secondary_art(){ // D3_CALLIGRAPHY_SECONDARY
 secondary_raw();
}
module secondary_backing(){ // D3_CALLIGRAPHY_BACKING
 offset(delta=support_margin)secondary_art();
}
module calligraphy_outline(){union(){primary_art();secondary_backing();}}
// Round the extrusion edges inward, retaining the full connected interior.
// Nested contour layers approximate a circular fillet; no convex hull, slab
// or separate feet are introduced. Keep the second name's actual seat flat.
module calligraphy_body(){
 r=min(edge_radius,body_depth/4);
 if(r<.025)linear_extrude(body_depth)calligraphy_outline();
 else union(){
  steps=6; dz=r/steps;
  translate([0,0,r-.015])linear_extrude(body_depth-2*r+.03)calligraphy_outline();
  for(i=[0:steps-1]){
   z=i*dz;
   inset=r-sqrt(max(0,r*r-(r-z-dz/2)*(r-z-dz/2)));
   translate([0,0,z])linear_extrude(dz+.015)offset(delta=-inset)calligraphy_outline();
   translate([0,0,body_depth-(i+1)*dz-.015])linear_extrude(dz+.015)union(){offset(delta=-inset)calligraphy_outline();secondary_backing();}
  }
 }
}
module calligraphy_pose(){
 // The name is the stand: no slab, rail or separate feet.
 if(display_mode=="stand")translate([0,body_depth/2,-stand_floor])rotate([90,0,0])children();
 else children();
}
// D3_CLEAN_COLLAPSED_FACES
// D3_CALLIGRAPHY_SCENE
if(export_part=="all"||export_part=="part_1")color(base_color)calligraphy_pose()calligraphy_body();
if(export_part=="all"||export_part=="part_2")color(text_color)calligraphy_pose()
 translate([0,0,body_depth-(export_part=="all"?.02:0)])
 linear_extrude(text_height+(export_part=="all"?.02:0))secondary_art();
