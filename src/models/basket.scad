// MeshMakery Originals · basket · millimeters
/* [Dimensions] */
inner_width=120; // [50:5:200]
inner_depth=82; // [40:2:180]
inner_height=75; // [35:5:150]
wall=2.4; // [1.6:.2:4]
floor_thickness=3; // [2:.2:6]
/* [Details] */
columns=2; // [1:1:4]
rows=2; // [1:1:4]
include_handle=true;
handle_width=20; // [10:2:32]
handle_rise=35; // [20:1:60]
vent_openings=true;
corner_radius=3; // [1.5:1.5:6]
/* [Colors] */
base_color="#426d75";
/* [Hidden] */
$fn=40;
w=inner_width+2*wall;d=inner_depth+2*wall;h=inner_height+floor_thickness;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module body(){
 difference(){
   tray(w,d,h,wall,floor_thickness,corner_radius+wall);
   if(vent_openings) for(s=[-1,1],x=[-inner_width/2+12:18:inner_width/2-10],z=[floor_thickness+12:18:h-13])
      translate([x,s*d/2,z])rotate([90,0,0])linear_extrude(2*wall+1,center=true)rr(10,8,2.5);
 }
 if(columns>1)for(i=[1:columns-1])translate([-inner_width/2+inner_width*i/columns-wall/2,-inner_depth/2-wall*.2,floor_thickness-.05])cube([wall,inner_depth+wall*.4,inner_height]);
 if(rows>1)for(j=[1:rows-1])translate([-inner_width/2-wall*.2,-inner_depth/2+inner_depth*j/rows-wall/2,floor_thickness-.05])cube([inner_width+wall*.4,wall,inner_height]);
 if(include_handle) {
   // Broad, radiused supports extend down into both opposite sidewalls.
   for(s=[-1,1])hull(){
      translate([0,s*(d/2-wall/2),h-14])cube([handle_width,wall+1,14],center=true);
      translate([0,s*(d/2-6),h+handle_rise-4])cube([handle_width,6,8],center=true);
   }
   translate([0,0,h+handle_rise-4])linear_extrude(8)rr(handle_width,d-5,3);
 }
}
color(base_color)body();
