// ============================================================================
// Pro Snap-On Cable & Wire Label Clip Generator (Fast Top-Color Print)
// مولّد مشابك تنظيم الأسلاك والكابلات - طباعة سريعة بدون دعامات
// ============================================================================

/* [1. Label Text - نص المشبك] */
language = "Arabic"; // [Arabic:Arabic (عربي), English:English (إنجليزي)]
label_text = "راوتر";
arabic_font = "Cairo"; // [Cairo:Cairo (كايرو واضح), Noto Kufi Arabic:Noto Kufi Arabic (كوفي), Amiri:Amiri (نسخ), Aref Ruqaa:Aref Ruqaa (رقعة), Traditional Arabic:Traditional Arabic (تقليدي)]
english_font = "Liberation Sans"; // [Liberation Sans:Sans Bold, Arial:Arial, Liberation Serif:Serif]
font_size = 8.0; // [4.5:0.5:16.0]

/* [2. Cable & Plate Size - مقاس السلك واللوحة] */
cable_diameter = 5.5; // [3.0:0.5:15.0]
plate_length = 40; // [24:1:80]
plate_width = 14; // [10:1:26]
plate_thickness = 1.6; // [1.2:0.2:3.0]
text_height = 0.8; // [0.4:0.2:2.0]

/* [3. Export - التصدير] */
export_part = "All"; // [All:All (الكل), Clip_Body:Clip Body (جسم المشبك), Label_Text:Label Text (النص البارز)]

/* [Hidden] */
$fn = 48;
active_font = (language == "Arabic") ? str(arabic_font, ":style=Bold") : str(english_font, ":style=Bold");
txt_dir = (language == "Arabic") ? "rtl" : "ltr";
txt_lang = (language == "Arabic") ? "ar" : "en";
txt_script = (language == "Arabic") ? "Arab" : "Latn";

module label_plate_2d() {
    hull() {
        translate([-plate_length / 2 + plate_width / 2, 0]) circle(d = plate_width);
        translate([ plate_length / 2 - plate_width / 2, 0]) circle(d = plate_width);
    }
}

module side_c_clip_2d() {
    r_in = cable_diameter / 2;
    wall = 1.7;
    r_out = r_in + wall;
    difference() {
        circle(r = r_out);
        circle(r = r_in);
        translate([0, -r_out]) square([cable_diameter * 0.72, r_out * 1.4], center = true);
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
module label_text_2d() {
    union() {
        offset(r = 0.15)
            d3_fit(label_text,active_font,font_size,plate_length-plate_width*.5-3,plate_width-3,txt_dir,txt_lang,txt_script);
        if (language == "Arabic")
            offset(r = -0.5) offset(r = 0.75)
                d3_fit(label_text,active_font,font_size,plate_length-plate_width*.5-3,plate_width-3,txt_dir,txt_lang,txt_script);
    }
}

if (export_part == "All" || export_part == "Clip_Body") {
    color("#2B2D42") {
        linear_extrude(height = plate_thickness) label_plate_2d();
        translate([0, -plate_width / 2 - cable_diameter / 2 + 0.2, 0])
            linear_extrude(height = cable_diameter + 3.2) side_c_clip_2d();
    }
}

if (export_part == "All" || export_part == "Label_Text") {
    color("#FFD166")
        translate([0, 0, plate_thickness])
            linear_extrude(height = text_height) label_text_2d();
}