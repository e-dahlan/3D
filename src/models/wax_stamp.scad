// MeshMakery Originals · wax_stamp · mm
/* [Text] */
label="عمر";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Aref Ruqaa","Liberation Sans"]
/* [Dimensions] */
diameter=42; // [25:1:70]
thickness=6; // [5:.5:10]
text_height=1.7; // [1:.1:3]
handle_height=24; // [14:1:42]
assembly_clearance=.3; // [.1:.05:.8]
image_threshold=128; // [40:4:220]
image_invert=false;
/* [Colors] */
base_color="#26364A";
text_color="#F5C878";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2"]
$fn=48;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

image_data="";
/* D3_MASK_BEGIN */
module uploaded_art(w,h){}
/* D3_MASK_END */
module art(){if(len(image_data)>0)uploaded_art(diameter*.72,diameter*.72);else d3_fit(label,font_name,diameter*.42,diameter*.73,diameter*.66,"rtl" /* AUTO_DIRECTION */);}
module stamp(){difference(){cylinder(d=diameter,h=thickness);translate([0,0,-.1])cylinder(d=diameter*.35+2*assembly_clearance,h=thickness*.66);}translate([0,0,thickness-.05])linear_extrude(text_height+.05)mirror([1,0,0])art();}
module handle(){translate([diameter*.78,0,0])union(){cylinder(d=diameter*.38,h=handle_height);translate([0,0,handle_height-.1])cylinder(d=diameter*.35,h=thickness*.60);translate([0,0,0])sphere(d=diameter*.52,$fn=48);}}
if(export_part=="all"||export_part=="part_1")color(base_color)stamp();
if(export_part=="all"||export_part=="part_2")color(text_color)intersection(){handle();translate([-200,-200,0])cube([400,400,150]);}
