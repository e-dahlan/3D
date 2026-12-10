// MeshMakery original interchangeable social NFC badge station. Units mm.
// D3_BUSINESS_BADGES
/* [Text] */
// Number of smart badges | عدد الشارات الذكية
columns=3; // [1:1:3]
// Counter card | بطاقة المتجر
show_card=true;
// Shop name | اسم المتجر
label="MeshMakery";
// Font | الخط
font_name="Cairo:style=Bold"; // [Cairo:style=Bold, Amiri:style=Bold, Liberation Sans:style=Bold, Lobster:style=Regular]
// Include QR code | إضافة رمز QR
show_qr=true;
// QR link | رابط رمز QR
qr_text="https://meshmakery.com";
/* [Badge 1] */
// Badge 1 platform | منصة الشارة 1
badge_1_type="Instagram"; // [Instagram, Snapchat, Facebook, TikTok, WhatsApp, X, Website, Phone, Location, WiFi, NFC, Custom, None]
// Badge 1 shape | شكل الشارة 1
badge_1_shape="Round"; // [Round:Round (دائري), Square:Rounded square (مربع مستدير), Pill:Pill (كبسولة), Hex:Hexagon (سداسي)]
// Badge 1 extra border (mm) | توسعة حجم الشارة 1 (مم)
badge_1_extra=0; // [0:1:8]
// Badge 1 logo finish | طريقة الشعار 1
badge_1_finish="Raised"; // [Raised:Raised (بارز), Engraved:Engraved (محفور), Inset:Flush inlay (مدمج)]
// Badge 1 custom initials | حروف الشعار المخصص 1
badge_1_custom="MM";
// Show label 1 | إظهار نص الشارة 1
badge_1_show_label=false;
// Badge 1 label | نص الشارة 1
badge_1_label="Instagram";

/* [Badge 2] */
// Badge 2 platform | منصة الشارة 2
badge_2_type="Snapchat"; // [Instagram, Snapchat, Facebook, TikTok, WhatsApp, X, Website, Phone, Location, WiFi, NFC, Custom, None]
// Badge 2 shape | شكل الشارة 2
badge_2_shape="Round"; // [Round:Round (دائري), Square:Rounded square (مربع مستدير), Pill:Pill (كبسولة), Hex:Hexagon (سداسي)]
// Badge 2 extra border (mm) | توسعة حجم الشارة 2 (مم)
badge_2_extra=0; // [0:1:8]
// Badge 2 logo finish | طريقة الشعار 2
badge_2_finish="Raised"; // [Raised:Raised (بارز), Engraved:Engraved (محفور), Inset:Flush inlay (مدمج)]
// Badge 2 custom initials | حروف الشعار المخصص 2
badge_2_custom="MM";
// Show label 2 | إظهار نص الشارة 2
badge_2_show_label=false;
// Badge 2 label | نص الشارة 2
badge_2_label="Snapchat";

/* [Badge 3] */
// Badge 3 platform | منصة الشارة 3
badge_3_type="WhatsApp"; // [Instagram, Snapchat, Facebook, TikTok, WhatsApp, X, Website, Phone, Location, WiFi, NFC, Custom, None]
// Badge 3 shape | شكل الشارة 3
badge_3_shape="Round"; // [Round:Round (دائري), Square:Rounded square (مربع مستدير), Pill:Pill (كبسولة), Hex:Hexagon (سداسي)]
// Badge 3 extra border (mm) | توسعة حجم الشارة 3 (مم)
badge_3_extra=0; // [0:1:8]
// Badge 3 logo finish | طريقة الشعار 3
badge_3_finish="Raised"; // [Raised:Raised (بارز), Engraved:Engraved (محفور), Inset:Flush inlay (مدمج)]
// Badge 3 custom initials | حروف الشعار المخصص 3
badge_3_custom="MM";
// Show label 3 | إظهار نص الشارة 3
badge_3_show_label=false;
// Badge 3 label | نص الشارة 3
badge_3_label="WhatsApp";

/* [Dimensions] */
// Minimum stand width (mm) | أقل عرض للستاند (مم)
width=112; // [65:1:210]
// Minimum stand depth (mm) | أقل عمق للستاند (مم)
depth=58; // [40:1:100]
// Base height (mm) | ارتفاع القاعدة (مم)
height=8; // [6:1:18]
// Badge gap (mm) | المسافة بين الشارات (مم)
badge_gap=5; // [3:1:15]
// Badge alignment | محاذاة الشارات
badge_alignment="Center"; // [Center:Center (وسط), Left:Left (يسار), Right:Right (يمين), Spread:Equal spacing (توزيع متساو)]
// NFC pocket | تجويف شريحة NFC
include_nfc=true;
// NFC tag diameter (mm) | قطر شريحة NFC (مم)
tag_diameter=25; // [15:1:35]
// NFC tag thickness allowance (mm) | عمق تجويف الشريحة (مم)
tag_depth=1; // [.5:.1:3]
// Cap thickness (mm) | سماكة الغطاء (مم)
cap_thickness=1.4; // [1.2:.2:2.8]
// Logo relief depth (mm) | ارتفاع أو عمق الشعار (مم)
logo_height=.6; // [.4:.1:1]
// Fit clearance per side (mm) | خلوص التركيب لكل جانب (مم)
clearance=.25; // [.1:.05:.6]
/* [Colors] */
// Stand color | لون القاعدة
base_color="#F6F0DF";
// Card color | لون البطاقة
Card_color="#F6F0DF";
// Card lettering and QR color | لون نص البطاقة والرمز
text_color="#20252F";
// Badge 1 color | لون الشارة 1
Badge_1_color="#C13584";
// Logo 1 color | لون الشعار 1
Logo_1_color="#FFFFFF";
// Badge 2 color | لون الشارة 2
Badge_2_color="#FFE000";
// Logo 2 color | لون الشعار 2
Logo_2_color="#20252F";
// Badge 3 color | لون الشارة 3
Badge_3_color="#128C55";
// Logo 3 color | لون الشعار 3
Logo_3_color="#FFFFFF";
/* [Hidden] */
export_part="all"; // [all,part_1,Card,part_2,Badge_1,Logo_1,Badge_2,Logo_2,Badge_3,Logo_3]
badge_1_image="";
badge_2_image="";
badge_3_image="";
$fn=48;
module rr(w,d,r=3){q=max(.2,min(r,min(w,d)/2-.1));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}
/* FF_TEXT_BEGIN */
module ff_fit_label(value,family,size,max_w,max_h,direction="ltr"){text(value,font=family,size=min(size,max_h*.8,max_w/max(1,len(value))),halign="center",valign="center",direction=direction);}
/* FF_TEXT_END */
/* D3_QR_BEGIN */
qr_matrix=[[1,0,1],[0,1,0],[1,0,1]];
/* D3_QR_END */
/* D3_BADGE_IMAGES_BEGIN */
module uploaded_badge(i,w,h){}
/* D3_BADGE_IMAGES_END */
kinds=[badge_1_type,badge_2_type,badge_3_type];
shapes=[badge_1_shape,badge_2_shape,badge_3_shape];
finishes=[badge_1_finish,badge_2_finish,badge_3_finish];
customs=[badge_1_custom,badge_2_custom,badge_3_custom];
labels=[badge_1_label,badge_2_label,badge_3_label];
show_labels=[badge_1_show_label,badge_2_show_label,badge_3_show_label];
images=[badge_1_image,badge_2_image,badge_3_image];
diameters=[tag_diameter+6+badge_1_extra,tag_diameter+6+badge_2_extra,tag_diameter+6+badge_3_extra];
d=max([for(i=[0:columns-1])diameters[i]]);
cell=d*1.24;
span=columns*cell+(columns-1)*badge_gap;
actual_w=max(width,span+12);
actual_d=max(depth,d+ (show_card?27:14));
seat=.8;
bh=max(height,seat+(include_nfc?tag_depth+.25:0)+2);
by=show_card?-actual_d/2+d/2+6:0;
card_w=actual_w-10;card_h=54;card_t=2.4;
slot=actual_d/2-8;
cy=actual_d/2+card_h/2+8;
cap_y=-actual_d/2-cell/2-8;
function bx(i)=badge_alignment=="Spread"? (i-(columns-1)/2)*(columns>1?(actual_w-12-cell)/(columns-1):0) : (i-(columns-1)/2)*(cell+badge_gap)+(badge_alignment=="Left"?-(actual_w-span-12)/2:badge_alignment=="Right"?(actual_w-span-12)/2:0);
module profile(i){
 d=diameters[i];
 if(shapes[i]=="Square")rr(d,d,d*.22);
 else if(shapes[i]=="Pill")rr(d*1.24,d,d/2);
 else if(shapes[i]=="Hex")circle(d=d/cos(30),$fn=6);
 else circle(d=d);
}
module base(){
 difference(){
  linear_extrude(bh)rr(actual_w,actual_d,6);
  if(show_card)translate([0,slot,bh-3.5])linear_extrude(3.6)square([card_w+2*clearance,card_t+2*clearance],center=true);
  for(i=[0:columns-1]){
   translate([bx(i),by,bh-seat])linear_extrude(seat+.1)offset(delta=clearance)profile(i);
   if(include_nfc)translate([bx(i),by,bh-seat-tag_depth-.25])cylinder(d=tag_diameter+2*clearance,h=tag_depth+.35);
   // Shallow finger access from the front of each removable cap.
   translate([bx(i),by-diameters[i]/2-.8,bh-seat])cylinder(d=5,h=seat+.1);
  }
 }
}
module card(){translate([0,cy,0])linear_extrude(card_t)rr(card_w,card_h,4);}
n=len(qr_matrix);
tile=min(44,card_w*.44)/(n+8);
module qr_art(){offset(r=min(.035,tile*.04),$fn=12)
 for(y=[0:n-1],x=[0:n-1])if(qr_matrix[y][x])translate([(x-(n-1)/2)*tile,((n-1)/2-y)*tile])square([tile,tile],center=true);}
module card_art(){translate([0,cy,card_t-(export_part=="all"?.04:0)])linear_extrude(.65+(export_part=="all"?.04:0))union(){
 if(show_qr)translate([len(label)>0?-card_w*.25:0,1])qr_art();
 if(len(label)>0)translate([show_qr?card_w*.24:0,1])ff_fit_label(label,font_name,25,card_w*(show_qr?.43:.86),18,direction="rtl" /* AUTO_DIRECTION */);
}}
// Social marks are simplified printable silhouettes with generous stroke widths.
module ring(r,w){difference(){circle(r=r);circle(r=r-w);}}
module line(a,b,w=.10){hull(){translate(a)circle(d=w);translate(b)circle(d=w);}}
module receiver(){polygon([[-.38,.31],[-.21,.43],[-.06,.24],[-.16,.12],[-.04,-.06],[.13,-.18],[.24,-.07],[.43,-.22],[.31,-.39],[.13,-.40],[-.10,-.24],[-.28,-.05],[-.42,.16]]);}
module icon(i){
 k=kinds[i];
 if(k=="Instagram"){
  difference(){rr(.86,.86,.23);rr(.67,.67,.16);}
  ring(.23,.085);translate([.25,.25])circle(d=.12);
 }else if(k=="Snapchat"){
  offset(r=.025)offset(delta=-.025)union(){
   translate([0,.13])circle(r=.27);
   polygon([[-.24,.13],[-.27,-.06],[-.44,-.18],[-.32,-.23],[-.29,-.31],[-.11,-.31],[0,-.40],[.11,-.31],[.29,-.31],[.32,-.23],[.44,-.18],[.27,-.06],[.24,.13]]);
  }
 }else if(k=="Facebook"){
  polygon([[-.08,-.44],[.12,-.44],[.12,-.02],[.30,-.02],[.33,.15],[.12,.15],[.12,.25],[.17,.30],[.32,.30],[.32,.44],[.10,.44],[-.04,.35],[-.08,.22],[-.08,.15],[-.24,.15],[-.24,-.02],[-.08,-.02]]);
 }else if(k=="TikTok"){
  translate([-.21,-.22])circle(r=.18);
  translate([-.11,.05])square([.18,.57],center=true);
  polygon([[-.20,.34],[-.02,.44],[.09,.44],[.18,.27],[.38,.21],[.38,.05],[.17,.07],[-.02,.18],[-.02,-.19],[-.20,-.19]]);
 }else if(k=="WhatsApp"){
  difference(){union(){ring(.43,.08);polygon([[-.33,-.22],[-.45,-.45],[-.19,-.35]]);}circle(r=.30);}
  scale(.55)receiver();
 }else if(k=="X"){
  line([-.35,-.40],[.35,.40],.105);line([-.34,.40],[.34,-.40],.19);
 }else if(k=="Website"){
  ring(.43,.08);difference(){scale([.47,1])circle(r=.42);scale([.47,1])circle(r=.34);}
  line([-.39,0],[.39,0],.075);line([-.31,.22],[.31,.22],.065);line([-.31,-.22],[.31,-.22],.065);
 }else if(k=="Phone")receiver();
 else if(k=="Location")difference(){union(){translate([0,.12])circle(r=.30);polygon([[-.25,.03],[0,-.46],[.25,.03]]);}translate([0,.12])circle(r=.12);}
 else if(k=="WiFi"){
  for(r=[.24,.40,.56])intersection(){difference(){circle(r=r);circle(r=r-.085);}polygon([[0,0],[-.7,.7],[.7,.7]]);}
  circle(r=.065);
 }else if(k=="NFC"){
  line([-.38,-.33],[-.38,.33],.10);line([-.38,.33],[.06,-.33],.10);line([.06,-.33],[.06,.33],.10);
  for(r=[.20,.35])translate([.07,0])intersection(){difference(){circle(r=r);circle(r=r-.07);}polygon([[0,0],[.6,-.6],[.6,.6]]);}
 }
}
module badge_art(i){
 d=diameters[i];
 with_label=show_labels[i]&&len(labels[i])>0;
 size=d*(with_label?.57:.72);
 translate([0,with_label?d*.13:0]){
  if(kinds[i]=="Custom"){
   if(len(images[i])>0)uploaded_badge(i,size,size);
   else ff_fit_label(len(customs[i])?customs[i]:"MM",font_name,18,size,size,direction="ltr" /* AUTO_DIRECTION */);
  }else scale(size)icon(i);
 }
 if(with_label)translate([0,-d*.28])ff_fit_label(labels[i],font_name,10,d*.72,d*.14,direction="rtl" /* AUTO_DIRECTION */);
}
module cap(i){
 translate([bx(i),cap_y,0])difference(){
  linear_extrude(cap_thickness)profile(i);
  if(finishes[i]!="Raised")translate([0,0,cap_thickness-min(logo_height,cap_thickness-.65)])linear_extrude(logo_height+.1)badge_art(i);
 }
}
module logo(i){
 if(finishes[i]!="Engraved"){
  inset=finishes[i]=="Inset";
  z=inset?cap_thickness-min(logo_height,cap_thickness-.65):cap_thickness;
  thick=inset?cap_thickness-z:logo_height;
  translate([bx(i),cap_y,z-(export_part=="all"?.025:0)])linear_extrude(thick+(export_part=="all"?.025:0))badge_art(i);
 }
}
if(export_part=="all"||export_part=="part_1")color(base_color)base();
if(show_card&&(export_part=="all"||export_part=="Card"))color(Card_color)card();
if(show_card&&(export_part=="all"||export_part=="part_2"))color(text_color)card_art();
if(columns>=1&&(export_part=="all"||export_part=="Badge_1"))color(Badge_1_color)cap(0);
if(columns>=1&&(export_part=="all"||export_part=="Logo_1"))color(Logo_1_color)logo(0);
if(columns>=2&&(export_part=="all"||export_part=="Badge_2"))color(Badge_2_color)cap(1);
if(columns>=2&&(export_part=="all"||export_part=="Logo_2"))color(Logo_2_color)logo(1);
if(columns>=3&&(export_part=="all"||export_part=="Badge_3"))color(Badge_3_color)cap(2);
if(columns>=3&&(export_part=="all"||export_part=="Logo_3"))color(Logo_3_color)logo(2);
