// ============================================================================
// PROJECT: English Giant Initial + Arabic Foreground Name 3D Generator
// DEFAULT ARABIC FONT: Aref Ruqaa Bold + Multi-Font Dropdown Selector
// COMPATIBILITY: OpenSCAD 2021.01+ / Creality K2 SE (CFS) / OrcaSlicer
// ============================================================================

// Load local Aref Ruqaa Bold font directly from the 'fonts/' folder next to this .scad file
use <fonts/ArefRuqaa-Bold.ttf>

// OPTIONAL: Uncomment any additional local .ttf fonts you place in 'fonts/'
// use <fonts/Amiri-Bold.ttf>
// use <fonts/Cairo-Bold.ttf>
// use <fonts/ReemKufi-Bold.ttf>

/* [Text & Monogram Settings] */
// Giant English background letter (e.g., "K", "M", "E", "A", "R", "S")
initial_letter = "K";

// Full Arabic name in the foreground (e.g., "خالد", "محمد", "إدريس", "عبدالرحمن")
arabic_name = "خالد";

// Font for the giant English initial (Times New Roman Bold gives classic serif feet for stability)
initial_font = "Times New Roman:style=Bold";

// Select Arabic Font Preset (Aref Ruqaa Bold is the primary default)
arabic_font_preset = "Aref Ruqaa:style=Bold"; // [Aref Ruqaa:style=Bold, Traditional Arabic:style=Bold, Amiri:style=Bold, Reem Kufi:style=Bold, Cairo:style=Bold, Tahoma:style=Bold, Custom]

// Custom Arabic font name (Only used if arabic_font_preset is set to "Custom")
custom_arabic_font = "";

/* [Giant English Initial Dimensions] */
// Height of the giant English letter in mm
initial_size = 85; // [45:1:150]

// Extrusion depth (Z-thickness) of the English letter so it stands upright stably in mm
initial_thickness = 16.0; // [8.0:0.5:35.0]

// Extra stroke thickening on the English letter for sturdy walls in mm
initial_boldness = 0.8; // [0.0:0.1:4.0]

/* [Foreground Arabic Name Dimensions & Placement] */
// Size of the Arabic name across the front in mm
name_size = 34; // [12:1:60]

// Front protrusion of the Arabic name in front of the English letter in mm
name_protrusion = 2.6; // [1.0:0.2:8.0]

// Embed depth inside the English letter for strong CFS multi-color bonding in mm
name_embed_depth = 1.8; // [0.4:0.2:5.0]

// Horizontal X-position adjustment of the Arabic name in mm
name_offset_x = 0.0; // [-60:0.5:60]

// Vertical Y-position adjustment of the Arabic name in mm (moves name up/down on the initial)
name_offset_y = 22.0; // [-10:0.5:80]

// Optional tilt angle of the Arabic name in degrees (e.g., 4 to 8 degrees like reference photo)
name_tilt_angle = 5.0; // [-25:0.5:25]

/* [Printability, Cursive Weld & Stability Settings] */
// Flatten the very bottom edge (0.6mm) so rounded letters like "O", "C", "S", "G" stand upright
flat_standing_bottom = true;
bottom_flat_cut = 0.6; // [0.0:0.2:4.0]

// Horizontally welds cursive Arabic gaps in Aref Ruqaa (e.g., "خ" to "ا") without bloating text
arabic_cursive_weld = 1.2; // [0.0:0.1:3.0]

// Automatically connect floating Arabic dots/hamza (نقاط الحروف والهمزة) to their parent letter
fuse_arabic_dots = true;

// Subtle stroke thickening on the Arabic name for clean 0.4mm nozzle walls
name_thickening = 0.30; // [0.0:0.05:1.2]

/* [Export Settings] */
// Select which part to render/export ("All", "English_Initial", "Arabic_Name")
export_part = "All"; // [All, English_Initial, Arabic_Name]

// Mesh resolution ($fn) - 48 is fast preview, 64+ for final STL export
render_quality = 48; // [24:8:96]

/* [Hidden] */
$fn = render_quality;

// Resolve selected Arabic font
resolved_arabic_font = (arabic_font_preset == "Custom" && custom_arabic_font != "")
    ? custom_arabic_font
    : arabic_font_preset;

// ============================================================================
// 2D GEOMETRY MODULES
// ============================================================================

module raw_initial_2d() {
    text(
        text = initial_letter,
        size = initial_size,
        font = initial_font,
        halign = "center",
        valign = "baseline",
        direction = "ltr",
        language = "en",
        script = "Latn"
    );
}

module big_initial_2d() {
    if (initial_boldness > 0) {
        offset(r = initial_boldness / 2)
            raw_initial_2d();
    } else {
        raw_initial_2d();
    }
}

module raw_arabic_name_2d() {
    text(
        text = arabic_name,
        size = name_size,
        font = resolved_arabic_font,
        halign = "center",
        valign = "baseline",
        spacing = 1.0,
        direction = "rtl",
        language = "ar",
        script = "Arab"
    );
}

module arabic_name_2d() {
    translate([name_offset_x, name_offset_y])
        rotate([0, 0, name_tilt_angle])
            union() {
                // 1. Crisp thickened Arabic name
                if (name_thickening > 0) {
                    offset(r = name_thickening / 2)
                        raw_arabic_name_2d();
                } else {
                    raw_arabic_name_2d();
                }
                
                // 2. Horizontal cursive joint weld (keeps Aref Ruqaa letters like "خ" + "ا" connected)
                if (arabic_cursive_weld > 0) {
                    minkowski() {
                        raw_arabic_name_2d();
                        square([arabic_cursive_weld, 0.2], center = true);
                    }
                }
                
                // 3. Gently bridges floating dots/hamza to parent letters
                if (fuse_arabic_dots) {
                    offset(r = -0.8)
                        offset(r = 1.15)
                            raw_arabic_name_2d();
                }
            }
}

// ============================================================================
// 3D SOLID BUILDERS (CLEAN MULTI-COLOR BOOLEAN INTERLOCK)
// ============================================================================

module build_english_initial_3d() {
    difference() {
        linear_extrude(height = initial_thickness, convexity = 10)
            big_initial_2d();
        
        // Subtract foreground Arabic name socket with 0.04mm clearance for clean CFS slicing
        if (name_embed_depth > 0 && name_embed_depth < initial_thickness) {
            z_socket = initial_thickness - name_embed_depth;
            translate([0, 0, z_socket])
                linear_extrude(height = name_embed_depth + 0.1, convexity = 10)
                    offset(delta = 0.04)
                        arabic_name_2d();
        }
    }
}

module build_arabic_name_3d() {
    z_start = initial_thickness - name_embed_depth;
    z_height = name_embed_depth + name_protrusion;
    
    translate([0, 0, z_start])
        linear_extrude(height = z_height, convexity = 10)
            arabic_name_2d();
}

// Creates a flat bottom standing plane across the lowest edge of the English letter
module apply_standing_base_cut() {
    if (flat_standing_bottom && bottom_flat_cut > 0) {
        difference() {
            children();
            translate([-500, -initial_size * 0.08 - 40, -1])
                cube([1000, 40 + bottom_flat_cut, initial_thickness + name_protrusion + 5]);
        }
    } else {
        children();
    }
}

// ============================================================================
// MAIN SCENE & EXPORT ROUTER
// ============================================================================

module main() {
    apply_standing_base_cut() {
        if (export_part == "All") {
            color("#1B9AAA") // Teal Blue (English Giant Initial)
                build_english_initial_3d();
            color("#F8F9FA") // Bone White (Arabic Foreground Name)
                build_arabic_name_3d();
                
        } else if (export_part == "English_Initial") {
            color("#1B9AAA")
                build_english_initial_3d();
                
        } else if (export_part == "Arabic_Name") {
            color("#F8F9FA")
                build_arabic_name_3d();
        }
    }
}

main();