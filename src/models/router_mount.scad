// MeshMakery Originals · router_mount · mm
/* [Dimensions] */
inner_width=130; // [65:1:230]
inner_depth=130; // [65:1:230]
height=15; // [8:1:40]
wall=3; // [2:.5:5]
floor_thickness=4; // [2:.5:6]
fan_size="120"; // ["None","80","92","120"]
mount_holes=true;
hole_diameter=4; // [3:.5:6]
/* [Colors] */
base_color="#334353";
/* [Hidden] */
$fn=64;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

w=inner_width+2*wall;d=inner_depth+2*wall;fan=fan_size=="120"?120:fan_size=="92"?92:fan_size=="80"?80:0;fd=min(fan-8,min(inner_width,inner_depth)-18);
color(base_color)difference(){union(){linear_extrude(floor_thickness)rr(w,d,5);linear_extrude(height)difference(){rr(w,d,5);rr(inner_width,inner_depth,2);}if(mount_holes)translate([0,d/2+5,0])linear_extrude(floor_thickness)rr(w,14,3);}
if(fan>0){translate([0,0,-.1])cylinder(d=fd,h=floor_thickness+.2);spacing=min(fan==120?105:fan==92?82.5:71.5,min(inner_width,inner_depth)-12);for(x=[-spacing/2,spacing/2],y=[-spacing/2,spacing/2])translate([x,y,-.1])cylinder(d=4.3,h=floor_thickness+.2);}
if(mount_holes)for(x=[-w/2+12,w/2-12])translate([x,d/2+5,-.1])cylinder(d=hole_diameter,h=floor_thickness+.2);
}
