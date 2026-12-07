// DAHLAN LAB — original rhythmic name relief; Arabic joining and diacritics remain intact.
/* [Text] */
label="أهلاً دحلان";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal:style=Bold","Aref Ruqaa:style=Bold","Liberation Sans:style=Bold","DejaVu Serif:style=Bold"]
/* [Dimensions] */
width=137; // [65:1:195]
text_height=33; // [22:1:48]
thickness=3.5; // [3:.5:8]
relief_height=3; // [1.5:.5:6]
assembly_clearance=.16; // [.05:.05:.35]
/* [Details] */
crazy_style="wave"; // [wave:Rhythmic wave (متموج),play:Playful tilt (مرح),calm:Soft rhythm (هادئ)]
crazy_seed=7; // [1:1:99]
crazy_icon="spark"; // [spark:Spark (لمعة),heart:Heart (قلب),star:Star (نجمة),none:None (بدون)]
/* [Colors] */
base_color="#313D53";
text_color="#FFD18A";
accent_color="#64D6C2";
/* [Hidden] */
crazy_layout="";
export_part="all"; // ["all","body","decor","accent"]
/* D3_LAB_DATA_BEGIN */ crazy_blocks=[["دحلان",-0.25,0,1,1,0,1,1],["أهلاً",0.25,0,1,1,1,1,1]]; /* D3_LAB_DATA_END */
$fn=48; D=min(.9,thickness*.35); H=text_height; iconW=crazy_icon=="none"?0:H*.46; artW=width-14-iconW; N=len(crazy_blocks); gap=2;
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
function cell(i)=artW*crazy_blocks[i][3];
function px(i)=-iconW/2+artW*crazy_blocks[i][1];
function py(i)=H*.15*crazy_blocks[i][2];
function tilt(i)=crazy_blocks[i][4]*(crazy_style=="play"?16:crazy_style=="wave"?10:3);
module word(i){translate([px(i),py(i)])rotate(tilt(i))d3_fit(crazy_blocks[i][0],font_name,H*1.22,max(.5,min(cell(i)-gap,cell(i)*.85)*crazy_blocks[i][6]),H*.72*crazy_blocks[i][6],"rtl");}
module icon_shape(){translate([width/2-7-iconW/2,0])scale(iconW/16)if(crazy_icon=="heart"){union(){translate([-3,2])circle(r=5);translate([3,2])circle(r=5);polygon([[-7,2],[7,2],[0,-8]]);}}else if(crazy_icon=="star"){polygon([for(i=[0:9])let(r=i%2?3.5:8)[r*cos(90+i*36),r*sin(90+i*36)]]);}else if(crazy_icon=="spark"){polygon([[0,8],[2,2],[8,0],[2,-2],[0,-8],[-2,-2],[-8,0],[-2,2]]);}}
module art(which){for(i=[0:N-1])if(crazy_blocks[i][5]==which)word(i);if(which==1&&iconW>0)icon_shape();}
module outline(){hull(){for(i=[0:N-1])translate([px(i),py(i)])rr(max(8,cell(i)+5),H+4,5);if(iconW>0)translate([width/2-7-iconW/2,0])circle(d=iconW+10);}}
module socket(){translate([0,0,thickness-D])linear_extrude(D+.06)offset(delta=assembly_clearance)union(){art(0);art(1);}}
if(export_part=="all"||export_part=="body")color(base_color)difference(){linear_extrude(thickness)outline();socket();}
if(export_part=="all"||export_part=="decor")color(text_color)for(i=[0:N-1])if(crazy_blocks[i][5]==0)translate([0,0,thickness-D])linear_extrude(D+relief_height*crazy_blocks[i][7])word(i);
if(export_part=="all"||export_part=="accent")color(accent_color){for(i=[0:N-1])if(crazy_blocks[i][5]==1)translate([0,0,thickness-D])linear_extrude(D+relief_height*crazy_blocks[i][7])word(i);if(iconW>0)translate([0,0,thickness-D])linear_extrude(D+relief_height*.78)icon_shape();}
