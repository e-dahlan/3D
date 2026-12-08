// D3_NATIVE_MODEL — actual audio amplitudes; optional QR points to supplied URL.
/* [Text] */
label="صوت الذكرى";
caption="لحظة لا تنسى";
font_name="Cairo:style=Bold"; // ["Cairo:style=Bold","Tajawal","Aref Ruqaa:style=Bold"]
audio_link="";
/* [Dimensions] */
width=144; // [90:1:195]
height=78; // [60:1:110]
thickness=4; // [3:.5:7]
relief_height=1.3; // [.8:.1:3]
assembly_clearance=.15; // [.05:.05:.35]
/* [Details] */
wave_style="bars"; // [bars:Wave bars (أعمدة),ribbon:Continuous wave (موجة متصلة)]
nfc_socket=false;
nfc_diameter=25; // [20:1:35]
/* [Colors] */
base_color="#F5EAD7";
text_color="#263B4B";
/* [Hidden] */
export_part="all"; // ["all","base","art"]
audio_data="";
/* D3_LAB_DATA_BEGIN */ amplitudes=[.3,.5,.7,.35,.9,.2]; qr_matrix=[]; /* D3_LAB_DATA_END */
$fn=40; d=min(.8,thickness*.35); hasqr=len(qr_matrix)>0; wave_w=hasqr?width*.65:width*.87; wave_x=hasqr?-width*.15:0; wave_h=height*.36; n=len(amplitudes);
module rr(w,h,r){hull()for(x=[-w/2+r,w/2-r],y=[-h/2+r,h/2-r])translate([x,y])circle(r=r);}
module d3_fit(v,f,s,w,h,dir="rtl"){m=textmetrics(v,size=s,font=f,direction=dir);k=min(1,w/max(.01,m.size.x),h/max(.01,m.size.y));scale(k)translate([-m.position.x-m.size.x/2,-m.position.y-m.size.y/2])text(v,size=s,font=f,direction=dir);}
module wave(){
 dx=wave_w/n;
 translate([wave_x,0]){
 if(wave_style=="bars"){square([wave_w,.85],center=true);for(i=[0:n-1])translate([-wave_w/2+(i+.5)*dx,0])rr(max(.65,dx*.62),max(1.3,amplitudes[i]*wave_h),min(.35,dx*.22));}
 else polygon(concat([for(i=[0:n-1])[-wave_w/2+i*wave_w/(n-1),max(.6,amplitudes[i]*wave_h/2)]],[for(i=[n-1:-1:0])[-wave_w/2+i*wave_w/(n-1),-max(.6,amplitudes[i]*wave_h/2)]]));
 }}
module qr(){if(hasqr){q=len(qr_matrix);s=min(height*.33,width*.24)/(q+8);translate([width*.35,0])for(y=[0:q-1],x=[0:q-1])if(qr_matrix[y][x])translate([(x-q/2)*s,(q/2-y-1)*s])square(s+.001);}}
module art2(){union(){translate([0,height*.33])d3_fit(label,font_name,height*.15,width*.86,height*.18,"rtl");translate([0,-height*.32])d3_fit(caption,font_name,height*.105,width*.86,height*.13,"rtl");wave();qr();}}
if(export_part=="all"||export_part=="base")color(base_color)difference(){linear_extrude(thickness)rr(width,height,5);translate([0,0,thickness-d])linear_extrude(d+.06)offset(delta=assembly_clearance)art2();if(nfc_socket)translate([0,0,-.05])cylinder(d=nfc_diameter,h=min(1.1,thickness-d-1));}
if(export_part=="all"||export_part=="art")color(text_color)translate([0,0,thickness-d])linear_extrude(d+relief_height)art2();
