// DAHLAN LAB — original radial-letter sculpture; conceptual inspiration: Sweeping Name Plate VZX (MC Geisler, CC BY 4.0).
/* [Text] */
label="دحلان";
caption="";
third_text="";
underside_text="";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal:style=Bold","Aref Ruqaa:style=Bold","Amiri:style=Bold","Liberation Sans:style=Bold"]
/* [Dimensions] */
width=98; // [65:1:190]
text_height=35; // [18:1:45]
sweep_radius=37; // [28:1:60]
sweep_angle=57; // [32:1:82]
thickness=4; // [3:.5:8]
assembly_clearance=.16; // [.05:.05:.35]
/* [Details] */
sweep_style="arc"; // [arc:Curved sweep (قوس),fan:Wide fan (مروحة)]
sweep_icon="none"; // [none:None (بدون),heart:Heart (قلب),star:Star (نجمة)]
/* [Colors] */
base_color="#283B50";
caps_color="#F2BB68";
/* [Hidden] */
export_part="all"; // ["all","body","caps"]
$fn=64; R=max(sweep_radius,text_height*.65+6); H=text_height; A=sweep_angle; capAngle=3; pegAngle=2.4;
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
I=sweep_icon=="none"?0:H*.65; 
module glyph_lines(){translate([-I/2,0]){
 if(third_text!=""){translate([0,H*.33])d3_fit(label,font_name,H*.46,width-12-I,H*.29,"rtl");d3_fit(caption,font_name,H*.46,width-12-I,H*.29,"rtl");translate([0,-H*.33])d3_fit(third_text,font_name,H*.46,width-12-I,H*.29,"rtl");}
 else if(caption=="")d3_fit(label,font_name,H*1.35,width-12-I,H,"rtl");else {translate([0,H*.19])d3_fit(label,font_name,H,width-12-I,H*.56,"rtl");translate([0,-H*.34])d3_fit(caption,font_name,H*.47,width-18-I,H*.25,"rtl");}
}}
module emblem(){translate([width/2-7-I/2,0])scale(I/17)if(sweep_icon=="heart"){union(){translate([-3,2])circle(r=5);translate([3,2])circle(r=5);polygon([[-7,2],[7,2],[0,-8]]);}}else polygon([for(i=[0:9])let(r=i%2?3.6:8)[r*cos(90+i*36),r*sin(90+i*36)]]);}
module face2d(){union(){glyph_lines();if(I>0)emblem();}}
mid=((R-H/2)*cos(A)+R+H/2)/2;
foot=R+H/2-(R-H/2)*cos(A)+12;
module sweep_segment(start,a){translate([0,-mid,thickness-.12])multmatrix([[0,0,1,0],[1,0,0,0],[0,1,0,0],[0,0,0,1]])rotate([0,0,start])rotate_extrude(angle=a,$fn=96)translate([R,0])mirror([0,1])rotate(-90)children();}
module pedestal(){linear_extrude(thickness)if(sweep_style=="fan")hull(){translate([0,foot*.22])rr(width,foot*.56,5);translate([0,-foot*.24])rr(width*.76,foot*.5,5);}else rr(width,foot,5);}
if(export_part=="all"||export_part=="body")color(base_color)difference(){union(){pedestal();sweep_segment(0,A-capAngle)face2d();}sweep_segment(A-capAngle-pegAngle,pegAngle+.025)offset(delta=assembly_clearance)offset(delta=-.38)face2d();if(underside_text!="")translate([0,0,-.05])mirror([1,0,0])linear_extrude(.75)d3_fit(underside_text,font_name,9,width*.82,foot*.5,"rtl");}
if(export_part=="all"||export_part=="caps")color(caps_color)union(){sweep_segment(A-capAngle,A-(A-capAngle))face2d();sweep_segment(A-capAngle-pegAngle,pegAngle+.025)offset(delta=-.38)face2d();}
