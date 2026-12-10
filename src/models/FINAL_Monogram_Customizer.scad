// ============================================================================
// Masterpiece English Initial + Arabic Name 3D Monogram Generator
// مولّد المونوجرام الاحترافي: حرف إنجليزي كبير + اسم عربي صافي + إطارات معمارية
// Default: Letter "K" + Name "كيمو" (Cairo)
// ============================================================================

/* [1. Text & Calligraphy - إعدادات النص والخطوط] */
// Giant English Initial Letter (A-Z) | الحرف الإنجليزي الكبير في الخلفية
initial_letter = "K";

// Full Arabic Name in Foreground | الاسم العربي الكامل في المقدمة
arabic_name = "كيمو";

// Composition style | نمط التصميم
composition_style = "Decorative"; // [Decorative:Decorative raised name (اسم بارز ديكوري), Classic:Classic contained name (اسم داخل الحرف)]

// Name language | لغة الاسم
name_language = "Auto"; // [Auto:Auto detect (تلقائي), Arabic:Arabic (عربي), English:English (إنجليزي)]

// Latin name font | خط الاسم الإنجليزي
english_font = "Lobster:style=Regular"; // [Lobster:style=Regular, Liberation Serif:style=Bold Italic, Playfair Display:style=Bold, Bangers:style=Regular, Poppins:style=Bold]

// English Initial Font | نوع خط الحرف الإنجليزي الكبير
initial_font = "Georgia"; // [Georgia:Georgia (Elegant Serif), Times New Roman:Times New Roman (Classic Serif), Liberation Serif:Liberation Serif (Cloud Serif), DejaVu Serif:DejaVu Serif (Cloud Bold Serif), Arial:Arial (Modern Bold), Liberation Sans:Liberation Sans (Cloud Sans)]

// Arabic Name Font (Cairo is default) | نوع خط الاسم العربي (كايرو هو الأساسي)
arabic_font = "Cairo"; // [Aref Ruqaa:Aref Ruqaa (خط الرقعة), Amiri:Amiri (خط النسخ الفخم), Cairo:Cairo (خط كايرو العصري), Traditional Arabic:Traditional Arabic (نسخ تقليدي), Noto Naskh Arabic:Noto Naskh Arabic (نسخ سحابي), Noto Kufi Arabic:Noto Kufi Arabic (كوفي سحابي)]

/* [2. Letter & Frame Design - تصميم الحرف والإطار المحيط] */
// Height of the giant English initial (mm) | ارتفاع الحرف الإنجليزي الكبير (مم)
initial_size = 85; // [50:1:140]

// Thickness (depth) of the English initial (mm) | سماكة (عمق) الحرف الإنجليزي ليقف بثبات (مم)
initial_thickness = 16; // [8:1:30]

// Extra boldness on the English initial (mm) | زيادة عرض وسماكة حواف الحرف الإنجليزي (مم)
initial_boldness = 1.2; // [0.0:0.1:3.0]

// Decorative Frame embracing the entire letter | الإطار الزخرفي المحيط بالحرف بالكامل
frame_style = "None"; // [None:1. None - Pure Letter (بدون إطار - الحرف فقط), Classic_Circle:2. Classic Monogram Circle (إطار دائري كلاسيكي), Double_Luxury_Ring:3. Double Royal Ring (إطار ملكي مزدوج الحلقات), Hexagon_Crest:4. Architectural Hexagon (إطار سداسي هندسي), Octagon_Royal:5. Royal Octagon (إطار ثماني فاخر), Modern_Squircle:6. Modern Squircle Frame (إطار مربع منحني للحروف العريضة), Heraldic_Shield:7. Royal Crest Shield (درع ملكي كلاسيكي), Islamic_Arch:8. Islamic Arch Frame (قوس إسلامي معماري)]

// Adjust frame fit around the letter (0.94 locks letter corners into inner frame wall) | ضبط احتضان الإطار للحرف (0.94 يلحم زوايا الحرف بجدار الإطار الداخلي)
frame_fit_scale = 0.94; // [0.80:0.02:1.30]

// Thickness of the frame border wall (mm) | سماكة جدار الإطار المحيط (مم)
frame_border_width = 6.5; // [3.5:0.5:12.0]

/* [3. Arabic Name Placement - حجم وموقع الاسم العربي] */
// Smart positioning keeps the entire Arabic name supported by the initial | تموضع ذكي للاسم داخل الحرف
smart_name_position = true;

// Automatically scale down long names to stay inside the letter/frame | تصغير الأسماء الطويلة تلقائياً لتبقى مرتكزة داخل الحرف
auto_fit_name_width = true;

// Size of the foreground Arabic name (mm) | حجم الاسم العربي في المقدمة (مم)
name_size = 23; // [14:1:55]

// Automatic name width relative to the initial (%) | عرض الاسم التلقائي نسبة إلى الحرف (%)
name_width_percent = 72; // [50:1:75]

// Matching-color border behind the name (mm) | إطار الاسم بلون الحرف الخلفي (مم)
name_outline = 1.1; // [0.8:0.1:2.5]

// Move Arabic name Left (-) / Right (+) (mm) | تحريك الاسم العربي يساراً (-) أو يميناً (+) (مم)
name_offset_x = -2.5; // [-50:0.5:50]

// Move Arabic name Up (+) / Down (-) from baseline (mm) | رفع (+) أو خفض (-) الاسم العربي على الحرف (مم)
name_offset_y = 32.0; // [0:0.5:80]

// Tilt angle of the Arabic name in degrees | زاوية ميلان الاسم العربي ليرتكز أوله وآخره على الحرف الكبير
name_tilt_angle = 0.0; // [-25:0.5:25]

/* [4. Base & Hanging Options - القاعدة والتعليق] */
// How the monogram stands or hangs | طريقة وقوف أو تعليق المجسم
base_style = "Auto_Flat_Bottom"; // [Auto_Flat_Bottom:Auto Flat Standing Bottom (قاعدة سفلية مسطحة للوقوف), Architectural_Pedestal:Architectural Display Pedestal (قاعدة عرض مكتبية هندسية), Hanging_Loop:Top Hanging Loop (حلقة تعليق علوية بدون قص)]

// Bottom flat trim amount when Auto_Flat_Bottom is active (mm) | مقدار التسطيح السفلي للوقوف بثبات (مم)
bottom_flat_cut = 0.4; // [0.0:0.1:3.0]

/* [5. Foreground Style & Joint Welding - نمط البروز ولحام الحروف] */
// Foreground Name Style | نمط بروز الاسم العربي
name_style = "Raised"; // [Raised:3D Raised (بارز للأمام), Flush_Inlay:Flush Face-Down Inlay (مسطح للطباعة الملساء المقلوبة)]

// Front protrusion when "Raised" is selected (mm) | مقدار بروز الاسم للأمام عند اختيار النمط البارز (مم)
name_protrusion = 2.6; // [1.0:0.2:6.0]

// Embed depth inside the initial for multi-color bonding (mm) | عمق تعشيق الاسم داخل الحرف الكبير لتماسك الألوان (مم)
name_embed_depth = 2.0; // [0.8:0.2:4.0]

// Weld cursive Arabic letter joints | لحام الوصلات الأفقية بين الحروف العربية المتقاربة
arabic_cursive_weld = 0.0; // [0.0:0.1:0.6]

// Connect floating Arabic dots/hamza to parent letter | دمج النقاط والهمزات المنفصلة (عند وجودها) بجسم الحرف
fuse_arabic_dots = false;

// Stroke thickening on Arabic letters (mm) | تقوية سماكة حروف الاسم العربي لطباعة متينة (مم)
name_thickening = 0.10; // [0.0:0.05:1.0]

/* [6. Decorations - الزينة] */
// Optional decoration | الزينة الاختيارية
decoration_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]

// Number of decorations | عدد الزخارف
decoration_count = 2; // [1:1:3]

// Maximum decoration size (mm) | حجم الزينة الأقصى (مم)
decoration_size = 12; // [6:1:22]

// Preferred decoration location | مكان الزينة
decoration_position = "Auto"; // [Auto:Automatic (تلقائي), Top:Top (أعلى), Bottom:Bottom (أسفل), Left:Left (يسار), Right:Right (يمين)]

/* [7. Multi-Color Export - تصدير الأجزاء للطباعة الملونة] */
export_part = "All"; // [All:All Combined (المجسم كامل للـ CFS/AMS), English_Initial:English Initial & Frame Only (الحرف والإطار فقط), Arabic_Name:Arabic Name Only (الاسم العربي فقط), Side_By_Side_SnapFit:Side-by-Side Snap-Fit (مفصولان للطباعة بلون واحد ثم الكبس)]

// Snap-fit clearance when printing Side-by-Side (mm) | خلوص التركيب عند الطباعة المنفصلة (مم)
snap_fit_tolerance = 0.16; // [0.08:0.02:0.35]

/* [Hidden] */
$fn = 72;
full_initial_font = str(initial_font, ":style=Bold");
full_arabic_font = str(arabic_font, ":style=Bold");
decorative_mode = composition_style == "Decorative";
is_english_name = name_language == "English"; // D3_MONOGRAM_LANGUAGE
effective_protrusion = (name_style == "Flush_Inlay") ? 0.0 : name_protrusion;

// Smart auto-fit scaling so long Arabic names stay anchored
max_allowed_span = (frame_style == "None") ? initial_size * 0.62 : initial_size * 0.85 * frame_fit_scale;
est_name_span = max(1, len(arabic_name)) * name_size * 0.43;
fit_scale = (!smart_name_position && auto_fit_name_width && est_name_span > max_allowed_span) ? (max_allowed_span / est_name_span) : 1.0;
final_name_size = name_size * fit_scale;

// Exact typographic reference metrics (baseline at Y = 0)
optical_center_y = initial_size * 0.35;
letter_top_y = initial_size * 0.70 + initial_boldness / 2;
letter_bot_y = -initial_boldness / 2;
frame_inner_d = initial_size * 0.96 * frame_fit_scale;
frame_outer_d = frame_inner_d + frame_border_width * 2;

// ============================================================================
// 2D GEOMETRY MODULES | وحدات الرسم ثنائية الأبعاد
// ============================================================================

module raw_initial_2d() {
    text(
        text = len(initial_letter)>0 ? initial_letter[0] : "A",
        size = initial_size,
        font = full_initial_font,
        halign = "center",
        valign = "baseline",
        direction = "ltr",
        language = "en",
        script = "Latn"
    );
}

module frame_shape_solid(d) {
    r = d / 2;
    if (frame_style == "Classic_Circle" || frame_style == "Double_Luxury_Ring") {
        circle(d = d);
    } else if (frame_style == "Hexagon_Crest") {
        rotate([0, 0, 30]) circle(d = d * 1.12, $fn = 6);
    } else if (frame_style == "Octagon_Royal") {
        rotate([0, 0, 22.5]) circle(d = d * 1.06, $fn = 8);
    } else if (frame_style == "Modern_Squircle") {
        offset(r = r * 0.28) square([d * 0.72, d * 0.72], center = true);
    } else if (frame_style == "Heraldic_Shield") {
        hull() {
            translate([-r * 0.85, r * 0.75]) circle(r = 4);
            translate([ r * 0.85, r * 0.75]) circle(r = 4);
            translate([-r * 0.88, -r * 0.10]) circle(r = 4);
            translate([ r * 0.88, -r * 0.10]) circle(r = 4);
            translate([0, -r * 1.05]) circle(r = 3);
        }
    } else if (frame_style == "Islamic_Arch") {
        hull() {
            translate([-r * 0.85, -r * 0.88]) square([r * 1.70, r * 0.95]);
            translate([0, r * 1.05]) circle(r = 3);
            translate([-r * 0.72, r * 0.22]) circle(r = r * 0.38);
            translate([ r * 0.72, r * 0.22]) circle(r = r * 0.38);
        }
    }
}

module decorative_frame_2d() {
    if (frame_style != "None") {
        translate([0, optical_center_y]) {
            if (frame_style == "Double_Luxury_Ring") {
                union() {
                    difference() {
                        circle(d = frame_inner_d + frame_border_width * 0.85);
                        circle(d = frame_inner_d);
                    }
                    difference() {
                        circle(d = frame_outer_d + 4.0);
                        circle(d = frame_outer_d + 4.0 - frame_border_width * 0.85);
                    }
                    for (a = [0, 90, 180, 270]) {
                        rotate([0, 0, a])
                            translate([frame_inner_d / 2 + frame_border_width * 0.5, 0])
                                square([frame_border_width + 3.0, 3.2], center = true);
                    }
                }
            } else {
                difference() {
                    frame_shape_solid(frame_outer_d);
                    frame_shape_solid(frame_inner_d);
                }
            }
        }
    }
}

module pedestal_or_loop_2d() {
    lowest_y = (frame_style == "None")
        ? letter_bot_y
        : (frame_style == "Hexagon_Crest") ? optical_center_y - (frame_outer_d * 1.12 / 2) * cos(30)
        : (frame_style == "Octagon_Royal") ? optical_center_y - (frame_outer_d * 1.06 / 2) * cos(22.5)
        : optical_center_y - frame_outer_d / 2;

    highest_y = (frame_style == "None")
        ? letter_top_y
        : (frame_style == "Hexagon_Crest") ? optical_center_y + (frame_outer_d * 1.12 / 2) * cos(30)
        : (frame_style == "Octagon_Royal") ? optical_center_y + (frame_outer_d * 1.06 / 2) * cos(22.5)
        : optical_center_y + frame_outer_d / 2;

    if (base_style == "Architectural_Pedestal") {
        ped_w = (frame_style == "None") ? initial_size * 0.78 : frame_outer_d * 0.76;
        translate([0, lowest_y - 1.2]) {
            hull() {
                translate([-ped_w * 0.42, 0]) circle(r = 2.5);
                translate([ ped_w * 0.42, 0]) circle(r = 2.5);
            }
            translate([0, -3.5]) hull() {
                translate([-ped_w * 0.50, 0]) circle(r = 3.0);
                translate([ ped_w * 0.50, 0]) circle(r = 3.0);
            }
        }
    } else if (base_style == "Hanging_Loop") {
        translate([0, highest_y + 3.8]) difference() {
            circle(d = 11.5);
            circle(d = 5.0);
        }
    }
}

module big_initial_2d() {
    union() {
        if (initial_boldness > 0) offset(r = initial_boldness / 2) raw_initial_2d();
        else raw_initial_2d();
        
        decorative_frame_2d();
        pedestal_or_loop_2d();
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
module raw_arabic_name_2d() {
 d3_fit(arabic_name,is_english_name?english_font:full_arabic_font,final_name_size,initial_size*(smart_name_position?1.2:.75),initial_size*(smart_name_position ? .65 : .30),is_english_name?"ltr":"rtl",is_english_name?"en":"ar",is_english_name?"Latn":"Arab");
}
module arabic_name_2d() {
    translate([name_offset_x,name_offset_y])
        rotate([0, 0, name_tilt_angle])
            union() {
                if (name_thickening > 0) offset(r = name_thickening / 2) raw_arabic_name_2d();
                else raw_arabic_name_2d();
                
                if (arabic_cursive_weld > 0)
                    minkowski() { raw_arabic_name_2d(); square([arabic_cursive_weld, 0.2], center = true); }
                
                if (fuse_arabic_dots)
                    offset(r = -0.18) offset(r = 0.23) raw_arabic_name_2d();
            }
}

// ============================================================================
// 3D SOLID BUILDERS | وحدات التجسيم ثلاثي الأبعاد والتعشيق
// ============================================================================


// The name is embedded directly into the English letter. No backing plate.
// The compiler fills in only the minimum local links needed for detached glyphs.
// D3_SUPPORTED_NAME
name_shift = [0,0]; // D3_DIRECT_NAME_SHIFT
name_layout_scale = 1; // D3_NAME_LAYOUT_SCALE
name_layout_angle = 0; // D3_NAME_LAYOUT_ANGLE
name_layout_ratio = 1; // D3_NAME_LAYOUT_RATIO
module direct_name_links_2d() {
    // D3_DIRECT_NAME_LINKS
}
module placed_name_2d() {
    // D3_SMART_NAME_GEOMETRY
}
module ornament_2d() {
    // All shapes fit inside a unit-diameter circle.
    scale(.86) {
        if(decoration_type=="Heart") union(){
            translate([-.19,.13]) circle(r=.27);
            translate([.19,.13]) circle(r=.27);
            polygon([[-.43,.05],[0,-.48],[.43,.05]]);
        }
        else if(decoration_type=="Butterfly") union(){
            for(side=[-1,1]) scale([side,1]){
                translate([.22,.19]) rotate(-28) scale([.25,.28]) circle(r=1);
                translate([.18,-.16]) rotate(25) scale([.20,.23]) circle(r=1);
            }
            scale([.075,.38]) circle(r=1);
        }
        else if(decoration_type=="Star")
            polygon([for(i=[0:9]) let(a=90+i*36,r=i%2==0?.5:.22) [r*cos(a),r*sin(a)]]);
        else if(decoration_type=="Moon") difference(){circle(r=.49);translate([.23,.12])circle(r=.40);}
        else if(decoration_type=="Flower") union(){
            circle(r=.19);
            for(a=[0:72:359]) rotate(a) translate([.27,0]) circle(r=.21);
        }
        else if(decoration_type=="Crown")
            polygon([[-.46,-.29],[.46,-.29],[.40,.33],[.17,.10],[0,.46],[-.17,.10],[-.40,.33]]);
    }
}
module decorations_2d() {
    // D3_MONOGRAM_ORNAMENTS
}
module foreground_2d() { union(){ placed_name_2d(); decorations_2d(); } }
module name_backing_2d() { union(){ offset(r=name_outline) placed_name_2d(); direct_name_links_2d(); } }
module core_2d() {
 union() {
   big_initial_2d();
   // Join optional frame and initial with two short decorative rails.
   if(frame_style!="None") { translate([0,optical_center_y]) square([frame_outer_d*.94,3],center=true); translate([0,optical_center_y]) square([3,frame_outer_d*.94],center=true); }
   // A narrow pedestal across the bottom supports any disconnected initial glyph.
   if(base_style=="Hanging_Loop") hull(){ translate([0,letter_top_y+3]) circle(r=2); intersection(){raw_initial_2d();translate([0,letter_top_y-initial_size*.09])square([initial_size*2,initial_size*.18],center=true);}}
 }
}

embed_depth=min(initial_thickness-.8,max(.8,name_embed_depth));

name_front_z=initial_thickness+effective_protrusion;

name_back_z=initial_thickness-embed_depth;
link_height=min(name_front_z-name_back_z,max(1.2,embed_depth+.12));

module name_solid_3d(clearance=0) {
    union(){
        translate([0,0,name_back_z])
            linear_extrude(height=name_front_z-name_back_z,convexity=10)
                offset(delta=clearance) foreground_2d();
        if(!decorative_mode) translate([0,0,name_back_z])
            linear_extrude(height=link_height,convexity=10)
                offset(delta=clearance) direct_name_links_2d();
    }
}
module build_english_initial_3d() {
    difference(){
        linear_extrude(height=initial_thickness,convexity=10) union(){
            core_2d();
            if(decorative_mode) name_backing_2d();
        }
        if(export_part!="All")
            name_solid_3d((export_part=="Side_By_Side_SnapFit"||export_part=="SnapFit_Initial")?snap_fit_tolerance:0);
    }
}
module build_arabic_name_3d() {
    name_solid_3d();
}
module apply_standing_base_cut() {
    if (base_style == "Auto_Flat_Bottom" && bottom_flat_cut > 0) {
        lowest_y = (frame_style == "None")
            ? letter_bot_y
            : (frame_style == "Hexagon_Crest") ? optical_center_y - (frame_outer_d * 1.12 / 2) * cos(30)
            : (frame_style == "Octagon_Royal") ? optical_center_y - (frame_outer_d * 1.06 / 2) * cos(22.5)
            : optical_center_y - frame_outer_d / 2;
        trim = (frame_style == "None") ? bottom_flat_cut : bottom_flat_cut + 1.2;
        difference() {
            children();
            translate([-500, lowest_y - 40, -1])
                cube([1000, 40 + trim, initial_thickness + effective_protrusion + 5]);
        }
    } else {
        children();
    }
}

// ============================================================================
// MAIN ROUTER | التجميع والتصدير النهائي
// ============================================================================

// D3_DIRECT_NAME_SCENE
if (export_part == "All") {
    apply_standing_base_cut() {
        color("#1B9AAA") build_english_initial_3d();
        color("#F8F9FA") build_arabic_name_3d();
    }
} else if (export_part == "English_Initial") {
    apply_standing_base_cut()
        color("#1B9AAA") build_english_initial_3d();
} else if (export_part == "Arabic_Name") {
    apply_standing_base_cut()
        color("#F8F9FA") build_arabic_name_3d();
} else if (export_part == "Side_By_Side_SnapFit" || export_part == "SnapFit_Initial" || export_part == "SnapFit_Name") {
    if (export_part != "SnapFit_Name") apply_standing_base_cut()
        color("#1B9AAA") build_english_initial_3d();
    if (export_part != "SnapFit_Initial") translate([max(initial_size*1.35,frame_outer_d*.9)+15,0, -name_back_z])
        color("#F8F9FA") build_arabic_name_3d();
}