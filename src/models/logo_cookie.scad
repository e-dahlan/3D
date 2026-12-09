// MeshMakery Originals · logo_cookie · mm
/* [Details] */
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
