// DAHLAN Originals · miniature decorative Egyptian plate · mm
// For personal display and keychains only; never a replacement for official plates.
// D3_CLEAN_COLLAPSED_FACES
/* [0. Terms of Use - شروط الاستخدام وإخلاء المسؤولية] */
terms_agreement = "Agree"; // [Agree:I Agree (أنا أوافق), Disagree:I Disagree (أنا أرفض)]
/* [1. Plate Setup - إعدادات اللوحة] */
egypt_category = "private"; // [private:Private, taxi:Taxi, transport:Transport and tractors, customs:Customs, commercial:Commercial, diplomatic:Diplomatic]
/* [2. Letters and Numbers - الحروف والأرقام] */
letters_count = 3; // [1:1 Letter (حرف واحد), 2:2 Letters (حرفان), 3:3 Letters (3 أحرف)]
letter_1 = "N"; // [A:أ - A, B:ب - B, G:ج - G, D:د - D, R:ر - R, S:س - S, C:ص - C, T:ط - T, E:ع - E, F:ف - F, K:ق - K, L:ل - L, M:م - M, N:ن - N, H:ه - H, W:و - W, Y:ى - Y]
letter_2 = "T"; // [A:أ - A, B:ب - B, G:ج - G, D:د - D, R:ر - R, S:س - S, C:ص - C, T:ط - T, E:ع - E, F:ف - F, K:ق - K, L:ل - L, M:م - M, N:ن - N, H:ه - H, W:و - W, Y:ى - Y]
letter_3 = "B"; // [A:أ - A, B:ب - B, G:ج - G, D:د - D, R:ر - R, S:س - S, C:ص - C, T:ط - T, E:ع - E, F:ف - F, K:ق - K, L:ل - L, M:م - M, N:ن - N, H:ه - H, W:و - W, Y:ى - Y]
digits_count = 3; // [1:1 Digit (رقم واحد), 2:2 Digits (رقمان), 3:3 Digits (3 أرقام), 4:4 Digits (4 أرقام)]
digit_1 = 3; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]
digit_2 = 9; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]
digit_3 = 5; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]
digit_4 = 0; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]
show_english_row = true;
/* [3. Size and Hanging - المقاس والتعليقة] */
size_preset = "Keychain"; // [Keychain:Keychain · 8 cm (ميدالية مفاتيح - 8 سم), Hanger:Mirror hanger · 12.5 cm (تعليقة مرآة - 12.5 سم), Desk_Plate:Desk display · 21 cm (لوحة عرض للمكتب - 21 سم), Custom:Custom width (مقاس مخصص للزينة)]
custom_width_mm = 125; // [40:5:250]
keychain_mode = "Left_Ear"; // [Left_Ear:Left Side Loop (حلقة جانبية يسار), Right_Ear:Right Side Loop (حلقة جانبية يمين), Top_Loop:Top Center Loop (حلقة علوية بالمنتصف), Top_Dual_Loops:Top Left and Right Loops (حلقتان علوية يمين ويسار), Corner_Hole:Top-Left Corner Hole (ثقب في الزاوية), None:None - Pure Display Plate (بدون تعليقة)]
keychain_hole_d = 4.0; // [2.5:0.5:8]
/* [4. Print and Export - الطباعة والتصدير] */
base_thickness = 2.4; // [1.6:0.2:6]
detail_height = 0.8; // [0.0:0.1:2]
inlay_embed_depth = 0.8; // [0.4:0.2:1.6]
/* [Colors] */
base_color = "#F3F4F6";
text_color = "#202124";
strip_color = "#439DC7";
/* [Hidden] */
export_part = "all"; // [all,part_1,part_2,part_3]
$fn=64;
assert(terms_agreement=="Agree","Decorative and personal use only. Please accept the terms to generate the model.");
// Locked open fonts selected for the traditional plate reference.
ar_font="Amiri:style=Bold";
en_font="Barlow Condensed:style=Bold";
w=size_preset=="Keychain"?80:size_preset=="Hanger"?125:size_preset=="Desk_Plate"?210:min(250,max(40,custom_width_mm));
h=w*.52;
r=w*.027;
edge=max(.7,w*.012);
inner_w=w-2*edge;
inner_h=h-2*edge;
bar=max(.65,w*.009);
header_h=(inner_h-bar)*.37;
body_h=inner_h-header_h-bar;
head_y=(inner_h-header_h)/2;
body_y=-(header_h+bar)/2;
field_w=(inner_w-bar)/2;
ear_r=keychain_hole_d/2+2.4;
ear_overlap=ear_r*.42;
dual_x=max(ear_r,w/2-ear_r-r-1);
corner_inset=max(r+1,keychain_hole_d/2+2.4);
hole_positions=keychain_mode=="Left_Ear"?[[-w/2-ear_r+ear_overlap,0]]:
 keychain_mode=="Right_Ear"?[[w/2+ear_r-ear_overlap,0]]:
 keychain_mode=="Top_Loop"?[[0,h/2+ear_r-ear_overlap]]:
 keychain_mode=="Top_Dual_Loops"?[[-dual_x,h/2+ear_r-ear_overlap],[dual_x,h/2+ear_r-ear_overlap]]:
 keychain_mode=="Corner_Hole"?[[-w/2+corner_inset,h/2-corner_inset]]:[];
function ar_letter(c)=let(keys=["A","B","G","D","R","S","C","T","E","F","K","L","M","N","H","W","Y"],vals=["أ","ب","ج","د","ر","س","ص","ط","ع","ف","ق","ل","م","ن","ه","و","ى"],m=[for(i=[0:len(keys)-1])if(keys[i]==c)i])len(m)>0?vals[m[0]]:"";
function ar_digit(n)=["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"][n];
letter_values=[letter_1,letter_2,letter_3];
digit_values=[digit_1,digit_2,digit_3,digit_4];
module rr(a,b,rad){q=max(.01,min(rad,min(a,b)/2-.01));hull()for(x=[-a/2+q,a/2-q],y=[-b/2+q,b/2-q])translate([x,y])circle(r=q);}
module outline(){
 difference(){
  union(){
   rr(w,h,r);
   if(keychain_mode!="Corner_Hole")for(pt=hole_positions)translate(pt)circle(r=ear_r);
  }
  for(pt=hole_positions)translate(pt)circle(d=keychain_hole_d);
 }
}
// Direct native glyph metrics: isolated Arabic glyphs and their Latin
// equivalents use the exact same x coordinate. No whole-row bidi reversal.
module cell_text(value,font,sz,max_w,max_h,dir="ltr"){
 m=textmetrics(value,font=font,size=sz,direction=dir);
 if(!is_undef(m)){
  f=min(1,max_w/max(.001,m.size.x),max_h/max(.001,m.size.y));
  scale([f,f])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=font,size=sz,direction=dir);
 } else text(value,font=font,size=min(sz,max_h*.8),halign="center",valign="center",direction=dir);
}
module stripe_shape(){
 intersection(){
  translate([0,head_y])square([inner_w,header_h],center=true);
  rr(inner_w,inner_h,max(.1,r-edge));
 }
}
module header_text(){
 // Keep EGYPT away from the optional internal corner hole.
 reserve=keychain_mode=="Corner_Hole"?keychain_hole_d+2*edge+1:0;
 translate([-inner_w*.25+reserve/2,head_y])cell_text("EGYPT",en_font,header_h*.77,max(3,field_w*.89-reserve),header_h*.65);
 translate([inner_w*.25,head_y])cell_text("مصر",ar_font,header_h*.87,field_w*.86,header_h*.75,"rtl");
}
module frame(){
 difference(){rr(w-.3,h-.3,max(.1,r-.15));rr(inner_w,inner_h,max(.1,r-edge));}
 translate([0,head_y-header_h/2-bar/2])square([inner_w,bar],center=true);
 translate([0,body_y])square([bar,body_h],center=true);
}
module cell_pair(x,ar,en,pitch){
 translate([x,body_y+(show_english_row?body_h*.135:0)])cell_text(ar,ar_font,body_h*(show_english_row?.90:1.07),pitch*.86,body_h*(show_english_row?.58:.82),"rtl");
 if(show_english_row)translate([x,body_y-body_h*.34])cell_text(en,en_font,body_h*.36,pitch*.76,body_h*.24);
}
module body_text(){
 nd=max(1,min(4,digits_count));nl=max(1,min(3,letters_count));
 // Keep LTR numeric cells and RTL letter cells independently centered.
 for(i=[0:nd-1]){
  x=-(inner_w+bar)/4+(i-(nd-1)/2)*field_w/nd;
  cell_pair(x,ar_digit(digit_values[i]),str(digit_values[i]),field_w/nd);
 }
 for(i=[0:nl-1]){
  x=(inner_w+bar)/4+((nl-1)/2-i)*field_w/nl;
  cell_pair(x,ar_letter(letter_values[i]),letter_values[i],field_w/nl);
 }
}
module black_art(){intersection(){outline();union(){frame();body_text();header_text();}}}
module colored_stripe(){difference(){intersection(){outline();stripe_shape();}black_art();}}
z_embed=min(inlay_embed_depth,base_thickness-.4);
z_start=base_thickness-z_embed;
module base_mesh(){
 difference(){
  linear_extrude(base_thickness)outline();
  translate([0,0,z_start])linear_extrude(z_embed+.1)union(){black_art();colored_stripe();}
 }
}
module art_mesh(){translate([0,0,z_start])linear_extrude(z_embed+detail_height)black_art();}
module stripe_mesh(){translate([0,0,z_start])linear_extrude(z_embed+detail_height*.4)colored_stripe();}
if(export_part=="all"){
 // Unified STL: solid base and the raised art, with no internal interfaces.
 linear_extrude(base_thickness)outline();
 if(detail_height>0){
  translate([0,0,base_thickness-.02])linear_extrude(detail_height*.4+.02)union(){black_art();intersection(){outline();stripe_shape();}}
  translate([0,0,base_thickness+detail_height*.4-.02])linear_extrude(detail_height*.6+.02)black_art();
 }
} else if(export_part=="part_1")color(base_color)base_mesh();
else if(export_part=="part_2")color(text_color)art_mesh();
else if(export_part=="part_3")color(strip_color)stripe_mesh();
