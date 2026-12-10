// Render the actual default compiled mesh, not a stock or borrowed photo.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {catalog} from '../src/models/catalog-meta.js';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,allPartOf} from '../src/lib/parser.js';
import {triangles} from '../src/lib/advanced-geometry.js';
import {bounds} from '../src/lib/three-mf.js';
export async function renderTechnicalPreviews(){
 await mkdir('dist/thumbnails',{recursive:true});
 // Load the same bundled font files as the geometry tests and refreshed previews.
 const fontData=Object.fromEntries(await Promise.all(fonts.map(async name=>[name,await readFile('public/fonts/'+name+'.ttf')])));
 for(const m of catalog.filter(x=>x.technicalPreview)){
  console.log('Rendering technical preview',m.id);
  const source=await readFile('src/models/'+m.id+'.scad','utf8'),params=defaults(source);
  let buffer;
  try{buffer=await compile(prepareSource(source,{...params,...(allPartOf(source)?{export_part:allPartOf(source)}:{})}),fontData);}catch(error){throw new Error('Technical preview failed for '+m.id+': '+error.message,{cause:error});}
  const box=bounds([{buffer}]),center=box.min.map((n,i)=>n+box.size[i]/2);
  const project=p=>{const [x,y,z]=p.map((n,i)=>n-center[i]);return [(x-y)*.7071,(x+y)*.4082-z*.8165,(x+y)*.5774+z*.5774];};
  const faces=triangles(buffer).map(f=>{const p=f.map(project),a=f[1].map((n,i)=>n-f[0][i]),b=f[2].map((n,i)=>n-f[0][i]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1,shade=.55+.45*Math.max(0,(n[0]*.3+n[1]*.4+n[2]*.866)/l);return {p,shade,z:p.reduce((v,x)=>v+x[2],0)/3};}).sort((a,b)=>a.z-b.z);
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const f of faces)for(const [x,y] of f.p){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}const scale=Math.min(290/(x1-x0),225/(y1-y0));
  const color=defaults(source).base_color||'#769ca9',rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const polygons=faces.map(f=>{const c='rgb('+rgb.map(x=>Math.round(x*f.shade)).join(',')+')';return '<polygon points="'+f.p.map(([x,y])=>[(180+(x-(x0+x1)/2)*scale).toFixed(2),(135+(y-(y0+y1)/2)*scale).toFixed(2)].join(',')).join(' ')+'" fill="'+c+'" stroke="'+c+'" stroke-width=".32"/>';}).join('');
  if(!faces.length||!Number.isFinite(scale)||scale<=0)throw new Error('Invalid technical preview geometry: '+m.id);
  await writeFile('dist/'+m.thumbnail,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270"><rect width="360" height="270" fill="#19212a"/>'+polygons+'</svg>');
 }
}
