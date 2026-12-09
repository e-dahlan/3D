// MeshMakery Originals · cookie_tool · millimeters
/* [Details] */
tool_mode="stamp"; // ["stamp","cutter"]
base_shape="round"; // ["round","square","heart","hex"]
label="عيد مبارك";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Liberation Sans"]
/* [Dimensions] */
width=72; // [40:1:110]
height=55; // [30:1:90]
wall=1.6; // [1:.2:3]
cutter_height=18; // [10:1:30]
text_height=2; // [1:.2:4]
/* [Colors] */
base_color="#9d6b54";
/* [Hidden] */
$fn=64;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){
  m=textmetrics(value,font=family,size=sz,direction=dir);
  if(!is_undef(m)){s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
  else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir);
 }
}

module shape(){
 if(base_shape=="round")scale([1,height/width])circle(d=width);
 else if(base_shape=="square")rr(width,height,5);
 else if(base_shape=="hex")scale([width/2,height/2])circle(r=1,$fn=6);
 else scale([width/32,height/29])union(){translate([-7,5])circle(r=8.5);translate([7,5])circle(r=8.5);polygon([[-15.2,2],[15.2,2],[0,-14]]);}
}
module ring(t){difference(){shape();offset(r=-t)shape();}}
color(base_color)if(tool_mode=="cutter"){
 linear_extrude(3)ring(wall+2);
 translate([0,0,2.95])linear_extrude(cutter_height-3)ring(wall);
}else{
 // Face mirror produces a readable impression in dough/clay.
 linear_extrude(4)shape();
 translate([0,0,3.95])linear_extrude(text_height+.05)mirror([1,0,0])intersection(){d3_fit(label,font_name,height*.33,width*.58,height*.33,"rtl" /* AUTO_DIRECTION */);offset(r=-3)shape();}
}
