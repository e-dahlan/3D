// MeshMakery original geometry. Units: mm.
/* [Text] */
// Name | الاسم
label="كيمو";
// Font | الخط
font_name="Lalezar:style=Regular"; // [Lalezar:style=Regular, Cairo:style=Bold, Amiri:style=Bold, Liberation Sans:style=Bold, Lobster:style=Regular]
// Surface | شكل السطح
surface="Bubble"; // [Bubble:Bubble (بالون), Pillow:Pillow (وسادة), Faceted:Faceted (مضلّع), Ripple:Ripple (متموج)]
/* [Dimensions] */
width=110; // [35:1:200]
height=50; // [15:1:100]
thickness=12; // [3:.5:25]
// Inflation margin (mm) | انتفاخ الحروف (مم)
inflation=2.5; // [.5:.25:6]
// Join with a silhouette backing | توصيل بقاعدة تتبع الاسم
join_backing=true;
/* [Colors] */
base_color="#E08DA6";
/* [Hidden] */
$fn=64;
/* FF_TEXT_BEGIN */
module ff_fit_label(value,family,size,max_w,max_h,direction="ltr"){text(value,font=family,size=min(size,max_h*.8,max_w/max(1,len(value))),halign="center",valign="center",direction=direction);}
/* FF_TEXT_END */

module letters(){ff_fit_label(label,font_name,100,width-2*inflation,height-2*inflation,direction="rtl" /* AUTO_DIRECTION */);}
// Round the actual glyph contours in three dimensions. Unlike the former
// stacked-ring approximation, the cap is a continuous rounded surface.
// A thin flat back provides a stable print face.
dome=thickness*(surface=="Pillow"?.80:.68);
resolution=surface=="Faceted"?8:24;
module rounded_letters(){
 intersection(){
  minkowski(){
   translate([0,0,thickness-dome-.08])linear_extrude(.08)letters();
   scale([inflation,inflation,dome])sphere(r=1,$fn=resolution);
  }
  translate([-width,-height,0])cube([2*width,2*height,thickness+.05]);
 }
}
union(){
 if(join_backing)linear_extrude(min(1.4,thickness*.35))offset(r=inflation+.35)letters();
 if(surface=="Ripple"){
  layers=30;
  for(i=[0:layers-1])let(t=i/layers,r=inflation*(.70+.28*sin(180*t)+.12*sin(t*1080)))
   translate([0,0,i*thickness/layers])linear_extrude(thickness/layers+.02)offset(r=max(.1,r))letters();
 }else rounded_letters();
}
