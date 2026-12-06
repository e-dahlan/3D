// Rebuild the independent, self-contained SCAD sources. The layouts are
// deliberately decorative interpretations, not official registration plates.
import {writeFileSync} from 'node:fs';
const sharedControls=`/* [3. Size and Hanging - المقاس والتعليقة] */
plate_format = "Wide"; // [Wide:Wide (مستطيلة طويلة), Compact:Compact (مستطيلة قصيرة)]
size_preset = "Keychain"; // [Keychain:Keychain 8 cm (ميدالية مفاتيح - 8 سم), Hanger:Mirror hanger 12.5 cm (تعليقة مرآة - 12.5 سم), Desk_Plate:Desk display 18 cm (لوحة عرض - 18 سم), Custom:Custom width (مقاس مخصص للزينة)]
custom_width_mm = 125; // [50:5:210]
keychain_mode = "Left_Ear"; // [Left_Ear:Left Side Loop (حلقة جانبية يسار), Right_Ear:Right Side Loop (حلقة جانبية يمين), Top_Loop:Top Center Loop (حلقة علوية بالمنتصف), Top_Dual_Loops:Top Left and Right Loops (حلقتان علوية يمين ويسار), Corner_Hole:Top-Left Corner Hole (ثقب في الزاوية), None:None - Pure Display Plate (بدون تعليقة)]
keychain_hole_d = 4.0; // [2.5:0.5:8]
/* [4. Print and Export - الطباعة والتصدير] */
base_thickness = 2.4; // [1.6:0.2:6]
detail_height = 0.8; // [0:0.1:2]
inlay_embed_depth = 0.8; // [0.4:0.2:1.6]
`;
const common=`
$fn=64;
assert(terms_agreement=="Agree","Decorative and personal use only. Please accept the terms to generate the model.");
ar_font="Cairo:style=Bold";
en_font="Barlow Condensed:style=Bold";
w=size_preset=="Keychain"?80:size_preset=="Hanger"?125:size_preset=="Desk_Plate"?180:min(210,max(50,custom_width_mm));
h=max(25,w*(plate_format=="Compact"?.54:.35));
r=max(1.4,min(w,h)*.065);
edge=max(1.05,w*.014);
rim=max(.68,w*.009);
ear_r=keychain_hole_d/2+2.4;
ear_overlap=ear_r*.42;
dual_x=max(ear_r,w/2-ear_r-r-1);
corner_inset=max(r+1,keychain_hole_d/2+2.4);
hole_positions=keychain_mode=="Left_Ear"?[[-w/2-ear_r+ear_overlap,0]]:
 keychain_mode=="Right_Ear"?[[w/2+ear_r-ear_overlap,0]]:
 keychain_mode=="Top_Loop"?[[0,h/2+ear_r-ear_overlap]]:
 keychain_mode=="Top_Dual_Loops"?[[-dual_x,h/2+ear_r-ear_overlap],[dual_x,h/2+ear_r-ear_overlap]]:
 keychain_mode=="Corner_Hole"?[[-w/2+corner_inset,h/2-corner_inset]]:[];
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
module cell_text(value,font,sz,max_w,max_h,dir="ltr"){
 if(len(value)>0&&max_w>0&&max_h>0){
  m=textmetrics(value,font=font,size=sz,direction=dir);
  if(!is_undef(m)){
   f=min(1,max_w/max(.001,m.size.x),max_h/max(.001,m.size.y));
   scale([f,f])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=font,size=sz,direction=dir);
  } else text(value,font=font,size=min(sz,max_h*.8),halign="center",valign="center",direction=dir);
 }
}
function latin_digit(c)=let(a=["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"],b=["۰","۱","۲","۳","۴","۵","۶","۷","۸","۹"],m=[for(i=[0:9])if(c==a[i]||c==b[i]||c==str(i))i])len(m)?str(m[0]):"";
function digit_string(s,i=0,out="")=i>=len(s)?out:digit_string(s,i+1,str(out,latin_digit(s[i])));
function cut_string(s,n,i=0,out="")=i>=min(n,len(s))?out:cut_string(s,n,i+1,str(out,s[i]));
serial_raw=digit_string(plate_serial);
serial=len(serial_raw)?cut_string(serial_raw,serial_limit):"0";
function ar_digit(c)=["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"][ord(c)-48];
function ar_number(s,i=0,out="")=i>=len(s)?out:ar_number(s,i+1,str(out,ar_digit(s[i])));
// All artwork stays inside a rounded printable face, away from the ring.
module face_mask(){
 difference(){
  rr(w-2*edge,h-2*edge,max(.5,r-edge));
  for(pt=hole_positions)translate(pt)circle(d=keychain_hole_d+1.5);
 }
}
accent_left=-w/2+edge+rim;
accent_w=max(3.8,w*.125);
reserve=keychain_mode=="Corner_Hole"?max(0,corner_inset+keychain_hole_d/2+1.3-(edge+rim+accent_w)):0;
xlo=accent_left+accent_w+max(1.5,w*.018)+reserve;
xhi=w/2-edge-max(1.5,w*.018);
cw=xhi-xlo;
cx=(xlo+xhi)/2;
top=h/2-edge;
bottom=-h/2+edge;
face_h=top-bottom;
header_h=face_h*.27;
footer_h=face_h*.18;
header_y=top-header_h/2;
body_top=top-header_h;
body_bottom=bottom+footer_h;
body_h=body_top-body_bottom;
body_y=(body_top+body_bottom)/2;
footer_y=bottom+footer_h/2;
module frame(){
 difference(){
  rr(w-.44,h-.44,max(.5,r-.22));
  rr(w-.44-2*rim,h-.44-2*rim,max(.35,r-.22-rim));
 }
}
// Accent is a souvenir stripe; no official emblem, security mark or seal.
module straight_accent(){
 translate([accent_left+accent_w/2,0])square([accent_w,h-2*edge-2*rim],center=true);
}
module serrated_accent(teeth){
 y0=-h/2+edge+rim;
 y1=h/2-edge-rim;
 a=accent_left;b=accent_left+accent_w;
 depth=min(accent_w*.37,(y1-y0)/(2*teeth));
 polygon(concat([[a,y0],[b,y0]],
 [for(i=[1:teeth*2-1]) [b-(i%2?depth:0),y0+(y1-y0)*i/(teeth*2)]],[[b,y1],[a,y1]]));
}
module name_pair(ar,en,x=cx,span=cw){
 translate([x-span*.25,header_y])cell_text(en,en_font,header_h*.76,span*.46,header_h*.64);
 translate([x+span*.25,header_y])cell_text(ar,ar_font,header_h*.8,span*.46,header_h*.73,"rtl");
}
module body_serial(x,span,y=body_y,height=body_h){
 if(show_arabic_numbers){
  translate([x,y+height*.20])cell_text(serial,en_font,height*.70,span,height*.51);
  translate([x,y-height*.30])cell_text(ar_number(serial),ar_font,height*.32,span,height*.28);
 } else translate([x,y])cell_text(serial,en_font,height*1.04,span,height*.85);
}
module code_field(value,x,span,y=body_y,height=body_h){
 translate([x,y])cell_text(value,en_font,height*.90,span,height*.72);
}
module footer(){
 // Fixed visible miniature designation, separate from editable characters.
 translate([cx,footer_y])cell_text("DAHLAN  ·  DECOR",en_font,footer_h*.66,cw*.80,footer_h*.62);
}
module accent(){intersection(){face_mask();country_accent();}}
module details(){
 difference(){
  union(){
   intersection(){outline();frame();}
   intersection(){face_mask();union(){country_art();footer();}}
  }
  accent();
  for(pt=hole_positions)translate(pt)circle(d=keychain_hole_d+1.5);
 }
}
module art_mask(){union(){details();accent();}}
z_embed=min(inlay_embed_depth,base_thickness-.4);
z_start=base_thickness-z_embed;
module base_mesh(){
 difference(){
  linear_extrude(base_thickness)outline();
  translate([0,0,z_start])linear_extrude(z_embed+.1)art_mask();
 }
}
if(export_part=="all"){
 linear_extrude(base_thickness)outline();
 if(detail_height>0)translate([0,0,base_thickness-.02])linear_extrude(detail_height+.02)art_mask();
} else if(export_part=="part_1")color(base_color)base_mesh();
else if(export_part=="part_2")color(text_color)translate([0,0,z_start])linear_extrude(z_embed+detail_height)details();
else if(export_part=="part_3")color(accent_color)translate([0,0,z_start])linear_extrude(z_embed+detail_height)accent();
`;
const data=[
 {id:'uae_plate',country:'UAE',setup:`emirate = "Dubai"; // [Dubai:Dubai (دبي), AbuDhabi:Abu Dhabi (أبوظبي), Sharjah:Sharjah (الشارقة), Ajman:Ajman (عجمان), UmmAlQuwain:Umm Al Quwain (أم القيوين), RasAlKhaimah:Ras Al Khaimah (رأس الخيمة), Fujairah:Fujairah (الفجيرة)]
`,input:`emirate_code = "A";
region_number = "12";
`,text:'#202124',accent:'#BA1E32',limit:5,art:`
function city_ar(c)=c=="Dubai"?"دبي":c=="AbuDhabi"?"أبوظبي":c=="Sharjah"?"الشارقة":c=="Ajman"?"عجمان":c=="UmmAlQuwain"?"أم القيوين":c=="RasAlKhaimah"?"رأس الخيمة":"الفجيرة";
function city_en(c)=c=="Dubai"?"DUBAI":c=="AbuDhabi"?"ABU DHABI":c=="Sharjah"?"SHARJAH":c=="Ajman"?"AJMAN":c=="UmmAlQuwain"?"UMM AL QUWAIN":c=="RasAlKhaimah"?"RAS AL KHAIMAH":"FUJAIRAH";
code=(emirate=="AbuDhabi"||emirate=="Sharjah")?cut_string(digit_string(region_number),2):cut_string(emirate_code,2);
module country_accent(){straight_accent();}
module country_art(){
 name_pair(city_ar(emirate),city_en(emirate));
 code_w=cw*.23;
 code_field(code,xlo+code_w/2,code_w*.86);
 translate([xlo+code_w,body_y])square([max(.65,w*.007),body_h*.69],center=true);
 body_serial(xlo+code_w+(cw-code_w)/2,(cw-code_w)*.90);
}`},
 {id:'bahrain_plate',country:'Bahrain',setup:'',input:'',text:'#19497F',accent:'#CE2038',limit:6,art:`
module country_accent(){serrated_accent(5);}
module country_art(){
 if(plate_format=="Wide"){
  label_w=cw*.27;
  translate([xhi-label_w/2,body_y+body_h*.24])cell_text("البحرين",ar_font,body_h*.43,label_w*.91,body_h*.34,"rtl");
  translate([xhi-label_w/2,body_y-body_h*.23])cell_text("BAHRAIN",en_font,body_h*.37,label_w*.91,body_h*.32);
  translate([cx,header_y])cell_text("مملكة البحرين",ar_font,header_h*.80,cw*.86,header_h*.72,"rtl");
  body_serial(xlo+(cw-label_w)/2,(cw-label_w)*.91);
 } else {
  name_pair("البحرين","BAHRAIN");
  body_serial(cx,cw*.92);
 }
}`},
 {id:'qatar_plate',country:'Qatar',setup:`qatar_style = "Classic"; // [Classic:Classic maroon (عنابي تقليدي), Modern:Modern lettered (حديث بحرف)]
`,input:`qatar_series = "Q"; // [Q,T,R]
`,text:'#202124',accent:'#8A1538',limit:6,art:`
module country_accent(){if(qatar_style=="Classic")serrated_accent(9);else straight_accent();}
module country_art(){
 name_pair("قطر","QATAR");
 if(qatar_style=="Modern"){
  cw_code=cw*.18;
  code_field(qatar_series,xlo+cw_code/2,cw_code*.90);
  body_serial(xlo+cw_code+(cw-cw_code)/2,(cw-cw_code)*.94);
 } else body_serial(cx,cw*.94);
}`},
 {id:'kuwait_plate',country:'Kuwait',setup:'',input:`region_number = "12";
`,text:'#202124',accent:'#16804A',limit:5,art:`
module country_accent(){
 difference(){
  straight_accent();
  translate([accent_left+accent_w/2,0])rotate(90)cell_text("KUWAIT",en_font,h*.24,(h-2*edge-2*rim)*.78,accent_w*.70);
 }
}
module country_art(){
 translate([xlo+cw*.13,header_y])cell_text(cut_string(digit_string(region_number),2),en_font,header_h*.85,cw*.22,header_h*.72);
 translate([xlo+cw*.63,header_y])cell_text("دولة الكويت",ar_font,header_h*.85,cw*.68,header_h*.73,"rtl");
 body_serial(cx,cw*.94);
}`},
 {id:'jordan_plate',country:'Jordan',setup:'',input:`region_number = "12";
`,text:'#202124',accent:'#267B51',limit:5,art:`
module country_accent(){
 // A small two-tone ornament, rather than an official colored category panel.
 translate([accent_left+accent_w/2,0])polygon([[-accent_w/2,-h*.31],[accent_w/2,0],[-accent_w/2,h*.31]]);
}
module country_art(){
 if(plate_format=="Wide"){
  label_w=cw*.25;
  lx=xlo+label_w/2;
  translate([lx,body_y+body_h*.25])cell_text("الأردن",ar_font,body_h*.47,label_w*.91,body_h*.38,"rtl");
  translate([lx,body_y-body_h*.24])cell_text("JORDAN",en_font,body_h*.39,label_w*.94,body_h*.34);
  row_w=cw-label_w; row_x=xlo+label_w; code_w=row_w*.25;
  translate([row_x+row_w/2,header_y])cell_text("JORDAN",en_font,header_h*.72,row_w*.88,header_h*.65);
  code_field(cut_string(digit_string(region_number),2),row_x+code_w/2,code_w*.88);
  translate([row_x+code_w,body_y])square([max(.8,w*.022),max(.65,body_h*.065)],center=true);
  body_serial(row_x+code_w+(row_w-code_w)/2,(row_w-code_w)*.88);
 }else{
  name_pair("الأردن","JORDAN");
  code_w=cw*.23;
  code_field(cut_string(digit_string(region_number),2),xlo+code_w/2,code_w*.87);
  translate([xlo+code_w,body_y])square([max(.8,w*.028),max(.65,body_h*.065)],center=true);
  body_serial(xlo+code_w+(cw-code_w)/2,(cw-code_w)*.88);
 }
}`},
];
for(const p of data)writeFileSync(new URL('../src/models/'+p.id+'.scad',import.meta.url),`// DAHLAN Originals · ${p.country} decorative plate miniature. Generated by scripts/generate-regional-plates.mjs.
// Never a substitute for official plates. No registration/security features.
// D3_CLEAN_COLLAPSED_FACES
/* [0. Terms of Use - شروط الاستخدام وإخلاء المسؤولية] */
terms_agreement = "Agree"; // [Agree:I Agree (أنا أوافق), Disagree:I Disagree (أنا أرفض)]
/* [1. Plate Setup - إعدادات اللوحة] */
${p.setup}/* [2. Letters and Numbers - الحروف والأرقام] */
plate_serial = "2030";
${p.input}show_arabic_numbers = false;
${sharedControls}/* [Colors] */
base_color = "#F3F4F6";
text_color = "${p.text}";
accent_color = "${p.accent}";
/* [Hidden] */
export_part = "all"; // [all,part_1,part_2,part_3]
serial_limit=${p.limit};
${common}
${p.art}
`);
