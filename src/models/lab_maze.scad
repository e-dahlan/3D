// D3_NATIVE_MODEL — maze sleeve with inward follower. Fit must be tested before use.
/* [Text] */
label="دحلان";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal","Noto Kufi Arabic:style=Bold"]
/* [Dimensions] */
compartment_diameter=32; // [25:1:45]
height=62; // [48:1:88]
assembly_clearance=.35; // [.2:.05:.6]
/* [Details] */
maze_difficulty=4; // [2:1:6]
maze_seed=2030; // [1:1:9999]
maze_preview="closed"; // [closed:Closed (مغلق),open:Open (مفتوح)]
/* [Colors] */
maze_body_color="#D4B37B";
maze_cap_color="#263F52";
/* [Hidden] */
export_part="all"; // ["all","maze_body","maze_cap"]
/* D3_LAB_DATA_BEGIN */ maze_path=[[0,1],[0,.15]]; maze_decoys=[]; /* D3_LAB_DATA_END */
$fn=72; R=compartment_diameter/2+5.2; c=assembly_clearance; groove=2.6; pg=1.65; top=height; bottom=7; cap_bottom=bottom-3; cap_top=top+3; cap_out=R+c+3.2;
function pp(p)=[(R-.05)*cos(p[0]),(R-.05)*sin(p[0]),bottom+(top-bottom)*p[1]];
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module cutpoint(p){translate(pp(p))rotate([0,90,p[0]])cylinder(r=pg+c,h=groove+1.6,center=true,$fn=18);}
module path_segment(a,b){
 // Vertical segments use a planar capsule, avoiding CGAL's nearly
 // coplanar 3D convex hull of two parallel radial cylinders.
 if(abs(a[0]-b[0])<.000001)
  translate(pp(a))rotate([0,90,a[0]])linear_extrude(height=groove+1.6,center=true)
   hull(){circle(r=pg+c,$fn=18);translate([-(top-bottom)*(b[1]-a[1]),0])circle(r=pg+c,$fn=18);}
 else{
  n=max(1,ceil(abs(a[0]-b[0])/7));
  for(i=[0:n-1])hull(){cutpoint(a+(b-a)*i/n);cutpoint(a+(b-a)*(i+1)/n);}
 }
}
module maze(){
 difference(){cylinder(r=R,h=top);translate([0,0,3])cylinder(d=compartment_diameter,h=top);
 for(i=[0:len(maze_path)-2])path_segment(maze_path[i],maze_path[i+1]);
 for(d=maze_decoys)path_segment(d[0],d[1]);}
}
module lid(){
 difference(){union(){cylinder(r=cap_out,h=cap_top-cap_bottom);for(a=[0:30:330])rotate(a)translate([cap_out-.8,0,0])cylinder(r=1.4,h=cap_top-cap_bottom,$fn=18);}
 translate([0,0,-.1])cylinder(r=R+c,h=cap_top-cap_bottom-2.7);
 translate([0,0,cap_top-cap_bottom-.75])linear_extrude(.85)d3_fit(label,font_name,compartment_diameter*.40,compartment_diameter*.9,compartment_diameter*.42,"rtl");
 }
 // Radial follower meets the recessed path while staying away from the cavity.
 translate([R-1.45,0,3])rotate([0,90,0])cylinder(r=pg,h=1.45+c+.55,$fn=32);
}
final_a=maze_path[len(maze_path)-1][0];
if(export_part=="all"||export_part=="maze_body")color(maze_body_color)maze();
if(export_part=="all"||export_part=="maze_cap")color(maze_cap_color)if(maze_preview=="open")translate([0,0,height+5])lid();else translate([0,0,cap_bottom])rotate([0,0,final_a])lid();
