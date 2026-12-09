/* [Dimensions] */
inner_diameter=8; // [3:.5:30]
wall=3; // [1.2:.2:12]
height=15; // [2:.5:60]
/* [Details] */
flange=true;
flange_width=3; // [1:.5:10]
flange_thickness=2; // [1:.5:5]
/* [Colors] */
base_color="#628c78";
/* [Hidden] */
$fn=96;
r=inner_diameter/2;
color(base_color)difference(){
 union(){cylinder(r=r+wall,h=height);
 if(flange)cylinder(r=r+wall+flange_width,h=min(height,flange_thickness));}
 translate([0,0,-1])cylinder(r=r,h=height+2);
}
