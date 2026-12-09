// MeshMakery Originals · name_magnet · mm
/* [Text] */
label="نور";
font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Aref Ruqaa","Liberation Sans"]
/* [Dimensions] */
width=90; // [40:1:160]
height=36; // [22:1:65]
thickness=4; // [3:.2:8]
text_height=1.4; // [.6:.2:3]
magnet_diameter=8; // [4:.5:14]
magnet_thickness=2; // [1:.2:4]
name_surface="Raised"; // [Raised:Raised (بارز),Inlay:Flush inlay (تطعيم مسطح),Engraved:Engraved (محفور)]
assembly_clearance=.25; // [.1:.05:.6]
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

module art(){d3_fit(label,font_name,height*.65,width-8,height-7,"rtl" /* AUTO_DIRECTION */);}
cut_depth=min(text_height,thickness*.35);
module base(){difference(){linear_extrude(thickness)rr(width,height,6);for(x=[-width*.30,width*.30])translate([x,0,-.1])cylinder(d=magnet_diameter+2*assembly_clearance,h=min(thickness-cut_depth-.5,magnet_thickness+assembly_clearance)+.1);
if(name_surface=="Engraved"||(name_surface=="Inlay"&&export_part!="all"))translate([0,0,thickness-cut_depth])linear_extrude(cut_depth+.1)offset(delta=name_surface=="Inlay"?assembly_clearance:0)art();}}
module letters(){if(name_surface=="Raised")translate([0,0,thickness-(export_part=="all"?.05:0)])linear_extrude(text_height+(export_part=="all"?.05:0))art();else if(name_surface=="Inlay"&&export_part!="all")translate([0,0,thickness-cut_depth])linear_extrude(cut_depth)art();}
if(export_part=="all"||export_part=="part_1")color(base_color)base();
if(export_part=="all"||export_part=="part_2")color(text_color)letters();
