// Generate every country plate preview from the real default geometry and
// visual-style presets. Existing editable user parameters are not altered.
import fs from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf} from '../src/lib/parser.js';
import {visualStyles} from '../src/models/visual-styles.js';
const models=['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate'];
const root='/tmp/d3-vehicle-plates';fs.mkdirSync(root,{recursive:true});
const data=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const stem=photo=>photo.split('/').at(-1).replace('.webp','');
const colors=(id,p,part)=>{
 if(id==='plate')return ({White_Base:'#F1F1EF',Black_Details:'#202124',Strip_Color:'#F1F1EF',Emblem_Color:p.absher_logo==='Palm_Swords_Black'?'#202124':p.absher_logo==='Vision_2030'?'#00857C':'#006C35'})[part];
 return ({part_1:p.base_color,part_2:p.text_color,part_3:p.strip_color||p.accent_color,part_4:p.secondary_color})[part]||'#E9E7DF';
};
const requested=process.argv.slice(2);
for(const id of models.filter(id=>!requested.length||requested.includes(id))){
 const filename=id==='plate'?'Saudi_License_Plate_Generator':id;
 const source=fs.readFileSync('src/models/'+filename+'.scad','utf8');
 const presets=visualStyles[id];
 for(const [i,style] of presets.entries()){
  const params={...defaults(source),...style.params},name=stem(style.photo),parts=[];
  for(const part of partsOf(source)){
   const buffer=await compile(prepareSource(source,{...params,export_part:part}),data,()=>{},true);
   if(!buffer)continue;
   const filename=name+'-'+part+'.stl';
   fs.writeFileSync(root+'/'+filename,Buffer.from(buffer));
   parts.push({filename,color:colors(id,params,part)});
  }
  if(!parts.length)throw Error(name+' rendered no geometry');
  const view=(i>0&&!['plate','egypt_plate'].includes(id))?'front':'iso';
  const shots=[{name,view}];
  if(i===0&&id!=='qatar_plate'){
   shots.push({name:id+'-2',view:'front'});
   if(['plate','egypt_plate'].includes(id))shots.push({name:id+'-3',view:'alternate'});
  }
  fs.writeFileSync(root+'/'+name+'.json',JSON.stringify({parts,shots}));
  console.log(name,'OK',parts.length,'parts',shots.length,'photos');
 }
}
