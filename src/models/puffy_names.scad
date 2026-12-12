// MeshMakery original geometry. Units: mm.
// D3_NATIVE_MODEL
/* [Text] */
// Name | الاسم
label="كيمو";
// Font | الخط
font_name="Lalezar:style=Regular"; // [Lalezar:style=Regular, Cairo:style=Bold, Amiri:style=Bold, Liberation Sans:style=Bold, Lobster:style=Regular]
// Surface | شكل السطح
surface="Bubble"; // [Bubble:Balloon | بالون, Pillow:Pillow | وسادة, Faceted:Faceted | هندسي, Ripple:Ripple | متموج]
// Letter connection | اتصال الحروف
join_mode="Smart"; // [Smart:Smart connect | اتصال ذكي, Silhouette:Contour backing | قاعدة محيطية, Individual:No artificial links | بدون وصلات إضافية]
/* [Dimensions] */
// Maximum width (mm) | أقصى عرض (مم)
width=110; // [35:1:200]
// Automatic proportional height | ارتفاع تلقائي متناسب
auto_height=true;
// Maximum height (mm) | أقصى ارتفاع (مم)
height=50; // [15:1:200]
// Total thickness (mm) | السماكة الكلية (مم)
thickness=12; // [3:.5:25]
// Inflation (mm) | انتفاخ الحروف (مم)
inflation=2.5; // [.5:.25:6]
/* [Smart] */
// Minimum connector width (mm) | عرض الوصلة الأدنى (مم)
bridge_width=1.8; // [1.4:.2:3.2]
// Back layer (mm) | سماكة الخلفية (مم)
back_thickness=1.6; // [1.2:.2:4]
// Preserve letter openings | الحفاظ على فتحات الحروف
preserve_openings=true;
/* [Colors] */
// Color mode | وضع الألوان
color_mode="Single"; // [Single:One color | لون واحد, Two:Two colors | لونان]
// Body or backing color | لون الجسم أو الخلفية
base_color="#E08DA6";
// Letter color | لون الحروف
text_color="#F7E5EB";
/* [Hidden] */
export_part="all"; // [all:All, part_1:Backing | الخلفية, part_2:Lettering | الحروف]
$fn=36;
/* FF_TEXT_BEGIN */
module ff_fit_label(value,family,size,max_w,max_h,direction="ltr"){text(value,font=family,size=min(size,max_h*.8,max_w/max(1,len(value))),halign="center",valign="center",direction=direction);}
/* FF_TEXT_END */
h_limit=auto_height?200:height;
back_h=min(back_thickness,thickness*.5);
cap_h=thickness-back_h;
r=min(inflation,max(.4,(min(width,h_limit)-5)/5));
foot_r=r+(join_mode=="Silhouette"?.9:.15);
margin=max(foot_r,bridge_width/2+.1);
module puffy_raw(){
 ff_fit_label(label,font_name,1000,max(2,width-2*margin),max(2,h_limit-2*margin),direction="rtl" /* AUTO_DIRECTION */);
}
module puffy_holes(){
 // D3_PUFFY_HOLES
}
module puffy_links(){
 // D3_PUFFY_LINKS
}
module puffy_foot(){
 difference(){
  union(){
   offset(r=foot_r)puffy_raw();
   if(join_mode!="Individual")puffy_links();
  }
  if(preserve_openings)puffy_holes();
 }
}
// Convex cap kernel; broad flat contact at the bottom, no unsupported lower bulge.
// The front profiles deliberately differ in curvature, plateau and facet count.
steps=surface=="Faceted"?3:9;
facets=surface=="Faceted"?8:20;
function profile_r(t)=surface=="Pillow"?.60+.40*sqrt(max(0,1-t*t)):
 surface=="Faceted"?1-.94*t:
 sqrt(max(0,1-t*t));
module cap_kernel(){
 rotate_extrude($fn=facets,convexity=4)
  polygon(concat([[0,0]],
   [for(i=[0:steps])let(t=i/steps)[max(.035,r*profile_r(t)),t*(cap_h-.025)]],
   [[0,cap_h-.025]]));
}
module puffy_cap(){
 difference(){
  translate([0,0,back_h])minkowski(){
   linear_extrude(.025)puffy_raw();
   cap_kernel();
  }
  if(preserve_openings)translate([0,0,back_h-.01])linear_extrude(cap_h+.02)puffy_holes();
  // Smooth shallow scallops cut into the front; no stacked flat rings.
  if(surface=="Ripple"){
   groove_r=max(1.1,min(2.8,r*.8));
   groove_depth=min(cap_h*.20,groove_r*.52);
   pitch=max(4.5,groove_r*2.8);
   for(i=[-ceil(width/(2*pitch)):ceil(width/(2*pitch))])
    translate([i*pitch,-h_limit/2-1,thickness+groove_r-groove_depth])
     rotate([-90,0,0])cylinder(r=groove_r,h=h_limit+2,$fn=24);
  }
 }
}
// D3_PUFFY_SCENE
if(export_part=="all"||export_part=="part_1")linear_extrude(back_h)puffy_foot();
if(export_part=="all"||export_part=="part_2")puffy_cap();
