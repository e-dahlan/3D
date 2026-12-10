// MeshMakery original geometry. Units: mm.
/* [Text] */
// Label | عنوان اللوحة
label="أشكال";
// Font | الخط
font_name="Cairo:style=Bold"; // [Cairo:style=Bold, Amiri:style=Bold, Liberation Sans:style=Bold, Lobster:style=Regular]
// Puzzle pieces | عدد القطع
columns=4; // [3:1:6]
/* [Dimensions] */
// Tile size (mm) | حجم القطعة (مم)
width=38; // [25:1:45]
height=8; // [6:1:12]
clearance=.35; // [.2:.05:.8]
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

pitch=width+7;cols=columns==4?2:min(3,columns);rows=ceil(columns/cols);bw=cols*pitch+8;bd=rows*pitch+24;
module shape(i){if(i==0)circle(d=width*.82);else if(i==1)circle(d=width*.9,$fn=3);else if(i==2)rotate(45)square([width*.57,width*.57],center=true);else if(i==3)polygon([for(j=[0:9])let(a=j*36,r=j%2==0?width*.44:width*.22)[r*cos(a),r*sin(a)]]);else if(i==4)circle(d=width*.86,$fn=6);else rr(width*.75,width*.48,5);}
module at(i){translate([(i%cols-(cols-1)/2)*pitch,(floor(i/cols)-(rows-1)/2)*pitch-6])children();}
module board(){difference(){linear_extrude(height)rr(bw,bd,7);for(i=[0:columns-1])at(i){translate([0,0,2])linear_extrude(height-1.9)offset(delta=clearance)shape(i);translate([width*.42,0,height-3])cylinder(r=min(5,width*.14),h=3.1);}translate([0,bd/2-7,height-.8])linear_extrude(.9)ff_fit_label(label,font_name,12,bw-12,9,direction="rtl" /* AUTO_DIRECTION */);}}
if(export_part=="all"||export_part=="part_1")color(base_color)board();
if(export_part=="all"||export_part=="part_2")color(text_color)for(i=[0:columns-1])translate([0,bd+7,0])at(i)linear_extrude(height-1)shape(i);
