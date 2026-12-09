// MeshMakery Originals · spool_holder · mm
/* [Dimensions] */
spool_width=78; // [35:1:120]
hub_diameter=52; // [22:1:80]
rod_diameter=35; // [15:1:55]
plate_width=75; // [50:1:110]
plate_height=90; // [65:1:150]
wall=5; // [3:1:9]
hole_diameter=5; // [3:.5:8]
/* [Colors] */
base_color="#475D6D";
/* [Hidden] */
$fn=64;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

rd=min(rod_diameter,hub_diameter-3);l=spool_width+9;
color(base_color)union(){difference(){linear_extrude(wall)rr(plate_width,plate_height,5);for(x=[-plate_width/2+9,plate_width/2-9],y=[-plate_height/2+9,plate_height/2-9])translate([x,y,-.1])cylinder(d=hole_diameter,h=wall+.2);}
translate([0,0,wall-.1])cylinder(d=rd,h=l);
translate([0,0,wall+l-4])cylinder(d=min(hub_diameter-1,rd+5),h=4);
translate([0,0,wall-.1])cylinder(d1=rd+12,d2=rd,h=10);}
