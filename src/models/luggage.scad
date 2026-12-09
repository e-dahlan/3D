// MeshMakery Originals · luggage · millimeters
/* [Text] */
main_name="OMAR";
sub_text="050 000 0000";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Liberation Sans"]
/* [Dimensions] */
width=86; // [55:1:120]
height=44; // [30:1:65]
thickness=3.2; // [2:.2:6]
text_height=1.2; // [.6:.2:2.4]
/* [Details] */
slot_width=5; // [3:.5:10]
slot_length=18; // [8:1:25]
/* [Colors] */
base_color="#c57039";
text_color="#f6efe4";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2"]
$fn=48;slotx=-width/2+9;tx=slotx/4;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){
  m=textmetrics(value,font=family,size=sz,direction=dir);
  if(!is_undef(m)){s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
  else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir);
 }
}

module outline(){difference(){rr(width,height,5);translate([slotx,0])rr(min(slot_width,9),min(slot_length,height-10),2);}}
module lettering(){
 translate([8,height*.19])d3_fit(main_name,font_name,height*.35,width-31,height*.32,"ltr" /* AUTO_DIRECTION */);
 translate([8,-height*.21])d3_fit(sub_text,"Liberation Sans:style=Bold",height*.22,width-31,height*.23);}
if(export_part=="all"||export_part=="part_1")color(base_color)linear_extrude(thickness)outline();
if(export_part=="all"||export_part=="part_2")color(text_color)translate([0,0,thickness-(export_part=="all"?.04:0)])linear_extrude(text_height+(export_part=="all"?.04:0))intersection(){lettering();offset(r=-2)outline();}
