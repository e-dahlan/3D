// Stackable storage bin · Parametric Studio
/* [Dimensions] */
width = 84; // [30:1:168]
depth = 63; // [30:1:168]
height = 38; // [15:1:100]
wall = 2; // [1.2:0.2:4]
floor_thickness = 2; // [1.2:0.2:5]
rim_height = 3; // [1:0.5:6]

/* [Details] */
front_label = true;
label = "TOOLS";
font_name = "Cairo"; // ["Cairo", "Amiri", "Tajawal", "Aref Ruqaa", "Liberation Sans"]
text_size = 7; // [3:0.5:14]

/* [Colors] */
base_color = "#406fbc";
rim_color = "#ff9a45";

/* [Hidden] */
export_part = "all"; // ["all", "part_1", "part_2"]
$fn=48;
r=4;
module outline(w,d,rad) {
    hull() for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad]) translate([x,y]) circle(r=rad);
}
module ring(h) {
    linear_extrude(h) difference(){
        outline(width,depth,r);
        outline(width-2*wall,depth-2*wall,max(0.5,r-wall));
    }
}
module body(){
    linear_extrude(floor_thickness) outline(width,depth,r);
    translate([0,0,floor_thickness]) ring(height-rim_height-floor_thickness);
}
module rim(){
    translate([0,0,height-rim_height]) ring(rim_height);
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
module front(){
    if(front_label && len(label)>0)
        translate([0,-depth/2,height/2]) rotate([90,0,0])
        linear_extrude(0.9)
        ff_fit_label(label,font_name,text_size,width-10,height-rim_height-6,direction="ltr" /* AUTO_DIRECTION */);
}
if(export_part=="all" || export_part=="part_1") color(base_color) body();
if(export_part=="all" || export_part=="part_2") color(rim_color) union(){rim();front();}
