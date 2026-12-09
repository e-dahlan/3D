// MeshMakery Originals · modular_drawer · mm
/* [Dimensions] */
inner_width=150; // [50:2:240]
inner_depth=110; // [50:2:230]
height=32; // [15:1:70]
wall=2; // [1.4:.2:4]
floor_thickness=2.2; // [1.4:.2:5]
assembly_clearance=.35; // [.1:.05:1]
/* [Details] */
columns=3; // [2:1:7]
rows=3; // [2:1:7]
divider_height=22; // [8:1:55]
/* [Colors] */
base_color="#26364A";
text_color="#F5C878";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2"]
$fn=48;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

w=inner_width+2*wall;d=inner_depth+2*wall;
iw=inner_width-2*assembly_clearance;id=inner_depth-2*assembly_clearance;
dh=min(divider_height,height-floor_thickness);
module tray(){difference(){linear_extrude(height)rr(w,d,3);translate([0,0,floor_thickness])linear_extrude(height)rr(inner_width,inner_depth,1);}}
module insert(){translate([0,0,floor_thickness])linear_extrude(dh)union(){difference(){rr(iw,id,1);rr(iw-2*wall,id-2*wall,.3);}for(i=[1:columns-1])translate([-iw/2+iw*i/columns,0])square([wall,id-.15],center=true);for(j=[1:rows-1])translate([0,-id/2+id*j/rows])square([iw-.15,wall],center=true);}}
if(export_part=="all"){tray();translate([w+8,0,-floor_thickness])insert();}
else if(export_part=="part_1")color(base_color)tray();
else if(export_part=="part_2")color(text_color)insert();
