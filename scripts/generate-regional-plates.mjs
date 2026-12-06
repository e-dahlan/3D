// Rebuild the independent, self-contained SCAD sources. The layouts are
// deliberately decorative interpretations, not official registration plates.
import {readFileSync,writeFileSync} from 'node:fs';
const asset=name=>readFileSync(new URL('../src/models/assets/'+name,import.meta.url),'utf8');
const sharedControls=`/* [3. Size and Hanging - المقاس والتعليقة] */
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
// Equal top and bottom margins, with no obsolete footer reservation.
body_bottom=bottom;
body_h=top-body_bottom;
body_y=(top+body_bottom)/2;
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
module accent(){difference(){intersection(){face_mask();country_accent();}secondary();}}
module secondary(){intersection(){face_mask();country_secondary();}}
module details(){
 difference(){
  union(){
   intersection(){outline();frame();}
   intersection(){face_mask();country_art();}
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
\${partExports}
`;
const format = 'plate_format = "Wide"; // [Wide:Wide (مستطيلة طويلة), Compact:Compact (مستطيلة قصيرة)]\n';
const data=[
 {id:'uae_plate',country:'UAE: Dubai and Abu Dhabi',setup:'emirate = "Dubai"; // [Dubai:Dubai (دبي), AbuDhabi:Abu Dhabi (أبوظبي)]\n'+format,input:'emirate_code = "AA";\nregion_number = "07";\n',serial:'100',text:'#202124',accent:'#0090D7',secondary:'#BA2C87',limit:5,ratio:'emirate=="AbuDhabi"&&plate_format=="Compact"?.50:.218',digitFont:'Bebas Neue',art:`
 // Dubai and Abu Dhabi: supplied two-color SVGs in a shared normalized system.
 ${asset('dubai-logo.inc')}
 ${asset('abu-dhabi-logo.inc')}
 abu=emirate=="AbuDhabi";
 wide=plate_format=="Wide";
 lx=xlo+cw*.15;
 lw=cw*.29;
 logo_w=min(lw*.94,body_h*.43/(30/78.66));
 // Long plate: the emblem sits beside the two-digit regional code, and
 // the stylized wordmark sits below. Compact plate uses the original SVG.
 aw=min(cw*.285/.679688,body_h*.19/.121094);
 ar=min(cw*.13/.319011,body_h*.66/.389322);
 ac=min(cw*.43,body_h*.30/.390625);
 module abu_word(){
  translate([xlo+cw*.15,body_bottom+body_h*.13])scale([aw,aw])
   translate([.160156,.064453])abu_dhabi_gray();
 }
 module abu_emblem(){
  translate([xlo+cw*.23,body_bottom+body_h*.65])scale([ar,ar])
   translate([-.3352865,-.000651])abu_dhabi_red();
 }
 module country_accent(){
  if(!abu)translate([lx,body_y+body_h*.26])scale([logo_w,logo_w])dubai_blue();
  else if(wide)abu_word();
  else translate([xlo+cw*.74,top-body_h*.18])scale([ac,ac])abu_dhabi_gray();
 }
 module country_secondary(){
  if(!abu)translate([lx,body_y+body_h*.26])scale([logo_w,logo_w])dubai_pink();
  else if(wide)abu_emblem();
  else translate([xlo+cw*.74,top-body_h*.18])scale([ac,ac])abu_dhabi_red();
 }
 module country_art(){
  if(!abu){
   txt(cut_string(emirate_code,2),lx,body_bottom+body_h*.23,lw*.80,body_h*.38,digit_font);
   serial_text(xlo+cw*.64,body_y,cw*.63,body_h*.92);
  }else if(wide){
   txt(cut_string(digit_string(region_number),2),xlo+cw*.077,body_bottom+body_h*.66,cw*.15,body_h*.58,digit_font);
   serial_text(xlo+cw*.655,body_y,cw*.66,body_h*.91);
  }else{
   txt(cut_string(digit_string(region_number),2),xlo+cw*.14,top-body_h*.19,cw*.27,body_h*.35,digit_font);
   serial_text(cx,body_bottom+body_h*.30,cw*.94,body_h*.54);
  }
 }
 `},
 {id:'bahrain_plate',country:'Bahrain',setup:format,input:'',serial:'371296',text:'#163A70',accent:'#CE2038',limit:6,ratio:'plate_format=="Wide"?.24:.48',digitFont:'Barlow Condensed:style=Bold',art:`
 wide=plate_format=="Wide";
 fw=wide?cw*.15:cw*.14;
 fh=wide?body_h*.60:body_h*.24;
 fx=wide?xlo+cw*.085:cx;
 fy=wide?body_y:top-body_h*.145;
 module country_accent(){flag_shape(fx,fy,fw,fh,5);}
 module country_art(){
  difference(){translate([fx,fy])square([fw+rim*.45,fh+rim*.45],center=true);translate([fx,fy])square([fw,fh],center=true);}
  if(wide){
   txt("البحرين",xlo+cw*.865,body_y+body_h*.25,cw*.25,body_h*.30,ar_font,"rtl");
   txt("BAHRAIN",xlo+cw*.865,body_y-body_h*.24,cw*.25,body_h*.29);
   serial_text(xlo+cw*.455,body_y,cw*.555,body_h*.91);
  }else{
   txt("BAHRAIN",xlo+cw*.205,fy,cw*.39,body_h*.26);
   txt("البحرين",xlo+cw*.80,fy,cw*.37,body_h*.27,ar_font,"rtl");
   serial_text(cx,body_bottom+body_h*.34,cw*.93,body_h*.65);
  }
 }
 `},
 {id:'qatar_plate',country:'Qatar',setup:'qatar_style = "Classic"; // [Classic:Old generation (الجيل القديم), Modern:New generation (الجيل الجديد)]\n'+format.replace('= "Wide"','= "Compact"'),input:'qatar_series = "Q"; // [Q,T,R]\n',serial:'012345',text:'#202124',accent:'#89153D',limit:6,ratio:'plate_format=="Wide"?.213:.50',digitFont:'Bebas Neue',art:`
 classic=qatar_style=="Classic";
 wide=plate_format=="Wide";
 sw=cw*(wide?.10:.14);
 sx=xlo+sw/2;
 // Supplied Qatar emblem: closed contours in the original proportions.
 ${asset('qatar-emblem.inc')}
 module sail_mark(){
  emblem_w=min(cw*(wide?.18:.23),body_h*(wide?.66:.32)/(155.24351/148.94197));
  translate([xlo+cw*(wide?.17:.30),body_bottom+body_h*(wide?.64:.795)])scale([emblem_w,emblem_w])qatar_emblem();
 }
 module country_accent(){
  if(classic)difference(){
   // Maroon band with white vertical letters and the serrated flag edge.
   polygon(concat([[xlo,body_bottom],[xlo+sw,body_bottom]], [for(i=[1:17]) [xlo+sw-(i%2?sw*.23:0),body_bottom+body_h*i/18]],[[xlo+sw,top],[xlo,top]]));
   vertical_name("QATAR",xlo+sw*.38,body_y,sw*.60,body_h*.94);
  }else sail_mark();
 }
 module country_art(){
  if(classic&&wide){
   txt("قطر",xlo+cw*.205,body_y,cw*.18,body_h*.60,"Aref Ruqaa:style=Bold","rtl");
   serial_text(xlo+cw*.66,body_y,cw*.66,body_h*.91);
  }else if(classic){
   txt("قطر",xlo+cw*.59,top-body_h*.18,cw*.56,body_h*.30,"Aref Ruqaa:style=Bold","rtl");
   serial_text(xlo+cw*.59,body_bottom+body_h*.30,cw*.80,body_h*.55);
  }else if(wide){
   vertical_name("QATAR",xlo+cw*.037,body_y,cw*.065,body_h*.96);
   txt("قطر",xlo+cw*.17,body_bottom+body_h*.12,cw*.15,body_h*.20,ar_font,"rtl");
   serial_text(xlo+cw*.56,body_y,cw*.62,body_h*.86);
   txt(qatar_series,xlo+cw*.93,body_y,cw*.12,body_h*.78,digit_font);
  }else{
   vertical_name("QATAR",xlo+cw*.038,body_y,cw*.068,body_h*.94);
   txt("قطر",xlo+cw*.30,body_bottom+body_h*.575,cw*.19,body_h*.105,ar_font,"rtl");
   txt(qatar_series,xlo+cw*.725,body_bottom+body_h*.77,cw*.24,body_h*.40,digit_font);
   serial_text(xlo+cw*.555,body_bottom+body_h*.26,cw*.84,body_h*.50);
  }
 }
 `},
 {id:'kuwait_plate',country:'Kuwait',setup:format,input:'region_number = "01";\n',serial:'00000',text:'#202124',limit:5,ratio:'plate_format=="Wide"?.235:.50',digitFont:'Barlow Condensed:style=Bold',art:`
 wide=plate_format=="Wide";
 code=cut_string(digit_string(region_number),2);
 module country_art(){
  if(wide){
   txt("دولة الكويت",xlo+cw*.15,body_y+body_h*.25,cw*.28,body_h*.31,ar_font,"rtl");
   txt("KUWAIT",xlo+cw*.15,body_y-body_h*.22,cw*.28,body_h*.32);
   txt(str(code,"-",serial),xlo+cw*.655,body_y,cw*.67,body_h*.92,digit_font);
  }else{
   vertical_name("KUWAIT",xlo+cw*.05,body_y,cw*.075,body_h*.94);
   translate([xlo+cw*.116,body_y])square([rim*.78,body_h],center=true);
   txt(code,xlo+cw*.27,top-body_h*.14,cw*.25,body_h*.24,digit_font);
   txt("دولة الكويت",xlo+cw*.69,top-body_h*.14,cw*.54,body_h*.24,ar_font,"rtl");
   serial_text(xlo+cw*.56,body_bottom+body_h*.33,cw*.84,body_h*.63);
  }
 }
 `},
 {id:'jordan_plate',country:'Jordan',setup:format,input:'region_number = "15";\n',serial:'11000',text:'#202124',limit:5,ratio:'plate_format=="Wide"?.235:.50',digitFont:'Barlow Condensed:style=Bold',art:`
 wide=plate_format=="Wide";
 code=cut_string(digit_string(region_number),2);
 module country_art(){
  if(wide){
   txt("الأردن",xlo+cw*.12,body_y+body_h*.25,cw*.23,body_h*.32,ar_font,"rtl");
   txt("JORDAN",xlo+cw*.12,body_y-body_h*.24,cw*.23,body_h*.27);
   txt(str(code," - ",serial),xlo+cw*.625,body_y,cw*.72,body_h*.88,digit_font);
  }else{
   txt("الأردن",xlo+cw*.18,top-body_h*.145,cw*.34,body_h*.26,ar_font,"rtl");
   txt("JORDAN",xlo+cw*.18,top-body_h*.40,cw*.34,body_h*.19);
   txt(code,xlo+cw*.68,top-body_h*.18,cw*.48,body_h*.32,digit_font);
   serial_text(xlo+cw*.68,body_bottom+body_h*.245,cw*.60,body_h*.44);
  }
 }
 `},
];
for(const p of data){
 const accents=[p.accent,p.secondary].filter(Boolean);
 const partIds=['part_1','part_2',...accents.map((_,i)=>'part_'+(i+3))];
 const partExports=accents.map((c,i)=>`else if(export_part=="part_${i+3}")color(${i===0?'accent_color':'secondary_color'})translate([0,0,z_start])linear_extrude(z_embed+detail_height)${i===0?'accent':'secondary'}();`).join('\n');
 writeFileSync(new URL('../src/models/'+p.id+'.scad',import.meta.url),`// DAHLAN Originals · ${p.country} miniature based on supplied reference layout.
// Decorative miniature, not a registration plate. No security features.
// D3_CLEAN_COLLAPSED_FACES
/* [0. Terms of Use - شروط الاستخدام وإخلاء المسؤولية] */
terms_agreement = "Agree"; // [Agree:I Agree (أنا أوافق), Disagree:I Disagree (أنا أرفض)]
/* [1. Plate Setup - إعدادات اللوحة] */
${p.setup}/* [2. Letters and Numbers - الحروف والأرقام] */
plate_serial = "${p.serial}";
${p.input}${sharedControls}/* [Colors] */
base_color = "#F3F4F6";
text_color = "${p.text}";
${p.accent?`accent_color = "${p.accent}";\n`:''}${p.secondary?`secondary_color = "${p.secondary}";\n`:''}/* [Hidden] */
export_part = "all"; // [all,${partIds.join(',')}]
serial_limit=${p.limit};
height_ratio=${p.ratio};
digit_font="${p.digitFont}";
${common.replace('${partExports}',partExports)}
${p.art}
${p.accent?'':'module country_accent(){}'}
${p.secondary?'':'module country_secondary(){}'}
`);
}
