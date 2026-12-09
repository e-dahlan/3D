// MeshMakery Originals · silica · millimeters
/* [Dimensions] */
outer_diameter=52; // [30:1:90]
height=72; // [25:1:140]
wall=2.4; // [1.6:.2:4]
vent_diameter=1.8; // [1:.2:3]
clearance=.45; // [.2:.05:.8]
/* [Details] */
vent_rows=7; // [2:1:12]
vent_count=22; // [10:2:34]
/* [Colors] */
base_color="#d1a14a";
text_color="#46586e";
/* [Hidden] */
$fn=80;
export_part="all"; // ["all","part_1","part_2"]
r=outer_diameter/2;
module body(){difference(){
 cylinder(r=r,h=height);
 translate([0,0,wall])cylinder(r=r-wall,h=height+2);
 for(j=[0:vent_rows-1],i=[0:vent_count-1])rotate([0,0,i*360/vent_count+(j%2)*180/vent_count])translate([r-wall/2,0,5+(height-11)*(j+.5)/vent_rows])rotate([0,90,0])cylinder(d=min(vent_diameter,outer_diameter*3.14/vent_count*.5,(height-11)/vent_rows*.55),h=wall*3,center=true,$fn=20);
}}
module lid(){translate([outer_diameter+8,0,0])difference(){
 union(){cylinder(r=r,h=wall);translate([0,0,wall-.04])difference(){cylinder(r=r-wall-clearance/2,h=4);cylinder(r=r-2*wall-clearance/2,h=4.1);}}
 for(i=[0:7])rotate([0,0,i*45])translate([r*.55,0,-.1])cylinder(d=min(vent_diameter,2),h=wall+.2,$fn=20);
}}
if(export_part=="all"||export_part=="part_1")color(base_color)body();
if(export_part=="all"||export_part=="part_2")color(text_color)lid();
