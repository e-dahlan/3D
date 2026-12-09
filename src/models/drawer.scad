// MeshMakery Originals · drawer · millimeters
/* [Dimensions] */
inner_width=156; // [40:2:230]
inner_depth=115; // [40:5:230]
height=40; // [15:1:85]
wall=2; // [1.2:.2:4]
floor_thickness=2.4; // [1.2:.2:5]
/* [Details] */
columns=4; // [1:1:8]
rows=3; // [1:1:8]
divider_height=27; // [8:1:70]
corner_radius=3; // [1:1:6]
/* [Colors] */
base_color="#75919d";
/* [Hidden] */
$fn=36;
w=inner_width+2*wall;d=inner_depth+2*wall;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

color(base_color)union(){
 tray(w,d,height,wall,floor_thickness,corner_radius+wall);
 if(columns>1)for(i=[1:columns-1])translate([-inner_width/2+i*inner_width/columns-wall/2,-inner_depth/2-wall*.2,floor_thickness-.05])cube([wall,inner_depth+wall*.4,min(divider_height,height-floor_thickness)]);
 if(rows>1)for(j=[1:rows-1])translate([-inner_width/2-wall*.2,-inner_depth/2+j*inner_depth/rows-wall/2,floor_thickness-.05])cube([inner_width+wall*.4,wall,min(divider_height,height-floor_thickness)]);
}
