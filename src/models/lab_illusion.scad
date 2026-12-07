// DAHLAN LAB — orthogonal full-word lattice sculpture.
/* [Text] */
label="NOVA";
second_text="MUSE";
font_name="Liberation Sans:style=Bold"; // ["Liberation Sans:style=Bold","Montserrat:style=Bold","Barlow Condensed:style=Bold","Cairo:style=Bold"]
arabic_font="Cairo:style=Bold"; // ["Cairo:style=Bold","Noto Kufi Arabic:style=Bold","Amiri:style=Bold"]
/* [Dimensions] */
font_size=12; // [3:1:40]
letter_spacing=12; // [2:1:45]
auto_spacing=true;
connect_arabic_dots=true;
thickness=2; // [.8:.2:5]
frame_width=2; // [0:.5:10]
/* [Details] */
tilt_angle=90; // [55:1:90]
/* [Colors] */
base_color="#324759";
sculpture_color="#E9A957";
/* [Hidden] */
export_part="all"; // ["all","base","sculpture"]
$fn=40;
function arabic(s)=len([for(c=s)if(ord(c)>=1536&&ord(c)<=1791||ord(c)>=64336&&ord(c)<=65279)1])>0;
function f(s)=arabic(s)?arabic_font:font_name;
function txt(j)=j==0?(label==""?"?":label):(second_text==""?"?":second_text);
spacing=max(.45,min(2,auto_spacing?letter_spacing/12:letter_spacing/font_size));
function metrics(j)=textmetrics(txt(j),size=font_size,font=f(txt(j)),direction=arabic(txt(j))?"rtl":"ltr",halign="center",valign="bottom",spacing=spacing);
function width(j)=max(1,metrics(j).size.x);
function height(j)=max(.1,metrics(j).size.y);
H=max(height(0),height(1));
module cross_profile(j){m=metrics(j);translate([-m.position.x-width(j)/2,-m.position.y*H/height(j)])scale([1,H/height(j)])text(txt(j),size=font_size,font=f(txt(j)),direction=arabic(txt(j))?"rtl":"ltr",halign="center",valign="bottom",spacing=spacing);
// LAB_CROSS_PROFILE_LINKS
}
module cross_lattice(){intersection(){rotate([90,0,0])linear_extrude(width(1)+4,center=true)cross_profile(0);rotate([90,0,90])linear_extrude(width(0)+4,center=true)cross_profile(1);}}
shear=1/tan(tilt_angle);
module art3(){translate([0,0,thickness-.03])multmatrix([[1,0,shear,0],[0,1,shear,0],[0,0,1,0],[0,0,0,1]])cross_lattice();}
module plinth(){translate([H*shear/2,H*shear/2,0])linear_extrude(thickness)offset(r=max(.5,min(frame_width+1,3)))square([width(0)+H*shear+max(.2,frame_width),width(1)+H*shear+max(.2,frame_width)],center=true);}
module art_floor(){rotate([0,0,-45])translate([H*shear/2,H*shear/2,thickness-.025])linear_extrude(.58)offset(r=.6)square([width(0)+H*shear+.1,width(1)+H*shear+.1],center=true);}
module connected_lattice(){union(){rotate([0,0,-45])art3();art_floor();
 // LAB_CROSS_SOLID_LINKS
}}
// LAB_CROSS_SCENE
if(export_part=="base")rotate([0,0,-45])plinth();
else if(export_part=="sculpture")difference(){connected_lattice();translate([-10000,-10000,-20000+thickness])cube([20000,20000,20000]);}
else union(){rotate([0,0,-45])plinth();connected_lattice();}
