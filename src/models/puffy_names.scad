// MeshMakery original geometry. Units: mm.
/* [Text] */
// Name | الاسم
label="كيمو";
// Font | الخط
font_name="Cairo:style=Bold"; // [Cairo:style=Bold, Amiri:style=Bold, Liberation Sans:style=Bold, Lobster:style=Regular]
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
function bulge(t)=surface=="Faceted"?1-abs(2*t-1):surface=="Pillow"?pow(sin(180*t),.55):surface=="Ripple"?sin(180*t)*(.85+.15*cos(t*720)):sin(180*t);
steps=surface=="Faceted"?8:24;
union(){
 if(join_backing)linear_extrude(1.4)offset(r=inflation+.65)letters();
 for(i=[0:steps-1])let(t=i/steps,z=i*thickness/steps)
 translate([0,0,z])linear_extrude(thickness/steps+.03)offset(r=max(.12,inflation*bulge(t)))letters();
}
