// DAHLAN Originals · layered calligraphy · mm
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
/* [Layout] */
secondary_width=52; // [15:1:90]
secondary_height=32; // [10:1:70]
secondary_x=0; // [-45:1:45]
secondary_y=-29; // [-48:1:40]
secondary_tilt=0; // [-25:1:25]
secondary_boldness=.18; // [0:.01:.8]
support_margin=.55; // [.3:.05:1.5]
join_overlap=.75; // [.4:.05:1.8]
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
 offset(delta=secondary_boldness)d3_fit(sub_text,secondary_font,100,width*secondary_width/100,letter_height*secondary_height/100,"rtl");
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
module calligraphy_body(){linear_extrude(body_depth)calligraphy_outline();}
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
