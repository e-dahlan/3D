// D3_NATIVE_MODEL — six sliding petals controlled by a spiral cam.
/* [Text] */
petal_messages="أمي | أبي | الحب | الوفاء | الأمل | الفرح";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal","Amiri:style=Bold"]
/* [Dimensions] */
flower_diameter=100; // [90:2:128]
assembly_clearance=.3; // [.2:.05:.5]
/* [Details] */
open_angle=0; // [0:1:30]
/* [Colors] */
flower_base_color="#264C3B";
cam_color="#D4A765";
guide_color="#4C775B";
petals_color="#BD586D";
/* [Hidden] */
export_part="all"; // ["all","flower_base","cam","guide","petals"]
/* D3_LAB_DATA_BEGIN */ messages=["أمي","أبي","الحب","الوفاء","الأمل","الفرح"]; /* D3_LAB_DATA_END */
$fn=64; R=flower_diameter/2; c=assembly_clearance;
r0=R*.40; travel=R*.23; anglemax=30; peg=1.65; shoe=4.4;
diskR=R*.9; diskz=3.4; diskh=3; gz=diskz+diskh+c; gh=7; dish_depth=3.8; pz=gz+gh+c;
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module base(){union(){cylinder(r=R*.84,h=3);translate([-4,-4,2.9])cube([8,8,gz+gh-dish_depth-.85-2.9]);}}
function loc(a,r)=[r*cos(a),r*sin(a)];
module slot(){
 for(i=[0:1:29])hull(){translate(loc(-i,r0+travel*i/30))circle(r=peg+c,$fn=20);translate(loc(-i-1,r0+travel*(i+1)/30))circle(r=peg+c,$fn=20);}
}
module cam_disk(){translate([0,0,diskz])rotate([0,0,open_angle])linear_extrude(diskh)
 difference(){union(){circle(r=diskR);for(a=[0:15:345])rotate(a)translate([diskR-.65,0])circle(r=1.6,$fn=12);}circle(r=6.1+c);for(a=[0:60:300])rotate(a)slot();}}
module guide_plate(){
 translate([0,0,gz])difference(){
 cylinder(r=R*.79,h=gh);
 translate([0,0,gh-dish_depth])cylinder(r=R*.24,h=dish_depth+.1);
 translate([-4-c,-4-c,-.1])cube([8+2*c,8+2*c,gh-dish_depth-.65]);
 for(a=[0:60:300])rotate(a)translate([r0-shoe/2-c,-shoe/2-c,-.05])cube([travel+shoe+2*c,shoe+2*c,gh+.1]);
 }
}
// Tapered individual petal, with rectangular guided shoe and pin follower.
module petal2(){polygon([[-r0+2,-.75],[-r0+2,.75],[-r0+R*.20,R*.095],[R*.15,R*.23],[R*.42,R*.18],[R*.56,R*.08],[R*.58,0],[R*.56,-R*.08],[R*.42,-R*.18],[R*.15,-R*.23],[-r0+R*.20,-R*.095]]);}
module petal_shape(){intersection(){offset(r=.6)offset(delta=-.2)petal2();translate([-r0,0])polygon([[2,-.12],[R*1.1,-R*1.1*tan(30)+1.1],[R*1.1,R*1.1*tan(30)-1.1],[2,.12]]);}}
module petal_sculpted(){hull(){linear_extrude(1.75)petal_shape();translate([0,0,4.45])linear_extrude(.1)offset(delta=-.9)petal_shape();}}
module petal(i){
 a=i*60; rp=r0+travel*open_angle/anglemax;
 rotate([0,0,a])translate([rp,0,pz])difference(){
 union(){petal_sculpted();translate([-shoe/2,-shoe/2,-gh-c])cube([shoe,shoe,gh+c+.1]);translate([0,0,-gh-c-diskh-c/2])cylinder(r=peg,h=diskh+c/2+.1,$fn=32);}
 translate([R*.13,0,3.75])rotate([0,0,90])linear_extrude(.9)d3_fit(messages[i],font_name,6,R*.30,R*.13,"rtl");
 }
}
if(export_part=="all"||export_part=="flower_base")color(flower_base_color)base();
if(export_part=="all"||export_part=="cam")color(cam_color)cam_disk();
if(export_part=="all"||export_part=="guide")color(guide_color)guide_plate();
if(export_part=="all"||export_part=="petals")color(petals_color)for(i=[0:5])petal(i);
