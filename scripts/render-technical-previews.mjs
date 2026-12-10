// New models use the same shaded, depth-buffered renderer as the established
// library. Render real assembled geometry and actual part colors.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {catalog} from '../src/models/catalog-meta.js';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,allPartOf} from '../src/lib/parser.js';
import {assemblyPreview} from '../src/lib/assembly-preview.js';
import {raster,studioPartColor} from './render-refreshed-previews.mjs';
export async function renderTechnicalPreviews(){
 const fontData=Object.fromEntries(await Promise.all(fonts.map(async name=>[name,await readFile('public/fonts/'+name+'.ttf')])));
 for(const m of catalog.filter(x=>x.technicalPreview)){
  console.log('Rendering studio preview',m.id);
  const source=await readFile('src/models/'+m.id+'.scad','utf8'),params=defaults(source),parts=partsOf(source),meshes=[];
  try{for(const [i,part] of (parts.length?parts:['unified']).entries()){
    const buffer=await compile(prepareSource(source,{...params,...(part==='unified'?(allPartOf(source)?{export_part:allPartOf(source)}:{}):{export_part:part})}),fontData);
    meshes.push({part,buffer,color:studioPartColor(m.id,params,part,i)});
  }}catch(error){throw new Error('Studio preview failed for '+m.id+': '+error.message,{cause:error});}
  if(!meshes.length)throw Error('No preview geometry '+m.id);
  await mkdir(dirname('dist/'+m.thumbnail),{recursive:true});
  await writeFile('dist/'+m.thumbnail,raster(assemblyPreview(m.id,params,meshes),m.id,params));
 }
}
