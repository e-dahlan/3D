// Gallery-only camera: leave print geometry and export orientation unchanged.
const flatFaces=new Set(['keychain','dual','monogram','name','house_sign','luggage','name_magnet','national_address','office_sign','qr_sign','standalone_name','lightbox','lab_family','lab_heritage']);
const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function studioCamera(id,params={},angle=0){
 const i=((angle%4)+4)%4;
 let front,up,side,elev;
 if(id==='calligraphy_name'&&params.display_mode!=='flat'){
  front=[0,-1,0];up=[0,0,1];side=[.16,0,-.34,.32];elev=[.16,0,.23,.22];
 }else if(id==='desk_sign'){
  front=[0,1,0];up=[0,0,1];side=[.18,0,-.35,.31];elev=[.30,.12,.35,.32];
 }else if(flatFaces.has(id)||id==='calligraphy_name'){
  front=[0,0,1];up=[0,1,0];side=[.16,0,-.31,.30];elev=[.18,0,.24,.22];
 }else{
  front=[0,-1,0];up=[0,0,1];side=[.48,0,-.54,.59];elev=[.82,.18,.91,.72];
 }
 const horizontal=unit(cross(up,front));
 const view=unit(front.map((v,k)=>v+side[i]*horizontal[k]+elev[i]*up[k]));
 const right=unit(cross(up,view));
 return {view,right,up:cross(view,right)};
}
