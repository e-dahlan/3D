// MeshMakery Originals · office_sign · mm
/* [Text] */
main_name="م. خالد";
sub_text="إدارة المشاريع";
room_number="101";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Aref Ruqaa","Liberation Sans"]
/* [Dimensions] */
width=170; // [90:2:240]
height=65; // [35:1:100]
thickness=3; // [2:.2:6]
text_height=1.2; // [.6:.2:3]
mount_holes=true;
hole_diameter=4; // [3:.5:7]
assembly_clearance=.2; // [0:.05:.6]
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

module face(){rr(width,height,4);}
module holes(){if(mount_holes)for(x=[-width/2+9,width/2-9])translate([x,height/2-7])circle(d=hole_diameter);}
module art(){
 translate([-width*.12,height*.10])d3_fit(main_name,font_name,height*.32,width*.55,height*.30,"rtl" /* AUTO_DIRECTION */);
 translate([-width*.12,-height*.19])d3_fit(sub_text,font_name,height*.20,width*.60,height*.22,"rtl" /* AUTO_DIRECTION */);
 translate([width*.36,-height*.04])d3_fit(room_number,"Liberation Sans:style=Bold",height*.38,width*.17,height*.42);
 translate([width*.23,0])square([1.1,height*.75],center=true);
}
module base(){difference(){linear_extrude(thickness)difference(){face();holes();}if(export_part!="all")translate([0,0,thickness-.7])linear_extrude(.8)offset(delta=assembly_clearance)art();}}
module detail(){translate([0,0,thickness-(export_part=="all"?.05:.7)])linear_extrude(text_height+(export_part=="all"?.05:.7))art();}
if(export_part=="all"||export_part=="part_1")color(base_color)base();
if(export_part=="all"||export_part=="part_2")color(text_color)detail();
