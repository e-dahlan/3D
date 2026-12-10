// MeshMakery original geometry. Units: mm.
/* [Text] */
// Key labels (Latin letters) | رموز الأزرار (حروف إنجليزية)
label="KIMO";
/* [Dimensions] */
// Columns | الأعمدة
columns=4; // [1:1:6]
// Rows | الصفوف
rows=1; // [1:1:3]
// Switch cutout (mm) | فتحة المفتاح (مم)
switch_size=14; // [12:.1:16]
// Key spacing (mm) | تباعد الأزرار (مم)
key_pitch=20; // [18:1:25]
// Housing depth (mm) | عمق الحامل (مم)
height=9; // [6:1:14]
// Plate thickness (mm) | سماكة لوحة تثبيت المفاتيح (مم)
plate_thickness=1.5; // [1.2:.1:2.2]
// Stem cross width (mm) | عرض صليب التثبيت (مم)
stem_width=4.1; // [3.6:.1:4.6]
// Stem cross thickness (mm) | سماكة صليب التثبيت (مم)
stem_slot=1.25; // [1:.05:1.6]
// Keyring hole | حلقة الميدالية
add_hole=true;
/* [Colors] */
base_color="#306C82";
text_color="#F5CB89";
/* [Hidden] */
export_part="all"; // [all,part_1,part_2]
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}

pitch=max(key_pitch,switch_size+3);
w=columns*pitch+6;d=rows*pitch+6;
module sites(){for(y=[0:rows-1],x=[0:columns-1])translate([(x-(columns-1)/2)*pitch,(y-(rows-1)/2)*pitch])children();}
module housing(){difference(){union(){linear_extrude(height)rr(w,d,5);if(add_hole)translate([-w/2-3,0])cylinder(h=height,d=12);}
 translate([0,0,1.6])linear_extrude(height-plate_thickness-1.6)rr(w-3.2,d-3.2,3);
 sites()translate([0,0,height-plate_thickness-.1])linear_extrude(plate_thickness+.2)square([switch_size,switch_size],center=true);
 if(add_hole)translate([-w/2-3,0,-.1])cylinder(h=height+.2,d=5);
 // Open underside for switch access and wiring.
 translate([0,0,-.1])linear_extrude(1.8)rr(w-3.2,d-3.2,3);
}}
// Face-down print layout: the plate is supported by the bed, not a large bridge.
// A tapered keycap has a broad shoulder and a real female cross socket.
module cap(i){difference(){union(){linear_extrude(4,scale=1.10)rr((pitch-2)/1.10,(pitch-2)/1.10,3);translate([0,0,3.8])cylinder(h=4.2,d=7.6);}
 translate([0,0,4.7])linear_extrude(3.5)union(){square([stem_width,stem_slot],center=true);square([stem_slot,stem_width],center=true);}
 if(i<len(label))translate([0,0,-.01])linear_extrude(.65)mirror([0,1,0])text(label[i],size=7,font="Liberation Sans:style=Bold",halign="center",valign="center");
}}
if(export_part=="all"||export_part=="part_1")color(base_color)translate([0,0,height])rotate([180,0,0])housing();
if(export_part=="all"||export_part=="part_2")color(text_color)for(y=[0:rows-1],x=[0:columns-1])translate([(x-(columns-1)/2)*pitch,d+8+(y-(rows-1)/2)*pitch,0])cap(y*columns+x);
