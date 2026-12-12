import {nameScale,rotationAngle} from './monogram-resize.js';
export const calligraphyPart=part=>part==='part_1'?'primary':part==='part_2'?'secondary':null;
export function calligraphyEditPatch(params,part,{dx,dy,ratio,delta}={}){
 const prefix=calligraphyPart(part);if(!prefix)return {};
 const k=prefix+'_edit_',out={};
 for(const [axis,value] of [['x',dx],['y',dy]])if(Number.isFinite(value))out[k+axis]=Math.max(-250,Math.min(250,Math.round(((Number(params[k+axis])||0)+value)*2)/2));
 if(Number.isFinite(ratio))out[k+'scale']=nameScale(params[k+'scale'],ratio);
 if(Number.isFinite(delta))out[k+'tilt']=rotationAngle(params[k+'tilt'],delta);
 return out;
}
export function editValues(prefix,get){return {x:get(prefix+'_edit_x',0),y:get(prefix+'_edit_y',0),tilt:get(prefix+'_edit_tilt',0),scale:get(prefix+'_edit_scale',1)};}
export function editTransform(edit,pivot){
 const {x=0,y=0,tilt=0,scale=1}=edit||{},a=tilt*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return p=>{const u=(p[0]-pivot[0])*scale,v=(p[1]-pivot[1])*scale;return [pivot[0]+x+c*u-s*v,pivot[1]+y+s*u+c*v];};
}
export const hasEdit=e=>!!e&&(e.x!==0||e.y!==0||e.tilt!==0||e.scale!==1);
