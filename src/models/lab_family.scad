// D3_NATIVE_MODEL — modular relationship tree, reusable plaques and branch connectors.
/* [Text] */
family_members="دحلان\nأحمد | دحلان\nمحمد | دحلان\nسارة | أحمد\nعمر | أحمد\nليان | محمد";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal","Noto Kufi Arabic:style=Bold"]
/* [Dimensions] */
tile_width=50; // [35:1:72]
tile_height=22; // [18:1:32]
branch_gap=28; // [18:1:45]
assembly_clearance=.25; // [.1:.05:.5]
/* [Details] */
family_style="classic"; // [classic:Classic (كلاسيكي),leaf:Leaf (أوراق)]
/* [Colors] */
branches_color="#876443";
plaques_color="#DDD3B9";
/* [Hidden] */
export_part="all"; // ["all","branches","plaques"]
/* D3_LAB_DATA_BEGIN */ nodes=[["دحلان",0,0,-1],["أحمد",0,1,0]]; /* D3_LAB_DATA_END */
$fn=36; branch_z=2.4; plate_z=branch_z+.15; t=5.2; socket_r=2.5;
pitch_x=tile_width+10; pitch_y=tile_height+branch_gap;
function pos(i)=[nodes[i][1]*pitch_x,-nodes[i][2]*pitch_y];
function port(i,s)=pos(i)+[0,s*(tile_height/2-4.4)];
function kids(i)=[for(j=[0:len(nodes)-1])if(nodes[j][3]==i)j];
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module line(a,b,r=2.4){hull(){translate(a)circle(r=r);translate(b)circle(r=r);}}
module peg(p){translate([p.x,p.y,branch_z-.05])cylinder(r=socket_r,h=2.15);}
module branch(i){
 cs=kids(i);a=port(i,-1);mid=a.y-branch_gap*.5-4.4;
 if(len(cs)>0){
  linear_extrude(branch_z)union(){line(a,[a.x,mid]);for(j=cs){b=port(j,1);line([a.x,mid],[b.x,mid]);line([b.x,mid],b);}}
  peg(a);for(j=cs)peg(port(j,1));
 }
}
module plaque_shape(){if(family_style=="leaf")intersection(){hull(){translate([-tile_width/2+4,0])circle(r=4);translate([tile_width/2-4,0])circle(r=4);translate([0,0])scale([tile_width*.68/tile_height,1])circle(d=tile_height);}rr(tile_width,tile_height,3);}else rr(tile_width,tile_height,4);}
module plaque(i){
 p=pos(i);
 translate([p.x,p.y,plate_z])difference(){
 linear_extrude(t)plaque_shape();
 for(s=[-1,1])translate([0,s*(tile_height/2-4.4),-.05])cylinder(r=socket_r+assembly_clearance,h=2.15);
 translate([0,0,t-.8])linear_extrude(.9)d3_fit(nodes[i][0],font_name,tile_height*.55,tile_width-9,tile_height-9,"rtl");
 // Two mounting holes, accept small screws or removable wall adhesive.
 for(x=[-tile_width/2+3.7,tile_width/2-3.7])translate([x,0,-.1])cylinder(d=2.6,h=t+.2);
 }
}
if(export_part=="all"||export_part=="branches")color(branches_color)for(i=[0:len(nodes)-1])branch(i);
if(export_part=="all"||export_part=="plaques")color(plaques_color)for(i=[0:len(nodes)-1])plaque(i);
