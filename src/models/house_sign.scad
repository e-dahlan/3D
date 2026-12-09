// MeshMakery Originals · house_sign · millimeters
/* [Text] */
house_number="2030";
label="منزل العائلة";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Liberation Sans"]
/* [Dimensions] */
width=150; // [80:5:225]
height=100; // [50:2:150]
thickness=3; // [2:.2:6]
text_height=1.2; // [.6:.2:3]
corner_radius=8; // [2:1:14]
/* [Details] */
mount_holes=true;
hole_diameter=4.5; // [3:.5:7]
/* [Colors] */
base_color="#2a4248";
text_color="#f1d19a";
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

module outline(){difference(){rr(width,height,corner_radius);if(mount_holes)for(x=[-width/2+9,width/2-9])translate([x,0])circle(d=hole_diameter);}}
module decor(){intersection(){outline();union(){
 difference(){rr(width-5,height-5,corner_radius-1);rr(width-8,height-8,max(1,corner_radius-2));}
 translate([0,height*.13])d3_fit(house_number,str(font_name,":style=Bold"),height*.43,width-32,height*.44);
 translate([0,-height*.27])d3_fit(label,font_name,height*.2,width-30,height*.22,"rtl" /* AUTO_DIRECTION */);
}}}
if(export_part=="all"||export_part=="part_1")color(base_color)linear_extrude(thickness)outline();
if(export_part=="all"||export_part=="part_2")color(text_color)translate([0,0,thickness-(export_part=="all"?.04:0)])linear_extrude(text_height+(export_part=="all"?.04:0))decor();
