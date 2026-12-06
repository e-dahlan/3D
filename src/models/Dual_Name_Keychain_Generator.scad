// ============================================================================
// Pro Custom Keychain Generator - Independent Font Sizes & Loop Control
// مولّد ميداليات المفاتيح والحقائب - تحكم منفصل بحجم الخط وحلقة التعليق
// ============================================================================

/* [1. Text Settings - إعدادات النص] */
language = "Arabic"; // [Arabic:Arabic (عربي), English:English (إنجليزي)]
main_name = "إدريس";
sub_text = "0500000000";
arabic_font = "Aref Ruqaa"; // [Aref Ruqaa:Aref Ruqaa (خط الرقعة), Cairo:Cairo (كايرو), Amiri:Amiri (نسخ), Noto Kufi Arabic:Noto Kufi Arabic (كوفي), Traditional Arabic:Traditional Arabic (تقليدي)]
english_font = "Liberation Sans"; // [Liberation Sans:Sans Bold, Liberation Serif:Serif Bold, Arial:Arial, Times New Roman:Times New Roman]
main_font_size = 15; // [8:0.5:30]
sub_font_size = 8.0; // [5:0.5:16]
line_gap = 13; // [7:0.5:24]

/* [2. Tag Shape & Size - شكل وحجم الميدالية] */
tag_shape = "Pill_Capsule"; // [Pill_Capsule:Pill Capsule (كبسولة عصرية), Contour_Hug:Contour Hug (متتبع لحواف الاسم), Rounded_Rect:Rounded Rectangle (مستطيل ناعم), Heart_Badge:Heart Badge (قلب)]
tag_width = 74; // [45:2:130]
tag_height = 30; // [20:1:55]
border_padding = 3.2; // [2.0:0.2:6.0]
base_thickness = 2.6; // [1.8:0.2:5.0]
text_height = 1.4; // [0.6:0.2:3.0]

/* [3. Keyring Loop & Export - حلقة التعليق والتصدير] */
add_keyring = true;
ring_side = "Right"; // [Right:Right (يمين), Left:Left (يسار), Top:Top (أعلى)]
ring_adjust = 0.0; // [-25:0.5:25]
ring_hole_diameter = 4.8; // [3.0:0.5:8.0]
fuse_arabic_dots = true;
arabic_cursive_weld = 1.1; // [0.0:0.1:2.0]
export_part = "All"; // [All:All (الكل), Base_Tag:Base Tag (القاعدة), Raised_Text:Raised Text (النص البارز)]

/* [Hidden] */
$fn = 56;
active_font = (language == "Arabic") ? str(arabic_font, ":style=Bold") : str(english_font, ":style=Bold");
txt_dir = (language == "Arabic") ? "rtl" : "ltr";
txt_lang = (language == "Arabic") ? "ar" : "en";
txt_script = (language == "Arabic") ? "Arab" : "Latn";

// Weld only the Arabic main name; preserving counters and spacing in the
// numeric/Latin secondary line prevents the phone digits from merging.
module raw_key_main() {
    translate([0, (sub_text != "") ? line_gap / 2 : 0])
        text(main_name, size = main_font_size, font = active_font, halign = "center", valign = "center", direction = txt_dir, language = txt_lang, script = txt_script);
}
module raw_key_secondary() {
    if (sub_text != "")
        translate([0, -line_gap / 2 - 1])
            text(sub_text, size = sub_font_size, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
}
module fused_key_text_2d() {
    union() {
        offset(r = 0.25) raw_key_main();
        if (language == "Arabic" && arabic_cursive_weld > 0)
            minkowski() { raw_key_main(); square([arabic_cursive_weld, 0.2], center = true); }
        if (language == "Arabic" && fuse_arabic_dots)
            offset(r = -0.8) offset(r = 1.2) raw_key_main();
        offset(r = 0.12) raw_key_secondary();
    }
}

span_x = (tag_shape == "Contour_Hug")
    ? max(len(main_name) * main_font_size * 0.48, len(sub_text) * sub_font_size * 0.55) / 2 + border_padding + 2.0
    : tag_width / 2 + 2.0;

ring_pos = (ring_side == "Right") ? [span_x + ring_adjust, 0] :
           (ring_side == "Left")  ? [-span_x - ring_adjust, 0] :
                                    [0, tag_height / 2 + 2.5 + ring_adjust];

module base_shape_2d() {
    difference() {
        union() {
            if (tag_shape == "Contour_Hug") offset(r = border_padding) fused_key_text_2d();
            else if (tag_shape == "Pill_Capsule")
                hull() {
                    translate([-tag_width/2 + tag_height/2, 0]) circle(d = tag_height);
                    translate([ tag_width/2 - tag_height/2, 0]) circle(d = tag_height);
                }
            else if (tag_shape == "Rounded_Rect")
                offset(r = 5) square([tag_width - 10, tag_height - 10], center = true);
            else if (tag_shape == "Heart_Badge")
                scale([tag_width/32, tag_height/28]) union() {
                    translate([-7, 4]) circle(r = 8.5); translate([7, 4]) circle(r = 8.5);
                    polygon([[-15.2, 1.5], [15.2, 1.5], [0, -14]]);
                }
            if (add_keyring) translate(ring_pos) circle(d = ring_hole_diameter + 5.2);
        }
        if (add_keyring) translate(ring_pos) circle(d = ring_hole_diameter);
    }
}

if (export_part == "All" || export_part == "Base_Tag")
    color("#264653") linear_extrude(height = base_thickness) base_shape_2d();

if (export_part == "All" || export_part == "Raised_Text") {
    color("#F4A261") translate([0, 0, base_thickness]) linear_extrude(height = text_height) {
        fused_key_text_2d();
        if (tag_shape != "Contour_Hug") {
            difference() { base_shape_2d(); offset(r = -1.4) base_shape_2d(); }
        }
    }
}