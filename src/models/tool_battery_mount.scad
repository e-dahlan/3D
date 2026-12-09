// MeshMakery Originals · tool_battery_mount · mm
/* [Details] */
battery_brand="Custom"; // [Custom:Measured dimensions (مقاسات مقاسة),Makita:Makita style (نمط ماكيتا),DeWalt:DeWalt style (نمط ديوالت),Milwaukee:Milwaukee style (نمط ميلووكي)]
/* [Dimensions] */
rail_width=64; // [35:1:100]
rail_length=68; // [35:1:110]
rail_height=8; // [4:.5:15]
wall=4; // [2.5:.5:7]
assembly_clearance=.4; // [.1:.1:1.2]
hole_diameter=5; // [3:.5:8]
/* [Colors] */
base_color="#D6A53D";
/* [Hidden] */
$fn=48;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

w=rail_width+2*(wall+assembly_clearance);l=rail_length+2*wall;
color(base_color)difference(){union(){linear_extrude(wall)rr(w+10,l,4);
for(s=[-1,1])translate([s*(rail_width/2+assembly_clearance+wall/2),0,wall+(rail_height+wall)/2-.1])cube([wall,rail_length,rail_height+wall],center=true);for(s=[-1,1])translate([s*(rail_width/2+assembly_clearance),0,wall+rail_height-2])cube([wall*1.8,rail_length,wall],center=true);translate([0,l/2-wall/2,wall+rail_height/2-.1])cube([w,wall,rail_height],center=true);}
for(x=[-w/2,w/2],y=[-l/2+10,l/2-10])translate([x,y,-.1])cylinder(d=hole_diameter,h=wall+.2);}
