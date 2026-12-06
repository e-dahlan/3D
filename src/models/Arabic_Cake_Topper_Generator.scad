// ============================================================================
// Pro Cake Topper Generator - Clean Silhouette & Independent Line Sizing
// مولّد تغريسات الكيك والمناسبات - خلفية نظيفة بدون إطارات تقطع الحروف
// ============================================================================

/* [1. Text Settings - إعدادات العبارة] */
language = "Arabic"; // [Arabic:Arabic (عربي), English:English (إنجليزي)]
top_line = "مبروك";
bottom_line = "التخرج";
arabic_font = "Cairo"; // [Aref Ruqaa:Aref Ruqaa (خط الرقعة), Amiri:Amiri (نسخ), Cairo:Cairo (كايرو), Noto Kufi Arabic:Noto Kufi Arabic (كوفي), Traditional Arabic:Traditional Arabic (تقليدي)]
english_font = "Liberation Serif"; // [Liberation Serif:Serif, Liberation Sans:Sans, Times New Roman:Times New Roman, Arial:Arial]
top_font_size = 24; // [12:1:48]
bottom_font_size = 24; // [12:1:48]
line_spacing = 23; // [12:1:45]

/* [2. Backing Plate Style - حدود النص الخلفية] */
backing_padding = 2.4; // [1.2:0.2:6.0]
base_thickness = 2.2; // [1.6:0.2:4.0]
text_protrusion = 1.4; // [0.4:0.2:3.0]

/* [3. Cake Spike Settings - عصا التثبيت] */
stick_length = 50; // [35:5:110]
stick_width = 4.5; // [3.0:0.2:7.0]
double_sticks = true;
stick_spacing = 28; // [14:2:60]

/* [4. Connections & Export - الربط والتصدير] */
fuse_arabic_dots = false;
arabic_cursive_weld = 0.0; // [0.0:0.1:0.6]
export_part = "All"; // [All:All (الكل), Backing_Stick:Backing & Stick (اللوحة الخلفية والعصا), Front_Text:Front Text (النص الأمامي)]

/* [Hidden] */
$fn = 64;
active_font = (language == "Arabic") ? str(arabic_font, ":style=Bold") : str(english_font, ":style=Bold");
txt_dir = (language == "Arabic") ? "rtl" : "ltr";
txt_lang = (language == "Arabic") ? "ar" : "en";
txt_script = (language == "Arabic") ? "Arab" : "Latn";

module d3_fit(value,family,sz,w,h,dir="ltr",lang="en",script="Latn"){
 if(len(value)>0){
  m=textmetrics(value,font=family,size=sz,direction=dir,language=lang,script=script);
  if(!is_undef(m)) {
   s=min(1,w/max(0.01,m.size.x),h/max(0.01,m.size.y));
   scale([s,s]) translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])
   text(value,font=family,size=sz,direction=dir,language=lang,script=script);
  } else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir,language=lang,script=script);
 }
}
module raw_topper_lines() {
    y_base = 16;
    union() {
        translate([0, y_base + ((bottom_line != "") ? line_spacing : 0)])
            d3_fit(top_line,active_font,top_font_size,150,bottom_line!=""?line_spacing*.68:42,txt_dir,txt_lang,txt_script);
        if (bottom_line != "")
            translate([0, y_base])
                d3_fit(bottom_line,active_font,bottom_font_size,150,line_spacing*.68,txt_dir,txt_lang,txt_script);
    }
}

module topper_text_2d() {
    union() {
        offset(r = 0.06) raw_topper_lines();
        if (language == "Arabic" && arabic_cursive_weld > 0)
            minkowski() { raw_topper_lines(); square([arabic_cursive_weld, 0.25], center = true); }
        if (language == "Arabic" && fuse_arabic_dots)
            offset(r = -0.18) offset(r = 0.23) raw_topper_lines();
    }
}

module single_spike(x_pos) {
    translate([x_pos, 0]) polygon([
        [-stick_width / 2, 18],
        [ stick_width / 2, 18],
        [ stick_width / 2, -stick_length + 7],
        [ 0, -stick_length],
        [-stick_width / 2, -stick_length + 7]
    ]);
}

// Only extend the backing along the actual glyph contours. The compiler
// joins detached contour islands and spike shoulders with local short ribs,
// preserving the negative space around letters and between both lines.
module topper_local_links_2d() {
    // D3_TOPPER_CONTOUR_LINKS
}
module topper_backing_2d() {
    union() {
        offset(r=backing_padding) topper_text_2d();
        if(top_line=="" && bottom_line=="")
            translate([0,16]) offset(r=1.8) square([16,5],center=true);
        if(double_sticks)
            for(x=[-stick_spacing/2,stick_spacing/2]) single_spike(x);
        else single_spike(0);
        topper_local_links_2d();
    }
}

// D3_TOPPER_CONTOUR_SCENE
if (export_part == "All" || export_part == "Backing_Stick")
    color("#D4AF37") linear_extrude(height = base_thickness) topper_backing_2d();

if (export_part == "All" || export_part == "Front_Text")
    color("#FFFFFF") translate([0,0,base_thickness-(export_part=="All"?.05:0)]) linear_extrude(height=text_protrusion+(export_part=="All"?.05:0)) topper_text_2d();