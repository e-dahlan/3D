// MeshMakery original geometry. Units: mm.
/* [Text] */
label="KIMO";
// Font | الخط
font_name="Cairo:style=Bold"; // [Cairo:style=Bold, Amiri:style=Bold, Liberation Sans:style=Bold, Lobster:style=Regular]
// Letter tiles or complete name | حروف مستقلة أو اسم كامل
layout="Letters"; // [Letters:Individual letters (حروف منفصلة), Word:Whole word (اسم كامل)]
// Tile shape | شكل القطعة
tile_shape="Pennant"; // [Pennant:Pennant (راية), Rounded:Rounded (مستدير), Badge:Badge (شارة)]
/* [Dimensions] */
// Tile width (mm) | عرض القطعة (مم)
width=30; // [22:1:45]
height=38; // [25:1:60]
thickness=2.8; // [2:.2:5]
hole_diameter=3.5; // [2:.5:6]
/* [Colors] */
base_color="#306C82";
text_color="#F5CB89";
/* [Hidden] */
export_part="all"; // [all,part_1,part_2]
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}
/* FF_TEXT_BEGIN */
module ff_fit_label(value,family,size,max_w,max_h,direction="ltr"){text(value,font=family,size=min(size,max_h*.8,max_w/max(1,len(value))),halign="center",valign="center",direction=direction);}
/* FF_TEXT_END */

count=layout=="Letters"?min(8,len(label)):1;
tw=layout=="Letters"?width:min(180,max(width, len(label)*width*.58));
module silhouette(){
 if(tile_shape=="Pennant")offset(r=.8)offset(delta=-.8)polygon([[-tw/2,-height*.31],[0,-height/2],[tw/2,-height*.31],[tw/2,height/2],[-tw/2,height/2]]);
 else if(tile_shape=="Badge")rr(tw,height,min(tw,height)*.37);
 else rr(tw,height,5);
}
module tile(){difference(){linear_extrude(thickness)silhouette();for(x=[-tw/2+6,tw/2-6])translate([x,height/2-5,-.1])cylinder(h=thickness+.2,d=hole_diameter);}}
module art(i){translate([0,-3,thickness-(export_part=="all"?.04:0)])linear_extrude(.9+(export_part=="all"?.04:0))if(layout=="Letters")ff_fit_label(label[i],font_name,50,tw-8,height-17,direction="ltr");else ff_fit_label(label,font_name,50,tw-6,height-17,direction="rtl" /* AUTO_DIRECTION */);}
for(i=[0:max(0,count-1)])if(count>0)translate([(i%4)*(tw+5),(floor(i/4))*(height+5),0]){
 if(export_part=="all"||export_part=="part_1")color(base_color)tile();
 if(export_part=="all"||export_part=="part_2")color(text_color)art(i);
}
