// MeshMakery Originals · screw_organizer · millimeters
/* [Dimensions] */
inner_width=130; // [60:5:210]
inner_depth=90; // [50:5:210]
height=28; // [15:1:65]
wall=2; // [1.4:.2:4]
columns=4; // [2:1:6]
rows=3; // [1:1:5]
/* [Details] */
label="M3 / M4 / M5";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Liberation Sans"]
/* [Colors] */
base_color="#4f6576";
text_color="#f5cc73";
/* [Hidden] */
$fn=40;export_part="all"; // ["all","part_1","part_2"]
w=inner_width+2*wall;d=inner_depth+2*wall;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){
  m=textmetrics(value,font=family,size=sz,direction=dir);
  if(!is_undef(m)){s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
  else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir);
 }
}

module body(){
 tray(w,d,height,wall,2.6,4);
 for(i=[1:columns-1])translate([-inner_width/2+i*inner_width/columns-wall/2,-inner_depth/2-wall*.2,2.55])cube([wall,inner_depth+wall*.4,height-5]);
 if(rows>1)for(j=[1:rows-1])translate([-inner_width/2-wall*.2,-inner_depth/2+j*inner_depth/rows-wall/2,2.55])cube([inner_width+wall*.4,wall,height-5]);
}
if(export_part=="all"||export_part=="part_1")color(base_color)body();
if(export_part=="all"||export_part=="part_2")color(text_color)translate([0,-d/2+(export_part=="all"?.05:0),height/2])rotate([90,0,0])linear_extrude(1+(export_part=="all"?.05:0))d3_fit(label,font_name,11,w-12,height-5,"ltr" /* AUTO_DIRECTION */);
