// DAHLAN LAB — adapted from the supplied text-art.scad (author/license not stated).
// Original diagonal-view intersection, perspective, tilt and straight base.
/* [Text] */
label="JESSE";
second_text="MILAN";
font_name="Noto Sans Mono:style=Black"; // ["Noto Sans Mono:style=Black","Liberation Sans:style=Bold","Cairo:style=Bold"]
arabic_font="Cairo:style=Bold"; // ["Cairo:style=Bold","Noto Kufi Arabic:style=Bold","Amiri:style=Bold"]
/* [Dimensions] */
font_size=7; // [3:1:40]
letter_spacing=7; // [2:1:45]
auto_spacing=true;
connect_arabic_dots=true;
thickness=1; // [.8:.2:5]
frame_width=1; // [0:.5:10]
/* [Details] */
tilt_angle=90; // [35:1:90]
view_distance=300; // [0:25:1000]
/* [Colors] */
base_color="#303D51";
sculpture_color="#E8BA76";
/* [Hidden] */
export_part="all"; // ["all","base","sculpture"]
/* D3_LAB_DATA_BEGIN */ illusion_pairs=[["J","M"],["E","I"],["S","L"],["S","A"],["E","N"]]; /* D3_LAB_DATA_END */
function is_ar(s)=len([for(c=s) if(ord(c)>=1536 && ord(c)<=1791 || ord(c)>=64336 && ord(c)<=65279) 1])>0;
function view_angle(phi,x)=(view_distance>0?atan2(view_distance*sin(phi),view_distance*cos(phi)-x):phi)+90;
function chosen(s)=is_ar(s)?arabic_font:font_name;
function ink_height(s)=s==""?0:textmetrics(s,size=font_size,font=chosen(s),direction=is_ar(s)?"rtl":"ltr").size.y;
function ink_width(s)=s==""?0:textmetrics(s,size=font_size,font=chosen(s),direction=is_ar(s)?"rtl":"ltr").size.x;
N=len(illusion_pairs);
arabic_row=len([for(pair=illusion_pairs) for(s=pair) if(is_ar(s)) 1])>0;
spacing=auto_spacing?max(letter_spacing,font_size):letter_spacing;
function pair_width(i)=max(ink_width(illusion_pairs[i][0]),ink_width(illusion_pairs[i][1]));
function slot(i)=arabic_row&&auto_spacing?max(font_size*.55,pair_width(i)*sqrt(2)+font_size*.14):spacing;
function center_x(i)=i<=0?0:center_x(i-1)+(slot(i-1)+slot(i))/2;
row_width=center_x(N-1)+(slot(0)+slot(N-1))/2;
left=-slot(0)/2;
depth=arabic_row&&auto_spacing?max([for(i=[0:N-1])slot(i)]):spacing;
margin=frame_width;
function stretch(s,i)=arabic_row&&auto_spacing?min(1.55,pair_width(i)/max(.1,ink_width(s))):1;
function v_stretch(s,i)=arabic_row?max(ink_height(illusion_pairs[i][0]),ink_height(illusion_pairs[i][1]))/max(.1,ink_height(s)):1;
module art_profile(i,j){
 ltr=illusion_pairs[i][j];
 scale([stretch(ltr,i),v_stretch(ltr,i)])text(ltr,size=font_size,font=chosen(ltr),direction=is_ar(ltr)?"rtl":"ltr",valign="center",halign="center",$fn=36,spacing=1);
 // LAB_ARABIC_PROFILE_LINKS
}
module letter(i,j,angle,extent=font_size*3){
 rotate(angle) linear_extrude(extent,center=true,convexity=20) art_profile(i,j);
}
module sculpture_raw(){
 translate([0,0,thickness/2+font_size/2])
 for(i=[0:N-1]){
  x=center_x(i)-(left+row_width/2);
  a=illusion_pairs[i][0];b=illusion_pairs[i][1];ext=max(font_size*3,pair_width(i)*1.12);
  translate([center_x(i),0,0])intersection(){
   letter(i,0,[tilt_angle,0,view_angle(-135,x)],ext);
   letter(i,1,[tilt_angle,0,view_angle(-45,x)],ext);
  }
 }
}
module plate(){translate([left-margin,-depth/2,0])cube([row_width+2*margin,depth,thickness]);}
module trimmed_art(){difference(){sculpture_raw();translate([left-font_size*4,-depth-font_size*4,-font_size*10])cube([row_width+font_size*8,depth*2+font_size*8,font_size*10]);}}
module full_art(){union(){plate();trimmed_art();}}
// LAB_ILLUSION_ARABIC_SCENE
if(export_part=="all") full_art();
else if(export_part=="base") plate();
else if(export_part=="sculpture") difference(){trimmed_art();plate();}
