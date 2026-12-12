// D3_NATIVE_MODEL — Fusion: readable full-word sculpted lettering.
// D3_CLEAN_COLLAPSED_FACES
/* [Text] */
// Name | الاسم
label="KIMO";
// Design | التصميم
fusion_style="fusion"; // [fusion:Fusion (مدمج),playful:Playful (مرح),graffiti:Graffiti (جرافيتي)]
// Use | الاستخدام
fusion_use="keychain"; // [keychain:Keychain (ميدالية مفتاح),plaque:Name sculpture (مجسم اسم)]
// Loop placement | مكان الحلقة
fusion_loop_side="left"; // [left:Left (يسار),right:Right (يمين),top:Top (أعلى)]
// Font selection | اختيار الخط
fusion_font_mode="style"; // [style:Style font (خط التصميم),custom:Custom font (خط مخصص)]
// Latin font | الخط الإنجليزي
font_name="Montserrat:style=Bold"; // ["Montserrat:style=Bold","Fredoka:style=Bold","Sedgwick Ave Display","Liberation Sans:style=Bold","Bangers","Cairo:style=Bold"]
// Arabic font | الخط العربي
arabic_font="Cairo:style=Bold"; // ["Cairo:style=Bold","Baloo Bhaijaan 2:style=Bold","Lalezar","Noto Kufi Arabic:style=Bold","Amiri:style=Bold"]
// Optional integrated ornament | الزخرفة المدمجة
crazy_icon="none"; // [none:None (بدون),robot:Robot (روبوت),rocket:Rocket (صاروخ),heart:Heart (قلب),star:Star (نجمة),moon:Crescent (هلال),sun:Sun (شمس),flower:Flower (زهرة),crown:Crown (تاج),cat:Cat (قطة),cloud:Cloud (سحابة),bolt:Lightning (برق),diamond:Diamond (ألماسة),butterfly:Butterfly (فراشة),paw:Paw (مخلب),gear:Gear (ترس),music:Music note (نوتة موسيقية),gamepad:Game controller (يد تحكم),smile:Smile (وجه مبتسم),leaf:Leaf (ورقة شجر),ghost:Ghost (شبح),planet:Planet (كوكب),key:Key (مفتاح),book:Book (كتاب),gift:Gift (هدية),clock:Clock (ساعة),thumbs:Thumbs up (إعجاب),anchor:Anchor (مرساة),airplane:Airplane (طائرة),snowflake:Snowflake (ندفة ثلج),camera:Camera (كاميرا),mountain:Mountain (جبل),fish:Fish (سمكة),house:House (منزل),shield:Shield (درع),cup:Cup (كوب),car:Car (سيارة)]
// Ornament side | جهة الزخرفة
fusion_icon_side="right"; // [left:Left (يسار),right:Right (يمين)]
// Ornament scale | حجم الزخرفة
fusion_icon_scale=.85; // [.5:.05:1.4]
// Ornament rotation | دوران الزخرفة
fusion_icon_tilt=0; // [-45:1:45]
// Ornament vertical position (mm) | ارتفاع الزخرفة (مم)
fusion_icon_y=0; // [-12:.5:12]
// Ornament spacing (mm) | مسافة الزخرفة (مم)
fusion_icon_gap=1; // [0:.25:5]
/* [Dimensions] */
// Letter size (mm) | حجم الحروف (مم)
font_size=20; // [5:1:60]
// Name width excluding loop (0 = natural) | عرض الاسم دون الحلقة (0 = تلقائي)
total_width=0; // [0:1:250]
// Body thickness (mm) | سماكة الجسم (مم)
relief_height=6; // [2:.5:18]
// Face height (mm) | بروز الوجه (مم)
fusion_face_height=1.6; // [.6:.2:4]
// Letter spacing | تباعد الحروف
fusion_tracking=1; // [.9:.025:1.2]
// Keyring hole diameter (mm) | قطر فتحة الحلقة (مم)
fusion_loop_hole=4.5; // [3:.5:8]
// Ring wall thickness (mm) | سماكة جدار الحلقة (مم)
fusion_loop_wall=2; // [1.8:.1:4]
/* [Advanced] */
// Contour margin (mm) | هامش المحيط (مم)
fusion_margin=1; // [.6:.1:3]
// Connection reserve (mm) | تعزيز الدمج (مم)
fusion_join=.85; // [.6:.05:1.6]
// Edge bevel (mm) | شطف الحواف (مم)
fusion_bevel=.6; // [0:.1:1.5]
// Letter stroke reinforcement (mm) | تقوية الحروف (مم)
outline_offset=0; // [0:.05:.6]
/* [Colors] */
// Color mode | طريقة التلوين
fusion_color_mode="two"; // [single:Single (لون واحد),two:Two colors (لونان)]
// Body color | لون الجسم
base_color="#284E62";
// Face color | لون الوجه
face_color="#EACB91";
/* [Hidden] */
export_part="all"; // ["all","body","face"]
/* D3_LAB_DATA_BEGIN */
fusion_runs=[["KIMO","ltr",false]];
/* D3_LAB_DATA_END */
$fn=48;
fusion_radius=1; // D3_FUSION_RADIUS
function run_font(i)=fusion_runs[i][2]?arabic_font:font_name;
function tracking(i)=fusion_runs[i][2]?1:fusion_tracking;
function metric(i)=textmetrics(fusion_runs[i][0],size=font_size,font=run_font(i),direction=fusion_runs[i][1],spacing=tracking(i));
function advance(i)=abs(metric(i).advance[0]);
function before(i)=i<=0?0:before(i-1)+advance(i-1);
left=min([for(i=[0:len(fusion_runs)-1])before(i)+metric(i).position.x]);
right=max([for(i=[0:len(fusion_runs)-1])before(i)+metric(i).position.x+metric(i).size.x]);
bottom=min([for(i=[0:len(fusion_runs)-1])metric(i).position.y]);
top=max([for(i=[0:len(fusion_runs)-1])metric(i).position.y+metric(i).size.y]);
word_w=max(.1,right-left);
word_h=max(.1,top-bottom);
module native_word_face(){
 translate([-(left+right)/2,-(bottom+top)/2])
 for(i=[0:len(fusion_runs)-1])translate([before(i),0])
 text(fusion_runs[i][0],size=font_size,font=run_font(i),direction=fusion_runs[i][1],spacing=tracking(i),halign="left",valign="baseline");
}
// Gentle deterministic bounce for Latin only; preserve joined Arabic.
function latin_only()=len(fusion_runs)==1&&!fusion_runs[0][2]&&fusion_runs[0][1]=="ltr";
function prefix_text(txt,i,j=0)=j>=i?"":str(txt[j],prefix_text(txt,i,j+1));
function prefix_advance(txt,i)=i<=0?0:abs(textmetrics(prefix_text(txt,i),size=font_size,font=font_name,spacing=fusion_tracking).advance.x);
module playful_word(){
 if(latin_only()){let(txt=fusion_runs[0][0],n=len(txt))
  translate([-(left+right)/2,-(bottom+top)/2])
  for(i=[0:n-1])if(txt[i]!=" ")
   translate([prefix_advance(txt,i),font_size*.085*sin(i*110)])
   scale([1,1+.075*cos(i*120)])text(txt[i],size=font_size,font=font_name,spacing=fusion_tracking,halign="left",valign="baseline");
 }else native_word_face();
}
module word_face(){
 r=min(.22,font_size*.011);
 if(fusion_style=="playful")offset(r=r)offset(delta=-r)playful_word();
 else if(fusion_style=="graffiti")multmatrix([[1,.15,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]])native_word_face();
 else native_word_face();
}
module icon_shape(){rotate(fusion_icon_tilt)scale(word_h/20*fusion_icon_scale)named_icon(crazy_icon);}
module fused_icon(){
 // The icon's maximum radius is conservatively derived from its nominal em box.
 // Real silhouette distance, not this estimate, determines the final join.
 if(crazy_icon!="none")translate([(fusion_icon_side=="left"?-1:1)*(word_w/2+word_h*fusion_icon_scale*.48+fusion_icon_gap),fusion_icon_y])icon_shape();
}
module fusion_raw(){offset(delta=outline_offset)union(){word_face();fused_icon();}}
module fusion_profile(r){
 if(fusion_style=="graffiti")union(){
  offset(delta=r,chamfer=true)fusion_raw();
  translate([r*.52,-r*.48])offset(delta=r,chamfer=true)fusion_raw();
 }else offset(r=r)fusion_raw();
}
// The whole rear contour is the same material. No added connector rods,
// letter rotations or stochastic transforms. Face counters stay intact.
function edge_bevel()=min(fusion_style=="playful"?max(fusion_bevel,1.2):fusion_style=="graffiti"?min(fusion_bevel,.35):fusion_bevel,relief_height*.3,fusion_radius*.45);
module body(){
 b=edge_bevel();
 if(b<.025)linear_extrude(relief_height)fusion_profile(fusion_radius);
 else union(){
  linear_extrude(relief_height-b+.01)fusion_profile(fusion_radius);
  // A shallow stepped chamfer, with each slice overlapping the last.
  // Steps <= .12 mm give a printable contour without tall ledges.
  n=max(3,ceil(b/.12));
  for(i=[0:n-1])translate([0,0,relief_height-b+i*b/n])linear_extrude(b/n+(i==n-1?0:.008))fusion_profile(fusion_radius-b*(fusion_style=="playful"?(1-sqrt(max(0,1-pow((i+1)/n,2)))):(i+1)/n));
 }
}
module face(){translate([0,0,relief_height])linear_extrude(fusion_face_height)fusion_raw();}
module fusion_model(){
 if(export_part=="body")body();
 else if(export_part=="face")face();
 else union(){body();translate([0,0,-.015])translate([0,0,relief_height])linear_extrude(fusion_face_height+.015)fusion_raw();}
}
// Compiler places the keyring against the actual scaled contour.
fusion_loop_anchor=[0,0]; // D3_FUSION_ANCHOR
fusion_loop_center=[0,0]; // D3_FUSION_CENTER
module loop_bore(){
 translate([fusion_loop_center.x,fusion_loop_center.y,-.1])cylinder(d=fusion_loop_hole,h=relief_height+fusion_face_height+.2,$fn=64);
}
module loop_solid(){
 outer=fusion_loop_hole/2+fusion_loop_wall;
 linear_extrude(relief_height)hull(){
  translate(fusion_loop_anchor)circle(r=max(fusion_loop_wall,1.9),$fn=48);
  translate(fusion_loop_center)circle(r=outer,$fn=64);
 }
}
module fusion_scene(){
 if(fusion_use=="keychain"&&export_part!="face")difference(){
  union(){scale([fusion_xy_scale,fusion_xy_scale,1])fusion_model();loop_solid();}
  loop_bore();
 }
 else scale([fusion_xy_scale,fusion_xy_scale,1])fusion_model();
}
fusion_xy_scale=1; // D3_FUSION_SCALE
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

// D3_FUSION_SCENE
fusion_scene();
