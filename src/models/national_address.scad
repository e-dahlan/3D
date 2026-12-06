// DAHLAN Originals · Decorative Saudi short-address wall plaque · mm
/* [Address] */
// Enter exactly four English letters and four digits. The example is illustrative.
short_letters = "DAHL";
short_digits = "2030";
show_caption = true;
caption = "منزل دحلان";
english_font = "Liberation Sans"; // [Liberation Sans,Liberation Serif,DejaVu Serif,Barlow Condensed]
font_name = "Cairo"; // [Cairo,Amiri,Tajawal]
/* [Design] */
address_style = "horizontal"; // [horizontal:Horizontal palm motif, minimal:Minimal square, vertical:Vertical palm motif, map:Saudi map, heritage:Heritage ornament]
show_divider = true;
show_border = true;
border_width = 1.6; // [0.8:0.2:3.0]
/* [Dimensions] */
width = 180; // [75:1:250]
height = 105; // [75:1:250]
thickness = 3; // [2:0.2:8]
text_height = 1.2; // [0.6:0.2:3]
corner_radius = 5; // [0:1:18]
/* [Mounting] */
mount_type = "corners"; // [corners:Four corner holes, two_vertical:Top and bottom, two_horizontal:Left and right, none:No holes]
hole_diameter = 4.5; // [3:0.5:7]
/* [Colors] */
base_color = "#d2d3d2";
text_color = "#252b31";
/* [Hidden] */
export_part = "all"; // [all,part_1,part_2]
$fn=56;
r=min(corner_radius,min(width,height)/2-.1);
hole_inset=max(7,hole_diameter/2+3.7);
margin=max(6,hole_inset+hole_diameter/2+2);
iw=max(20,width-2*margin);
ih=max(20,height-2*margin);
caption_h=show_caption&&len(caption)>0?min(ih*.21,25):0;
content_h=ih-caption_h;
content_y=caption_h/2;
module rr(w,h,rad){
 q=max(.01,min(rad,min(w,h)/2-.01));
 if(rad<=0)square([w,h],center=true);
 else hull()for(x=[-w/2+q,w/2-q],y=[-h/2+q,h/2-q])translate([x,y])circle(r=q);
}
module holes(){
 if(mount_type=="corners")
  for(x=[-width/2+hole_inset,width/2-hole_inset],y=[-height/2+hole_inset,height/2-hole_inset])translate([x,y])circle(d=hole_diameter);
 else if(mount_type=="two_vertical")
  for(y=[-height/2+hole_inset,height/2-hole_inset])translate([0,y])circle(d=hole_diameter);
 else if(mount_type=="two_horizontal")
  for(x=[-width/2+hole_inset,width/2-hole_inset])translate([x,0])circle(d=hole_diameter);
}
module plaque_outline(){difference(){rr(width,height,r);holes();}}
module d3_fit(value,family,sz,w,h,dir="ltr",lang="en",script="Latn"){
 if(len(value)>0){
  m=textmetrics(value,font=family,size=sz,direction=dir,language=lang,script=script);
  if(!is_undef(m)){s=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale([s,s])translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(value,font=family,size=sz,direction=dir,language=lang,script=script);}
  else text(value,font=family,size=min(sz,w/max(1,len(value))*1.4,h*.8),halign="center",valign="center",direction=dir);
 }
}
// Original geometric palm-and-crossed-swords decorative motif.
module palm_tree(){
 union(){
  polygon([[-3,-18],[-1,9],[2,9],[4,-18]]);
  translate([0,12])circle(r=4.5);
  for(s=[-1,1])scale([s,1]){
    polygon([[0,10],[5,18],[13,21],[22,17],[29,9],[20,14],[13,14],[6,10]]);
    polygon([[0,11],[8,12],[20,9],[30,-1],[19,5],[10,6],[4,8]]);
    polygon([[1,12],[6,19],[10,29],[17,31],[12,25],[10,19],[6,13]]);
    polygon([[0,11],[7,8],[15,2],[19,-8],[12,-2],[7,4],[3,8]]);
  }
  polygon([[-3,13],[-3,23],[0,32],[3,23],[3,13]]);
 }
}
module curved_sword(){
 union(){
  polygon([[-37,-16],[-23,-17],[-2,-24],[16,-34],[29,-35],[33,-33],[23,-39],[13,-39],[-4,-29],[-23,-22],[-37,-16]]);
  translate([23,-36])rotate(28)rr(3,12,1);
  translate([32,-39])circle(r=2.3);
 }
}
module palm_and_swords(sz){
 scale([sz/78,sz/78])union(){translate([0,4])palm_tree();curved_sword();mirror([1,0])curved_sword();}
}
// Simplified, original silhouette used as an ornament, not a navigation map.
module saudi_shape(){
 polygon([[-32,23],[-26,32],[-17,31],[-10,25],[-4,24],[3,21],[10,18],[16,12],[21,7],[25,2],[33,-3],[32,-9],[24,-12],[18,-19],[10,-21],[1,-23],[-9,-25],[-19,-21],[-22,-12],[-25,-4],[-30,3],[-34,12],[-31,17]]);
}
module map_art(sz){
 scale([sz/72,sz/72])union(){
  difference(){offset(r=1.3)saudi_shape();offset(delta=-1.3)saudi_shape();}
  translate([-3,2])palm_and_swords(28);
 }
}
module heritage_art(w,h){
 for(x=[-w*.3,-w*.1,w*.1,w*.3]){
  translate([x,0])union(){
   square([w*.16,h*.24],center=true);
   translate([0,h*.20])square([w*.115,h*.22],center=true);
   translate([0,h*.33])square([w*.065,h*.16],center=true);
   translate([0,-h*.30])rotate(45)square([min(w*.055,h*.13),min(w*.055,h*.13)],center=true);
  }
 }
}
module horizontal_rule(w){if(show_divider)rr(w,max(.8,border_width*.7),.5);}
module code_block(w,h){
 translate([0,h*.25])d3_fit(short_letters,str(english_font,":style=Bold"),h*.46,w,h*.40);
 translate([0,-h*.25])d3_fit(short_digits,str(english_font,":style=Bold"),h*.46,w,h*.40);
 horizontal_rule(w*.9);
}
module address_art(){
 if(address_style=="horizontal"){
  translate([-iw*.31,content_y])palm_and_swords(min(iw*.33,content_h*.88));
  translate([iw*.18,content_y])code_block(iw*.60,content_h*.95);
 } else if(address_style=="minimal"){
  translate([0,content_y])code_block(iw*.95,content_h*.96);
 } else {
  ornament_h=content_h*.35;
  translate([0,content_y+content_h*.32]){
    if(address_style=="map")map_art(min(iw*.77,ornament_h*.92));
    else if(address_style=="heritage")heritage_art(iw*.92,ornament_h*.76);
    else palm_and_swords(min(iw*.60,ornament_h*.96));
  }
  translate([0,content_y-content_h*.18])code_block(iw*.95,content_h*.60);
 }
 if(caption_h>0){
  translate([0,-ih/2+caption_h*.5])d3_fit(caption,font_name,caption_h*.80,iw*.95,caption_h*.70,"rtl");
  translate([0,-ih/2+caption_h])horizontal_rule(iw*.96);
 }
}
module details(){
 intersection(){
  plaque_outline();
  union(){
   if(show_border)difference(){rr(width-4,height-4,max(0,r-2));rr(width-4-2*border_width,height-4-2*border_width,max(0,r-2-border_width));}
   address_art();
  }
 }
}
if(export_part=="all"||export_part=="part_1")color(base_color)linear_extrude(thickness)plaque_outline();
if(export_part=="all"||export_part=="part_2")color(text_color)translate([0,0,thickness-(export_part=="all"?.04:0)])linear_extrude(text_height+(export_part=="all"?.04:0))details();
