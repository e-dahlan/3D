// DAHLAN LAB — curved terrace lettering with an original segmented shear construction.
/* [Text] */
label="STUDIO";
caption="DAHLAN";
third_text="";
underside_text="";
font_name="Barlow Condensed:style=Bold"; // ["Barlow Condensed:style=Bold","Montserrat:style=Bold","Bangers","Liberation Sans:style=Bold"]
arabic_font="Cairo:style=Bold"; // ["Cairo:style=Bold","Noto Kufi Arabic:style=Bold","Amiri:style=Bold"]
top_font_size=18; // [5:1:60]
bottom_font_size=14; // [5:1:60]
third_font_size=16; // [5:1:60]
line_spacing=1.1; // [.7:.05:2.5]
/* [Dimensions] */
sweep_radius=13; // [4:1:50]
sweep_angle=40; // [15:1:85]
thickness=3; // [.8:.2:10]
backing_padding=4; // [.5:.25:12]
border_topdown=3; // [1:.5:15]
border_side=5; // [1:.5:20]
rounded_radius=3; // [.1:.1:8]
/* [Details] */
sweep_style="rounded"; // [rounded:Rounded terrace (قاعدة مستديرة),arc:Capsule (كبسولة),minimal:Compact (مدمجة),pedestal:Stepped plinth (قاعدة مدرجة),chamfered:Chamfered (مشطوفة),fan:Straight (مستقيمة)]
sweep_direction="up"; // [up:Top rises (الأعلى مرتفع),down:Bottom rises (الأسفل مرتفع)]
side_icon="none"; // [none:None (بدون),left:Left (يسار),right:Right (يمين)]
sweep_icon="heart"; // [robot:Robot (روبوت),rocket:Rocket (صاروخ),heart:Heart (قلب),star:Star (نجمة),key:Key (مفتاح),book:Book (كتاب),gift:Gift (هدية),clock:Clock (ساعة),thumbs:Thumbs up (إعجاب)]
distance_special_char=.5; // [.2:.05:1.5]
faces_segment=8; // [2:1:24]
underside_font_size=4; // [2:1:15]
magnettype="None"; // [None:None (بدون),Cube10x1,Cylinder8x3,Cylinder5x2c5,Cylinder8x1c7,Cylinder12x2c5]
magnet_spacing=18; // [4:1:150]
wiggle_around_magnet=.4; // [0:.05:1]
wiggle_magnet_depth=.4; // [0:.05:1]
magnet_closing_layer=0; // [0:.1:1]
part_to_generate="sweeping_text"; // [sweeping_text:Complete sculpture (المجسم الكامل),text_caps:Letter caps (واجهات الحروف)]
letter_caps_thickness=1; // [.4:.2:3]
/* [Colors] */
base_color="#C88149";
/* [Hidden] */
$fn=48;
function ar(s)=len([for(c=s) if(ord(c)>=1536&&ord(c)<=1791||ord(c)>=64336&&ord(c)<=65279)1])>0;
function face(s)=ar(s)?arabic_font:font_name;
input_words=[for(t=[[label,top_font_size],[caption,bottom_font_size],[third_text,third_font_size]])if(t[0]!="")t];
words=len(input_words)>0?input_words:[["DAHLAN",top_font_size]];
rows=len(words);
function size(i)=words[i][1];
function width(i)=textmetrics(words[i][0],size=size(i),font=face(words[i][0]),direction=ar(words[i][0])?"rtl":"ltr").size.x;
function row_y(i)=i<1?0:row_y(i-1)-(size(i-1)+size(i))*.52*line_spacing;
function rise(i)=max(3,sweep_radius*(.55+.45*(sweep_direction=="up"?rows-i:i+1)/rows)+size(i)*.2);
function drift(i,t)=(sweep_direction=="up"?1:-1)*rise(i)*tan(sweep_angle/2)*t*t;
maxw=max(concat([12],[for(i=[0:rows-1])width(i)]));
icon_size=max(top_font_size,bottom_font_size)*.8;
icon_x=(side_icon=="left"?-1:1)*(maxw/2+icon_size*(.45+distance_special_char));
xlo=-maxw/2-(side_icon=="left"?icon_size*(1+distance_special_char):0)-border_side-backing_padding;
xhi=maxw/2+(side_icon=="right"?icon_size*(1+distance_special_char):0)+border_side+backing_padding;
ylo=min([for(i=[0:rows-1])row_y(i)-size(i)*.65+min(0,drift(i,1))])-border_topdown-backing_padding;
yhi=max([for(i=[0:rows-1])row_y(i)+size(i)*.65+max(0,drift(i,1))])+border_topdown+backing_padding;
w=xhi-xlo;d=yhi-ylo;
module profile(i){s=words[i][0];translate([0,row_y(i)])text(s,size=size(i),font=face(s),direction=ar(s)?"rtl":"ltr",halign="center",valign="center");}
module row3(i){h=rise(i);for(j=[0:faces_segment-1]){t=j/faces_segment;t2=(j+1)/faces_segment;z=h*t;step=h/faces_segment;slope=(drift(i,t2)-drift(i,t))/step;translate([0,drift(i,t),thickness-.015+z])multmatrix([[1,0,0,0],[0,1,slope,0],[0,0,1,0],[0,0,0,1]])linear_extrude(step+.03)profile(i);}}
module sole2(){translate([(xlo+xhi)/2,(ylo+yhi)/2])if(sweep_style=="fan")square([w,d],center=true);else if(sweep_style=="chamfered")offset(delta=2,chamfer=true) square([w-4,d-4],center=true);else rr([w,d],sweep_style=="arc"?min(w,d)/2-.1:sweep_style=="minimal"?1:min(rounded_radius,min(w,d)/2-.1));}
module base3(){difference(){union(){linear_extrude(thickness)sole2();if(sweep_style=="pedestal")translate([0,0,thickness-.3])linear_extrude(1.2)offset(delta=-1.5)sole2();}if(underside_text!="")translate([(xlo+xhi)/2,(ylo+yhi)/2,-.01])linear_extrude(min(.7,thickness*.4))mirror([1,0])text(underside_text,size=min(underside_font_size,w/6),font=face(underside_text),direction=ar(underside_text)?"rtl":"ltr",halign="center",valign="center");if(magnettype!="None")for(x=[-1,1])translate([x*min(magnet_spacing/2,w/3),(ylo+yhi)/2,magnet_closing_layer-.02]){h=min(thickness-magnet_closing_layer-.5,(magnettype=="Cylinder8x3"?3:magnettype=="Cylinder12x2c5"||magnettype=="Cylinder5x2c5"?2.5:1)+wiggle_magnet_depth);if(h>0)if(magnettype=="Cube10x1")linear_extrude(h)square([10+wiggle_around_magnet,10+wiggle_around_magnet],center=true);else cylinder(h=h,d=(magnettype=="Cylinder12x2c5"?12:magnettype=="Cylinder5x2c5"?5:8)+wiggle_around_magnet);}}}
if(part_to_generate=="text_caps")linear_extrude(letter_caps_thickness)for(i=[0:rows-1])translate([0,drift(i,1)])profile(i);
else union(){base3();for(i=[0:rows-1])row3(i);if(side_icon!="none")translate([icon_x,(ylo+yhi)/2,thickness-.02])linear_extrude(max(3,sweep_radius*.5))scale(icon_size/20)named_icon(sweep_icon);}
module rr(d,r){offset(r=r)offset(delta=-r)square(d,center=true);}
module star2(n,R,r){polygon([for(i=[0:2*n-1])let(a=90+i*180/n,t=i%2==0?R:r)[t*cos(a),t*sin(a)]]);}
module named_icon(kind){$fn=40;
 if(kind=="robot"){difference(){union(){rr([15,12],2);translate([0,7])circle(1.6);translate([-9,0])rr([3,5],.7);translate([9,0])rr([3,5],.7);translate([0,7])square([1.5,4],center=true);}for(x=[-4,4])translate([x,1])circle(1.5);translate([0,-3])rr([7,1.6],.5);}}
 else if(kind=="rocket"){difference(){union(){hull(){translate([0,7])circle(1.4);translate([0,-3])rr([8,10],2);}polygon([[-4,-2],[-9,-8],[-3,-7],[0,-9],[3,-7],[9,-8],[4,-2]]);}translate([0,2])circle(2.2);}}
 else if(kind=="heart"){union(){for(x=[-4.1,4.1])translate([x,3])circle(4.8);polygon([[-8.5,1],[0,-9],[8.5,1]]);}}
 else if(kind=="star"){star2(5,9,4.3);}
 else if(kind=="key"){difference(){union(){translate([-5,3])circle(4.8);rotate(-30)translate([2,0])rr([14,3.4],1);translate([5,-5])square([3,4],center=true);}translate([-5,3])circle(2);}}
 else if(kind=="book"){difference(){union(){for(x=[-4.5,4.5])translate([x,0])rr([9.5,15],1.5);}translate([0,1])square([1.3,12],center=true);for(y=[-2,2,5])for(x=[-4.5,4.5])translate([x,y])rr([5,1],.4);}}
 else if(kind=="gift"){difference(){union(){translate([0,-3])rr([17,12],1);translate([0,3])rr([19,4],1);for(x=[-3.4,3.4])translate([x,6])scale([1.2,.8])circle(3.4);}translate([0,-3])square([1.5,10],center=true);for(x=[-3.5,3.5])translate([x,6])circle(1.5);}}
 else if(kind=="clock"){difference(){circle(9);for(a=[0:90:270])rotate(a)translate([0,6.5])circle(.9);union(){translate([0,2])rr([1.5,6],.5);rotate(-60)translate([0,2])rr([1.4,5],.5);}}}
 else if(kind=="thumbs"){union(){translate([-6,-1])rr([4,13],1);polygon([[-3,-7],[-3,3],[0,8],[3,8],[3,2],[8,2],[9,-1],[6,-7]]);}}
}
