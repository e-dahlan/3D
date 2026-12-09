import {decodeGrid,lithophaneCode} from './image-models.js';
import {compileDesign} from './designer-tools.js';
const valid=(n,a,b)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b;
const vec=(v,n,a,b)=>Array.isArray(v)&&v.length===n&&v.every(x=>valid(x,a,b));
const cube=v=>'cube('+JSON.stringify(v)+');',move=(v,s)=>'translate('+JSON.stringify(v)+')'+s;
export function reliefSource({grid,width=100,base=2,depth=3,invert=false}={}){
 const g=decodeGrid(grid);
 if(!g||!valid(width,10,500)||!valid(base,.8,10)||!valid(depth,.2,20))throw Error('invalid-values');
 return lithophaneCode({image_data:g,width,height:width*g.h/g.w,min_thickness:base,max_thickness:base+depth,image_invert:invert});
}
// Internal compartment dimensions are preserved; outer dimensions include walls.
export function boxSource({inner=[80,50,30],wall=2.4,bottom=2.4,columns=1,rows=1,lid=false,clearance=.3}={}){
 if(!vec(inner,3,5,500)||!valid(wall,1.2,10)||!valid(bottom,1.2,10)||!Number.isInteger(columns)||columns<1||columns>8||!Number.isInteger(rows)||rows<1||rows>8||!valid(clearance,.1,1))throw Error('invalid-values');
 const [w,d,h]=inner,W=w*columns+wall*(columns+1),D=d*rows+wall*(rows+1),H=h+bottom;
 // inner width/depth are each compartment's clear dimensions.
 if(W>1000||D>1000)throw Error('invalid-values');
 let code='difference(){'+cube([W,D,H]);
 for(let i=0;i<columns;i++)for(let j=0;j<rows;j++)code+=move([wall+i*(w+wall),wall+j*(d+wall),bottom],cube([w,d,h+1]));
 code+='}';
 if(lid){
  const lip=Math.min(3,h*.4),gap=clearance,fw=w-2*gap,fd=d-2*gap;
  if(fw<2||fd<2)throw Error('invalid-values');
  let top='union(){'+cube([W,D,wall]);
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++)top+=move([wall+i*(w+wall)+gap,wall+j*(d+wall)+gap,wall-.05],cube([fw,fd,lip+.05]));
  // Lid is printed face down with all registration lips upward.
  code+=move([W+5,0,0],top+'}');
 }
 return code;
}
export function bracketSource({width=50,depth=35,height=40,wall=4,hole=4,holes=2,gusset=true}={}){
 if(!valid(width,15,300)||!valid(depth,15,300)||!valid(height,15,300)||!valid(wall,2,12)||!valid(hole,2,12)||!Number.isInteger(holes)||holes<1||holes>4||Math.min(depth,height)<wall+hole+5||width/holes<hole+5)throw Error('invalid-values');
 let solid=cube([width,depth,wall])+cube([width,wall,height]);
 if(gusset&&width>wall*2+hole+3){
  // Triangular side ribs: extrusion axis X, horizontal Y, vertical Z.
  const rib='multmatrix([[0,0,1,0],[1,0,0,0],[0,1,0,0],[0,0,0,1]])linear_extrude('+wall+')polygon([[0,0],['+depth+',0],[0,'+height+']]);';
  solid+=rib+move([width-wall,0,0],rib);
 }
 let code='difference(){union(){'+solid+'}';
 for(let i=0;i<holes;i++){
  const x=width*(i+.5)/holes;
  code+=move([x,(depth+wall)/2,-1],'cylinder(d='+hole+',h='+(wall+2)+',$fn=64);');
  code+=move([x,-1,(height+wall)/2],'rotate([-90,0,0])cylinder(d='+hole+',h='+(wall+2)+',$fn=64);');
 }
 return code+'}';
}
export async function generateDesign(data,fonts={}){
 let code,files={};
 if(data.operation==='svg'){
  if(typeof data.svg!=='string'||data.svg.length>500000||!valid(data.artWidth,10,500)||!valid(data.artDepth,.6,30))throw Error('invalid-values');
  // The UI sanitizes XML; worker independently rejects external references,
  // entities, scripts and non-geometry markup before passing it to OpenSCAD.
  if(/<!|<\?|\b(?:href|src|style)\s*=|url\s*\(|<(?:script|image|use|foreignObject|text|filter|a)\b/i.test(data.svg))throw Error('invalid-svg');
  code='linear_extrude(height='+data.artDepth+')resize(['+data.artWidth+',0],auto=true)import("art.svg",center=true);';
  files={'art.svg':new TextEncoder().encode(data.svg)};
 }else if(data.operation==='relief')code=reliefSource({grid:data.artGrid,width:data.artWidth,base:data.artBase,depth:data.artDepth,invert:data.artInvert});
 else if(data.operation==='box')code=boxSource(data.boxSettings);
 else if(data.operation==='bracket')code=bracketSource(data.bracketSettings);
 else throw Error('invalid-values');
 return compileDesign(code,fonts,files);
}
