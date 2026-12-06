// ============================================================================
// Pro Coffee & Cocoa Stencil Generator (MakerWorld Ready)
// مولّد شبلونة القهوة والكاكاو المزخرفة القابل للتخصيص
// ============================================================================

/* [1. Text Settings - إعدادات النص] */
language = "Arabic"; // [Arabic:Arabic (عربي), English:English (إنجليزي)]
text_line_1 = "قهوة";
text_line_2 = "الصباح";
arabic_font = "Aref Ruqaa"; // [Aref Ruqaa:Aref Ruqaa (خط الرقعة), Amiri:Amiri (نسخ), Cairo:Cairo (كايرو), Noto Kufi Arabic:Noto Kufi Arabic (كوفي), Traditional Arabic:Traditional Arabic (تقليدي)]
english_font = "Liberation Serif"; // [Liberation Serif:Serif, Liberation Sans:Sans, Times New Roman:Times New Roman, Arial:Arial]
line_1_size = 16; // [8:0.5:30]
line_2_size = 15; // [8:0.5:30]
line_spacing = 17; // [10:1:30]

/* [2. Decorative Theme & Cup Dimensions - الزخرفة ومقاس الكوب] */
border_decoration = "Coffee_Beans"; // [Coffee_Beans:Coffee Beans (حبوب قهوة), Hearts:Hearts (قلوب), Stars:Stars (نجوم), Dots_Ring:Dotted Ring (حلقة نقاط), None:None (بدون زخرفة)]
decoration_count = 8; // [4:2:16]
disc_diameter = 92; // [65:1:130]
disc_thickness = 1.2; // [0.8:0.2:2.4]
cup_lip_height = 2.0; // [0.0:0.2:4.0]
include_handle = true;
handle_length = 30; // [15:1:50]
bridge_width = 1.2; // [0.8:0.2:2.5]
arabic_cursive_weld = 1.0; // [0.0:0.1:2.0]

/* [Hidden] */
$fn = 64;
active_font = (language == "Arabic") ? str(arabic_font, ":style=Bold") : str(english_font, ":style=Bold");
txt_dir = (language == "Arabic") ? "rtl" : "ltr";
txt_lang = (language == "Arabic") ? "ar" : "en";
txt_script = (language == "Arabic") ? "Arab" : "Latn";

module coffee_bean_cutout() {
    difference() { scale([1.3, 0.85]) circle(r = 3.0); square([7, 0.85], center = true); }
}

module heart_cutout() {
    scale([0.20, 0.20]) union() {
        translate([-7, 5]) circle(r = 8.5); translate([7, 5]) circle(r = 8.5);
        polygon([[-15.2, 2.5], [15.2, 2.5], [0, -14]]);
    }
}


// Fit glyph bounds uniformly; no clipping, no distortion. The bundled WASM
// supports textmetrics, with a conservative fallback for older OpenSCAD.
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
module raw_lines() {
    union() {
        translate([0, (text_line_2 != "") ? min(line_spacing,disc_diameter*.25) / 2 : 0])
            d3_fit(text_line_1,active_font,line_1_size,disc_diameter*.58,disc_diameter*.20,txt_dir,txt_lang,txt_script);
        if (text_line_2 != "")
            translate([0, -min(line_spacing,disc_diameter*.25) / 2])
                d3_fit(text_line_2,active_font,line_2_size,disc_diameter*.58,disc_diameter*.20,txt_dir,txt_lang,txt_script);
    }
}

module cutout_art_2d() {
    union() {
        difference() {
            union() {
                raw_lines();
                if (language == "Arabic" && arabic_cursive_weld > 0)
                    minkowski() { raw_lines(); square([arabic_cursive_weld, 0.2], center = true); }
            }
            if (bridge_width > 0) {
                translate([0, (text_line_2 != "") ? min(line_spacing,disc_diameter*.25) / 2 : 0])
                    square([disc_diameter * 0.78, bridge_width], center = true);
                if (text_line_2 != "")
                    translate([0, -min(line_spacing,disc_diameter*.25) / 2])
                        square([disc_diameter * 0.78, bridge_width], center = true);
            }
        }
        if (border_decoration != "None") {
            r_ring = disc_diameter / 2 - 8.5;
            for (i = [0 : decoration_count - 1]) {
                ang = i * 360 / decoration_count;
                rotate([0, 0, ang]) translate([r_ring, 0]) {
                    if (border_decoration == "Coffee_Beans") rotate([0, 0, 45]) coffee_bean_cutout();
                    else if (border_decoration == "Hearts") rotate([0, 0, -90]) heart_cutout();
                    else if (border_decoration == "Stars") circle(r = 3.0, $fn = 5);
                    else if (border_decoration == "Dots_Ring") circle(r = 2.0);
                }
            }
        }
    }
}

module base_disc_2d() {
    union() {
        circle(d = disc_diameter);
        if (include_handle) {
            hull() {
                translate([disc_diameter / 2 - 4, 0]) circle(d = 15);
                translate([disc_diameter / 2 + handle_length, 0]) circle(d = 12);
            }
        }
    }
}

module d3_bridge_art(){
// D3_STENCIL_BRIDGES
}

union() {
    linear_extrude(height = disc_thickness)
        difference() {
            base_disc_2d();
            difference(){intersection(){cutout_art_2d();circle(d=disc_diameter-7);}d3_bridge_art();}
            if (include_handle)
                translate([disc_diameter / 2 + handle_length - 1, 0]) circle(d = 4.5);
        }
    if (cup_lip_height > 0) {
        translate([0,0,disc_thickness-.06])
            linear_extrude(height=cup_lip_height+.06)
                difference(){circle(d=disc_diameter-.12);circle(d=disc_diameter-4.0);}
    }
}
