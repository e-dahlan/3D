// DAHLAN LAB — two independent, fully shaped text projections on a framed visual hull.
/* [Text] */
label="دحلان";
second_text="DAHLAN";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal:style=Bold","Amiri:style=Bold","Liberation Sans:style=Bold"]
/* [Dimensions] */
width=76; // [45:1:140]
depth=76; // [45:1:140]
text_height=28; // [18:1:52]
frame_width=2; // [1.5:.25:4]
thickness=5; // [4:.5:8]
assembly_clearance=.18; // [.05:.05:.4]
/* [Colors] */
base_color="#1F4F56";
sculpture_color="#EDC783";
/* [Hidden] */
export_part="all"; // ["all","base","sculpture"]
$fn=40; H=text_height; F=frame_width; D=1.25;
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
module outline_frame(w){union(){translate([0,-H/2+F/2])square([w,F],center=true);for(x=[-w/2+F/2,w/2-F/2])translate([x,0])square([F,H],center=true);}}
module profileA(){union(){outline_frame(width);d3_fit(label,font_name,H*1.1,width-2*F-3,H-2*F-3,"rtl"); // LAB_ILLUSION_A_LINKS
}}
module profileB(){union(){outline_frame(depth);d3_fit(second_text,font_name,H*1.1,depth-2*F-3,H-2*F-3,"rtl"); // LAB_ILLUSION_B_LINKS
}}
// LAB_ILLUSION_SCENE
module seat(){square([width,depth],center=true);}
module hull_art(){translate([0,0,thickness+H/2-.08])intersection(){
 rotate([90,0,0])linear_extrude(depth+1,center=true)profileA();
 rotate([90,0,90])linear_extrude(width+1,center=true)profileB();
}}
if(export_part=="all"||export_part=="base")color(base_color)difference(){linear_extrude(thickness)rr(width+8,depth+8,4);translate([0,0,thickness-D])linear_extrude(D+.05)offset(delta=assembly_clearance)seat();}
if(export_part=="all"||export_part=="sculpture")color(sculpture_color)union(){translate([0,0,thickness-D])linear_extrude(D)seat();hull_art();
intersection(){union(){
// LAB_ILLUSION_SOLID_LINKS
}translate([-width/2,-depth/2,thickness-D])cube([width,depth,H+D]);}
}
