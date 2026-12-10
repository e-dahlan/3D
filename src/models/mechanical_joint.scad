// MeshMakery original pin hinge. Units: mm.
/* [Dimensions] */
width=34; // [20:1:55]
height=42; // [25:1:80]
thickness=4; // [3:.5:7]
// Pin diameter | قطر محور المفصل
pin_diameter=4; // [2:.2:6]
clearance=.3; // [.15:.05:.7]
hole_diameter=4; // [3:.5:6]
/* [Colors] */
base_color="#306C82";
text_color="#F5CB89";
/* [Hidden] */
export_part="all"; // [all,part_1,part_2]
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}

R=pin_diameter/2+2.2;seg=height/3;L=width;
module barrel(y,len){translate([0,y,R])rotate([-90,0,0])difference(){cylinder(h=len,r=R);translate([0,0,-.1])cylinder(h=len+.2,d=pin_diameter+clearance);}}
module leaf(mid=false){difference(){union(){translate([L/2+R-.8,0,0])linear_extrude(thickness)rr(L,height,2);for(i=mid?[1]:[0,2])let(y=-height/2+i*seg+clearance/2){barrel(y,seg-clearance);translate([0,y,0])cube([R+1,seg-clearance,thickness]);}}for(y=[-height*.3,height*.3])translate([L*.72+R,y,-.1])cylinder(h=thickness+.2,d=hole_diameter);
translate([0,-height/2-.1,R])rotate([-90,0,0])cylinder(h=height+.2,d=pin_diameter+clearance);}}
if(export_part=="all"||export_part=="part_1")color(base_color){leaf();translate([-L-3*R-8,0,0])leaf(true);}
if(export_part=="all"||export_part=="part_2")color(text_color)translate([0,-height/2-12,0])union(){cylinder(h=1.5,d=pin_diameter+2);translate([0,0,1.4])cylinder(h=height+1,d=pin_diameter);}
