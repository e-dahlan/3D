// ============================================================================
// Pro Bookmark Generator - 22 Shapes + Independent Font Sizes & Tassel Loop
// مولّد فواصل الكتب - 22 شكلاً + تحكم منفصل بحجم كل نص وحلقة التعليقة
// ============================================================================

/* [1. Text & Orientation - النص واتجاه الكتابة] */
language = "Arabic"; // [Arabic:Arabic (عربي), English:English (إنجليزي)]
text_orientation = "Both"; // [Both:Both Head & Blade (في الرأس واللسان معاً), Vertical_Blade:Vertical on Blade (بالطول على اللسان فقط), Horizontal_Head:Horizontal on Head (بالعرض على الرأس فقط)]
bookmark_text = "اقرأ باسم ربك";
head_short_text = "اقرأ";
arabic_font = "Aref Ruqaa"; // [Aref Ruqaa:Aref Ruqaa (خط الرقعة), Amiri:Amiri (نسخ), Cairo:Cairo (كايرو), Noto Kufi Arabic:Noto Kufi Arabic (كوفي), Traditional Arabic:Traditional Arabic (تقليدي)]
english_font = "Liberation Serif"; // [Liberation Serif:Serif, Liberation Sans:Sans, Times New Roman:Times New Roman, Arial:Arial]

/* [2. Independent Font Sizes & Positions - تحكم منفصل بحجم وموقع كل نص] */
head_font_size = 13.5; // [6:0.5:30]
head_text_offset_y = 0.0; // [-15:0.5:15]
blade_font_size = 12.5; // [6:0.5:26]
blade_text_offset_y = -10.0; // [-45:1:30]

/* [3. Top Head Shape (22 Shapes) - شكل رأس الفاصل] */
head_shape = "Islamic_Star_8"; // [Islamic_Star_8:1. Islamic 8-Point Star (نجمة ثمانية إسلامية), Circle:2. Classic Circle (دائرة), Rounded_Square:3. Rounded Square (مربع ناعم), Diamond:4. Diamond (معين), Hexagon:5. Hexagon (سداسي), Octagon:6. Octagon (ثماني), Heart:7. Heart (قلب), Crescent_Moon:8. Crescent Moon (هلال), Flower_6:9. 6-Petal Flower (زهرة سداسية), Flower_8:10. 8-Petal Flower (زهرة ثمانية), Cloud:11. Cloud (سحابة), Royal_Shield:12. Royal Shield (درع ملكي), Islamic_Arch:13. Islamic Arch (قوس إسلامي), Star_5:14. 5-Point Star (نجمة خماسية), Star_6:15. 6-Point Star (نجمة سداسية), Sunburst_12:16. 12-Point Sunburst (شمس مشرقة), Scalloped_Circle:17. Scalloped Badge (دائرة مزركشة), Teardrop:18. Teardrop (قطرة ماء), Oval_Medallion:19. Oval Medallion (بيضاوي), Clover_4:20. 4-Leaf Clover (نفل رباعي), Crown:21. Crown (تاج), Lantern_Fanous:22. Ramadan Lantern (فانوس)]
head_size = 42; // [26:1:65]

/* [4. Tassel Loop Controls - التحكم بحلقة التعليقة] */
add_tassel_hole = true;
// Adjust loop position (- closer / + further) | تقريب (-) أو إبعاد (+) حلقة التعليقة (مم)
tassel_offset_y = 1.0; // [-18:0.5:12]
tassel_outer_d = 9.0; // [6:0.5:14]
tassel_hole_d = 4.0; // [2.5:0.5:8]

/* [5. Blade Dimensions & Thickness - أبعاد اللسان والسماكة] */
blade_length = 125; // [85:5:180]
blade_width = 24; // [16:1:40]
blade_tip_style = "Pointed"; // [Pointed:Pointed Arrow (مدبب), Rounded:Rounded (دائري), Flat:Flat (مستقيم)]
base_thickness = 0.8; // [0.6:0.1:1.6]
raised_height = 0.8; // [0.4:0.1:1.6]

/* [6. Connections & Export - الربط والتصدير] */
fuse_arabic_dots = true;
arabic_cursive_weld = 1.0; // [0.0:0.1:2.0]
export_part = "All"; // [All:All (الكل), Base_Plate:Base Plate (القاعدة), Raised_Art:Raised Text & Rim (النص والإطار)]

/* [Hidden] */
$fn = 64;
active_font = (language == "Arabic") ? str(arabic_font, ":style=Bold") : str(english_font, ":style=Bold");
txt_dir = (language == "Arabic") ? "rtl" : "ltr";
txt_lang = (language == "Arabic") ? "ar" : "en";
txt_script = (language == "Arabic") ? "Arab" : "Latn";

module poly_star(points, r_out, r_in) {
    pts = [for (i = [0 : points * 2 - 1])
        let (a = i * 180 / points, r = (i % 2 == 0) ? r_out : r_in)
        [r * cos(a), r * sin(a)]
    ];
    polygon(pts);
}

module render_head_shape(s) {
    r = s / 2;
    if (head_shape == "Circle") circle(r = r);
    else if (head_shape == "Rounded_Square") offset(r = 4) square([s - 8, s - 8], center = true);
    else if (head_shape == "Diamond") rotate([0, 0, 45]) offset(r = 3) square([s * 0.72 - 6, s * 0.72 - 6], center = true);
    else if (head_shape == "Hexagon") rotate([0, 0, 30]) circle(r = r, $fn = 6);
    else if (head_shape == "Octagon") rotate([0, 0, 22.5]) circle(r = r, $fn = 8);
    else if (head_shape == "Islamic_Star_8") {
        square([s * 0.72, s * 0.72], center = true);
        rotate([0, 0, 45]) square([s * 0.72, s * 0.72], center = true);
    }
    else if (head_shape == "Heart") {
        scale([s/31, s/31]) translate([0, 1]) union() {
            translate([-7, 5]) circle(r = 8.5);
            translate([ 7, 5]) circle(r = 8.5);
            polygon([[-15.2, 2.5], [15.2, 2.5], [0, -14]]);
        }
    }
    else if (head_shape == "Crescent_Moon") {
        difference() { circle(r = r); translate([r * 0.38, r * 0.12]) circle(r = r * 0.82); }
    }
    else if (head_shape == "Flower_6") {
        for (i = [0:5]) rotate([0, 0, i * 60]) translate([r * 0.45, 0]) circle(r = r * 0.52);
        circle(r = r * 0.5);
    }
    else if (head_shape == "Flower_8") {
        for (i = [0:7]) rotate([0, 0, i * 45]) translate([r * 0.48, 0]) circle(r = r * 0.45);
        circle(r = r * 0.55);
    }
    else if (head_shape == "Cloud") {
        scale([s/42, s/32]) union() {
            translate([-10, -2]) circle(r = 8); translate([10, -2]) circle(r = 8);
            translate([-4, 4]) circle(r = 9); translate([5, 3]) circle(r = 8);
            translate([0, -4]) square([22, 12], center = true);
        }
    }
    else if (head_shape == "Royal_Shield") {
        hull() {
            translate([-r * 0.75, r * 0.65]) circle(r = 3); translate([r * 0.75, r * 0.65]) circle(r = 3);
            translate([-r * 0.80, -r * 0.1]) circle(r = 3); translate([r * 0.80, -r * 0.1]) circle(r = 3);
            translate([0, -r]) circle(r = 2);
        }
    }
    else if (head_shape == "Islamic_Arch") {
        hull() {
            translate([-r * 0.75, -r * 0.85]) square([r * 1.5, r * 0.9]);
            translate([0, r * 0.95]) circle(r = 2);
            translate([-r * 0.65, r * 0.15]) circle(r = r * 0.35);
            translate([ r * 0.65, r * 0.15]) circle(r = r * 0.35);
        }
    }
    else if (head_shape == "Star_5") rotate([0, 0, 18]) poly_star(5, r, r * 0.48);
    else if (head_shape == "Star_6") poly_star(6, r, r * 0.55);
    else if (head_shape == "Sunburst_12") poly_star(12, r, r * 0.72);
    else if (head_shape == "Scalloped_Circle") {
        for (i = [0:11]) rotate([0, 0, i * 30]) translate([r * 0.78, 0]) circle(r = r * 0.24);
        circle(r = r * 0.82);
    }
    else if (head_shape == "Teardrop") {
        hull() { translate([0, -r * 0.25]) circle(r = r * 0.75); translate([0, r * 0.95]) circle(r = 1.5); }
    }
    else if (head_shape == "Oval_Medallion") scale([1.15, 0.85]) circle(r = r);
    else if (head_shape == "Clover_4") {
        for (i = [0:3]) rotate([0, 0, i * 90 + 45]) translate([r * 0.42, 0]) circle(r = r * 0.52);
    }
    else if (head_shape == "Crown") {
        polygon([[-r*0.75, -r*0.6], [r*0.75, -r*0.6], [r*0.9, r*0.5], [r*0.42, 0], [0, r*0.75], [-r*0.42, 0], [-r*0.9, r*0.5]]);
    }
    else if (head_shape == "Lantern_Fanous") {
        hull() {
            translate([0, r * 0.95]) circle(r = 3);
            translate([-r * 0.65, r * 0.35]) circle(r = 2); translate([r * 0.65, r * 0.35]) circle(r = 2);
            translate([-r * 0.45, -r * 0.65]) circle(r = 2); translate([r * 0.45, -r * 0.65]) circle(r = 2);
            translate([0, -r * 0.9]) circle(r = 4);
        }
    }
}

module bookmark_base_2d() {
    y_head = blade_length / 2;
    y_tassel = y_head + (head_size / 2) + tassel_offset_y;
    difference() {
        union() {
            translate([0, y_head]) {
                render_head_shape(head_size);
                if(text_orientation!="Vertical_Blade")offset(r=2)square([head_size*.49,head_size*.33],center=true);
            }
            if (add_tassel_hole) hull(){
                translate([0,y_tassel])circle(d=tassel_outer_d);
                translate([0,y_head])circle(d=max(4,tassel_outer_d*.65));
            }
            hull() {
                translate([0, y_head - 4]) circle(d = blade_width);
                if (blade_tip_style == "Rounded")
                    translate([0, -blade_length / 2 + blade_width / 2]) circle(d = blade_width);
                else if (blade_tip_style == "Pointed") {
                    translate([0, -blade_length / 2 + 12]) square([blade_width, 2], center = true);
                    translate([0, -blade_length / 2]) circle(r = 1);
                } else
                    translate([0, -blade_length / 2 + 1]) square([blade_width, 2], center = true);
            }
        }
        if (add_tassel_hole) translate([0, y_tassel]) circle(d=min(tassel_hole_d,tassel_outer_d-2.4));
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
module text_with_weld(txt, sz, maxw, maxh) {
    union() {
        offset(r = 0.25)
            d3_fit(txt,active_font,sz,maxw,maxh,txt_dir,txt_lang,txt_script);
        if (language == "Arabic" && arabic_cursive_weld > 0)
            minkowski() {
                d3_fit(txt,active_font,sz,maxw,maxh,txt_dir,txt_lang,txt_script);
                square([arabic_cursive_weld, 0.2], center = true);
            }
        if (language == "Arabic" && fuse_arabic_dots)
            offset(r = -0.7) offset(r = 1.05)
                d3_fit(txt,active_font,sz,maxw,maxh,txt_dir,txt_lang,txt_script);
    }
}

module raised_layer_2d() {
    y_head_txt = blade_length/2 + max(-head_size*.10,min(head_size*.10,head_text_offset_y));
    union() {
        difference() {
            bookmark_base_2d();
            offset(r = -1.6) bookmark_base_2d();
        }
        if (text_orientation == "Vertical_Blade") {
            translate([0, blade_text_offset_y]) rotate([0, 0, 90]) text_with_weld(bookmark_text,blade_font_size,max(10,blade_length-2*abs(blade_text_offset_y)-25),blade_width-6);
        } else if (text_orientation == "Horizontal_Head") {
            translate([0, y_head_txt]) text_with_weld(bookmark_text,head_font_size,head_size*.49,head_size*.33);
        } else {
            translate([0, blade_text_offset_y]) rotate([0, 0, 90]) text_with_weld(bookmark_text,blade_font_size,max(10,blade_length-2*abs(blade_text_offset_y)-25),blade_width-6);
            if (head_short_text != "")
                translate([0, y_head_txt]) text_with_weld(head_short_text,head_font_size,head_size*.49,head_size*.33);
        }
    }
}

if (export_part == "All" || export_part == "Base_Plate")
    color("#1D3557") linear_extrude(height = base_thickness) bookmark_base_2d();

if (export_part == "All" || export_part == "Raised_Art")
    color("#E9C46A") translate([0, 0, base_thickness]) linear_extrude(height = raised_height) intersection(){raised_layer_2d();bookmark_base_2d();}