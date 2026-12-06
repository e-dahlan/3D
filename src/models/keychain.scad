// Nameplate · Parametric Studio
/* [Text] */
// Name
label = "إدريس";
font_name = "Cairo"; // ["Cairo", "Amiri", "Tajawal", "Aref Ruqaa", "Liberation Sans"]
text_size = 11; // [5:0.5:18]
raised_height = 1.2; // [0.6:0.2:2.4]

/* [Dimensions] */
width = 76; // [50:1:120]
height = 30; // [22:1:40]
thickness = 3; // [2:0.2:6]
base_shape = "round"; // ["round", "hex", "square"]
border = 1.6; // [0:0.4:4]
add_hole = true;
hole_diameter = 5; // [3:0.5:8]

/* [Colors] */
base_color = "#ff5500";
text_color = "#f4f1e8";

/* [Hidden] */
export_part = "all"; // ["all", "part_1", "part_2"]
$fn = 64;
module outline(inset=0) {
    w=width-2*inset; h=height-2*inset;
    if(base_shape=="square") square([w,h],center=true);
    else if(base_shape=="hex") polygon([[-w/2,0],[-w/2+h/3,-h/2],[w/2-h/3,-h/2],[w/2,0],[w/2-h/3,h/2],[-w/2+h/3,h/2]]);
    else {
        r=min(h/2, w/2);
        hull() for(x=[-w/2+r,w/2-r]) translate([x,0]) circle(r=r);
    }
}
hole_x=-width/2+height/2;
margin=max(border+3,base_shape=="square"?0:height/4);
label_left=add_hole?max(-width/2+margin,hole_x+hole_diameter/2+3):-width/2+margin;
label_right=width/2-margin;
safe_w=max(1,label_right-label_left);
safe_h=max(5,min(height-2*border-6,height*0.72));
label_x=(label_left+label_right)/2;
module hole() { if(add_hole) translate([hole_x,0,-1]) cylinder(h=thickness+raised_height+2,d=hole_diameter); }
module base() {
    difference(){ linear_extrude(thickness) outline(); hole(); }
}
// A standalone fallback for desktop OpenSCAD. The web compiler replaces this
// marked module with exact textmetrics-based fitting and Unicode bidi runs.
/* FF_TEXT_BEGIN */
module ff_fit_label(value, family, size, max_w, max_h, direction="ltr") {
    intersection(){
        square([max_w,max_h],center=true);
        text(value,font=family,size=min(size,max_h*0.8,max_w/max(1,len(value))*1.45),
            halign="center",valign="center",direction=direction);
    }
}
/* FF_TEXT_END */
module name_text(){
    // Constrain aspect-preserving text size using fit by bounding width.
    translate([label_x,0,thickness])
    linear_extrude(raised_height)
    ff_fit_label(label,font_name,text_size,safe_w,safe_h,direction="rtl" /* AUTO_DIRECTION */);
}
module detail(){
    difference(){
        union(){
            if(border>0) translate([0,0,thickness])
            linear_extrude(raised_height)
            difference(){ outline(0.5); outline(0.5+border); }
            name_text();
        }
        hole();
    }
}
if(export_part=="all" || export_part=="part_1") color(base_color) base();
if(export_part=="all" || export_part=="part_2") color(text_color) detail();
