import {writeFileSync} from 'node:fs';
const header=id=>'// DAHLAN Originals · '+id+' · mm\n';
const shape=`
module rr(w,h,r=3){q=max(.05,min(r,min(w,h)/2-.05));hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);}
module d3_fit(value,family,sz,w,h,dir="ltr"){
 if(len(value)>0){m=textmetrics(value,font=family,size=sz,direction=dir);s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir);}
}
`;
const text=`font_name="Cairo"; // ["Cairo","Amiri","Tajawal","Aref Ruqaa","Liberation Sans"]
`;
const colors=(extra='')=>`/* [Colors] */
base_color="#26364A";
text_color="#F5C878";
${extra}`;
const out=(parts=['part_1','part_2'])=>`/* [Hidden] */
export_part="all"; // ["all",${parts.map(JSON.stringify.bind(JSON)).join(',')}]
$fn=48;
`;
const models={
lightbox:`/* [Text] */
label="دحلان";
${text}/* [Dimensions] */
width=146; // [70:2:230]
height=58; // [35:1:110]
depth=28; // [16:1:60]
wall=2; // [1.4:.2:4]
face_thickness=1.2; // [.8:.2:2.8]
led_width=8; // [5:1:15]
wire_hole=5; // [3:.5:10]
assembly_clearance=.25; // [.1:.05:.7]
${colors('part_3_color="#223B48";\n')}${out(['part_1','part_2','part_3'])}${shape}
module light_body(){difference(){linear_extrude(depth)rr(width,height,6);translate([0,0,wall])linear_extrude(depth-wall+.1)rr(width-2*wall,height-2*wall,4);translate([0,-height/2,wall+led_width/2+2])rotate([90,0,0])cylinder(d=wire_hole,h=wall*3,center=true);}
// Interior LED landing ledge, leaving the center open.
translate([0,0,wall-.05])linear_extrude(.8)difference(){rr(width-2*wall+.1,height-2*wall+.1,4);rr(max(5,width-2*wall-2*led_width),max(5,height-2*wall-2*led_width),2);}translate([0,0,depth-face_thickness-1])linear_extrude(1)difference(){rr(width-2*wall+.2,height-2*wall+.2,4);rr(width-2*wall-3,height-2*wall-3,3);}}
fw=width-2*(wall+assembly_clearance);fh=height-2*(wall+assembly_clearance);
module face2(){rr(fw,fh,4);}
module word(){d3_fit(label,font_name,fh*.65,fw-8,fh-7,"rtl" /* AUTO_DIRECTION */);}
module face(){translate([0,0,depth-face_thickness])linear_extrude(face_thickness)difference(){face2();word();}}
module lettering(){translate([0,0,depth-face_thickness])linear_extrude(face_thickness)word();}
if(export_part=="all"){light_body();translate([width+8,0,0])difference(){linear_extrude(face_thickness)face2();translate([0,0,face_thickness*.5])linear_extrude(face_thickness)word();}}
else if(export_part=="part_1")color(base_color)light_body();
else if(export_part=="part_2")color(text_color)face();
else if(export_part=="part_3")color(part_3_color)lettering();
`,
office_sign:`/* [Text] */
main_name="م. دحلان";
sub_text="إدارة المشاريع";
room_number="101";
${text}/* [Dimensions] */
width=170; // [90:2:240]
height=65; // [35:1:100]
thickness=3; // [2:.2:6]
text_height=1.2; // [.6:.2:3]
mount_holes=true;
hole_diameter=4; // [3:.5:7]
assembly_clearance=.2; // [0:.05:.6]
${colors()}${out()}${shape}
module face(){rr(width,height,4);}
module holes(){if(mount_holes)for(x=[-width/2+9,width/2-9])translate([x,height/2-7])circle(d=hole_diameter);}
module art(){
 translate([-width*.12,height*.10])d3_fit(main_name,font_name,height*.32,width*.55,height*.30,"rtl" /* AUTO_DIRECTION */);
 translate([-width*.12,-height*.19])d3_fit(sub_text,font_name,height*.20,width*.60,height*.22,"rtl" /* AUTO_DIRECTION */);
 translate([width*.36,-height*.04])d3_fit(room_number,"Liberation Sans:style=Bold",height*.38,width*.17,height*.42);
 translate([width*.23,0])square([1.1,height*.75],center=true);
}
module base(){difference(){linear_extrude(thickness)difference(){face();holes();}if(export_part!="all")translate([0,0,thickness-.7])linear_extrude(.8)offset(delta=assembly_clearance)art();}}
module detail(){translate([0,0,thickness-(export_part=="all"?.05:.7)])linear_extrude(text_height+(export_part=="all"?.05:.7))art();}
if(export_part=="all"||export_part=="part_1")color(base_color)base();
if(export_part=="all"||export_part=="part_2")color(text_color)detail();
`,
wall_grid:`/* [Details] */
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
${shape}
color(base_color)if(wall_grid_mode=="panel")panel();else hook();
`,
modular_drawer:`/* [Dimensions] */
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
${colors()}${out()}${shape}
w=inner_width+2*wall;d=inner_depth+2*wall;
iw=inner_width-2*assembly_clearance;id=inner_depth-2*assembly_clearance;
dh=min(divider_height,height-floor_thickness);
module tray(){difference(){linear_extrude(height)rr(w,d,3);translate([0,0,floor_thickness])linear_extrude(height)rr(inner_width,inner_depth,1);}}
module insert(){translate([0,0,floor_thickness])linear_extrude(dh)union(){difference(){rr(iw,id,1);rr(iw-2*wall,id-2*wall,.3);}for(i=[1:columns-1])translate([-iw/2+iw*i/columns,0])square([wall,id-.15],center=true);for(j=[1:rows-1])translate([0,-id/2+id*j/rows])square([iw-.15,wall],center=true);}}
if(export_part=="all"){tray();translate([w+8,0,-floor_thickness])insert();}
else if(export_part=="part_1")color(base_color)tray();
else if(export_part=="part_2")color(text_color)insert();
`,
flip_parking:`/* [Text] */
phone_number="0500000000";
${text}/* [Dimensions] */
width=112; // [70:2:180]
height=30; // [20:1:50]
thickness=3; // [2:.2:5]
text_height=.9; // [.6:.1:2]
assembly_clearance=.3; // [.1:.05:.8]
privacy_mode=false;
${colors('part_3_color="#202124";\n')}${out(['part_1','part_2','part_3'])}${shape}
fw=width-10;fh=height-8;
module cradle(){difference(){linear_extrude(thickness+2+text_height)rr(width,height,4);translate([0,0,thickness])linear_extrude(3+text_height)rr(fw+2*assembly_clearance,fh+2*assembly_clearance,2);translate([0,height/2,thickness])cylinder(d=14,h=4);}}
module card(){translate([0,0,thickness+(privacy_mode?text_height:0)])linear_extrude(2)rr(fw,fh,2);}
module numbers(){translate([0,0,thickness+(privacy_mode?0:2)])linear_extrude(text_height)if(privacy_mode)mirror([1,0,0])d3_fit(phone_number,font_name,fh*.7,fw-5,fh-4);else d3_fit(phone_number,font_name,fh*.7,fw-5,fh-4);}
if(export_part=="all"){cradle();translate([0,height+8,-thickness])union(){card();numbers();}}
else if(export_part=="part_1")color(base_color)cradle();
else if(export_part=="part_2")color(text_color)card();
else if(export_part=="part_3")color(part_3_color)numbers();
`,
lithophane:`/* [Dimensions] */
width=100; // [40:2:220]
height=75; // [35:2:200]
min_thickness=.8; // [.6:.1:2]
max_thickness=3.2; // [2:.2:5]
image_invert=false;
/* [Colors] */
base_color="#F3E8CD";
/* [Hidden] */
image_data="";
/* D3_LITHOPHANE_BEGIN */
cube([100,75,2],center=true);
/* D3_LITHOPHANE_END */
`,
wax_stamp:`/* [Text] */
label="دحلان";
${text}/* [Dimensions] */
diameter=42; // [25:1:70]
thickness=6; // [5:.5:10]
text_height=1.7; // [1:.1:3]
handle_height=24; // [14:1:42]
assembly_clearance=.3; // [.1:.05:.8]
image_threshold=128; // [40:4:220]
image_invert=false;
${colors()}${out()}${shape}
image_data="";
/* D3_MASK_BEGIN */
module uploaded_art(w,h){}
/* D3_MASK_END */
module art(){if(len(image_data)>0)uploaded_art(diameter*.72,diameter*.72);else d3_fit(label,font_name,diameter*.42,diameter*.73,diameter*.66,"rtl" /* AUTO_DIRECTION */);}
module stamp(){difference(){cylinder(d=diameter,h=thickness);translate([0,0,-.1])cylinder(d=diameter*.35+2*assembly_clearance,h=thickness*.66);}translate([0,0,thickness-.05])linear_extrude(text_height+.05)mirror([1,0,0])art();}
module handle(){translate([diameter*.78,0,0])union(){cylinder(d=diameter*.38,h=handle_height);translate([0,0,handle_height-.1])cylinder(d=diameter*.35,h=thickness*.60);translate([0,0,0])sphere(d=diameter*.52,$fn=48);}}
if(export_part=="all"||export_part=="part_1")color(base_color)stamp();
if(export_part=="all"||export_part=="part_2")color(text_color)intersection(){handle();translate([-200,-200,0])cube([400,400,150]);}
`,
spool_holder:`/* [Dimensions] */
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
${shape}
rd=min(rod_diameter,hub_diameter-3);l=spool_width+9;
color(base_color)union(){difference(){linear_extrude(wall)rr(plate_width,plate_height,5);for(x=[-plate_width/2+9,plate_width/2-9],y=[-plate_height/2+9,plate_height/2-9])translate([x,y,-.1])cylinder(d=hole_diameter,h=wall+.2);}
translate([0,0,wall-.1])cylinder(d=rd,h=l);
translate([0,0,wall+l-4])cylinder(d=min(hub_diameter-1,rd+5),h=4);
translate([0,0,wall-.1])cylinder(d1=rd+12,d2=rd,h=10);}
`,
router_mount:`/* [Dimensions] */
inner_width=130; // [65:1:230]
inner_depth=130; // [65:1:230]
height=15; // [8:1:40]
wall=3; // [2:.5:5]
floor_thickness=4; // [2:.5:6]
fan_size="120"; // ["None","80","92","120"]
mount_holes=true;
hole_diameter=4; // [3:.5:6]
/* [Colors] */
base_color="#334353";
/* [Hidden] */
$fn=64;
${shape}
w=inner_width+2*wall;d=inner_depth+2*wall;fan=fan_size=="120"?120:fan_size=="92"?92:fan_size=="80"?80:0;fd=min(fan-8,min(inner_width,inner_depth)-18);
color(base_color)difference(){union(){linear_extrude(floor_thickness)rr(w,d,5);linear_extrude(height)difference(){rr(w,d,5);rr(inner_width,inner_depth,2);}if(mount_holes)translate([0,d/2+5,0])linear_extrude(floor_thickness)rr(w,14,3);}
if(fan>0){translate([0,0,-.1])cylinder(d=fd,h=floor_thickness+.2);spacing=min(fan==120?105:fan==92?82.5:71.5,min(inner_width,inner_depth)-12);for(x=[-spacing/2,spacing/2],y=[-spacing/2,spacing/2])translate([x,y,-.1])cylinder(d=4.3,h=floor_thickness+.2);}
if(mount_holes)for(x=[-w/2+12,w/2-12])translate([x,d/2+5,-.1])cylinder(d=hole_diameter,h=floor_thickness+.2);
}
`,
tool_battery_mount:`/* [Details] */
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
${shape}
w=rail_width+2*(wall+assembly_clearance);l=rail_length+2*wall;
color(base_color)difference(){union(){linear_extrude(wall)rr(w+10,l,4);
for(s=[-1,1])translate([s*(rail_width/2+assembly_clearance+wall/2),0,wall+(rail_height+wall)/2-.1])cube([wall,rail_length,rail_height+wall],center=true);for(s=[-1,1])translate([s*(rail_width/2+assembly_clearance),0,wall+rail_height-2])cube([wall*1.8,rail_length,wall],center=true);translate([0,l/2-wall/2,wall+rail_height/2-.1])cube([w,wall,rail_height],center=true);}
for(x=[-w/2,w/2],y=[-l/2+10,l/2-10])translate([x,y,-.1])cylinder(d=hole_diameter,h=wall+.2);}
`,
ramadan_lantern:`/* [Dimensions] */
width=72; // [48:2:120]
height=104; // [65:1:180]
wall=2.4; // [1.8:.2:4]
floor_thickness=3; // [2:.2:5]
assembly_clearance=.3; // [.1:.05:.8]
/* [Details] */
ornament_style="crescent"; // [crescent:Crescent and stars (هلال ونجوم),arch:Arch windows (نوافذ مقوسة)]
${colors()}${out()}${shape}
module star(r){polygon([for(i=[0:9])[(i%2?r*.43:r)*cos(90+i*36),(i%2?r*.43:r)*sin(90+i*36)]]);}
module motif(){if(ornament_style=="crescent"){difference(){circle(d=width*.53);translate([width*.11,width*.045])circle(d=width*.46);}translate([width*.19,width*.20])star(width*.09);}else union(){translate([0,-height*.11])square([width*.48,height*.42],center=true);translate([0,height*.10])circle(d=width*.48);}}
module body(){difference(){linear_extrude(height)rr(width,width,4);translate([0,0,floor_thickness])linear_extrude(height)rr(width-2*wall,width-2*wall,2);for(a=[0,90,180,270])rotate([0,0,a])translate([0,-width/2,height*.52])rotate([90,0,0])linear_extrude(wall*4,center=true)motif();}}
module cap(){translate([0,0,height])linear_extrude(3)rr(width+4,width+4,5);translate([0,0,height-2])linear_extrude(2.1)difference(){rr(width-2*wall-2*assembly_clearance,width-2*wall-2*assembly_clearance,2);rr(width-2*wall-5,width-2*wall-5,1);}translate([0,0,height+2.9])cylinder(d1=width*.45,d2=width*.13,h=12,$fn=4);}
if(export_part=="all"){body();translate([width+10,0,-height+2])cap();}
else if(export_part=="part_1")color(base_color)body();
else if(export_part=="part_2")color(text_color)cap();
`,
logo_cookie:`/* [Details] */
tool_mode="cutter"; // [cutter:Cutter (قالب قص),stamp:Stamp (ختم)]
image_threshold=128; // [40:4:220]
image_invert=false;
/* [Dimensions] */
width=75; // [35:1:120]
height=65; // [30:1:110]
wall=1.6; // [1:.2:3]
cutter_height=17; // [8:1:28]
text_height=2; // [1:.2:4]
/* [Colors] */
base_color="#CC9265";
/* [Hidden] */
image_data="";
$fn=48;
/* D3_MASK_BEGIN */
module uploaded_art(w,h){}
/* D3_MASK_END */
module star(){polygon([for(i=[0:9])[(i%2?.43:1)*cos(90+i*36),(i%2?.43:1)*sin(90+i*36)]]);}
module art(){if(len(image_data)>0)uploaded_art(width-8,height-8);else scale([width*.42,height*.42])star();}
module silhouette(){hull()art();}
module ring(t){difference(){offset(delta=t)art();art();}}
color(base_color)if(tool_mode=="cutter"){linear_extrude(3)ring(wall+1.5);translate([0,0,2.95])linear_extrude(cutter_height-2.95)ring(wall);}else{linear_extrude(4)offset(delta=3)silhouette();translate([0,0,3.95])linear_extrude(text_height+.05)mirror([1,0,0])art();}
`,
name_magnet:`/* [Text] */
label="دحلان";
${text}/* [Dimensions] */
width=90; // [40:1:160]
height=36; // [22:1:65]
thickness=4; // [3:.2:8]
text_height=1.4; // [.6:.2:3]
magnet_diameter=8; // [4:.5:14]
magnet_thickness=2; // [1:.2:4]
name_surface="Raised"; // [Raised:Raised (بارز),Inlay:Flush inlay (تطعيم مسطح),Engraved:Engraved (محفور)]
assembly_clearance=.25; // [.1:.05:.6]
${colors()}${out()}${shape}
module art(){d3_fit(label,font_name,height*.65,width-8,height-7,"rtl" /* AUTO_DIRECTION */);}
cut_depth=min(text_height,thickness*.35);
module base(){difference(){linear_extrude(thickness)rr(width,height,6);for(x=[-width*.30,width*.30])translate([x,0,-.1])cylinder(d=magnet_diameter+2*assembly_clearance,h=min(thickness-cut_depth-.5,magnet_thickness+assembly_clearance)+.1);
if(name_surface=="Engraved"||(name_surface=="Inlay"&&export_part!="all"))translate([0,0,thickness-cut_depth])linear_extrude(cut_depth+.1)offset(delta=name_surface=="Inlay"?assembly_clearance:0)art();}}
module letters(){if(name_surface=="Raised")translate([0,0,thickness-(export_part=="all"?.05:0)])linear_extrude(text_height+(export_part=="all"?.05:0))art();else if(name_surface=="Inlay"&&export_part!="all")translate([0,0,thickness-cut_depth])linear_extrude(cut_depth)art();}
if(export_part=="all"||export_part=="part_1")color(base_color)base();
if(export_part=="all"||export_part=="part_2")color(text_color)letters();
`,
standalone_name:`/* [Text] */
label="دحلان";
${text}/* [Dimensions] */
width=112; // [45:1:220]
height=40; // [20:1:75]
thickness=8; // [3:.5:15]
stroke_boldness=.45; // [0:.05:1.5]
bridge_width=1.5; // [.8:.1:3]
/* [Colors] */
base_color="#59A9A4";
/* [Hidden] */
$fn=48;
${shape}
module name2(){offset(delta=stroke_boldness)d3_fit(label,font_name,height*.86,width-4,height-5,"rtl" /* AUTO_DIRECTION */);}
module connectors(){for(x=[-width/2+2:bridge_width*2:width/2-2])hull(){intersection(){name2();translate([x,0])square([bridge_width,height],center=true);}translate([x,-height/2+1])circle(d=bridge_width);}translate([0,-height/2+1])square([width-2,bridge_width],center=true);}
color(base_color)union(){linear_extrude(thickness)name2();linear_extrude(min(2,thickness))union(){offset(delta=.18)name2();connectors();}}
`
};
for(const [id,code] of Object.entries(models))writeFileSync(new URL('../src/models/'+id+'.scad',import.meta.url),header(id)+code);
console.log(Object.keys(models).length,'new parametric sources');
