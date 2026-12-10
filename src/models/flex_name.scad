// MeshMakery original geometry. Units: mm.
/* [Text] */
// Individual letters (Arabic or English) | حروف منفصلة عربية أو إنجليزية
label="KIMO";
// Letter font | خط الحروف
font_name="Cairo:style=Bold"; // [Cairo:style=Bold, Liberation Sans:style=Bold, Amiri:style=Bold]
/* [Dimensions] */
width=24; // [18:1:35]
height=20; // [15:1:30]
thickness=6; // [4:.5:8]
// Pin diameter (mm) | قطر الدبوس (مم)
pin_diameter=3; // [2:.2:4]
clearance=.25; // [.1:.05:.6]
/* [Colors] */
base_color="#306C82";
text_color="#F5CB89";
/* [Hidden] */
export_part="all"; // [all,part_1,part_2]
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}

n=min(8,max(1,len(label)));lug=pin_diameter/2+2;half=thickness/2;pitch=width+2*lug+5;
module tile(i){difference(){union(){linear_extrude(thickness)rr(width,height,min(width,height)*.32);
 translate([-width/2-lug+.8,0,0])linear_extrude(half-clearance/2)hull(){circle(r=lug);translate([lug,0])circle(r=lug);}
 translate([width/2+lug-.8,0,half+clearance/2])linear_extrude(half-clearance/2)hull(){circle(r=lug);translate([-lug,0])circle(r=lug);}}
 for(x=[-width/2-lug+.8,width/2+lug-.8])translate([x,0,-.1])cylinder(h=thickness+.2,d=pin_diameter+clearance);
 if(i<len(label))translate([0,0,thickness-.9])linear_extrude(1)text(label[i],font=font_name,size=min(width,height)*.66,halign="center",valign="center");}}
module pin(){cylinder(h=1.4,d=pin_diameter+2);translate([0,0,1.3])cylinder(h=thickness+.3,d=pin_diameter);}
if(export_part=="all"||export_part=="part_1")color(base_color)for(i=[0:n-1])translate([(i%4)*pitch,floor(i/4)*(height+7),0])tile(i);
if(export_part=="all"||export_part=="part_2")color(text_color)for(i=[0:n])translate([i*7,-height-4,0])pin();
