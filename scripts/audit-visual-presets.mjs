// Full model-style topology audit. Uses the same OpenSCAD/WASM compiler as studio.
import fs from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,allPartOf} from '../src/lib/parser.js';
import {visualStyles} from '../src/models/visual-styles.js';
import {indexedMesh} from '../src/lib/three-mf.js';
const alias={plate:'Saudi_License_Plate_Generator',dual:'Dual_Name_Keychain_Generator',monogram:'FINAL_Monogram_Customizer',keychain:'keychain',bookmark:'Arabic_Calligraphy_Bookmark_Generator',parking:'Car_Parking_Phone_Plate_Generator',topper:'Arabic_Cake_Topper_Generator'};
const fontData=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
let count=0,fail=0;
const requested=process.argv.slice(2);
function defects(buffer){const m=indexedMesh(buffer),edges=new Map();for(const t of m.triangles)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=Math.min(a,b)+','+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);}return [...edges.values()].filter(n=>n!==2).length}
for(const [id,styles] of Object.entries(visualStyles)){
 if(requested.length&&!requested.includes(id))continue;
 const s=fs.readFileSync('src/models/'+(alias[id]||id)+'.scad','utf8'),p=defaults(s);
 for(const style of styles){
  count++;const parts=partsOf(s),params={...p,...style.params};
  try{
   let actual=0;
   for(const part of [...new Set([allPartOf(s),...parts])]){
    const buffer=await compile(prepareSource(s,{...params,export_part:part}),fontData,()=>{},true);
    if(!buffer){if(part===allPartOf(s))throw Error('Empty unified export');continue;}
    actual++;const n=defects(buffer);if(n)throw Error(part+' '+n+' non-manifold edges');
   }
   console.log('PASS',id,style.key,actual);
  }catch(e){fail++;console.error('DEFECT',id,style.key,e.message.slice(-250));}
 }
}
console.log('SUMMARY',count,'presets;',fail,'defects');process.exitCode=fail?1:0;
