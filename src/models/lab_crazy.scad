// D3_NATIVE_MODEL — kinetic name tiles, drawn with geometric primitives.
/* [Text] */
label="DAHLAN";
font_name="Montserrat:style=Bold"; // ["Montserrat:style=Bold","Liberation Sans:style=Bold","Bangers","Cairo:style=Bold"]
arabic_font="Cairo:style=Bold"; // ["Cairo:style=Bold","Noto Kufi Arabic:style=Bold","Amiri:style=Bold"]
/* [Dimensions] */
font_size=20; // [5:1:60]
letter_spacing=20; // [5:1:60]
relief_height=7; // [2:.5:18]
outline_offset=.3; // [0:.1:2]
total_width=0; // [0:1:250]
letter_overlap=.88; // [.65:.05:1.3]
/* [Details] */
crazy_style="wave"; // [wave:Wave (متموج),play:Playful (مرح),calm:Soft (هادئ),step:Stepped (متدرج)]
crazy_seed=7; // [1:1:99]
crazy_icon="robot"; // [none:None (بدون),robot:Robot (روبوت),rocket:Rocket (صاروخ),heart:Heart (قلب),star:Star (نجمة),moon:Crescent (هلال),sun:Sun (شمس),flower:Flower (زهرة),crown:Crown (تاج),cat:Cat (قطة),cloud:Cloud (سحابة),bolt:Lightning (برق),diamond:Diamond (ألماسة),butterfly:Butterfly (فراشة),paw:Paw (مخلب),gear:Gear (ترس),music:Music note (نوتة موسيقية),gamepad:Game controller (يد تحكم),smile:Smile (وجه مبتسم),leaf:Leaf (ورقة شجر),ghost:Ghost (شبح),planet:Planet (كوكب),key:Key (مفتاح),book:Book (كتاب),gift:Gift (هدية),clock:Clock (ساعة),thumbs:Thumbs up (إعجاب),anchor:Anchor (مرساة),airplane:Airplane (طائرة),snowflake:Snowflake (ندفة ثلج),camera:Camera (كاميرا),mountain:Mountain (جبل),fish:Fish (سمكة),house:House (منزل),shield:Shield (درع),cup:Cup (كوب),car:Car (سيارة)]
connect_art=true;
/* [Colors] */
base_color="#39A69C";
/* [Hidden] */
crazy_layout="";
/* D3_LAB_DATA_BEGIN */ crazy_blocks=[["D",0,0,.166,0,0,1,1,0],["A",0,.2,.166,.3,0,1,1.2,0],["H",0,0,.166,0,0,1,1,0],["L",0,-.2,.166,-.3,0,1,1,0],["A",0,0,.166,.3,0,1,1.2,0],["N",0,.2,.166,0,0,1,1,0]]; /* D3_LAB_DATA_END */
$fn=40;
function ar(s)=len([for(c=s)if(ord(c)>=1536&&ord(c)<=1791||ord(c)>=64336&&ord(c)<=65279)1])>0;
function typeface(s)=ar(s)?arabic_font:font_name;
function wide(i)=max(font_size*.35,textmetrics(crazy_blocks[i][0],size=font_size,font=typeface(crazy_blocks[i][0]),direction=ar(crazy_blocks[i][0])?"rtl":"ltr").size.x)*crazy_blocks[i][6];
n=len(crazy_blocks);
function place(i)=i==0?0:place(i-1)+max(font_size*.22,(wide(i-1)+wide(i))*.5*letter_overlap+(letter_spacing-20)*font_size/20);
function y(i)=crazy_blocks[i][2]*font_size*(crazy_style=="calm"?.45:1);
function x(i)=place(i)+crazy_blocks[i][8]*font_size;
module letter2(i){b=crazy_blocks[i];s=b[0];translate([x(i),y(i)])rotate(b[4]*(crazy_style=="calm"?6:18))scale([b[6],b[6]])offset(outline_offset)text(s,size=font_size,font=typeface(s),direction=ar(s)?"rtl":"ltr",halign="center",valign="center");}
module symbol2(){if(crazy_icon!="none")translate([place(n-1)+wide(n-1)/2+font_size*.6,0])scale(font_size/20)named_icon(crazy_icon);}
module raw_art(){for(i=[0:n-1])linear_extrude(max(2,relief_height*crazy_blocks[i][7]),scale=.91)letter2(i);linear_extrude(relief_height*.78)symbol2();}
module connected_art(){union(){raw_art();if(connect_art)linear_extrude(min(1.5,relief_height)){
 // LAB_CRAZY_OPTIONAL_LINKS
 }}}
// LAB_CRAZY_KINETIC_SCENE
if(total_width>0)resize([total_width,0,0],auto=[false,true,false])connected_art();else connected_art();
module rr(d,r){offset(r=r)offset(delta=-r)square(d,center=true);}
module star2(n,R,r){polygon([for(i=[0:2*n-1])let(a=90+i*180/n,t=i%2==0?R:r)[t*cos(a),t*sin(a)]]);}
module named_icon(kind){$fn=40;
 if(kind=="robot"){difference(){union(){rr([15,12],2);translate([0,7])circle(1.6);translate([-9,0])rr([3,5],.7);translate([9,0])rr([3,5],.7);translate([0,7])square([1.5,4],center=true);}for(x=[-4,4])translate([x,1])circle(1.5);translate([0,-3])rr([7,1.6],.5);}}
 else if(kind=="rocket"){difference(){union(){hull(){translate([0,7])circle(1.4);translate([0,-3])rr([8,10],2);}polygon([[-4,-2],[-9,-8],[-3,-7],[0,-9],[3,-7],[9,-8],[4,-2]]);}translate([0,2])circle(2.2);}}
 else if(kind=="heart"){union(){for(x=[-4.1,4.1])translate([x,3])circle(4.8);polygon([[-8.5,1],[0,-9],[8.5,1]]);}}
 else if(kind=="star"){star2(5,9,4.3);}
 else if(kind=="moon"){difference(){circle(9);translate([4,3])circle(8);}}
 else if(kind=="sun"){union(){circle(5.5);for(a=[0:45:315])rotate(a)translate([0,7])rr([2.4,5],1);}}
 else if(kind=="flower"){difference(){union(){circle(5);for(a=[0:72:288])rotate(a)translate([0,5])circle(4.1);}circle(2);}}
 else if(kind=="crown"){union(){polygon([[-9,-5],[-10,6],[-4,0],[0,8],[4,0],[10,6],[9,-5]]);translate([0,-6])rr([18,3],1);}}
 else if(kind=="cat"){difference(){union(){scale([1,.83])circle(9);polygon([[-8,1],[-9,9],[-2,5],[2,5],[9,9],[8,1]]);}for(x=[-4,4])translate([x,0])circle(1.4);translate([0,-3])polygon([[-1.5,1],[1.5,1],[0,-1]]);}}
 else if(kind=="cloud"){union(){translate([0,-2])rr([19,9],4);for(q=[[-5,1,4.5],[1,4,5.5],[6,1,4]])translate([q[0],q[1]])circle(q[2]);}}
 else if(kind=="bolt"){polygon([[-2,10],[-9,-1],[-2,-1],[-4,-10],[9,3],[2,3],[5,10]]);}
 else if(kind=="diamond"){difference(){polygon([[-9,3],[-5,8],[5,8],[9,3],[0,-9]]);for(x=[-4,4])translate([x,3])rotate(45) square([1.5,1.5],center=true);}}
 else if(kind=="butterfly"){union(){for(x=[-1,1]){scale([x,1])translate([4,3])rotate(-25)scale([1,1.4])circle(4.1);scale([x,1])translate([4,-3])circle(3.5);}rr([2.6,15],1.2);}}
 else if(kind=="paw"){union(){translate([0,-3])scale([1.25,.9])circle(5.6);for(q=[[-6,3],[-2,6],[2,6],[6,3]])translate(q)scale([.85,1.25])circle(2.6);}}
 else if(kind=="gear"){difference(){union(){circle(7);for(a=[0:45:315])rotate(a)translate([0,7])square([3.5,4],center=true);}circle(3);}}
 else if(kind=="music"){union(){translate([-4,-5])scale([1.4,1])circle(3.4);translate([0,1])rr([2.5,15],1.1);polygon([[0,8],[8,5],[8,1],[0,4]]);}}
 else if(kind=="gamepad"){difference(){hull(){for(x=[-5,5])translate([x,-1])circle(5);}translate([-4,0])union(){square([5,1.5],center=true);square([1.5,5],center=true);}for(q=[[4,1],[6,-1]])translate(q)circle(1.15);}}
 else if(kind=="smile"){difference(){circle(9);for(x=[-3.5,3.5])translate([x,3])circle(1.4);intersection(){difference(){circle(5.8);circle(4.1);}translate([0,-4])square([14,7],center=true);}}}
 else if(kind=="leaf"){difference(){rotate(40)scale([.65,1.35])circle(7.1);rotate(40)translate([0,1])rr([1.2,11],.5);}}
 else if(kind=="ghost"){difference(){union(){translate([0,2])circle(7.2);polygon([[-7.2,2],[-7.2,-8],[-3.6,-5],[0,-8],[3.6,-5],[7.2,-8],[7.2,2]]);}for(x=[-3,3])translate([x,2])circle(1.3);}}
 else if(kind=="planet"){union(){circle(6);rotate(-25)difference(){scale([1.65,.48])circle(8);scale([1.42,.29])circle(8);}}}
 else if(kind=="key"){difference(){union(){translate([-5,3])circle(4.8);rotate(-30)translate([2,0])rr([14,3.4],1);translate([5,-5])square([3,4],center=true);}translate([-5,3])circle(2);}}
 else if(kind=="book"){difference(){union(){for(x=[-4.5,4.5])translate([x,0])rr([9.5,15],1.5);}translate([0,1])square([1.3,12],center=true);for(y=[-2,2,5])for(x=[-4.5,4.5])translate([x,y])rr([5,1],.4);}}
 else if(kind=="gift"){difference(){union(){translate([0,-3])rr([17,12],1);translate([0,3])rr([19,4],1);for(x=[-3.4,3.4])translate([x,6])scale([1.2,.8])circle(3.4);}translate([0,-3])square([1.5,10],center=true);for(x=[-3.5,3.5])translate([x,6])circle(1.5);}}
 else if(kind=="clock"){difference(){circle(9);for(a=[0:90:270])rotate(a)translate([0,6.5])circle(.9);union(){translate([0,2])rr([1.5,6],.5);rotate(-60)translate([0,2])rr([1.4,5],.5);}}}
 else if(kind=="thumbs"){union(){translate([-6,-1])rr([4,13],1);polygon([[-3,-7],[-3,3],[0,8],[3,8],[3,2],[8,2],[9,-1],[6,-7]]);}}
 else if(kind=="anchor"){union(){difference(){translate([0,6])circle(3.4);translate([0,6])circle(1.65);}rr([2.4,12],1);translate([0,1])rr([11,2],.7);intersection(){difference(){circle(8);circle(5.4);}translate([0,-5])square([18,10],center=true);}for(x=[-1,1])scale([x,1])translate([6,-2])polygon([[-3,-1],[3,-1],[0,3]]);}}
 else if(kind=="airplane"){polygon([[0,10],[-2,7],[-2,2],[-9,-2],[-9,-4],[-2,-2],[-2,-7],[-5,-9],[-5,-10],[0,-9],[5,-10],[5,-9],[2,-7],[2,-2],[9,-4],[9,-2],[2,2],[2,7]]);}
 else if(kind=="snowflake"){union(){for(a=[0:60:300])rotate(a){translate([0,4])rr([1.7,10],.7);for(x=[-1,1])scale([x,1])translate([1.6,5.5])rotate(45)rr([1.5,4.5],.7);}}}
 else if(kind=="camera"){difference(){union(){rr([18,13],2);translate([-3,7])rr([7,3],1);}circle(4.2);translate([6,3])circle(1);}}
 else if(kind=="mountain"){difference(){polygon([[-10,-7],[-3,7],[1,1],[5,6],[10,-7]]);polygon([[-6,1],[-3,4],[-1,1],[-3,2]]);}}
 else if(kind=="fish"){difference(){union(){translate([-2,0])scale([1.25,.78])circle(6.5);polygon([[3,0],[10,6],[10,-6]]);}translate([-5,1])circle(1.3);}}
 else if(kind=="house"){difference(){union(){translate([0,-2])rr([14,13],1);polygon([[-10,3],[0,10],[10,3]]);}translate([0,-5])rr([4,7],.8);for(x=[-4,4])translate([x,1])square([2.2,2.2],center=true);}}
 else if(kind=="shield"){difference(){polygon([[-8,8],[8,8],[8,-1],[5,-6],[0,-10],[-5,-6],[-8,-1]]);translate([0,2])star2(5,4.5,2.2);}}
 else if(kind=="cup"){union(){difference(){translate([6,1])circle(4.5);translate([6,1])circle(2.7);}hull(){translate([-1,3])rr([13,9],2);translate([-1,-6])rr([9,2],1);}}}
 else if(kind=="car"){difference(){union(){translate([0,-2])rr([20,8],2);polygon([[-7,1],[-4,6],[4,6],[7,1]]);for(x=[-6,6])translate([x,-6])circle(2.5);}translate([0,3])rr([7,2.3],.5);}}
}
