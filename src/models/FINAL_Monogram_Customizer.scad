// ============================================================================
// Masterpiece English Initial + Arabic Name 3D Monogram Generator
// مولّد المونوجرام الاحترافي: حرف إنجليزي كبير + اسم عربي صافي + إطارات معمارية
// Default: Letter "K" + Name "كيمو" (Cairo)
// ============================================================================

/* [1. Text & Calligraphy - إعدادات النص والخطوط] */
// Main letter (English A–Z only) | الحرف الكبير (حرف إنجليزي فقط A–Z)
initial_letter = "K";

// Full name | الاسم الكامل
arabic_name = "كيمو";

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
// Letter edge finish | تشطيب حواف الحرف
edge_finish = "Flat"; // [Flat:Original | أصلي, Chamfer:Chamfer | شطفة, Fillet:Rounded | تدوير]
// Edge radius (mm) | مقدار تنعيم الحواف (مم)
edge_radius = 0.5; // [0.2:0.1:1.0]

// Decorative Frame embracing the entire letter | الإطار الزخرفي المحيط بالحرف بالكامل
frame_style = "None"; // [None:1. None - Pure Letter (بدون إطار - الحرف فقط), Classic_Circle:2. Classic Monogram Circle (إطار دائري كلاسيكي), Double_Luxury_Ring:3. Double Royal Ring (إطار ملكي مزدوج الحلقات), Hexagon_Crest:4. Architectural Hexagon (إطار سداسي هندسي), Octagon_Royal:5. Royal Octagon (إطار ثماني فاخر), Modern_Squircle:6. Modern Squircle Frame (إطار مربع منحني للحروف العريضة), Heraldic_Shield:7. Royal Crest Shield (درع ملكي كلاسيكي), Islamic_Arch:8. Islamic Arch Frame (قوس إسلامي معماري)]

// Adjust frame fit around the letter (0.94 locks letter corners into inner frame wall) | ضبط احتضان الإطار للحرف (0.94 يلحم زوايا الحرف بجدار الإطار الداخلي)
frame_fit_scale = 0.94; // [0.80:0.02:1.30]

// Thickness of the frame border wall (mm) | سماكة جدار الإطار المحيط (مم)
frame_border_width = 6.5; // [3.5:0.5:12.0]

/* [3. Name position - موضع الاسم] */
// Name width relative to main letter (%) | عرض الاسم نسبة للحرف (%)
name_width_percent = 72; // [20:1:120]

// Horizontal position relative to center (mm) | موضع الاسم أفقيًا (مم)
name_offset_x = 0; // [-120:0.5:120]

// Vertical position relative to center (mm) | موضع الاسم عموديًا (مم)
name_offset_y = 0; // [-120:0.5:120]

// Name rotation | زاوية الاسم
name_tilt_angle = 0; // [-180:1:180]

// Same-color contour backing behind the name | خلفية للاسم بلون الحرف الكبير
show_name_backing = true;

// Backing outline width (mm) | سماكة حدود خلفية الاسم (مم)
name_outline = 1.1; // [0.6:0.1:3.0]

/* [4. Top hanging loop - حلقة التعليق العلوية] */
// Top hanging loop | حلقة التعليق العلوية
hanging_loop = "None"; // [None:None (بدون), Left:Top left (أعلى اليسار), Right:Top right (أعلى اليمين), Both:Both sides (الجهتين)]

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

/* [6. Decoration 1 - الزينة 1] */
// Decoration 1 type | نوع الزينة 1
decoration_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
// Size (mm) | حجم الزينة 1
decoration_size = 12; // [4:1:35]
// Horizontal position (mm) | موضع الزينة 1 أفقيًا
decoration_x = -12; // [-120:0.5:120]
// Vertical position (mm) | موضع الزينة 1 عموديًا
decoration_y = 18; // [-120:0.5:120]
// Rotation | دوران الزينة 1
decoration_rotation = 0; // [-180:1:180]

/* [7. Decoration 2 - الزينة 2] */
// Decoration 2 type | نوع الزينة 2
decoration_2_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
// Size (mm) | حجم الزينة 2
decoration_2_size = 12; // [4:1:35]
// Horizontal position (mm) | موضع الزينة 2 أفقيًا
decoration_2_x = 12; // [-120:0.5:120]
// Vertical position (mm) | موضع الزينة 2 عموديًا
decoration_2_y = -18; // [-120:0.5:120]
// Rotation | دوران الزينة 2
decoration_2_rotation = 0; // [-180:1:180]

/* [8. Decoration 3 - الزينة 3] */
// Decoration 3 type | نوع الزينة 3
decoration_3_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
// Size (mm) | حجم الزينة 3
decoration_3_size = 12; // [4:1:35]
// Horizontal position (mm) | موضع الزينة 3 أفقيًا
decoration_3_x = 12; // [-120:0.5:120]
// Vertical position (mm) | موضع الزينة 3 عموديًا
decoration_3_y = 18; // [-120:0.5:120]
// Rotation | دوران الزينة 3
decoration_3_rotation = 0; // [-180:1:180]

/* [Decoration 4] */
decoration_4_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_4_size = 12; // [4:1:35]
decoration_4_x = 0; // [-120:0.5:120]
decoration_4_y = 18; // [-120:0.5:120]
decoration_4_rotation = 0; // [-180:1:180]

/* [Decoration 5] */
decoration_5_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_5_size = 12; // [4:1:35]
decoration_5_x = 0; // [-120:0.5:120]
decoration_5_y = 18; // [-120:0.5:120]
decoration_5_rotation = 0; // [-180:1:180]

/* [Decoration 6] */
decoration_6_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_6_size = 12; // [4:1:35]
decoration_6_x = 0; // [-120:0.5:120]
decoration_6_y = 18; // [-120:0.5:120]
decoration_6_rotation = 0; // [-180:1:180]

/* [Decoration 7] */
decoration_7_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_7_size = 12; // [4:1:35]
decoration_7_x = 0; // [-120:0.5:120]
decoration_7_y = 18; // [-120:0.5:120]
decoration_7_rotation = 0; // [-180:1:180]

/* [Decoration 8] */
decoration_8_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_8_size = 12; // [4:1:35]
decoration_8_x = 0; // [-120:0.5:120]
decoration_8_y = 18; // [-120:0.5:120]
decoration_8_rotation = 0; // [-180:1:180]

/* [Decoration 9] */
decoration_9_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_9_size = 12; // [4:1:35]
decoration_9_x = 0; // [-120:0.5:120]
decoration_9_y = 18; // [-120:0.5:120]
decoration_9_rotation = 0; // [-180:1:180]

/* [Decoration 10] */
decoration_10_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_10_size = 12; // [4:1:35]
decoration_10_x = 0; // [-120:0.5:120]
decoration_10_y = 18; // [-120:0.5:120]
decoration_10_rotation = 0; // [-180:1:180]

/* [Decoration 11] */
decoration_11_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_11_size = 12; // [4:1:35]
decoration_11_x = 0; // [-120:0.5:120]
decoration_11_y = 18; // [-120:0.5:120]
decoration_11_rotation = 0; // [-180:1:180]

/* [Decoration 12] */
decoration_12_type = "None"; // [None:None (بدون), Butterfly:Butterfly (فراشة), Heart:Heart (قلب), Star:Star (نجمة), Moon:Moon (هلال), Flower:Flower (زهرة), Crown:Crown (تاج)]
decoration_12_size = 12; // [4:1:35]
decoration_12_x = 0; // [-120:0.5:120]
decoration_12_y = 18; // [-120:0.5:120]
decoration_12_rotation = 0; // [-180:1:180]

/* [Hidden] */
// Uniform on-canvas scaling; independent of the original name width setting.
name_drag_scale = 1; // [0.25:0.01:3]
name_locked = false;
decoration_locked = false;
decoration_mirror_x = false;
decoration_mirror_y = false;
decoration_2_locked = false;
decoration_2_mirror_x = false;
decoration_2_mirror_y = false;
decoration_3_locked = false;
decoration_3_mirror_x = false;
decoration_3_mirror_y = false;
decoration_4_locked = false;
decoration_4_mirror_x = false;
decoration_4_mirror_y = false;
decoration_5_locked = false;
decoration_5_mirror_x = false;
decoration_5_mirror_y = false;
decoration_6_locked = false;
decoration_6_mirror_x = false;
decoration_6_mirror_y = false;
decoration_7_locked = false;
decoration_7_mirror_x = false;
decoration_7_mirror_y = false;
decoration_8_locked = false;
decoration_8_mirror_x = false;
decoration_8_mirror_y = false;
decoration_9_locked = false;
decoration_9_mirror_x = false;
decoration_9_mirror_y = false;
decoration_10_locked = false;
decoration_10_mirror_x = false;
decoration_10_mirror_y = false;
decoration_11_locked = false;
decoration_11_mirror_x = false;
decoration_11_mirror_y = false;
decoration_12_locked = false;
decoration_12_mirror_x = false;
decoration_12_mirror_y = false;
export_part = "All"; // [All, English_Initial, Arabic_Name, Decor_1, Decor_2, Decor_3, Decor_4, Decor_5, Decor_6, Decor_7, Decor_8, Decor_9, Decor_10, Decor_11, Decor_12]
snap_fit_tolerance = 0.16;
$fn = 72;
full_initial_font = str(initial_font, ":style=Bold");
full_arabic_font = str(arabic_font, ":style=Bold");
// D3_MONOGRAM_DIRECT
is_english_name = name_language == "English"; // D3_MONOGRAM_LANGUAGE
effective_protrusion = (name_style == "Flush_Inlay") ? 0.0 : name_protrusion;

// Direct font metrics only: no contour probing, optimization or mesh search.
initial_metrics = textmetrics(len(initial_letter)>0?initial_letter[0]:"A",font=full_initial_font,size=initial_size,halign="center",valign="baseline");
initial_width = max(.1,initial_metrics.size.x+initial_boldness);
initial_height = max(.1,initial_metrics.size.y+initial_boldness);
initial_center_x = initial_metrics.position.x+initial_metrics.size.x/2;
optical_center_y = initial_metrics.position.y+initial_metrics.size.y/2;
letter_top_y = initial_metrics.position.y+initial_metrics.size.y+initial_boldness/2;
letter_bot_y = initial_metrics.position.y-initial_boldness/2;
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

module hanging_loops_2d() {
    // D3_MONOGRAM_HANGING_GEOMETRY
}
module big_initial_2d() {
    union() {
        if (initial_boldness > 0) offset(r = initial_boldness / 2) raw_initial_2d();
        else raw_initial_2d();
        
        decorative_frame_2d();
        hanging_loops_2d();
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
 d3_fit(arabic_name,is_english_name?english_font:full_arabic_font,initial_size*3,initial_width*name_width_percent/100,initial_height*.92,is_english_name?"ltr":"rtl",is_english_name?"en":"ar",is_english_name?"Latn":"Arab");
}
module arabic_name_2d() {
    translate([initial_center_x+name_offset_x,optical_center_y+name_offset_y])
        rotate([0, 0, name_tilt_angle])
            scale([name_drag_scale,name_drag_scale])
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


module placed_name_2d() { arabic_name_2d(); }
module ornament_2d(kind) {
    // All shapes fit inside a unit-diameter circle.
    scale(.86) {
        if(kind=="Heart") union(){
            translate([-.19,.13]) circle(r=.27);
            translate([.19,.13]) circle(r=.27);
            polygon([[-.43,.05],[0,-.48],[.43,.05]]);
        }
        else if(kind=="Butterfly") union(){
            for(side=[-1,1]) scale([side,1]){
                translate([.22,.19]) rotate(-28) scale([.25,.28]) circle(r=1);
                translate([.18,-.16]) rotate(25) scale([.20,.23]) circle(r=1);
            }
            scale([.075,.38]) circle(r=1);
        }
        else if(kind=="Star")
            polygon([for(i=[0:9]) let(a=90+i*36,r=i%2==0?.5:.22) [r*cos(a),r*sin(a)]]);
        else if(kind=="Moon") difference(){circle(r=.49);translate([.23,.12])circle(r=.40);}
        else if(kind=="Flower") union(){
            circle(r=.19);
            for(a=[0:72:359]) rotate(a) translate([.27,0]) circle(r=.21);
        }
        else if(kind=="Crown")
            polygon([[-.46,-.29],[.46,-.29],[.40,.33],[.17,.10],[0,.46],[-.17,.10],[-.40,.33]]);
    }
}
module raw_decoration_2d(i) {
    kinds=[decoration_type,decoration_2_type,decoration_3_type,decoration_4_type,decoration_5_type,decoration_6_type,decoration_7_type,decoration_8_type,decoration_9_type,decoration_10_type,decoration_11_type,decoration_12_type];
    sizes=[decoration_size,decoration_2_size,decoration_3_size,decoration_4_size,decoration_5_size,decoration_6_size,decoration_7_size,decoration_8_size,decoration_9_size,decoration_10_size,decoration_11_size,decoration_12_size];
    xs=[decoration_x,decoration_2_x,decoration_3_x,decoration_4_x,decoration_5_x,decoration_6_x,decoration_7_x,decoration_8_x,decoration_9_x,decoration_10_x,decoration_11_x,decoration_12_x];
    ys=[decoration_y,decoration_2_y,decoration_3_y,decoration_4_y,decoration_5_y,decoration_6_y,decoration_7_y,decoration_8_y,decoration_9_y,decoration_10_y,decoration_11_y,decoration_12_y];
    angles=[decoration_rotation,decoration_2_rotation,decoration_3_rotation,decoration_4_rotation,decoration_5_rotation,decoration_6_rotation,decoration_7_rotation,decoration_8_rotation,decoration_9_rotation,decoration_10_rotation,decoration_11_rotation,decoration_12_rotation];
    mx=[decoration_mirror_x,decoration_2_mirror_x,decoration_3_mirror_x,decoration_4_mirror_x,decoration_5_mirror_x,decoration_6_mirror_x,decoration_7_mirror_x,decoration_8_mirror_x,decoration_9_mirror_x,decoration_10_mirror_x,decoration_11_mirror_x,decoration_12_mirror_x];
    my=[decoration_mirror_y,decoration_2_mirror_y,decoration_3_mirror_y,decoration_4_mirror_y,decoration_5_mirror_y,decoration_6_mirror_y,decoration_7_mirror_y,decoration_8_mirror_y,decoration_9_mirror_y,decoration_10_mirror_y,decoration_11_mirror_y,decoration_12_mirror_y];
    if(kinds[i-1]!="None")
        translate([initial_center_x+xs[i-1],optical_center_y+ys[i-1]])
        rotate(angles[i-1]) scale([sizes[i-1]*(mx[i-1]?-1:1),sizes[i-1]*(my[i-1]?-1:1)]) ornament_2d(kinds[i-1]);
}
// Keep disjoint color volumes even when the user overlaps ornaments.
module decoration_2d(i) {
    difference(){
        raw_decoration_2d(i);
        offset(delta=.02) placed_name_2d();
        if(i>1) for(j=[1:i-1]) offset(delta=.02) raw_decoration_2d(j);
    }
}
module foreground_2d() { union(){ placed_name_2d(); for(i=[1:12]) decoration_2d(i); } }
module name_backing_2d() {
    if(show_name_backing) offset(r=name_outline) placed_name_2d();
}
module core_2d() {
 union() {
   big_initial_2d();
   // Join optional frame and initial with two short decorative rails.
   if(frame_style!="None") { translate([0,optical_center_y]) square([frame_outer_d*.94,3],center=true); translate([0,optical_center_y]) square([3,frame_outer_d*.94],center=true); }
 }
}

embed_depth=min(initial_thickness-.8,max(.8,name_embed_depth));

name_front_z=initial_thickness+effective_protrusion;

name_back_z=initial_thickness-embed_depth;

module face_solid_3d(clearance=0) {
    translate([0,0,name_back_z])
        linear_extrude(height=name_front_z-name_back_z,convexity=10)
            offset(delta=clearance) children();
}
module name_solid_3d(clearance=0) { face_solid_3d(clearance) placed_name_2d(); }
module decoration_solid_3d(i) { face_solid_3d() decoration_2d(i); }
// Optional edge treatment affects only the letter and its backing. Default
// flat geometry remains identical. Keep the edge radius small at thin details.
module letter_outline_2d(){union(){core_2d();name_backing_2d();}}
module finished_letter_3d(){
    rr=min(edge_radius,initial_thickness/5,show_name_backing?name_outline*.45:1);
    if(edge_finish=="Flat") linear_extrude(height=initial_thickness,convexity=10) letter_outline_2d();
    else minkowski(){
        translate([0,0,rr]) linear_extrude(initial_thickness-2*rr,convexity=10)
            offset(delta=-rr) letter_outline_2d();
        if(edge_finish=="Chamfer") rotate_extrude($fn=16)
            polygon([[0,-rr],[rr,0],[0,rr]]);
        else sphere(r=rr,$fn=16);
    }
}
module build_english_initial_3d() {
    difference(){
        finished_letter_3d();
        if(export_part!="All")
            face_solid_3d((export_part=="Side_By_Side_SnapFit"||export_part=="SnapFit_Initial")?snap_fit_tolerance:0) foreground_2d();
    }
}
module build_arabic_name_3d() { name_solid_3d(); }
// A tiny fixed cut gives the original letter a flat foot, without a pedestal.
module apply_standing_base_cut() {
    if(hanging_loop=="None" && frame_style=="None") difference(){
        children();
        translate([-500,letter_bot_y-40,-1])
            cube([1000,40.4,initial_thickness+effective_protrusion+5]);
    } else children();
}

// ============================================================================
// MAIN ROUTER | التجميع والتصدير النهائي
// ============================================================================

// The installed positions are shared by preview, STL and 3MF.
if (export_part == "All") {
    apply_standing_base_cut() union(){
        build_english_initial_3d();
        build_arabic_name_3d();
        for(i=[1:12]) decoration_solid_3d(i);
    }
} else if (export_part == "English_Initial") {
    apply_standing_base_cut() build_english_initial_3d();
} else if (export_part == "Arabic_Name") {
    apply_standing_base_cut() build_arabic_name_3d();
} else if (export_part == "Decor_1") {
    apply_standing_base_cut() decoration_solid_3d(1);
} else if (export_part == "Decor_2") {
    apply_standing_base_cut() decoration_solid_3d(2);
} else if (export_part == "Decor_3") {
    apply_standing_base_cut() decoration_solid_3d(3);
} else if (export_part == "Decor_4") {
    apply_standing_base_cut() decoration_solid_3d(4);
} else if (export_part == "Decor_5") {
    apply_standing_base_cut() decoration_solid_3d(5);
} else if (export_part == "Decor_6") {
    apply_standing_base_cut() decoration_solid_3d(6);
} else if (export_part == "Decor_7") {
    apply_standing_base_cut() decoration_solid_3d(7);
} else if (export_part == "Decor_8") {
    apply_standing_base_cut() decoration_solid_3d(8);
} else if (export_part == "Decor_9") {
    apply_standing_base_cut() decoration_solid_3d(9);
} else if (export_part == "Decor_10") {
    apply_standing_base_cut() decoration_solid_3d(10);
} else if (export_part == "Decor_11") {
    apply_standing_base_cut() decoration_solid_3d(11);
} else if (export_part == "Decor_12") {
    apply_standing_base_cut() decoration_solid_3d(12);
}
