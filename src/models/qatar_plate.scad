// DAHLAN Originals · Qatar miniature based on supplied reference layout.
// Decorative miniature, not a registration plate. No official insignia or security features.
// D3_CLEAN_COLLAPSED_FACES
/* [0. Terms of Use - شروط الاستخدام وإخلاء المسؤولية] */
terms_agreement = "Agree"; // [Agree:I Agree (أنا أوافق), Disagree:I Disagree (أنا أرفض)]
/* [1. Plate Setup - إعدادات اللوحة] */
qatar_style = "Classic"; // [Classic:Compact maroon (عنابي قصير), Modern:Long lettered (طويل بحرف)]
/* [2. Letters and Numbers - الحروف والأرقام] */
plate_serial = "012345";
qatar_series = "Q"; // [Q,T,R]
/* [3. Size and Hanging - المقاس والتعليقة] */
size_preset = "Keychain"; // [Keychain:Keychain 8 cm (ميدالية مفاتيح - 8 سم), Hanger:Mirror hanger 12.5 cm (تعليقة مرآة - 12.5 سم), Desk_Plate:Desk display 18 cm (لوحة عرض - 18 سم), Custom:Custom width (مقاس مخصص للزينة)]
custom_width_mm = 125; // [50:5:210]
keychain_mode = "Left_Ear"; // [Left_Ear:Left Side Loop (حلقة جانبية يسار), Right_Ear:Right Side Loop (حلقة جانبية يمين), Top_Loop:Top Center Loop (حلقة علوية بالمنتصف), Top_Dual_Loops:Top Left and Right Loops (حلقتان علوية يمين ويسار), Corner_Hole:Top-Left Corner Hole (ثقب في الزاوية), None:None - Pure Display Plate (بدون تعليقة)]
keychain_hole_d = 4.0; // [2.5:0.5:8]
/* [4. Print and Export - الطباعة والتصدير] */
base_thickness = 2.4; // [1.6:0.2:6]
detail_height = 0.8; // [0:0.1:2]
inlay_embed_depth = 0.8; // [0.4:0.2:1.6]
/* [Colors] */
base_color = "#F3F4F6";
text_color = "#202124";
accent_color = "#8A1538";
/* [Hidden] */
export_part = "all"; // [all,part_1,part_2,part_3]
serial_limit=6;
height_ratio=qatar_style=="Classic"?.50:.213;
digit_font="Bebas Neue";

$fn=64;
assert(terms_agreement=="Agree","Decorative and personal use only. Please accept the terms to generate the model.");
ar_font="Noto Naskh Arabic:style=Bold";
en_font="Barlow Condensed:style=Bold";
w=size_preset=="Keychain"?80:size_preset=="Hanger"?125:size_preset=="Desk_Plate"?180:min(210,max(50,custom_width_mm));
h=max(13,w*height_ratio);
r=max(.9,min(w,h)*.065);
edge=max(.72,min(w,h)*.05);
rim=max(.6,w*.007);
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
// The references have distinct horizontal/vertical compositions, not a common header.
// Reserve the left corner for a user's mounting hole; keep all artwork intact.
xlo=max(-w/2+edge+rim, keychain_mode=="Corner_Hole"?-w/2+corner_inset+keychain_hole_d/2+1.5:-w/2);
xhi=w/2-edge-rim;
cw=xhi-xlo;
cx=(xlo+xhi)/2;
top=h/2-edge-rim*.4;
bottom=-h/2+edge+rim*.4;
face_h=top-bottom;
footer_h=face_h*.13;
body_bottom=bottom+footer_h;
body_h=top-body_bottom;
body_y=(top+body_bottom)/2;
footer_y=bottom+footer_h*.46;
module txt(value,x,y,span,height,font=en_font,dir="ltr"){
 translate([x,y])cell_text(value,font,height*1.5,span,height,dir);
}
module serial_text(x,y,span,height){
 txt(serial,x,y,span,height,digit_font);
}
module vertical_name(value,x,y,span,height,font=en_font){
 for(i=[0:len(value)-1])
  txt(value[i],x,y+height/2-height*(i+.5)/len(value),span,height/len(value)*.78,font);
}
module flag_shape(x,y,fw,fh,teeth=5){
 // A serrated flag motif, with white area provided by the plate.
 a=x-fw/2;b=x+fw/2;y0=y-fh/2;y1=y+fh/2;
 t=a+fw*.34;d=fw*.13;
 polygon(concat([[t,y0],[b,y0],[b,y1],[t,y1]],
 [for(i=[teeth*2-1:-1:1]) [t+(i%2?d:0),y0+fh*i/(teeth*2)]]));
}
module frame(){
 difference(){
  rr(w-.44,h-.44,max(.5,r-.22));
  rr(w-.44-2*rim,h-.44-2*rim,max(.35,r-.22-rim));
 }
}
module footer(){
 txt("DAHLAN · DECOR",cx,footer_y,cw*.80,footer_h*.72);
}
module accent(){difference(){intersection(){face_mask();country_accent();}secondary();}}
module secondary(){intersection(){face_mask();country_secondary();}}
module details(){
 difference(){
  union(){
   intersection(){outline();frame();}
   intersection(){face_mask();union(){country_art();footer();}}
  }
  accent();secondary();
  for(pt=hole_positions)translate(pt)circle(d=keychain_hole_d+1.5);
 }
}
module art_mask(){union(){details();accent();secondary();}}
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


 classic=qatar_style=="Classic";
 sw=cw*.14;
 sx=xlo+sw/2;
 // Decorative sailboat and palm motif, deliberately distinct from official state arms.
 module sail_mark(){
  translate([xlo+cw*.135,body_y+body_h*.08])scale([body_h*.46,body_h*.46]){
   polygon([[-.47,-.24],[.48,-.24],[.31,-.43],[-.28,-.43]]);
   polygon([[-.12,-.16],[-.12,.55],[-.44,-.16]]);
   polygon([[-.02,-.16],[-.02,.43],[.38,-.16]]);
  }
  translate([xlo+cw*.195,body_y+body_h*.11])scale([body_h*.44,body_h*.44]){
   polygon([[-.045,-.49],[.105,-.49],[.035,.21],[-.01,.21]]);
   for(a=[-75,-42,-15,20,55])translate([0,.14])rotate(a)polygon([[0,0],[-.11,.21],[0,.58],[.13,.20]]);
  }
 }
 module country_accent(){
  if(classic)difference(){
   // Maroon band on the left with white vertical letters.
   polygon(concat([[xlo,body_bottom],[xlo+sw,body_bottom]], [for(i=[1:17]) [xlo+sw-(i%2?sw*.23:0),body_bottom+body_h*i/18]],[[xlo+sw,top],[xlo,top]]));
   vertical_name("QATAR",xlo+sw*.38,body_y,sw*.60,body_h*.94);
  }else sail_mark();
 }
 module country_art(){
  if(classic){
   txt("قطر",xlo+cw*.59,top-body_h*.18,cw*.56,body_h*.30,"Aref Ruqaa:style=Bold","rtl");
   serial_text(xlo+cw*.59,body_bottom+body_h*.30,cw*.80,body_h*.55);
  }else{
   vertical_name("QATAR",xlo+cw*.037,body_y,cw*.065,body_h*.96);
   txt("قطر",xlo+cw*.17,body_bottom+body_h*.12,cw*.15,body_h*.20,ar_font,"rtl");
   serial_text(xlo+cw*.56,body_y,cw*.62,body_h*.86);
   txt(qatar_series,xlo+cw*.93,body_y,cw*.12,body_h*.78,digit_font);
  }
 }
 

module country_secondary(){}
