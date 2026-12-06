// ============================================================================
// Pro Cake Topper Generator - Clean Silhouette & Independent Line Sizing
// مولّد تغريسات الكيك والمناسبات - خلفية نظيفة بدون إطارات تقطع الحروف
// ============================================================================

/* [1. Text Settings - إعدادات العبارة] */
language = "Arabic"; // [Arabic:Arabic (عربي), English:English (إنجليزي)]
top_line = "مبروك";
bottom_line = "التخرج";
arabic_font = "Aref Ruqaa"; // [Aref Ruqaa:Aref Ruqaa (خط الرقعة), Amiri:Amiri (نسخ), Cairo:Cairo (كايرو), Noto Kufi Arabic:Noto Kufi Arabic (كوفي), Traditional Arabic:Traditional Arabic (تقليدي)]
english_font = "Liberation Serif"; // [Liberation Serif:Serif, Liberation Sans:Sans, Times New Roman:Times New Roman, Arial:Arial]
top_font_size = 24; // [12:1:48]
bottom_font_size = 24; // [12:1:48]
line_spacing = 24; // [12:1:45]

/* [2. Backing Plate Style - نمط اللوحة الخلفية] */
backing_style = "Solid_Cloud_Plaque"; // [Solid_Cloud_Plaque:Solid Connected Plaque (لوحة مصمتة خلف النص), Tight_Silhouette:Tight Letter Outline (متتبع لحواف الحروف)]
backing_padding = 3.5; // [1.8:0.2:8.0]
base_thickness = 2.2; // [1.6:0.2:4.0]
text_protrusion = 1.4; // [0.4:0.2:3.0]

/* [3. Cake Spike Settings - عصا التثبيت] */
stick_length = 65; // [35:5:110]
stick_width = 4.5; // [3.0:0.2:7.0]
double_sticks = true;
stick_spacing = 28; // [14:2:60]

/* [4. Connections & Export - الربط والتصدير] */
fuse_arabic_dots = true;
arabic_cursive_weld = 1.2; // [0.0:0.1:2.5]
export_part = "All"; // [All:All (الكل), Backing_Stick:Backing & Stick (اللوحة الخلفية والعصا), Front_Text:Front Text (النص الأمامي)]

/* [Hidden] */
$fn = 64;
active_font = (language == "Arabic") ? str(arabic_font, ":style=Bold") : str(english_font, ":style=Bold");
txt_dir = (language == "Arabic") ? "rtl" : "ltr";
txt_lang = (language == "Arabic") ? "ar" : "en";
txt_script = (language == "Arabic") ? "Arab" : "Latn";

module raw_topper_lines() {
    y_base = 16;
    union() {
        translate([0, y_base + ((bottom_line != "") ? line_spacing : 0)])
            text(top_line, size = top_font_size, font = active_font, halign = "center", valign = "baseline", direction = txt_dir, language = txt_lang, script = txt_script);
        if (bottom_line != "")
            translate([0, y_base])
                text(bottom_line, size = bottom_font_size, font = active_font, halign = "center", valign = "baseline", direction = txt_dir, language = txt_lang, script = txt_script);
    }
}

module topper_text_2d() {
    union() {
        offset(r = 0.35) raw_topper_lines();
        if (language == "Arabic" && arabic_cursive_weld > 0)
            minkowski() { raw_topper_lines(); square([arabic_cursive_weld, 0.25], center = true); }
        if (language == "Arabic" && fuse_arabic_dots)
            offset(r = -0.9) offset(r = 1.35) raw_topper_lines();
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

module topper_backing_2d() {
    union() {
        if (backing_style == "Tight_Silhouette") offset(r = backing_padding) topper_text_2d();
        else offset(r = -2.2) offset(r = backing_padding + 6.0) topper_text_2d();
        
        if (double_sticks) {
            single_spike(-stick_spacing / 2);
            single_spike( stick_spacing / 2);
        } else single_spike(0);
    }
}

if (export_part == "All" || export_part == "Backing_Stick")
    color("#D4AF37") linear_extrude(height = base_thickness) topper_backing_2d();

if (export_part == "All" || export_part == "Front_Text")
    color("#FFFFFF") translate([0, 0, base_thickness]) linear_extrude(height = text_protrusion) topper_text_2d();