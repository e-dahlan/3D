// MeshMakery Originals · gridfinity · millimeters
/* [Dimensions] */
grid_x=2; // [1:1:5]
grid_y=2; // [1:1:5]
grid_height=5; // [2:1:14]
wall=1.8; // [1.2:.2:3.2]
/* [Details] */
columns=2; // [1:1:4]
rows=1; // [1:1:4]
label_lip=true;
magnet_holes=false;
/* [Colors] */
base_color="#596c89";
rim_color="#f1ab63";
/* [Hidden] */
export_part="all"; // ["all","part_1","part_2"]
$fn=36;
w=42*grid_x-.5;d=42*grid_y-.5;h=7*grid_height;foot=4.8;rim=2;

module rr(w,d,r=3){rad=min(r,min(w,d)/2-.05);hull()for(x=[-w/2+rad,w/2-rad],y=[-d/2+rad,d/2-rad])translate([x,y])circle(r=rad);}
module tray(w,d,h,t,b,r=3){difference(){linear_extrude(h)rr(w,d,r);translate([0,0,b])linear_extrude(h-b+.2)rr(w-2*t,d-2*t,max(.25,r-t));}}

// Four-profile loft: one watertight mesh with the stepped grid foot.
function pnt(w,r,k,j)=[(k==0||k==3?1:-1)*(w/2-r)+r*cos(k*90+j*15),(k==0||k==1?1:-1)*(w/2-r)+r*sin(k*90+j*15)];
function profile(w,r,z)=[for(k=[0:3],j=[0:6]) let(p=pnt(w,r,k,j)) [p[0],p[1],z]];
module socket_foot(){
 N=28;
 pts=concat(profile(35.6,1.2,0),profile(37.2,1.8,.9),profile(37.2,1.8,2.7),profile(40.7,3.0,4.9));
 faces=concat([[for(i=[0:N-1])i]],[[for(i=[N-1:-1:0])3*N+i]],
 [for(k=[0:2],i=[0:N-1])each [[k*N+i,(k+1)*N+i,(k+1)*N+(i+1)%N],[k*N+i,(k+1)*N+(i+1)%N,k*N+(i+1)%N]]]);
 difference(){polyhedron(pts,faces,convexity=5);
  if(magnet_holes)for(x=[-13,13],y=[-13,13])translate([x,y,-.1])cylinder(d=6.3,h=2.3);
 }
}
module main(){
 for(x=[0:grid_x-1],y=[0:grid_y-1])translate([(x-(grid_x-1)/2)*42,(y-(grid_y-1)/2)*42,0])socket_foot();
 translate([0,0,foot-.22])tray(w,d,h-foot-rim+.22,wall,2.2,3.75);
 if(columns>1)for(i=[1:columns-1])translate([-w/2+wall+i*(w-2*wall)/columns-wall/2,-d/2+wall-.06,foot+1.8])cube([wall,d-2*wall+.12,h-foot-5]);
 if(rows>1)for(i=[1:rows-1])translate([-w/2+wall-.06,-d/2+wall+i*(d-2*wall)/rows-wall/2,foot+1.8])cube([w-2*wall+.12,wall,h-foot-5]);
 if(label_lip)translate([-w/2+wall,-d/2+wall-.1,max(foot+2.7,h-10)])cube([w-2*wall,7,2.5]);
}
module lip(){translate([0,0,h-rim-(export_part=="all"?.04:0)])linear_extrude(rim+(export_part=="all"?.04:0))difference(){rr(w,d,3.75);rr(w-2*wall,d-2*wall,2);}}
if(export_part=="all"||export_part=="part_1")color(base_color)main();
if(export_part=="all"||export_part=="part_2")color(rim_color)lip();
