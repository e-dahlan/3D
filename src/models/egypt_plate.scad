// DAHLAN Originals · miniature decorative Egyptian plate (not a road-use plate) · mm
/* [Text] */
egypt_letters = "أ ب ج";
egypt_digits = "1234";
egypt_latin_letters = "A B G";
font_name="Cairo"; // [Cairo,Amiri,Tajawal]
english_font="Liberation Sans"; // [Liberation Sans,Barlow Condensed,DejaVu Serif]
/* [Design] */
egypt_category="private"; // [private:Private, taxi:Taxi, transport:Transport and tractors, customs:Customs, commercial:Commercial, diplomatic:Diplomatic, police:Police]
width=105; // [60:1:150]
thickness=2.6; // [1.6:0.2:5]
text_height=.8; // [0.4:0.2:2]
keyring_hole=false;
hole_diameter=4.5; // [3:.5:7]
/* [Colors] */
base_color="#F3F4F6";
text_color="#202124";
strip_color="#439DC7";
/* [Hidden] */
export_part="all"; // [all,part_1,part_2,part_3]
$fn=56;
h=width*.43;
r=2;
edge=1.0;
pad=2.2;
iw=width-2*pad;
ih=h-2*pad;
header_h=ih*.28;
head_y=(ih-header_h)/2;
body_h=ih-header_h;
body_y=-header_h/2;
field_w=iw*.5-2.6;
is_police=egypt_category=="police";
top_title=is_police?"الشرطة":"مصر";
hole_r=hole_diameter/2+2;
eps=export_part=="all"?.04:0;
module rr(w,d,rad){q=max(.01,min(rad,min(w,d)/2-.01));hull()for(x=[-w/2+q,w/2-q],y=[-d/2+q,d/2-q])translate([x,y])circle(r=q);}
module outline(){difference(){union(){rr(width,h,r);if(keyring_hole)hull(){translate([-width/2+1,0])circle(r=hole_r);translate([-width/2-hole_r+1,0])circle(r=hole_r);}}if(keyring_hole)translate([-width/2-hole_r+1,0])circle(d=hole_diameter);}}
module d3_fit(value,family,sz,w,h,dir="ltr",lang="en",script="Latn"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir,language=lang,script=script);
  if(!is_undef(m)){s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir,language=lang,script=script);}
  else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir);
 }
}
function ar_digit(c)=let(v=ord(c)-48) v>=0&&v<10 ? ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"][v] : c;
function ar_number(s,i=0)=i>=len(s)?"":str(ar_digit(s[i]),ar_number(s,i+1));
module stripe_shape(){translate([0,head_y])square([iw,header_h],center=true);}
module header_text(){
 translate([-iw*.25,head_y])d3_fit("EGYPT",str(english_font,":style=Bold"),header_h*.66,field_w,header_h*.62);
 translate([iw*.25,head_y])d3_fit(top_title,str(font_name,":style=Bold"),header_h*.77,field_w,header_h*.70,"rtl");
}
module frame(){
 difference(){rr(width-2*edge,h-2*edge,max(.1,r-edge));rr(width-2*edge-1.4,h-2*edge-1.4,max(.1,r-edge-.7));}
 translate([0,body_y])square([.9,body_h],center=true);
}
module body_text(){
 translate([-iw*.25,body_y+body_h*.13])d3_fit(ar_number(egypt_digits),str(font_name,":style=Bold"),body_h*.65,field_w,body_h*.50,"ltr");
 translate([iw*.25,body_y+body_h*.13])d3_fit(egypt_letters,str(font_name,":style=Bold"),body_h*.68,field_w,body_h*.50,"rtl");
 translate([-iw*.25,body_y-body_h*.34])d3_fit(egypt_digits,str(english_font,":style=Bold"),body_h*.23,field_w,body_h*.21);
 translate([iw*.25,body_y-body_h*.34])d3_fit(egypt_latin_letters,str(english_font,":style=Bold"),body_h*.23,field_w,body_h*.21);
}
module raised(){translate([0,0,thickness-eps])linear_extrude(text_height+eps)children();}
if(export_part=="all"||export_part=="part_1")color(base_color){
 linear_extrude(thickness)outline();
 if(is_police)raised()header_text();
}
if(export_part=="all"||export_part=="part_2")color(text_color)raised()union(){frame();body_text();if(!is_police)header_text();}
if(export_part=="all"||export_part=="part_3")color(strip_color)raised()difference(){stripe_shape();header_text();}
