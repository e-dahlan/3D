/* [Dimensions] */
bit_size=6.35; // [4:.05:12]
columns=8; // [2:1:12]
rows=2; // [1:1:5]
socket_depth=10; // [5:1:25]
floor_thickness=3; // [2:.5:6]
wall=2.5; // [1.5:.5:5]
clearance=.25; // [.1:.05:.8]
/* [Colors] */
base_color="#b37c45";
/* [Hidden] */
$fn=48;
r=(bit_size/2+clearance)/cos(30);
pitch=2*r+wall;
w=columns*pitch+wall;d=rows*pitch+wall;
color(base_color)difference(){
 cube([w,d,socket_depth+floor_thickness]);
 for(i=[0:columns-1],j=[0:rows-1])
 translate([wall+pitch/2+i*pitch,wall+pitch/2+j*pitch,floor_thickness])
 rotate([0,0,30])cylinder(r=r,h=socket_depth+1,$fn=6);
}
