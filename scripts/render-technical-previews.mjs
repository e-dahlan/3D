// Compile real selectable model presets, not illustrations. Reuse the exact
// library renderer and installed geometry; printing meshes remain unchanged.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {catalog} from '../src/models/catalog-meta.js';
import {stylesFor,actionPhotoForPreset} from '../src/models/visual-styles.js';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,allPartOf} from '../src/lib/parser.js';
import {businessParts} from '../src/lib/business-badges.js';
import {puffyPresetPath,puffyFontFiles} from '../src/lib/puffy-preset.js';
import {assemblyPreview} from '../src/lib/assembly-preview.js';
import {raster,studioPartColor} from './render-refreshed-previews.mjs';
export async function renderTechnicalPreviews(){
 const fontData=Object.fromEntries(await Promise.all(fonts.map(async name=>[name,await readFile('public/fonts/'+name+'.ttf')])));
 for(const m of catalog.filter(x=>x.technicalPreview)){
  const source=await readFile('src/models/'+m.id+'.scad','utf8'),base=defaults(source),parts=partsOf(source);
  const presets=stylesFor(m.id);
  // Workshop defaults have no style presets. Generate their missing thumbnails from the actual mesh.
  if(!presets.length&&m.thumbnail.endsWith('.svg')){
   const buffer=await compile(prepareSource(source,{...base,export_part:allPartOf(source)}),fontData);
   const png=raster([{part:'unified',buffer,color:studioPartColor(m.id,base,'unified',0)}],m.id,base,0);
   const path='dist/'+m.thumbnail;await mkdir(dirname(path),{recursive:true});
   await writeFile(path,'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><image width="800" height="600" href="data:image/png;base64,'+Buffer.from(png).toString('base64')+'"/></svg>');continue;
  }
  if(!presets.length)throw Error('Missing studio presets '+m.id);
  for(const p of presets){
   console.log('Rendering studio preview',m.id,p.key);
   const params={...base,...p.params},meshes=[];
   try{for(const [i,part] of (m.id==='business_station'?businessParts(params):m.id==='puffy_names'&&params.color_mode!=='Two'?['unified']:parts.length?parts:['unified']).entries()){
     const selectedFonts=m.id==='puffy_names'?Object.fromEntries(puffyFontFiles(params).map(f=>[f,fontData[f]])):fontData;
     const buffer=await compile(prepareSource(source,{...params,...(part==='unified'?(allPartOf(source)?{export_part:allPartOf(source)}:{}):{export_part:part})}),selectedFonts);
     if(m.id==='puffy_names'&&part==='unified'){
      const path='dist/'+puffyPresetPath(params.surface);await mkdir(dirname(path),{recursive:true});await writeFile(path,Buffer.from(buffer));
     }
     meshes.push({part,buffer,color:studioPartColor(m.id,params,part,i)});
   }}catch(error){throw new Error('Studio preview failed for '+m.id+' '+p.key+': '+error.message,{cause:error});}
   if(!meshes.length)throw Error('No preview geometry '+m.id);
   const assembled=assemblyPreview(m.id,params,meshes);
   for(const [path,angle] of [[p.photo,0],[actionPhotoForPreset(m.id,p),2]]){
    await mkdir(dirname('dist/'+path),{recursive:true});
    await writeFile('dist/'+path,raster(assembled,m.id,params,angle));
   }
  }
 }
}
