// D3_NATIVE_MODEL — original architecture-inspired relief, not a historic building replica.
/* [Text] */
label="دار السلام";
house_number="2030";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Aref Ruqaa:style=Bold","Amiri:style=Bold"]
/* [Dimensions] */
width=128; // [85:1:195]
height=164; // [110:1:205]
thickness=4; // [3:0.5:7]
relief_height=2; // [1:.2:4]
assembly_clearance=.18; // [.1:.05:.35]
/* [Details] */
heritage_style="najdi"; // [najdi:Najdi geometric (نجدي),hejazi:Hejazi roshan (حجازي),asiri:Asiri patterns (عسيري)]
mount_holes=true;
/* [Colors] */
base_color="#E5CBA4";
text_color="#64442D";
accent_color="#1F8079";
/* [Hidden] */
export_part="all"; // ["all","body","decor","accent"]
$fn=40; d=min(.9,thickness*.36);
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module arch(w,h){union(){translate([-w/2,-h/2])square([w,h-w/2]);translate([0,h/2-w/2])circle(d=w);}}
module frame(w,h,b){difference(){rr(w,h,2);rr(w-2*b,h-2*b,1);}}
module door(){translate([0,height*.025])scale([width*.44/60,height*.49/85]){
 difference(){arch(60,85);offset(delta=-3)arch(60,85);}
 square([2,70],center=true);
 for(x=[-19,19])for(y=[-26,-6,14])translate([x,y])rotate(45)difference(){square([12,12],center=true);square([7,7],center=true);}
 for(x=[-7,7])translate([x,-7])circle(r=2);
}}
module roshan(){for(x=[-width*.24,width*.24])translate([x,height*.12]){
 w=width*.37;h=height*.44;frame(w,h,2.3);
 for(i=[-3:3])translate([i*w/8,0])square([1.5,h-4],center=true);
 for(i=[-4:4])translate([0,i*h/10])square([w-4,1.6],center=true);
 translate([0,h/2+2])polygon([[-w/2-3,0],[w/2+3,0],[0,9]]);
}}
module primary(){union(){
 frame(width-7,height-7,1.8);
 translate([0,-height*.36])d3_fit(label,font_name,height*.115,width*.80,height*.095,"rtl");
 translate([0,-height*.435])d3_fit(house_number,"Liberation Sans:style=Bold",height*.05,width*.45,height*.05,"ltr");
 if(heritage_style=="hejazi")roshan();else door();
 if(heritage_style=="najdi")for(x=[-width*.35,width*.35])for(i=[0:3])translate([x,-height*.20+i*height*.12])polygon([[-5,-5],[5,-5],[0,5]]);
 if(heritage_style=="asiri")for(s=[-1,1])for(i=[0:4])translate([s*width*.35,-height*.22+i*height*.12])rotate(45)square([5,5],center=true);
}}
module highlights(){union(){
 if(heritage_style=="hejazi"){translate([0,-height*.13])frame(width*.78,height*.14,2.2);for(i=[-3:3])translate([i*width*.10,-height*.13])rotate(45)square([5,5],center=true);}
 else for(i=[-3:3])translate([i*width*.115,height*.31])if(heritage_style=="najdi")polygon([[-width*.044,-5],[width*.044,-5],[0,7]]);else rotate(45)square([width*.064,width*.064],center=true);
 if(heritage_style=="asiri")for(i=[-3:3])translate([i*width*.115,height*.39])polygon([[-width*.045,0],[width*.045,0],[0,5]]);
}}
module holes(){if(mount_holes)for(x=[-width*.37,width*.37])translate([x,height*.42])circle(d=3.8);}
module decor2(){difference(){primary();offset(r=2)holes();}}
module accent2(){difference(){highlights();offset(r=.8)primary();offset(r=2)holes();}}
module body2(){difference(){rr(width,height,4);holes();}}
module socket(){translate([0,0,thickness-d])linear_extrude(d+.1)offset(delta=assembly_clearance)union(){decor2();accent2();}}
if(export_part=="all"||export_part=="body")color(base_color)difference(){linear_extrude(thickness)body2();socket();}
if(export_part=="all"||export_part=="decor")color(text_color)translate([0,0,thickness-d])linear_extrude(d+relief_height)decor2();
if(export_part=="all"||export_part=="accent")color(accent_color)translate([0,0,thickness-d])linear_extrude(d+relief_height*.7)accent2();
