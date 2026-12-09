// MeshMakery Originals · rack_shelf · millimeters
/* [Dimensions] */
rack_width=254; // [120:1:483]
depth=120; // [50:5:220]
rack_units=1; // [1:1:3]
floor_thickness=4; // [3:.5:8]
wall=3.2; // [2:.2:5]
/* [Details] */
mount_hole=5.5; // [3:.5:8]
ear_width=16; // [12:1:24]
vent_openings=true;
side_wall_height=14; // [8:1:35]
/* [Colors] */
base_color="#444d59";
/* [Hidden] */
$fn=36;
w=rack_width-2*ear_width;h=rack_units*44.45;
color(base_color)difference(){
 union(){
  translate([-w/2,0,0])cube([w,depth,floor_thickness]);
  for(s=[-1,1]){
   translate([s*(w/2-wall/2)-wall/2,0,0])cube([wall,depth,side_wall_height]);
   translate([s<0?-rack_width/2:w/2-.8,-wall,0])cube([ear_width+.8,wall+1,h]);
   translate([s*(w/2-wall/2),0,0])rotate([90,0,90])linear_extrude(wall,center=true)polygon([[-.35,.4],[min(depth,42),.4],[-.35,h-1]]);
  }
 }
 for(s=[-1,1],u=[0:rack_units-1],offset=[7,37.45])translate([s*(rack_width/2-ear_width/2),-wall/2,u*44.45+offset])rotate([90,0,0])cylinder(d=mount_hole,h=wall+4,center=true);
 if(vent_openings)for(x=[-w/2+15:15:w/2-15],y=[20:24:depth-12])translate([x,y,-1])linear_extrude(floor_thickness+2)offset(r=2.5)square([4,10],center=true);
}
