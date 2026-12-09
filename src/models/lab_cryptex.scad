// D3_NATIVE_MODEL — rotating word lock; decorative puzzle, not security rated.
/* [Text] */
secret_word="مفتاح";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Noto Kufi Arabic:style=Bold","Liberation Sans:style=Bold"]
/* [Dimensions] */
compartment_diameter=24; // [18:1:34]
wheel_width=13; // [11:1:16]
assembly_clearance=.35; // [.2:.05:.6]
/* [Details] */
locked_preview=true;
/* [Colors] */
housing_color="#253647";
wheels_color="#C7A56B";
core_color="#F3E9D2";
retainer_color="#253647";
/* [Hidden] */
export_part="all"; // ["all","housing","wheels","core","retainer"]
wheel_turns="";
/* D3_LAB_DATA_BEGIN */ wheel_letters=[["د","ب","ر","س","ع","ف","ق","م","ن","ه","و","ي"]]; /* D3_LAB_DATA_END */
$fn=64;
n=len(wheel_letters); c=assembly_clearance;
cr=compartment_diameter/2+2.2; hr=cr+c+2.4; bore=hr+c; pin_r=hr+2.1;
outer=hr+7.8; wh=wheel_width-.45; stack=n*wheel_width; z0=4; top=z0+stack; peg_half=1.2;
module tube(r1,r2,h){difference(){cylinder(r=r1,h=h);translate([0,0,-.1])cylinder(r=r2,h=h+.2);}}
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module sleeve(){
 difference(){union(){cylinder(r=outer+1,h=z0,$fn=72);translate([0,0,z0-.05])cylinder(r=hr,h=stack+4.05);}translate([0,0,-.1])cylinder(r=cr+c,h=top+4.2);
 translate([cr-.3,-1.65-c,z0-.1])cube([hr-cr+3.5,3.3+2*c,stack+4.3]);}
}
module one_wheel(i){
 a=locked_preview?-wheel_steps[i]*30:0;
 translate([0,0,z0+i*wheel_width+.2])rotate([0,0,a])difference(){
  rotate([0,0,15])cylinder(r=outer/cos(15),h=wh,$fn=12);
  translate([0,0,-.1])cylinder(r=bore,h=wh+.2);
  translate([0,0,wh/2-peg_half-c])cylinder(r=pin_r+c,h=2*(peg_half+c));
  translate([bore-.2,-1.65-c,-.1])cube([pin_r-bore+.5+c,3.3+2*c,wh+.2]);
  for(j=[0:11])rotate([0,0,j*30])translate([outer-.65,0,wh/2])rotate([90,0,90])linear_extrude(1.4)
    d3_fit(wheel_letters[i][j],font_name,wh*.69,outer*.42,wh*.72,"rtl");
 }
}
module inner_core(){
 difference(){
  union(){translate([0,0,.3])cylinder(r=cr,h=top+3.85);
    translate([0,0,top+4])cylinder(r=outer+1,h=3.4,$fn=12);
    for(i=[0:n-1])translate([cr-.5,-1.45,z0+i*wheel_width+.2+wh/2-peg_half])cube([pin_r-cr+.5,2.9,2*peg_half]);
  }
  translate([0,0,2.5])cylinder(r=compartment_diameter/2,h=top-.2);
  translate([-cr-1,-compartment_diameter*.32,5])cube([cr+1,compartment_diameter*.64,top-7]);
 }
}
// Slip-fit retaining collar. Install from the top after threading all wheels;
// secure to sleeve using adhesive, without bonding the moving wheels.
module collar(){translate([0,0,top+.3])difference(){
 cylinder(r=outer+.8,h=3.4,$fn=72);
 translate([0,0,-.1])cylinder(r=hr+c/2,h=3.6);
 translate([hr-1.2,-2.1,-.1])cube([4,4.2,3.6]);
}}
// Alignment line on housing flange.
module pointer(){translate([outer-2,-.65,z0-.1])cube([3,1.3,.22]);}
if(export_part=="all"||export_part=="housing")color(housing_color)union(){sleeve();pointer();}
if(export_part=="all"||export_part=="wheels")color(wheels_color)for(i=[0:n-1])one_wheel(i);
if(export_part=="all"||export_part=="core")color(core_color)inner_core();
if(export_part=="all"||export_part=="retainer")color(retainer_color)collar();
