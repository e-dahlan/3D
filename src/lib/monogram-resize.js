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
