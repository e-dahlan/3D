// DAHLAN Originals · wall_grid · mm
/* [Details] */
wall_grid_mode="panel"; // [panel:Wall panel (لوحة حائط),hook:Matching hook (خطاف متوافق)]
columns=5; // [2:1:9]
rows=4; // [2:1:8]
cell_diameter=23; // [16:1:32]
wall=2.6; // [1.8:.2:4.6]
thickness=5; // [3:.5:9]
hook_depth=32; // [15:1:60]
assembly_clearance=.3; // [.1:.1:.8]
mount_holes=true;
/* [Colors] */
base_color="#607A86";
/* [Hidden] */
$fn=48;
pitch=cell_diameter+wall;step_y=pitch*.87;
w=columns*pitch+pitch*.5+wall*3;h=rows*step_y+wall*3;
module panel(){difference(){linear_extrude(thickness)rr(w,h,4);
for(j=[0:rows-1],i=[0:columns-1])translate([(i-(columns-1)/2)*pitch+(j%2?pitch*.25:-pitch*.25),(j-(rows-1)/2)*step_y,-.1])cylinder(h=thickness+.2,d=cell_diameter,$fn=6);
if(mount_holes)for(x=[-w/2+5,w/2-5],y=[-h/2+5,h/2-5])translate([x,y,-.1])cylinder(h=thickness+.2,d=3.5);}}
module hook(){union(){cylinder(h=thickness,d=cell_diameter-2*assembly_clearance,$fn=6);translate([0,0,thickness-.1])cylinder(h=4,d=cell_diameter+4,$fn=6);translate([-cell_diameter*.3,-cell_diameter*.22,thickness+3.8])cube([cell_diameter*.6,cell_diameter*.44,hook_depth]);translate([-cell_diameter*.3,-cell_diameter*.22,thickness+hook_depth])cube([cell_diameter*.6,cell_diameter*.44+8,5]);}}

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

color(base_color)if(wall_grid_mode=="panel")panel();else hook();
