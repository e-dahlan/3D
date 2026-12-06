// ============================================================================
// Pro Car Dashboard Temporary Parking Phone Plate (MakerWorld Ready)
// مولّد لوحة رقم الجوال لمواقف السيارات لطبلون السيارة
// ============================================================================

/* [1. Text & Phone Number - رقم الجوال والعبارة] */
language = "Arabic"; // [Arabic:Arabic (عربي), English:English (إنجليزي)]
header_text = "للتواصل عند الحاجة";
phone_number = "050 123 4567";
arabic_font = "Cairo"; // [Cairo:Cairo (كايرو), Noto Kufi Arabic:Noto Kufi Arabic (كوفي), Amiri:Amiri (نسخ), Aref Ruqaa:Aref Ruqaa (رقعة), Traditional Arabic:Traditional Arabic (تقليدي)]
english_font = "Liberation Sans"; // [Liberation Sans:Sans Bold, Arial:Arial]
header_font_size = 9.0; // [5.0:0.5:16.0]
phone_font_size = 15.0; // [8.0:0.5:24.0]

/* [2. Plate Style & Dimensions - نمط وأبعاد اللوحة] */
plate_style = "Rounded_Card"; // [Rounded_Card:Rounded Card (بطاقة ناعمة), License_Plate:License Plate Style (نمط لوحة سيارة), Sport_Capsule:Sport Capsule (كبسولة رياضية)]
plate_width = 145; // [110:5:190]
plate_height = 46; // [34:2:68]
base_depth = 38; // [26:2:55]
wall_thickness = 2.6; // [2.0:0.2:4.0]
text_protrusion = 1.2; // [0.6:0.2:2.4]

/* [3. Export - التصدير] */
export_part = "All"; // [All:All (الكل), Stand_Body:Stand Body (جسم الحامل), Raised_Text:Raised Text & Border (الأرقام والإطار)]

/* [Hidden] */
$fn = 56;
active_font = (language == "Arabic") ? str(arabic_font, ":style=Bold") : str(english_font, ":style=Bold");
txt_dir = (language == "Arabic") ? "rtl" : "ltr";
txt_lang = (language == "Arabic") ? "ar" : "en";
txt_script = (language == "Arabic") ? "Arab" : "Latn";
tilt_angle = 68;

module front_face_2d() {
    if (plate_style == "Rounded_Card") {
        hull() {
            translate([-plate_width/2 + 5, 5]) circle(r = 5);
            translate([ plate_width/2 - 5, 5]) circle(r = 5);
            translate([-plate_width/2 + 5, plate_height - 5]) circle(r = 5);
            translate([ plate_width/2 - 5, plate_height - 5]) circle(r = 5);
        }
    } else if (plate_style == "License_Plate") {
        offset(r = 2.5) translate([0, plate_height/2]) square([plate_width - 5, plate_height - 5], center = true);
    } else {
        hull() {
            translate([-plate_width/2 + plate_height/2, plate_height/2]) circle(d = plate_height);
            translate([ plate_width/2 - plate_height/2, plate_height/2]) circle(d = plate_height);
        }
    }
}

module plate_text_2d() {
    union() {
        difference() {
            offset(r = -2.2) front_face_2d();
            offset(r = -3.8) front_face_2d();
        }
        translate([0, plate_height * 0.68])
            text(header_text, size = header_font_size, font = active_font, halign = "center", valign = "center", direction = txt_dir, language = txt_lang, script = txt_script);
        translate([0, plate_height * 0.29])
            offset(r = 0.2)
                text(phone_number, size = phone_font_size, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
    }
}

if (export_part == "All" || export_part == "Stand_Body") {
    color("#1E1E24") {
        rotate([tilt_angle, 0, 0]) linear_extrude(height = wall_thickness) front_face_2d();
        translate([-plate_width / 2 + 6, -base_depth, 0]) cube([plate_width - 12, base_depth + 2, wall_thickness]);
        for (sx = [-plate_width / 2 + 16, plate_width / 2 - 16 - wall_thickness]) {
            translate([sx, 0, 0]) rotate([0, -90, 0]) linear_extrude(height = wall_thickness)
                polygon([[0, 0], [0, -base_depth * 0.88], [plate_height * sin(tilt_angle) * 0.65, plate_height * cos(tilt_angle) * 0.65]]);
        }
    }
}

if (export_part == "All" || export_part == "Raised_Text") {
    color("#FFD166")
        rotate([tilt_angle, 0, 0])
            translate([0, 0, -text_protrusion])
                linear_extrude(height = text_protrusion)
                    mirror([1, 0, 0]) plate_text_2d();
}