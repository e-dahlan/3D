import {compile,prepareSource,fonts} from './lib/compiler.js';
import {allPartOf,isAlternateAssembly} from './lib/parser.js';
let fontPromise;
const loadFonts=base=>fontPromise??=Promise.all(fonts.map(async n=>{
  const r=await fetch(new URL('fonts/'+n+'.ttf',base));if(!r.ok)throw new Error('Font load failed: '+n);
  return [n,new Uint8Array(await r.arrayBuffer())];
})).then(Object.fromEntries);
self.onmessage=async({data})=>{
  const {source,params,parts,base,mode}=data;
  try{
    const fontData=await loadFonts(base);
    const out=[];
    for(const part of parts){
      self.postMessage({type:'progress',part});
      const actual=part==='unified'?{...params,...(Object.hasOwn(params,'export_part')?{export_part:isAlternateAssembly(params.export_part)?params.export_part:allPartOf(source)}:{})}:{...params,export_part:part};
      const code=prepareSource(source,actual,mode);
      const buffer=await compile(code,fontData,message=>self.postMessage({type:'log',message}),part!=='unified');
      if(buffer)out.push({part,buffer});
    }
    if(!out.length)throw new Error('Empty model');
    self.postMessage({type:'result',meshes:out},out.map(m=>m.buffer));
  }catch(e){self.postMessage({type:'error',message:String(e?.message||e)});}
};
