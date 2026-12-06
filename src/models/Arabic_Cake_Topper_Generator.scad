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
line_spacing = 30; // [12:1:45]

/* [2. Backing Plate Style - نمط اللوحة الخلفية] */
backing_style = "Solid_Cloud_Plaque"; // [Solid_Cloud_Plaque:Solid Connected Plaque (لوحة مصمتة خلف النص), Tight_Silhouette:Tight Letter Outline (متتبع لحواف الحروف)]
backing_padding = 3.5; // [1.8:0.2:8.0]
base_thickness = 2.2; // [1.6:0.2:4.0]
text_protrusion = 1.4; // [0.4:0.2:3.0]

/* [3. Cake Spike Settings - عصا التثبيت] */
stick_length = 50; // [35:5:110]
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
   if(top_line==""&&bottom_line=="")translate([0,16])offset(r=3)square([25,10],center=true);
   if(backing_style=="Tight_Silhouette") offset(r=backing_padding) topper_text_2d();
   else offset(r=backing_padding) hull() topper_text_2d();
   if(double_sticks) {
      for(x=[-stick_spacing/2,stick_spacing/2]) {
        single_spike(x);
        hull(){translate([x,18])circle(r=stick_width/2);
          intersection(){offset(r=backing_padding) topper_text_2d();translate([0,16])square([1000,20],center=true);}
          translate([0,16+((bottom_line==""?0:line_spacing)/2)])circle(r=stick_width/2);
        }
      }
   } else {
      single_spike(0);
      hull(){translate([0,18])circle(r=stick_width/2);offset(r=backing_padding*.7)topper_text_2d();}
   }
   // Keep both lines, dots and spikes in the same solid even for widely spaced text.
   hull(){offset(r=backing_padding*.55)topper_text_2d();translate([0,16])circle(r=stick_width/2);}
 }
}

if (export_part == "All" || export_part == "Backing_Stick")
    color("#D4AF37") linear_extrude(height = base_thickness) topper_backing_2d();

if (export_part == "All" || export_part == "Front_Text")
    color("#FFFFFF") translate([0,0,base_thickness-(export_part=="All"?.05:0)]) linear_extrude(height=text_protrusion+(export_part=="All"?.05:0)) topper_text_2d();