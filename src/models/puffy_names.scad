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
$fn=24;
/* FF_TEXT_BEGIN */
module ff_fit_label(value,family,size,max_w,max_h,direction="ltr"){text(value,font=family,size=min(size,max_h*.8,max_w/max(1,len(value))),halign="center",valign="center",direction=direction);}
/* FF_TEXT_END */
h_limit=auto_height?200:height;
back_h=min(back_thickness,thickness*.5);
cap_h=thickness-back_h;
// D3_PUFFY_CROWN: safe erosion limit from the fitted glyph contours.
crown_clearance=.25; // D3_PUFFY_CROWN_LIMIT
r=min(inflation,max(.4,(min(width,h_limit)-5)/5));
// The flat rear follows the narrow start of the balloon, not its belly.
 // Limit outward growth on thin designs to keep the lower overhang printable.
 balloon_belly_t=.46;
 balloon_base=max(.18*r,r-cap_h*.24);
 balloon_lip=join_mode=="Silhouette"?min(.9,(r-balloon_base)*.45):min(.12,(r-balloon_base)*.20);
 foot_r=surface=="Bubble"?balloon_base+balloon_lip:r+(join_mode=="Silhouette"?.9:.15);
 // Fit against the widest section, including both the belly and the rear rim.
 margin=max(r,foot_r,bridge_width/2+.1);
module puffy_raw(){
 ff_fit_label(label,font_name,100,max(2,width-2*margin),max(2,h_limit-2*margin),direction="rtl" /* AUTO_DIRECTION */);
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
// A bounded stack of 2D offset profiles replaces expensive 3D Minkowski sums.
 // The resulting solid follows the glyph contours, without scaling letter positions.
 // Adjacent slices overlap internally, while the bottom and top remain exact.
 steps=surface=="Faceted"?max(4,min(16,ceil(cap_h/1.0))):max(10,min(28,ceil(cap_h/.48)));
 // A real balloon profile: narrow foot -> wide middle -> round narrow crown.
 // Both sections meet with zero slope at the belly, without global XY scaling.
 // The existing safe crown erosion preserves a nonempty top.
 crown=min(r*1.9,crown_clearance*.82);
 function balloon_offset(t)=t<=balloon_belly_t?
  balloon_base+(r-balloon_base)*sin(90*t/balloon_belly_t):
  let(u=(t-balloon_belly_t)/(1-balloon_belly_t))
   (r+crown)*sqrt(max(0,1-u*u))-crown;
 function profile_offset(t)=surface=="Bubble"?balloon_offset(t):
  surface=="Pillow"?r*(.82+.18*sqrt(max(0,1-t*t))):
  surface=="Faceted"?r*(1-.94*t):
  r*sqrt(max(0,1-t*t));
 module cap_outline(d){
  if(d<0)offset(delta=d)puffy_raw();
  else if(d<.001)puffy_raw();
  else offset(r=d,$fn=surface=="Faceted"?8:24)puffy_raw();
 }
 // Finish the balloon with a very thin crown slice, not a raised cap.
 // Keep all other slice positions, width and total height unchanged.
 crown_skin=min(.06,cap_h/steps*.15);
 function slice_z(i)=surface=="Bubble"&&i==steps-1?cap_h-crown_skin:i*cap_h/steps;
 module puffy_cap(){
  difference(){
   union(){
    for(i=[0:steps-1])let(
      t=i/(steps-1),
      radial=profile_offset(t),
      z=back_h+slice_z(i),
      dz=slice_z(i+1)-slice_z(i)+(i<steps-1?.025:0))
     translate([0,0,z])linear_extrude(dz,convexity=4)
      cap_outline(radial);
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
