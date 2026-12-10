// MeshMakery original geometry. Units: mm.
/* [Text] */
label="MeshMakery";
// Font | الخط
font_name="Cairo:style=Bold"; // [Cairo:style=Bold, Amiri:style=Bold, Liberation Sans:style=Bold, Lobster:style=Regular]
qr_text="https://meshmakery.com";
/* [Dimensions] */
width=112; // [80:1:160]
depth=58; // [45:1:85]
height=8; // [6:1:15]
// NFC disk diameter (mm) | قطر شريحة NFC (مم)
tag_diameter=25; // [15:1:35]
// NFC recess depth (mm) | عمق التجويف (مم)
tag_depth=1; // [.5:.1:3]
// Number of NFC disks | عدد الشرائح
columns=3; // [1:1:4]
// Card clearance (mm) | خلوص البطاقة (مم)
clearance=.25; // [.1:.05:.6]
/* [Colors] */
base_color="#F6F0DF";
text_color="#20252F";
/* [Hidden] */
export_part="all"; // [all,part_1,part_2]
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}
/* FF_TEXT_BEGIN */
module ff_fit_label(value,family,size,max_w,max_h,direction="ltr"){text(value,font=family,size=min(size,max_h*.8,max_w/max(1,len(value))),halign="center",valign="center",direction=direction);}
/* FF_TEXT_END */

/* D3_QR_BEGIN */
qr_matrix=[[1,0,1],[0,1,0],[1,0,1]];
/* D3_QR_END */
// Recess dimensions are actual user measurements, never silently reduced.
actual_w=max(width,columns*(tag_diameter+4)+8);
actual_d=max(depth,tag_diameter+30);
card_w=actual_w-8;card_h=51;card_t=2.4;tag=tag_diameter;
module base(){difference(){linear_extrude(height)rr(actual_w,actual_d,5);translate([0,actual_d/2-9,height-4])linear_extrude(4.1)square([card_w+clearance,card_t+clearance],center=true);
for(i=[0:columns-1])translate([(i-(columns-1)/2)*(actual_w-8)/columns,-actual_d*.20,height-tag_depth])cylinder(d=tag+.4,h=tag_depth+.1);}}
module card(){translate([0,actual_d/2+card_h/2+6,0])linear_extrude(card_t)rr(card_w,card_h,4);}
// Unite corner-touching QR modules with a tiny real overlap, as in qr_sign.
// The quiet zone stays clear; one dark module gains at most 0.07 mm.
n=len(qr_matrix);
tile=min(44,card_w*.44)/(n+8);
module qr_art(){translate([-card_w*.25,1])offset(r=min(.035,tile*.04),$fn=12)
 for(y=[0:n-1],x=[0:n-1])if(qr_matrix[y][x])translate([(x-(n-1)/2)*tile,((n-1)/2-y)*tile])square([tile,tile],center=true);}
module art(){translate([0,actual_d/2+card_h/2+6,card_t-(export_part=="all"?.04:0)])linear_extrude(.65+(export_part=="all"?.04:0))union(){
 translate([card_w*.24,1])ff_fit_label(label,font_name,25,card_w*.43,18,direction="rtl" /* AUTO_DIRECTION */);
 qr_art();
}}
if(export_part=="all"||export_part=="part_1")color(base_color){base();card();}
if(export_part=="all"||export_part=="part_2")color(text_color)art();
