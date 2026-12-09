// MeshMakery Originals · ramadan_lantern · mm
/* [Dimensions] */
width=72; // [48:2:120]
height=104; // [65:1:180]
wall=2.4; // [1.8:.2:4]
floor_thickness=3; // [2:.2:5]
assembly_clearance=.3; // [.1:.05:.8]
/* [Details] */
ornament_style="crescent"; // [crescent:Crescent and stars (هلال ونجوم),arch:Arch windows (نوافذ مقوسة)]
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

module star(r){polygon([for(i=[0:9])[(i%2?r*.43:r)*cos(90+i*36),(i%2?r*.43:r)*sin(90+i*36)]]);}
module motif(){if(ornament_style=="crescent"){difference(){circle(d=width*.53);translate([width*.11,width*.045])circle(d=width*.46);}translate([width*.19,width*.20])star(width*.09);}else union(){translate([0,-height*.11])square([width*.48,height*.42],center=true);translate([0,height*.10])circle(d=width*.48);}}
module body(){difference(){linear_extrude(height)rr(width,width,4);translate([0,0,floor_thickness])linear_extrude(height)rr(width-2*wall,width-2*wall,2);for(a=[0,90,180,270])rotate([0,0,a])translate([0,-width/2,height*.52])rotate([90,0,0])linear_extrude(wall*4,center=true)motif();}}
module cap(){translate([0,0,height])linear_extrude(3)rr(width+4,width+4,5);translate([0,0,height-2])linear_extrude(2.1)difference(){rr(width-2*wall-2*assembly_clearance,width-2*wall-2*assembly_clearance,2);rr(width-2*wall-5,width-2*wall-5,1);}translate([0,0,height+2.9])cylinder(d1=width*.45,d2=width*.13,h=12,$fn=4);}
if(export_part=="all"){body();translate([width+10,0,-height+2])cap();}
else if(export_part=="part_1")color(base_color)body();
else if(export_part=="part_2")color(text_color)cap();
