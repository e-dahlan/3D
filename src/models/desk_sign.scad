// MeshMakery Originals · desk_sign · millimeters
/* [Text] */
main_name="أحمد";
sub_text="MeshMakery";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Liberation Sans"]
main_font_size=22; // [8:1:34]
sub_font_size=10; // [4:1:18]
/* [Dimensions] */
width=150; // [80:5:220]
height=58; // [30:2:95]
base_depth=42; // [25:1:60]
thickness=3.2; // [2:.2:6]
text_height=1.2; // [.6:.2:3]
/* [Colors] */
base_color="#223b48";
text_color="#f2cf92";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2"]
$fn=48;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){
  m=textmetrics(value,font=family,size=sz,direction=dir);
  if(!is_undef(m)){s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
  else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir);
 }
}

angle=70;
module face2(){rr(width,height,7);}
module plate(){rotate([angle,0,0])translate([0,height/2,0])linear_extrude(thickness)face2();}
module foot(){translate([0,-base_depth/2+2,0])linear_extrude(thickness)rr(width-4,base_depth,5);
 for(s=[-1,1])translate([s*(width/2-15),0,0])rotate([90,0,90])linear_extrude(thickness,center=true)polygon([[-base_depth*.8,.3],[5,.3],[height*cos(angle)*.65-1.2,height*sin(angle)*.65]]);
}
module letters(){translate([0,height*.66])d3_fit(main_name,font_name,main_font_size,width-22,height*.36,"rtl" /* AUTO_DIRECTION */);
 translate([0,height*.27])d3_fit(sub_text,font_name,sub_font_size,width-24,height*.20,"ltr");
}
if(export_part=="all"||export_part=="part_1")color(base_color)union(){plate();foot();}
if(export_part=="all"||export_part=="part_2")color(text_color)rotate([angle,0,0])translate([0,0,-text_height])linear_extrude(text_height+(export_part=="all"?.06:0))mirror([1,0,0])letters();
