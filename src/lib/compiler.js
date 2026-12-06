import {createOpenSCAD} from 'openscad-wasm-prebuilt';
import {rewriteSource} from './parser.js';
import {hasArabic,preprocess,bidiRuns} from './arabic.js';
import {fittedLabelModule} from './text-fit.js';
import {encodeQR,qrPayload} from './qr.js';
import {stencilBridges} from './stencil-bridges.js';
import {directNameLayout,removeCollapsedFaces} from './direct-name.js';
export const fonts=['Cairo','Amiri','Tajawal','LiberationSans','ArefRuqaa-Regular','ArefRuqaa-Bold','LiberationSans-Bold','LiberationSerif-Bold','DejaVuSerif-Bold','NotoKufiArabic-Bold','NotoNaskhArabic-Bold','BarlowCondensed-Bold','Amiri-Bold','ReemKufi'];
// Commercial system fonts are not distributed. Open substitutes are bundled.
export const fontAliases={'Georgia':'DejaVu Serif','Times New Roman':'Liberation Serif','Arial':'Liberation Sans','Traditional Arabic':'Amiri','Tahoma':'Cairo'};
export const config='<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>/fonts</dir><cachedir>/tmp/font-cache</cachedir></fontconfig>'.replace('</fontconfig>',Object.entries(fontAliases).map(([name,family])=>'<alias binding="strong"><family>'+name+'</family><prefer><family>'+family+'</family></prefer></alias>').join('')+'</fontconfig>');
// Native HarfBuzz is preferred for fonts without Unicode presentation-form glyphs.
// An explicit legacy mode produces visual contextual Unicode for LTR-only scripts.
export function prepareSource(source,values,mode='auto'){
  const arabic=Object.values(values).some(hasArabic);
  const useVisual=mode==='visual';
  const effective={...values};
  if(arabic&&(effective.font_name==='Liberation Sans'||useVisual)&&Object.hasOwn(effective,'font_name'))effective.font_name='Amiri';
  let result=rewriteSource(source,effective,(v,p)=>{
    if(typeof v==='string'&&/font/i.test(p.name)){
      const [family,...style]=v.split(':');
      if(fontAliases[family])v=[fontAliases[family],...style].join(':');
    }
    return preprocess(v,useVisual?'visual':'native');
  });
  // For common text(parameter) / text(text=parameter) forms, set direction unless
  // the author supplied an explicit direction. Samples use this marker.
  result=result.replace(/direction\s*=\s*"(?:ltr|rtl)"\s*\/\* AUTO_DIRECTION \*\//g,'direction="'+(arabic&&!useVisual?'rtl':'ltr')+'"');
  if(result.includes('/* FF_TEXT_BEGIN */')){
    const label=String(effective.label??'');
    const runs=useVisual?[[preprocess(label,'visual'),'ltr']]:bidiRuns(label);
    result=result.replace(/\/\* FF_TEXT_BEGIN \*\/[\s\S]*?\/\* FF_TEXT_END \*\//,()=>fittedLabelModule(label.trim()?runs:[]));
  }
  if(arabic&&!useVisual){
    const params=Object.keys(effective).filter(k=>hasArabic(effective[k]));
    // Mask comments and quoted strings, keeping character offsets intact.
    const mask=result.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"/g,m=>m.replace(/[^\n]/g,' '));
    const insertions=[];
    for(const key of params){
      const pattern=new RegExp('\\btext\\s*\\(\\s*(?:text\\s*=\\s*)?'+key+'\\b(?=\\s*[,\\)])','g');
      for(const match of mask.matchAll(pattern)){
        let depth=1,i=match.index+match[0].length;
        for(;i<mask.length&&depth;i++){
          if(mask[i]==='(')depth++;
          else if(mask[i]===')')depth--;
        }
        if(depth===0&&!/\bdirection\s*=/.test(mask.slice(match.index,i)))insertions.push(i-1);
      }
    }
    for(const i of [...new Set(insertions)].sort((a,b)=>b-a))result=result.slice(0,i)+', direction="rtl"'+result.slice(i);
  }
  if(result.includes('/* D3_QR_BEGIN */'))result=result.replace(/\/\* D3_QR_BEGIN \*\/[\s\S]*?\/\* D3_QR_END \*\//,()=> 'qr_matrix='+JSON.stringify(encodeQR(qrPayload(effective)))+';');
  return result;
}
export async function compile(source,fontData,log=()=>{},allowEmpty=false){
  const directScene='// D3_DIRECT_NAME_SCENE';
  const directName=source.includes(directScene);
  if(directName){
    const probe=source.slice(0,source.indexOf(directScene))+
      '\nlinear_extrude(1) core_2d();\ntranslate([0,0,3])linear_extrude(1)arabic_name_2d();';
    const layout=directNameLayout(await compile(probe,fontData,log));
    source=source.replace(/name_shift\s*=\s*\[0,0\];\s*\/\/ D3_DIRECT_NAME_SHIFT/,'name_shift='+JSON.stringify(layout.shift)+';')
      .replace('// D3_DIRECT_NAME_LINKS',()=>layout.links)
      .replace(directScene,'');
  }

  const messages=[];
  const report=s=>{messages.push(s);log(s);};
  const api=await createOpenSCAD({print:report,printErr:report});
  const m=api.getInstance(),F=m.FS;
  for(const p of ['/fonts','/etc','/etc/fonts'])try{F.mkdir(p)}catch{}
  for(const [name,bytes] of Object.entries(fontData))F.writeFile('/fonts/'+name+'.ttf',bytes);
  F.writeFile('/fonts/fonts.conf',config);F.writeFile('/etc/fonts/fonts.conf',config);
  F.writeFile('/input.scad',source);
  const code=m.callMain(['/input.scad','--enable=textmetrics','--backend=Manifold','-o','/out.stl','--export-format','binstl']);
  if(allowEmpty&&messages.some(s=>/top level object is empty/i.test(s))&&!messages.some(s=>/^ERROR:/i.test(s)))return null;
  if(code!==0||messages.some(s=>/^ERROR:/i.test(s)))throw new Error(messages.join('\n')||'OpenSCAD failed');
  let bytes;
  try{bytes=F.readFile('/out.stl',{encoding:'binary'});}catch{throw new Error(messages.join('\n')||'No mesh generated');}
  const result=directName?removeCollapsedFaces(bytes.slice().buffer):bytes.slice().buffer;
  if(result.byteLength<84||new DataView(result).getUint32(80,true)===0)throw new Error('Empty model');
  if(source.includes('// D3_STENCIL_BRIDGES')){
    const number=(key,fallback)=>Number(source.match(new RegExp('\\b'+key+'\\s*=\\s*([\\d.]+)'))?.[1]??fallback);
    const bridges=stencilBridges(result,number('bridge_width',1.2),number('disc_thickness',1.2));
    if(bridges)return compile(source.replace('// D3_STENCIL_BRIDGES',bridges),fontData,log,allowEmpty);
  }
  return result;
}
