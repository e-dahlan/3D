// DAHLAN LAB — memory site relief. External geographic data is opt-in.
/* [Text] */
label="مكان الذكريات";
caption="نموذج توضيحي";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal","Amiri:style=Bold"]
/* [Dimensions] */
width=140; // [95:1:195]
thickness=4.5; // [3.5:.5:7]
terrain_height=7; // [2:1:15]
building_scale=1.3; // [.5:.1:2.5]
assembly_clearance=.2; // [.1:.05:.4]
/* [Colors] */
frame_color="#263B4A";
map_tile_color="#D9C5A1";
map_text_color="#FFFFFF";
/* [Hidden] */
export_part="all"; // ["all","frame","map_tile","map_text"]
map_data="";
/* D3_LAB_DATA_BEGIN */ elevations=[[0,0],[0,0]]; buildings=[]; /* D3_LAB_DATA_END */
$fn=36; map_w=width-12; frame_h=width+22; map_y=10; tile_start=thickness-1.2; d=.8; grid=len(elevations);
function z(i,j)=tile_start+2+elevations[j][i]*terrain_height;
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module wording(){translate([0,-width/2+2.8])d3_fit(label,font_name,9,width-15,9,"rtl");translate([0,-width/2-5.3])d3_fit(caption,font_name,6,width-15,6,"rtl");if(len(map_attribution)>0)translate([0,-width/2-9.1])d3_fit(map_attribution,"Liberation Sans",2.6,width-10,2.8,"ltr");}
module relief(){
 n=grid*grid; step=map_w/(grid-1);
 points=concat([for(j=[0:grid-1],i=[0:grid-1])[-map_w/2+i*step,-map_w/2+j*step,tile_start]],
 [for(j=[0:grid-1],i=[0:grid-1])[-map_w/2+i*step,-map_w/2+j*step,z(i,j)]]);
 ring=concat([for(i=[0:grid-1])i],[for(j=[1:grid-1])j*grid+grid-1],[for(i=[grid-2:-1:0])(grid-1)*grid+i],[for(j=[grid-2:-1:1])j*grid]);
 faces=concat([for(j=[0:grid-2],i=[0:grid-2])each let(a=j*grid+i,b=a+1,c=a+grid,d=c+1) [[a,b,c],[b,d,c],[a+n,c+n,b+n],[b+n,c+n,d+n]]],
 [for(k=[0:len(ring)-1])each let(a=ring[k],b=ring[(k+1)%len(ring)]) [[a,b+n,b],[a,a+n,b+n]]]);
 polyhedron(points=points,faces=faces,convexity=10);
}
module tile(){
 union(){relief();
 for(b=buildings){p=b[0];h=b[1];e=b[2];
  translate([0,0,tile_start+.1])linear_extrude(2+e*terrain_height+max(1.3,h*building_scale))polygon([for(v=p)[v[0]*map_w-map_w/2,v[1]*map_w-map_w/2]]);
 }}
}
if(export_part=="all"||export_part=="frame")color(frame_color)difference(){linear_extrude(thickness)rr(width,frame_h,5);translate([0,map_y,tile_start])linear_extrude(1.3)square([map_w+2*assembly_clearance,map_w+2*assembly_clearance],center=true);translate([0,0,thickness-d])linear_extrude(d+.08)offset(delta=assembly_clearance)wording();}
if(export_part=="all"||export_part=="map_tile")color(map_tile_color)translate([0,map_y,0])tile();
if(export_part=="all"||export_part=="map_text")color(map_text_color)translate([0,0,thickness-d])linear_extrude(d+.9)wording();
