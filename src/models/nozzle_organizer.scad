// MeshMakery Originals · nozzle_organizer · millimeters
/* [Dimensions] */
columns=6; // [2:1:10]
rows=2; // [1:1:5]
socket_diameter=8.5; // [5:.5:18]
socket_depth=14; // [5:1:25]
wall=2.4; // [1.6:.2:5]
/* [Details] */
label="NOZZLES";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Liberation Sans"]
text_size=7; // [4:.5:12]
/* [Colors] */
base_color="#4a596e";
text_color="#ffcc71";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2"]
$fn=40;pitch=socket_diameter+wall+2;w=columns*pitch+wall*2;d=rows*pitch+wall*2;h=socket_depth+3;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){
  m=textmetrics(value,font=family,size=sz,direction=dir);
  if(!is_undef(m)){s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
  else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir);
 }
}

module body(){difference(){
 linear_extrude(h)rr(w,d,4);
 for(i=[0:columns-1],j=[0:rows-1])translate([(i-(columns-1)/2)*pitch,(j-(rows-1)/2)*pitch,3])cylinder(d=socket_diameter,h=socket_depth+.1);
}}
if(export_part=="all"||export_part=="part_1")color(base_color)body();
if(export_part=="all"||export_part=="part_2")color(text_color)translate([0,-d/2+(export_part=="all"?.05:0),h/2])rotate([90,0,0])linear_extrude(.8+(export_part=="all"?.05:0))d3_fit(label,font_name,text_size,w-12,h-4,"ltr" /* AUTO_DIRECTION */);
