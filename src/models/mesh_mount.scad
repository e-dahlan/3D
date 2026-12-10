// MeshMakery original geometry. Units: mm.
/* [Dimensions] */
// Rail length (mm) | طول السكة (مم)
width=120; // [50:1:200]
// Rail width (mm) | عرض السكة (مم)
depth=28; // [20:1:45]
// Rail thickness (mm) | سماكة السكة (مم)
height=10; // [8:1:16]
// Sliding clearance (mm) | خلوص الانزلاق (مم)
clearance=.3; // [.15:.05:.7]
// Screw hole (mm) | قطر المسمار (مم)
hole_diameter=4.5; // [3:.5:6]
// Hook reach (mm) | طول الخطاف (مم)
hook_length=25; // [12:1:50]
/* [Colors] */
base_color="#306C82";
text_color="#F5CB89";
/* [Hidden] */
export_part="all"; // [all,part_1,part_2]
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}

slot=depth*.48;lip=slot*.7;
module rail(){difference(){linear_extrude(height)rr(width,depth,3);
 translate([width/2+.1,0,0])rotate([0,-90,0])linear_extrude(width+.2)polygon([[height-5,-slot/2],[height-5,slot/2],[height+.2,lip/2],[height+.2,-lip/2]]);
 for(x=[-width/2+9,width/2-9])translate([x,0,-.1])cylinder(h=height+.2,d=hole_diameter);}}
module slider(){union(){translate([-10,0,0])rotate([0,90,0])linear_extrude(20)polygon([[0,-slot/2+clearance],[0,slot/2-clearance],[-4.7,lip/2-clearance],[-4.7,-lip/2+clearance]]);
translate([-10,-depth/2,4.5])cube([20,depth,4]);
translate([-10,depth/2-3,4.5])cube([20,hook_length,4]);
translate([-10,depth/2+hook_length-5,4.5])cube([20,4,10]);}}
if(export_part=="all"||export_part=="part_1")color(base_color)rail();
if(export_part=="all"||export_part=="part_2")color(text_color)translate([0,-depth/2-hook_length-10,0])slider();
