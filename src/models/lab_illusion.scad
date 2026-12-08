// DAHLAN LAB — Latin letter cells and native whole-word Arabic dual projections.
/* [Text] */
label="DUAL";
second_text="NAME";
font_name="Noto Sans Mono:style=Black"; // ["Noto Sans Mono:style=Black","Liberation Sans:style=Bold","Montserrat:style=Bold","Barlow Condensed:style=Bold"]
arabic_layout="compact"; // ["compact":Compact (مرتب),"faithful":Original lettering (شكل الخط الأصلي)]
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
/* D3_LAB_DATA_BEGIN */
illusion_pairs=[["D","N"],["U","A"],["A","M"],["L","E"]];
illusion_words=["DUAL","NAME"];
illusion_continuous=false;
/* D3_LAB_DATA_END */
$fn=32;
function arabic(s)=len([for(c=s)if(ord(c)>=1536&&ord(c)<=1791||ord(c)>=64336&&ord(c)<=65279)1])>0;
function face(s)=arabic(s)?arabic_font:font_name;
function measure(s)=textmetrics(s,size=font_size,font=face(s),direction=arabic(s)?"rtl":"ltr",halign="center",valign="bottom");
function size_x(s)=max(.3,measure(s).size.x);
function size_y(s)=max(.3,measure(s).size.y);
H=font_size*.77;
n=len(illusion_pairs);
widths=[for(i=[0:n-1])max(size_x(illusion_pairs[i][0]),size_x(illusion_pairs[i][1]))];
function pitch(i)=auto_spacing?max(letter_spacing,(widths[i]+.9)*sqrt(2)):max(letter_spacing,2);
function start(i)=i<=0?0:start(i-1)+pitch(i-1);
total=start(n);
function center(i)=start(i)+pitch(i)/2-total/2;
function projected_width(i)=min(widths[i],pitch(i)/sqrt(2)*.91);
// Preserve the original proportions and complete shaping, including baseline,
// contextual forms, natural spaces and dots, rather than scaling each cluster.
function whole_width(j)=size_x(illusion_words[j])*H/size_y(illusion_words[j]);
whole_span=(whole_width(0)+whole_width(1))/sqrt(2);
continuous_band=max(whole_width(0),whole_width(1)); // LAB_ILLUSION_BAND
compact_rows=[]; // LAB_ILLUSION_ROWS
compact_width=0; // LAB_ILLUSION_WIDTH
compact_depth=0; // LAB_ILLUSION_DEPTH
compact_y=0; // LAB_ILLUSION_Y
compact_height_scale=1; // LAB_ILLUSION_HEIGHT_SCALE
compact_round=.055; // LAB_ILLUSION_ROUND
function compact_mode()=illusion_continuous&&len(compact_rows)>0;
module whole_raw(j){
 s=illusion_words[j];m=measure(s);
 scale(H/size_y(s))translate([-m.position.x-m.size.x/2,-m.position.y])
 text(s,size=font_size,font=face(s),direction=arabic(s)?"rtl":"ltr",halign="center",valign="bottom");
}
module whole_profile(j){
 whole_raw(j);
 // LAB_ILLUSION_WHOLE_LINKS
}
module whole_projection(j){
 k=1/sqrt(2);sign=j==0?-1:1;
 multmatrix([[k,0,-k*sign,0],[k*sign,0,k,0],[0,1,0,0],[0,0,0,1]])
 linear_extrude(2*(whole_span+2),center=true,convexity=10)whole_profile(j);
}
module group_profile(i,j){
 s=compact_rows[i][2+j];
 scale([s[4],s[5]])translate([-s[2],-s[3]])intersection(){
  whole_raw(j);translate([s[0],-H])square([s[1]-s[0],3*H]);
 }
 // LAB_ILLUSION_GROUP_LINKS
}
module group_projection(i,j){
 k=1/sqrt(2);sign=j==0?-1:1;
 multmatrix([[k,0,-k*sign,0],[k*sign,0,k,0],[0,1,0,0],[0,0,0,1]])
 linear_extrude(2*(whole_span+2),center=true,convexity=10)group_profile(i,j);
}
module grouped_letters(){
 for(i=[0:len(compact_rows)-1])let(row=compact_rows[i])
  translate([row[0],0,0])intersection(){
   group_projection(i,0);group_projection(i,1);
   multmatrix([[1/sqrt(2),1/sqrt(2),0,0],[-1/sqrt(2),1/sqrt(2),0,0],[0,0,1,0],[0,0,0,1]])
    translate([0,0,-.05])linear_extrude(row[1]+.1)offset(r=compact_round)offset(delta=-compact_round)union()
     for(c=row[4])translate([c[0],c[2]])square([c[1]-c[0],c[3]-c[2]]);
  }
}
module whole_letters(){
 intersection(){
  whole_projection(0);whole_projection(1);
  translate([-whole_span/2-1,-continuous_band/sqrt(2),-.05])
   cube([whole_span+2,continuous_band*sqrt(2),H+.1]);
 }
}
module normalized(s,i){
 m=measure(s);xscale=min(1,projected_width(i)/size_x(s));
 scale([xscale,H/size_y(s)])translate([-m.position.x-m.size.x/2,-m.position.y])text(s,size=font_size,font=face(s),direction=arabic(s)?"rtl":"ltr",halign="center",valign="bottom");
}
module profileA(i){normalized(illusion_pairs[i][0],i);
 // LAB_ROW_A_LINKS
}
module profileB(i){normalized(illusion_pairs[i][1],i);
 // LAB_ROW_B_LINKS
}
// Orthographic projection onto one of two diagonals: the same stacked volume
// obeys both silhouette constraints, but each viewing direction reveals a
// different glyph. Cells do not share an intersecting full-word lattice.
module projected_solid(i,j){
 k=1/sqrt(2);sign=j==0?-1:1;
 multmatrix([[k,0,-k*sign,0],[k*sign,0,k,0],[0,1,0,0],[0,0,0,1]])
 linear_extrude(pitch(i)*2,center=true,convexity=10)if(j==0)profileA(i);else profileB(i);
}
shear=1/tan(tilt_angle);
rail_depth=(illusion_continuous?continuous_band*sqrt(2):max([for(i=[0:n-1])projected_width(i)*sqrt(2)]))+2*frame_width+H*shear;
rail_width=(illusion_continuous?whole_span:total)+2*frame_width;
module rail2(){
 if(compact_mode())translate([0,compact_y+H*shear/2])offset(r=min(2,max(.35,frame_width)))square([max(1,compact_width+2*frame_width-2*min(2,max(.35,frame_width))),max(1,compact_depth+2*frame_width+H*shear-2*min(2,max(.35,frame_width)))],center=true);
 else if(illusion_continuous)offset(r=max(.8,frame_width))hull()projection(cut=false)
   multmatrix([[1,0,0,0],[0,1,shear,0],[0,0,1,0],[0,0,0,1]])whole_letters();
 else translate([0,H*shear/2])offset(r=min(2,max(.35,frame_width)))square([max(1,rail_width-2*min(2,max(.35,frame_width))),max(1,rail_depth-2*min(2,max(.35,frame_width)))],center=true);
}
module plate(){linear_extrude(thickness)rail2();}
module letters(){translate([0,0,thickness+(compact_mode()?.29:.44)])multmatrix([[1,0,0,0],[0,1,shear,0],[0,0,1,0],[0,0,0,1]]){
 if(compact_mode())scale([1,1,compact_height_scale])grouped_letters();
 else if(illusion_continuous)whole_letters();
 else for(i=[0:n-1])translate([center(i),0,0])intersection(){projected_solid(i,0);projected_solid(i,1);}
}}
module art_floor(){translate([0,0,thickness])linear_extrude(.48)offset(delta=-min(.6,frame_width*.3))rail2();}
module assembly(){union(){art_floor();letters();
 // LAB_ILLUSION_SOLID_LINKS
 // LAB_ILLUSION_REPAIR
}}
// LAB_ILLUSION_ROW_SCENE
if(export_part=="base")plate();
else if(export_part=="sculpture")difference(){assembly();translate([-10000,-10000,-10000+thickness])cube([20000,20000,10000]);}
else union(){plate();assembly();}
