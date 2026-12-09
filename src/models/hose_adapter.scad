/* [Dimensions] */
inlet_diameter=32; // [12:1:90]
outlet_diameter=25; // [10:1:90]
inlet_length=22; // [10:1:60]
outlet_length=22; // [10:1:60]
transition_length=18; // [8:1:50]
wall=2.4; // [1.2:.2:6]
/* [Details] */
retention_ribs=true;
/* [Colors] */
base_color="#537b89";
/* [Hidden] */
$fn=96;
r1=inlet_diameter/2;r2=outlet_diameter/2;z=inlet_length+transition_length;
color(base_color) difference(){
 union(){
 cylinder(r=r1+wall,h=inlet_length+.1);
 translate([0,0,inlet_length])cylinder(r1=r1+wall,r2=r2+wall,h=transition_length+.1);
 translate([0,0,z])cylinder(r=r2+wall,h=outlet_length);
 if(retention_ribs)for(a=[3,inlet_length-5])translate([0,0,a])cylinder(r=r1+wall+.8,h=2);
 if(retention_ribs)for(a=[3,outlet_length-5])translate([0,0,z+a])cylinder(r=r2+wall+.8,h=2);
 }
 union(){translate([0,0,-1])cylinder(r=r1,h=inlet_length+1.1);
 translate([0,0,inlet_length])cylinder(r1=r1,r2=r2,h=transition_length+.1);
 translate([0,0,z])cylinder(r=r2,h=outlet_length+1);}
}
