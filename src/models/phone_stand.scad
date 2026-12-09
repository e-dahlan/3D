// MeshMakery Originals · phone_stand · millimeters
/* [Dimensions] */
width=78; // [55:1:110]
device_thickness=13; // [7:1:26]
height=86; // [55:1:130]
base_depth=85; // [60:1:140]
tilt=65; // [50:1:78]
wall=4; // [3:.5:7]
/* [Details] */
charging_slot=16; // [10:1:28]
/* [Colors] */
base_color="#456c83";
/* [Hidden] */
$fn=40;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

seat=-base_depth/2+device_thickness+2*wall+3;
module body(){
 linear_extrude(wall)rr(width,base_depth,5);
 translate([0,seat,wall-.1])rotate([tilt,0,0])translate([0,height/2,0])linear_extrude(wall)rr(width,height,5);
 translate([0,seat-device_thickness/2,wall-.1])linear_extrude(wall)rr(width,device_thickness+wall*2,3);
 translate([-width/2,-base_depth/2+2,wall-.1])cube([width,wall,12]);
 for(s=[-1,1])translate([s*(width/2-13),seat,wall-.1])rotate([90,0,90])linear_extrude(wall,center=true)polygon([[0,0],[max(8,base_depth/2-seat-3),0],[height*cos(tilt)*.72,height*sin(tilt)*.72]]);
}
color(base_color)difference(){body();translate([0,-base_depth/2+device_thickness/2+3,wall+4])cube([charging_slot,device_thickness+wall*2+5,20],center=true);}
