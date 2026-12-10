// MeshMakery original geometry. Units: mm.
/* [Text] */
// Profile | نمط المقطع
surface="Wave"; // [Wave:Wave (تموجات), Faceted:Faceted (مضلّع), Fluted:Fluted (محزز)]
/* [Dimensions] */
diameter=80; // [40:1:140]
height=110; // [40:1:200]
// Top scale (%) | نسبة عرض الأعلى
mouth_percent=85; // [55:1:140]
// Number of ribs | عدد الأضلاع
ribs=12; // [5:1:24]
// Rib depth (mm) | عمق التموج (مم)
wave_depth=3; // [0:.5:8]
// Twist (degrees) | الالتفاف (درجة)
twist=35; // [-90:1:90]
wall=2; // [1.2:.2:4]
// Bottom thickness (mm) | سماكة القاع (مم)
bottom=2.4; // [1.6:.2:5]
// Drain hole | فتحة تصريف
drain=false;
/* [Colors] */
base_color="#D18E63";
/* [Hidden] */
$fn=64;

N=surface=="Faceted"?ribs:144;top=mouth_percent/100;z0=min(bottom,height-3);s0=1+(top-1)*z0/height;
module profile(){polygon([for(i=[0:N-1])let(a=i*360/N,r=diameter/2+(surface=="Faceted"?0:wave_depth*(surface=="Fluted"?pow((1+cos(ribs*a))/2,3):cos(ribs*a))))[r*cos(a),r*sin(a)]]);}
difference(){linear_extrude(height,twist=twist,scale=top,slices=max(24,ceil(height/2)))profile();
translate([0,0,z0])rotate(-twist*z0/height)linear_extrude(height-z0+.08,twist=twist*(height-z0)/height,scale=top/s0,slices=max(24,ceil(height/2)))offset(delta=-wall)scale(s0)profile();
if(drain)translate([0,0,-.1])cylinder(h=bottom+.2,d=8);}
