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

// Preserve the requested actual tool diameters; expand the footprint rather
// than silently shrinking the recesses. The bed-fit checker uses the real mesh.
cw=cup_diameter;tw=tamper_diameter;
actual_w=max(width,cw+tw+24);
actual_d=max(depth,cw+16,tw+38);
module body(){difference(){linear_extrude(height)rr(actual_w,actual_d,9);translate([-actual_w/2+cw/2+8,0,height-min(recess_depth,height-2)])cylinder(d=cw,h=height);
translate([actual_w/2-tw/2-8,actual_d/2-tw/2-8,height-min(recess_depth,height-2)])cylinder(d=tw,h=height);
translate([actual_w/2-tw/2-8,-actual_d/2+10,height-3])linear_extrude(3.1)rr(min(tw+5,actual_w*.40),12,4);
}}
body();
if(catch_tray)translate([0,actual_d/2+26,0])difference(){linear_extrude(7)rr(actual_w,45,6);translate([0,0,2])linear_extrude(5.2)rr(actual_w-5,40,4);}
