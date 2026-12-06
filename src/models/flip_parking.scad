// DAHLAN Originals · flip_parking · mm
/* [Text] */
phone_number="0500000000";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Aref Ruqaa","Liberation Sans"]
/* [Dimensions] */
width=112; // [70:2:180]
height=30; // [20:1:50]
thickness=3; // [2:.2:5]
text_height=.9; // [.6:.1:2]
assembly_clearance=.3; // [.1:.05:.8]
privacy_mode=false;
/* [Colors] */
base_color="#26364A";
text_color="#F5C878";
part_3_color="#202124";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2","part_3"]
$fn=48;

module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}

fw=width-10;fh=height-8;
module cradle(){difference(){linear_extrude(thickness+2+text_height)rr(width,height,4);translate([0,0,thickness])linear_extrude(3+text_height)rr(fw+2*assembly_clearance,fh+2*assembly_clearance,2);translate([0,height/2,thickness])cylinder(d=14,h=4);}}
module card(){translate([0,0,thickness+(privacy_mode?text_height:0)])linear_extrude(2)rr(fw,fh,2);}
module numbers(){translate([0,0,thickness+(privacy_mode?0:2)])linear_extrude(text_height)if(privacy_mode)mirror([1,0,0])d3_fit(phone_number,font_name,fh*.7,fw-5,fh-4);else d3_fit(phone_number,font_name,fh*.7,fw-5,fh-4);}
if(export_part=="all"){cradle();translate([0,height+8,-thickness])union(){card();numbers();}}
else if(export_part=="part_1")color(base_color)cradle();
else if(export_part=="part_2")color(text_color)card();
else if(export_part=="part_3")color(part_3_color)numbers();
