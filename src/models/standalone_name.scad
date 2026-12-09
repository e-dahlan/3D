// MeshMakery Originals · standalone_name · mm
/* [Text] */
label="سارة";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Aref Ruqaa","Liberation Sans"]
/* [Dimensions] */
width=112; // [45:1:220]
height=40; // [20:1:75]
thickness=8; // [3:.5:15]
stroke_boldness=.45; // [0:.05:1.5]
bridge_width=1.5; // [.8:.1:3]
/* [Colors] */
base_color="#59A9A4";
/* [Hidden] */
$fn=48;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

module name2(){offset(delta=stroke_boldness)d3_fit(label,font_name,height*.86,width-4,height-5,"rtl" /* AUTO_DIRECTION */);}
module connectors(){for(x=[-width/2+2:bridge_width*2:width/2-2])hull(){intersection(){name2();translate([x,0])square([bridge_width,height],center=true);}translate([x,-height/2+1])circle(d=bridge_width);}translate([0,-height/2+1])square([width-2,bridge_width],center=true);}
color(base_color)union(){linear_extrude(thickness)name2();linear_extrude(min(2,thickness))union(){offset(delta=.18)name2();connectors();}}
