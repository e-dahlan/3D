// One scale factor for both XY axes. The model retains its original font,
// aspect ratio, rotation, relief depth and placement settings.
export function nameScale(value,ratio=1){
 const n=Number(value),r=Number(ratio);
 const safe=Number.isFinite(n)&&n>0?n:1;
 return Math.round(Math.max(.25,Math.min(3,safe*(Number.isFinite(r)&&r>0?r:1)))*100)/100;
}
export function radialResize(start,current,base){
 const r=Math.hypot(start[0],start[1]);
 if(r<.001)return 1;
 const ratio=Math.max(.001,(start[0]*current[0]+start[1]*current[1])/(r*r));
 return nameScale(base,ratio)/nameScale(base);
}

// Rotation is always in the model XY plane, never a camera orbit.
export function rotationAngle(value,delta=0){
 const a=Number(value)||0,d=Number(delta)||0;
 return Math.round(((a+d+180)%360+360)%360-180);
}
export function angularDelta(start,current){
 if(Math.hypot(...start)<.001||Math.hypot(...current)<.001)return 0;
 return Math.atan2(start[0]*current[1]-start[1]*current[0],start[0]*current[0]+start[1]*current[1])*180/Math.PI;
}
export function ornamentSize(value,ratio=1){
 const n=Number(value)||12,r=Number(ratio);
 return Math.max(4,Math.min(35,Math.round(n*(Number.isFinite(r)&&r>0?r:1))));
}
