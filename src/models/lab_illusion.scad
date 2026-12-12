// D3_NATIVE_MODEL — English dual-view letter cells.
// D3_CLEAN_COLLAPSED_FACES
/* [Text] */
label="DUAL";
second_text="NAME";
font_name="Noto Sans Mono:style=Black"; // ["Noto Sans Mono:style=Black","Liberation Sans:style=Bold","Montserrat:style=Bold","Barlow Condensed:style=Bold"]
/* [Symbols] */
// Balance mode | موازنة الاسمين
illusion_balance="off"; // [off:Off (إيقاف),manual:Manual (يدوي),auto:Auto (تلقائي)]
illusion_balance_symbol="heart"; // [heart:Heart (قلب),star:Star (نجمة),smile:Smile (ابتسامة),crown:Crown (تاج),sparkle:Sparkle (بريق),butterfly:Butterfly (فراشة),moon:Crescent (هلال),flower:Flower (وردة),bolt:Lightning (برق),music:Music note (نوتة موسيقية)]
illusion_balance_max=3; // [1:1:3]
illusion_balance_side="end"; // [start:Start (البداية),end:End (النهاية),both:Both (الطرفان)]
illusion_decor_1_type="none"; // [none:None (بدون),heart:Heart (قلب),star:Star (نجمة),smile:Smile (ابتسامة),crown:Crown (تاج),sparkle:Sparkle (بريق),butterfly:Butterfly (فراشة),moon:Crescent (هلال),flower:Flower (وردة),bolt:Lightning (برق),music:Music note (نوتة موسيقية)]
illusion_decor_1_side="right"; // [left:Left (يسار),right:Right (يمين)]
illusion_decor_1_scale=1; // [.5:.05:1.5]
illusion_decor_1_tilt=0; // [-180:1:180]
illusion_decor_1_gap=0; // [0:.5:12]
illusion_decor_1_mirror=false;
illusion_decor_1_locked=false;
illusion_decor_2_type="none"; // [none:None (بدون),heart:Heart (قلب),star:Star (نجمة),smile:Smile (ابتسامة),crown:Crown (تاج),sparkle:Sparkle (بريق),butterfly:Butterfly (فراشة),moon:Crescent (هلال),flower:Flower (وردة),bolt:Lightning (برق),music:Music note (نوتة موسيقية)]
illusion_decor_2_side="right"; // [left:Left (يسار),right:Right (يمين)]
illusion_decor_2_scale=1; // [.5:.05:1.5]
illusion_decor_2_tilt=0; // [-180:1:180]
illusion_decor_2_gap=0; // [0:.5:12]
illusion_decor_2_mirror=false;
illusion_decor_2_locked=false;
illusion_decor_3_type="none"; // [none:None (بدون),heart:Heart (قلب),star:Star (نجمة),smile:Smile (ابتسامة),crown:Crown (تاج),sparkle:Sparkle (بريق),butterfly:Butterfly (فراشة),moon:Crescent (هلال),flower:Flower (وردة),bolt:Lightning (برق),music:Music note (نوتة موسيقية)]
illusion_decor_3_side="right"; // [left:Left (يسار),right:Right (يمين)]
illusion_decor_3_scale=1; // [.5:.05:1.5]
illusion_decor_3_tilt=0; // [-180:1:180]
illusion_decor_3_gap=0; // [0:.5:12]
illusion_decor_3_mirror=false;
illusion_decor_3_locked=false;
illusion_decor_4_type="none"; // [none:None (بدون),heart:Heart (قلب),star:Star (نجمة),smile:Smile (ابتسامة),crown:Crown (تاج),sparkle:Sparkle (بريق),butterfly:Butterfly (فراشة),moon:Crescent (هلال),flower:Flower (وردة),bolt:Lightning (برق),music:Music note (نوتة موسيقية)]
illusion_decor_4_side="right"; // [left:Left (يسار),right:Right (يمين)]
illusion_decor_4_scale=1; // [.5:.05:1.5]
illusion_decor_4_tilt=0; // [-180:1:180]
illusion_decor_4_gap=0; // [0:.5:12]
illusion_decor_4_mirror=false;
illusion_decor_4_locked=false;
/* [Dimensions] */
font_size=12; // [3:1:40]
letter_spacing=12; // [2:1:45]
auto_spacing=true;
thickness=2; // [.8:.2:5]
frame_width=2; // [0:.5:10]
illusion_base_style="rounded"; // [rounded:Rounded (مستديرة),square:Square (مستقيمة),capsule:Capsule (كبسولة)]
illusion_edge_radius=0; // [0:.1:1]
illusion_height_scale=1; // [.75:.05:1.5]
illusion_boldness=0; // [0:.05:.6]
/* [Details] */
tilt_angle=90; // [55:1:90]
illusion_quality=48; // [24:8:96]
illusion_connect=true;
illusion_support_width=.85; // [.6:.05:1.5]
// Symbol anchoring, including inline and automatic filler symbols.
illusion_root_depth=1; // [.4:.1:1.5]
illusion_root_flare=.4; // [.2:.05:.7]
/* [Colors] */
base_color="#324759";
sculpture_color="#E9A957";
illusion_symbol_color="#F4D0A0";
illusion_separate_symbols=false;
/* [Hidden] */
export_part="all"; // ["all","base","sculpture","symbols"]
/* D3_LAB_DATA_BEGIN */
illusion_pairs=[["D","N"],["U","A"],["A","M"],["L","E"]];
illusion_meta=[[0,1,0,false,0],[0,1,0,false,0],[0,1,0,false,0],[0,1,0,false,0]];
/* D3_LAB_DATA_END */
$fn=illusion_quality;
function measure(s)=textmetrics(s,size=font_size,font=font_name,direction="ltr",halign="center",valign="bottom");
symbol_chars=["♥","★","☺","♛","✦","🦋","☾","✿","⚡","♫"];
function is_symbol(s)=len([for(c=symbol_chars)if(c==s)1])>0;
function has_symbol(s)=len([for(c=s)if(is_symbol(c))1])>0;
H=font_size*.77*illusion_height_scale;
n=len(illusion_pairs);
function meta(i)=illusion_meta[i];
function slot(i)=meta(i)[0];
function cell_h(i)=H*meta(i)[1];
// Vector icons are deliberately normalized to a common em box with
// generous wall thickness. No font glyph fallback or missing emoji boxes.
function icon_w(c)=c=="⚡"?.74:c=="♫"?.82:c=="♛"?1.1:c=="🦋"?1.12:1;
function token_w(c)=is_symbol(c)?H*icon_w(c):max(.3,measure(c).size.x);
function mixed_sum(s,j=0)=j>=len(s)?0:token_w(s[j])+.45+mixed_sum(s,j+1);
function mixed_w(s)=max(0,mixed_sum(s)-.45);
function size_x(s)=has_symbol(s)?mixed_w(s):max(.3,measure(s).size.x);
function size_y(s)=max(.3,measure(s).size.y);
function glyph_width(s,i)=size_x(s)*meta(i)[1]+2*illusion_boldness;
function raw_width(i)=max(glyph_width(illusion_pairs[i][0],i),glyph_width(illusion_pairs[i][1],i));
function width_bound(i)=slot(i)>0?max(raw_width(i),cell_h(i))*1.5:raw_width(i);
widths=[for(i=[0:n-1])width_bound(i)];
function pitch(i)=auto_spacing?max(letter_spacing,(widths[i]+.9)*sqrt(2))+meta(i)[4]:max(letter_spacing,2)+meta(i)[4];
function start(i)=i<=0?0:start(i-1)+pitch(i-1);
total=start(n);
function center(i)=start(i)+pitch(i)/2-total/2;
function projected_width(i)=min(widths[i],pitch(i)/sqrt(2)*.91);
module vector_symbol(c){
 if(c=="♥")union(){for(x=[-2.2,2.2])translate([x,2.0])circle(2.8);polygon([[-4.85,1],[0,-5],[4.85,1]]);}
 else if(c=="★")polygon([for(i=[0:9])let(a=90+i*36,r=i%2==0?5:2.55)[r*cos(a),r*sin(a)]]);
 else if(c=="☺")difference(){circle(5);for(x=[-1.8,1.8])translate([x,1.65])circle(.72);intersection(){difference(){circle(3.15);circle(2.15);}translate([0,-2.3])square([7,3.6],center=true);}}
 else if(c=="♛")union(){polygon([[-5,-3],[-5.5,4],[-2.25,.7],[0,5],[2.25,.7],[5.5,4],[5,-3]]);translate([0,-3.7])square([10,2.4],center=true);}
 else if(c=="✦")polygon([[0,5],[1.65,1.65],[5,0],[1.65,-1.65],[0,-5],[-1.65,-1.65],[-5,0],[-1.65,1.65]]);
 else if(c=="🦋")union(){for(m=[-1,1])scale([m,1]){translate([2.5,1.5])rotate(-25)scale([1,1.4])circle(2.6);translate([2.35,-2])circle(2.05);}square([1.4,9],center=true);}
 else if(c=="☾")difference(){circle(5);translate([2.4,1.5])circle(4.4);}
 else if(c=="✿")difference(){union(){circle(2.7);for(a=[0:72:288])rotate(a)translate([0,2.8])circle(2.4);}circle(1.1);}
 else if(c=="⚡")polygon([[-.5,5],[-4,-.4],[-.7,-.4],[-2,-5],[4,1],[.8,1],[2,5]]);
 else if(c=="♫")union(){translate([-2.4,-3.3])scale([1.3,1])circle(1.65);translate([2.8,-2])scale([1.3,1])circle(1.65);translate([-.9,1])square([1.2,8.4],center=true);translate([4.3,1.7])square([1.2,7.8],center=true);polygon([[-1.5,4],[4.9,5],[4.9,3.4],[-1.5,2.4]]);}
}
module normalized_token(c,h){
 if(is_symbol(c))translate([0,h/2])resize([0,h],auto=true)vector_symbol(c);
 else let(m=measure(c))scale([1,h/size_y(c)])translate([-m.position.x-m.size.x/2,-m.position.y])text(c,size=font_size,font=font_name,direction="ltr",halign="center",valign="bottom");
}
function token_start(s,j)=j<=0?0:token_start(s,j-1)+token_w(s[j-1])+.45;
module raw_profile(s,i){
 if(has_symbol(s))for(j=[0:len(s)-1])translate([token_start(s,j)+token_w(s[j])/2-mixed_w(s)/2,0])normalized_token(s[j],H);
 else normalized_token(s,H);
}
module normalized(s,i){
 // Rotate/mirror a decorative cell in BOTH views, never one unrelated
 // letter. Equal cell heights protect the opposing projection.
 h=cell_h(i);
 scale([min(1,projected_width(i)/max(.3,glyph_width(s,i))),1])
 offset(delta=illusion_boldness)
 if(slot(i)>0)translate([0,h/2])resize([0,h],auto=true)rotate(meta(i)[2])scale([meta(i)[3]?-1:1,1])translate([0,-H/2])raw_profile(s,i);
 else raw_profile(s,i);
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
module projected_solid(i,j,linked=true){
 k=1/sqrt(2);sign=j==0?-1:1;
 multmatrix([[k,0,-k*sign,0],[k*sign,0,k,0],[0,1,0,0],[0,0,0,1]])
 linear_extrude(pitch(i)*2,center=true,convexity=10)if(!linked)normalized(illusion_pairs[i][j],i);else if(j==0)profileA(i);else profileB(i);
}
shear=1/tan(tilt_angle);
max_h=max([for(i=[0:n-1])cell_h(i)]);
rail_depth=max([for(i=[0:n-1])projected_width(i)*sqrt(2)])+2*frame_width+max_h*shear;
rail_width=total+2*frame_width;
module rail2(){
 r=illusion_base_style=="square"?0:illusion_base_style=="capsule"?min(rail_width,rail_depth)/2-.05:min(2,max(.35,frame_width));
 translate([0,max_h*shear/2])if(r<=0)square([rail_width,rail_depth],center=true);else offset(r=r)square([max(.1,rail_width-2*r),max(.1,rail_depth-2*r)],center=true);
}
module plate_blank(){r=min(illusion_edge_radius,thickness*.35);if(r<.02)linear_extrude(thickness)rail2();else union(){translate([0,0,r-.01])linear_extrude(thickness-r+.01)rail2();for(i=[0:7])let(dz=r/8,inset=r-sqrt(max(0,r*r-pow(r-(i+.5)*dz,2))))translate([0,0,i*dz])linear_extrude(dz+.012)offset(delta=-inset)rail2();}}
module letter_cell(i,linked=true){translate([0,0,thickness+.44])multmatrix([[1,0,0,0],[0,1,shear,0],[0,0,1,0],[0,0,0,1]])translate([center(i),0,0])intersection(){projected_solid(i,0,linked);projected_solid(i,1,linked);}}
module letters(){for(i=[0:n-1])letter_cell(i);}
// A root is sampled from the actual lower intersection of BOTH profiles.
// Thus it tracks the symbol opposite a letter as well as identical symbols
// on both sides, including manual rotation, scale, mirroring and lean.
function symbol_cell(i)=has_symbol(illusion_pairs[i][0])||has_symbol(illusion_pairs[i][1]);
root_depth=min(illusion_root_depth,max(.25,thickness-.4));
function root_rise(i)=min(1.6,max(.65,cell_h(i)*.17));
function root_flare(i)=min(illusion_root_flare,max(.18,cell_h(i)*.08));
module root_seed(i){
 projection(cut=false)intersection(){
  letter_cell(i,false);
  translate([center(i)-pitch(i)/2,-1000,thickness+.44])cube([pitch(i),2000,root_rise(i)]);
 }
}
// Clip the reinforcing web within its cell and the actual rail. The cap
// gently narrows into the real glyph; the buried portion remains broad.
module root_outline(i,extra){
 intersection(){
  offset(r=extra)root_seed(i);
  offset(delta=-.12)rail2();
  translate([center(i)-pitch(i)/2+.025,-1000])square([max(.05,pitch(i)-.05),2000]);
 }
}
module symbol_root(i){
 rise=root_rise(i);flare=root_flare(i);
 z0=thickness-root_depth;
 z1=thickness+.44+rise*.40;
 // Wide keyed foot below the top surface, with a tapered shoulder.
 translate([0,0,z0])linear_extrude(z1-z0+.015)root_outline(i,flare);
 for(k=[0:5])let(dz=rise*.60/6)
  translate([0,0,z1+k*dz-.005])linear_extrude(dz+.012)root_outline(i,flare*(1-(k+1)/6)+.035);
}
module symbol_roots(){for(i=[0:n-1])if(symbol_cell(i))symbol_root(i);}
// Complementary solid ownership: no overlapping volumes in AMS/3MF.
// The recess never removes the lower .4 mm of the plate.
module plate(){difference(){plate_blank();symbol_roots();}}

module art_floor(){translate([0,0,thickness])linear_extrude(.48)offset(delta=-min(.6,frame_width*.3))rail2();}
module assembly(){union(){art_floor();letters();
 // LAB_ILLUSION_SOLID_LINKS

}}
// Decorative cells may use another filament. A cell's two faces cannot
// have independent material because they are the same physical volume.
module decor_region(){for(i=[0:n-1])if(slot(i)>0)translate([center(i)-pitch(i)/2,-10000,thickness-root_depth-.01])cube([pitch(i),20000,10000]);}
module art(){union(){difference(){assembly();translate([-10000,-10000,-10000+thickness])cube([20000,20000,10000]);}symbol_roots();}}
// Flat projection editor: authentic paired silhouettes, tagged by height
// only for the view-only worker. Both names remain constrained to one rail.
module illusion_edit_profiles(){
 for(i=[0:n-1])let(k=slot(i),tag=k>0?k+1:1)
  translate([center(i),0,tag*2])linear_extrude(.6)profileA(i);
}
// LAB_ILLUSION_ROW_SCENE
if(export_part=="base")plate();
else if(export_part=="sculpture")difference(){art();if(illusion_separate_symbols)decor_region();}
else if(export_part=="symbols"){if(illusion_separate_symbols)intersection(){art();decor_region();}}
else union(){plate_blank();art();}
