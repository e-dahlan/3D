/* [Dimensions] */
hole_diameter=40; // [16:1:120]
panel_thickness=15; // [2:1:40]
wall=2; // [1.2:.2:5]
flange_width=5; // [2:.5:10]
flange_thickness=2.4; // [1.2:.2:5]
clearance=.25; // [.1:.05:1]
/* [Colors] */
base_color="#566371";
/* [Hidden] */
$fn=96;
r=hole_diameter/2-clearance;
color(base_color)difference(){
 union(){cylinder(r=r+flange_width,h=flange_thickness);
 translate([0,0,flange_thickness-.1])cylinder(r=r,h=panel_thickness+.1);}
 translate([0,0,-1])cylinder(r=r-min(wall,r-2),h=panel_thickness+flange_thickness+2);
}
