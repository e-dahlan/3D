// MeshMakery Originals · battery · millimeters
/* [Dimensions] */
battery_type="AA"; // ["AA","AAA","18650","21700","custom"]
custom_diameter=15; // [6:.5:30]
columns=6; // [2:1:10]
rows=3; // [1:1:6]
height=26; // [12:1:55]
clearance=.65; // [.3:.05:1.2]
wall=2; // [1.6:.2:3.2]
/* [Colors] */
base_color="#374e6b";
/* [Hidden] */
$fn=40;
dia=(battery_type=="AA"?14.5:battery_type=="AAA"?10.5:battery_type=="18650"?18.5:battery_type=="21700"?21.5:custom_diameter)+clearance;
pitch=dia+wall;w=columns*pitch+wall;d=rows*pitch+wall;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

color(base_color)difference(){
 linear_extrude(height)rr(w,d,3);
 for(i=[0:columns-1],j=[0:rows-1])translate([(i-(columns-1)/2)*pitch,(j-(rows-1)/2)*pitch,2.2])union(){
 cylinder(d=dia,h=height);
 translate([0,0,height-4.2])cylinder(d1=dia,d2=dia+.9,h=2.1);
 }
}
