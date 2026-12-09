// MeshMakery Originals · wire_guide · millimeters
/* [Dimensions] */
cable_diameter=7; // [3:.5:16]
cable_count=4; // [1:1:8]
wall=2.4; // [1.6:.2:4]
base_thickness=3; // [2:.2:5]
depth=18; // [10:1:30]
/* [Details] */
mount_holes=true;
hole_diameter=4; // [3:.5:6]
/* [Colors] */
base_color="#3b485b";
/* [Hidden] */
$fn=48;
r=cable_diameter/2+.35;pitch=2*(r+wall)+2;w=cable_count*pitch+(mount_holes?22:3);

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module clip(){difference(){circle(r=r+wall);circle(r=r);translate([0,r+wall])square([cable_diameter*.76,2*(r+wall)],center=true);}}
color(base_color)difference(){union(){
 linear_extrude(base_thickness)rr(w,depth,3);
 for(i=[0:cable_count-1])translate([(i-(cable_count-1)/2)*pitch,depth/2,base_thickness+r+wall-.6])rotate([90,0,0])linear_extrude(depth)clip();
 }if(mount_holes)for(s=[-1,1])translate([s*(w/2-5.5),0,-.1])cylinder(d=hole_diameter,h=base_thickness+.2);}
