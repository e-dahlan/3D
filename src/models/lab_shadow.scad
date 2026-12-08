// D3_NATIVE_MODEL — flat projection mask and adjustable-distance light support.
/* [Text] */
label="دحلان";
font_name="Noto Kufi Arabic:style=Bold"; // ["Noto Kufi Arabic:style=Bold","Cairo:style=Bold","Aref Ruqaa:style=Bold"]
/* [Dimensions] */
width=100; // [65:1:150]
height=58; // [42:1:85]
light_distance=70; // [40:5:110]
wall_distance=180; // [60:10:500]
mask_thickness=2.2; // [1.6:.2:3.6]
assembly_clearance=.25; // [.1:.05:.5]
/* [Details] */
shadow_style="arch"; // [arch:Arch (قوس),rectangle:Rectangle (مستطيل),moon:Moon (هلال)]
bridge_width=.85; // [.6:.1:1.6]
/* [Colors] */
stand_color="#24384B";
mask_color="#D7A84E";
/* [Hidden] */
export_part="all"; // ["all","stand","mask"]
$fn=48;
base=3; center_z=height/2+base+4; stand_w=max(38,width*.6);
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module face(){
 if(shadow_style=="arch")union(){translate([0,-height*.15])rr(width,height*.7,3);translate([0,height*.04])scale([1,height/width*.92])circle(d=width);}
 else if(shadow_style=="moon")rr(width,height,7);
 else rr(width,height,3);
}
module openings(){
 translate([0,-height*.035])d3_fit(label,font_name,height*.58,width*.78,height*.41,"rtl");
 if(shadow_style=="moon")translate([0,height*.31])difference(){circle(d=height*.22);translate([height*.045,height*.03])circle(d=height*.19);}
}
module tabs(){for(x=[-stand_w*.31,stand_w*.31])translate([x-5,-height/2-4])square([10,5]);}
module mask2d(){union(){difference(){face();openings();}tabs(); // LAB_STENCIL_BRIDGES
}}
module support(){
 union(){
  translate([0,-light_distance/2,0])linear_extrude(base)rr(stand_w+6,light_distance+25,4);
  for(x=[-stand_w*.31,stand_w*.31])translate([x-7,-7,base-.02])difference(){cube([14,12,9]);translate([-.1,7-mask_thickness-assembly_clearance,.02])cube([14.2,mask_thickness+2*assembly_clearance,9.2]);}
  translate([0,-light_distance,base-.1])linear_extrude(center_z-base-8)rr(19,17,3);
  translate([0,-light_distance,center_z-9])rotate([90,0,0])linear_extrude(16,center=true)difference(){rr(25,18,3);translate([0,8])circle(d=17);}
 }
}
// LAB_SHADOW_SCENE
if(export_part=="all"||export_part=="stand")color(stand_color)support();
if(export_part=="all"||export_part=="mask")color(mask_color)translate([0,0,center_z])rotate([90,0,0])linear_extrude(mask_thickness)mask2d();
