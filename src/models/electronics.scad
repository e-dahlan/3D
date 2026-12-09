// MeshMakery Originals · electronics · millimeters
/* [Dimensions] */
inner_width=88; // [35:1:180]
inner_depth=60; // [30:1:180]
inner_height=32; // [15:1:100]
wall=2.4; // [1.6:.2:4]
floor_thickness=2.6; // [1.6:.2:5]
/* [Details] */
vent_openings=true;
port_width=15; // [0:1:40]
port_height=10; // [0:1:30]
mount_posts=true;
screw_diameter=2.7; // [2:0.1:4.5]
clearance=.45; // [.2:.05:.8]
/* [Colors] */
base_color="#303c50";
text_color="#409f9b";
/* [Hidden] */
$fn=36;
export_part="all"; // ["all","part_1","part_2"]
w=inner_width+2*wall;d=inner_depth+2*wall;h=inner_height+floor_thickness;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module body(){
 difference(){
 tray(w,d,h,wall,floor_thickness,4);
 if(port_width>0&&port_height>0)translate([0,-d/2, floor_thickness+min(port_height,inner_height-4)/2+2])rotate([90,0,0])linear_extrude(wall*3,center=true)rr(min(port_width,inner_width-10),min(port_height,inner_height-4),1);
 if(vent_openings)for(x=[-inner_width/2+9:7:inner_width/2-9])translate([x,d/2,h*.55])cube([2.5,wall*3,min(14,inner_height-5)],center=true);
 }
 if(mount_posts)for(x=[-inner_width/2+5,inner_width/2-5],y=[-inner_depth/2+5,inner_depth/2-5])translate([x,y,floor_thickness-.05])difference(){cylinder(d=screw_diameter+4,h=5);translate([0,0,.65])cylinder(d=screw_diameter,h=5);}
}
module lid(){
 // Lid is printed alongside the box, exterior down; locating lip faces up.
 translate([w+8,0,0])union(){
 linear_extrude(wall)rr(w,d,4);
 translate([0,0,wall-.04])linear_extrude(2.5)difference(){rr(inner_width-clearance,inner_depth-clearance,max(1,4-wall));rr(inner_width-clearance-2*wall,inner_depth-clearance-2*wall,.5);}
 }
}
if(export_part=="all"||export_part=="part_1")color(base_color)body();
if(export_part=="all"||export_part=="part_2")color(text_color)lid();
