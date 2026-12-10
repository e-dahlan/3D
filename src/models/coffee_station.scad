// MeshMakery original geometry. Units: mm.
/* [Text] */
// Cup recess diameter (mm) | قطر تجويف الكوب (مم)
cup_diameter=74; // [45:1:100]
// Tamper recess diameter (mm) | قطر أداة الكبس (مم)
tamper_diameter=58; // [40:1:68]
/* [Dimensions] */
width=184; // [140:1:210]
depth=114; // [85:1:160]
height=12; // [8:1:25]
// Cup recess depth (mm) | عمق التجويف (مم)
recess_depth=5; // [2:1:8]
// Removable catch tray | صينية منفصلة
catch_tray=true;
/* [Colors] */
base_color="#3D6D64";
/* [Hidden] */
$fn=64;
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}

cw=min(cup_diameter,width*.48-8,depth-18);tw=min(tamper_diameter,width*.42-8,depth*.56);
module body(){difference(){linear_extrude(height)rr(width,depth,9);translate([-width*.24,0,height-min(recess_depth,height-2)])cylinder(d=cw,h=height);
translate([width*.25,depth*.15,height-min(recess_depth,height-2)])cylinder(d=tw,h=height);
translate([width*.25,-depth*.28,height-3])linear_extrude(3.1)rr(width*.40,depth*.23,4);
}}
body();
if(catch_tray)translate([0,depth/2+26,0])difference(){linear_extrude(7)rr(width,45,6);translate([0,0,2])linear_extrude(5.2)rr(width-5,40,4);}
