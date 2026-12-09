// MeshMakery Originals · lightbox · mm
/* [Text] */
label="ليان";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Aref Ruqaa","Liberation Sans"]
/* [Dimensions] */
width=146; // [70:2:230]
height=58; // [35:1:110]
depth=28; // [16:1:60]
wall=2; // [1.4:.2:4]
face_thickness=1.2; // [.8:.2:2.8]
led_width=8; // [5:1:15]
wire_hole=5; // [3:.5:10]
assembly_clearance=.25; // [.1:.05:.7]
/* [Colors] */
base_color="#26364A";
text_color="#F5C878";
part_3_color="#223B48";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2","part_3"]
$fn=48;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

module light_body(){difference(){linear_extrude(depth)rr(width,height,6);translate([0,0,wall])linear_extrude(depth-wall+.1)rr(width-2*wall,height-2*wall,4);translate([0,-height/2,wall+led_width/2+2])rotate([90,0,0])cylinder(d=wire_hole,h=wall*3,center=true);}
// Interior LED landing ledge, leaving the center open.
translate([0,0,wall-.05])linear_extrude(.8)difference(){rr(width-2*wall+.1,height-2*wall+.1,4);rr(max(5,width-2*wall-2*led_width),max(5,height-2*wall-2*led_width),2);}translate([0,0,depth-face_thickness-1])linear_extrude(1)difference(){rr(width-2*wall+.2,height-2*wall+.2,4);rr(width-2*wall-3,height-2*wall-3,3);}}
fw=width-2*(wall+assembly_clearance);fh=height-2*(wall+assembly_clearance);
module face2(){rr(fw,fh,4);}
module word(){d3_fit(label,font_name,fh*.65,fw-8,fh-7,"rtl" /* AUTO_DIRECTION */);}
module face(){translate([0,0,depth-face_thickness])linear_extrude(face_thickness)difference(){face2();word();}}
module lettering(){translate([0,0,depth-face_thickness])linear_extrude(face_thickness)word();}
if(export_part=="all"){light_body();translate([width+8,0,0])difference(){linear_extrude(face_thickness)face2();translate([0,0,face_thickness*.5])linear_extrude(face_thickness)word();}}
else if(export_part=="part_1")color(base_color)light_body();
else if(export_part=="part_2")color(text_color)face();
else if(export_part=="part_3")color(part_3_color)lettering();
