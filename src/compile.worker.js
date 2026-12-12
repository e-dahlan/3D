import {compile,prepareSource} from './lib/compiler.js';
import {fontFilesForParams} from './lib/font-options.js';
import {fontPreview} from './lib/font-preview.js';
import {fusionEffectiveParams} from './lib/fusion-style.js';
import {puffyFontFiles} from './lib/puffy-preset.js';
import {assemblySource,fitPrintRotation} from './lib/assembly-fit.js';
import {allPartOf,isAlternateAssembly} from './lib/parser.js';
const cachedFonts=new Map();
const loadFonts=(base,params,model)=>Promise.all((model==='puffy_names'?puffyFontFiles(params):model==='lab_crazy'?[...new Set([fontPreview(params.font_name)?.file,fontPreview(params.arabic_font)?.file,'Cairo','LiberationSans','LiberationSans-Bold'].filter(Boolean))]:fontFilesForParams(params)).map(async n=>{
  if(cachedFonts.has(n))return [n,cachedFonts.get(n)];
  const r=await fetch(new URL('fonts/'+n+'.ttf',base));if(!r.ok)throw new Error('Font load failed: '+n);
  const bytes=new Uint8Array(await r.arrayBuffer());cachedFonts.set(n,bytes);return [n,bytes];
})).then(Object.fromEntries);
self.onmessage=async({data})=>{
  const {source,params,parts,base,mode,variants,model,fit}=data;
  try{
    const fontData=await loadFonts(base,model==='lab_crazy'?fusionEffectiveParams(params):params,model);
    const out=[];
    for(const [copyIndex,settings] of (variants?.length?variants:[params]).entries())for(const part of parts){
      self.postMessage({type:'progress',part});
      const actual=part==='unified'?{...settings,...(Object.hasOwn(params,'export_part')?{export_part:isAlternateAssembly(params.export_part)?params.export_part:allPartOf(source)}:{})}:{...settings,export_part:part};
      const code=prepareSource(fit?.enabled&&part!=="unified"?assemblySource(model,source,fit.clearance):source,actual,mode);
      const buffer=await compile(code,fontData,message=>self.postMessage({type:'log',message}),part!=='unified');
      if(buffer)out.push({part,buffer,...(fit?.enabled?{printRotationX:fitPrintRotation(model,part,settings),...(model==="bin"&&part==="part_2"?{printSideY:-settings.depth/2}:{})}:{}),...(variants?.length?{copyIndex}:{})});
    }
    if(!out.length)throw new Error('Empty model');
    self.postMessage({type:'result',meshes:out},out.map(m=>m.buffer));
  }catch(e){self.postMessage({type:'error',message:String(e?.message||e)});}
};
