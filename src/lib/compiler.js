import {createOpenSCAD} from 'openscad-wasm-prebuilt';
import {rewriteSource} from './parser.js';
import {hasArabic,preprocess} from './arabic.js';
import {fittedTextModule} from './text-fit.js';
import {allFontFiles,englishFamilies} from './font-options.js';
import {encodeQR,qrPayload} from './qr.js';
import {stencilBridges,latticePosts} from './stencil-bridges.js';
import {puffyLayout} from './puffy-layout.js';
import {puffyImplicit} from './puffy-field.js';
import {lithophaneCode,imageMaskCode} from './image-models.js';
import {badgeImageCode} from './business-badges.js';
import {derivedLabData,normalizeIllusionName} from './lab-data.js';
import {calligraphyLayout} from './calligraphy-layout.js';
import {editValues} from './calligraphy-edit.js';
import {hangingLoops,hangingLoopCode} from './monogram-hanging.js';
import {directNameLayout,supportedNameLayout,decorMonogramLayout,caps,removeCollapsedFaces} from './direct-name.js';
import {fusionRadius,fusionLoopPlacement,fusionBounds} from './fusion-layout.js';
import {fusionEffectiveParams} from './fusion-style.js';
export const fonts=allFontFiles;
const monogramLayouts=new WeakMap();
const hangingCache=new WeakMap();
const puffyLayouts=new Map();
const fusionLayouts=new WeakMap();
// Commercial system fonts are not distributed. Open substitutes are bundled.
export const fontAliases={'Georgia':'DejaVu Serif','Times New Roman':'Liberation Serif','Arial':'Liberation Sans','Traditional Arabic':'Amiri','Tahoma':'Cairo'};
export const config='<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>/fonts</dir><cachedir>/tmp/font-cache</cachedir></fontconfig>'.replace('</fontconfig>',Object.entries(fontAliases).map(([name,family])=>'<alias binding="strong"><family>'+name+'</family><prefer><family>'+family+'</family></prefer></alias>').join('')+'</fontconfig>');
// Native HarfBuzz is preferred for fonts without Unicode presentation-form glyphs.
// An explicit legacy mode produces visual contextual Unicode for LTR-only scripts.
export function prepareSource(source,values,mode='auto'){
  if(source.includes('// D3_FUSION_SCENE'))values=fusionEffectiveParams(values);
  if(source.includes('illusion_pairs=[')){
    values={...values,label:normalizeIllusionName(values.label).trim()||'DUAL',second_text:normalizeIllusionName(values.second_text).trim()||'NAME'};
    if(!englishFamilies.includes(String(values.font_name||'').split(':')[0]))values.font_name='Noto Sans Mono:style=Black';
    delete values.arabic_font;delete values.connect_arabic_dots;
  }
  if(source.includes('count=layout=="Letters"')&&hasArabic(values.label||''))values={...values,layout:'Word'};
  const arabic=Object.values(values).some(hasArabic);
  const useVisual=mode==='visual'&&!source.includes('// D3_NATIVE_MODEL');
  const effective={...values};
  if(arabic&&useVisual&&Object.hasOwn(effective,'font_name'))effective.font_name='Amiri';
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
  // Native shaping for each directional run, independently for each string.
  // This prevents number reversal and missing Arabic glyphs in mixed labels.
  const fitValues=Object.values(effective).filter(v=>typeof v==='string');
  if(result.includes('/* D3_LAB_DATA_BEGIN */')){const d=derivedLabData(result,effective);fitValues.push(...d.strings);result=result.replace(/\/\* D3_LAB_DATA_BEGIN \*\/[\s\S]*?\/\* D3_LAB_DATA_END \*\//,()=>d.code);}
  if(result.includes('/* FF_TEXT_BEGIN */')){
    result=result.replace(/\/\* FF_TEXT_BEGIN \*\/[\s\S]*?\/\* FF_TEXT_END \*\//,()=>fittedTextModule(fitValues,'ff_fit_label',useVisual));
  }
  if(result.includes('module d3_fit(')&&result.includes('// D3_NATIVE_MODEL')){
    result=result.replace(/^module d3_fit\([^\n]*$/m,()=>fittedTextModule(fitValues,'d3_fit',useVisual));
  }else if(result.includes('module d3_fit(')){
    result=result.replace(/module d3_fit\([^)]*\)\s*\{[\s\S]*?^\}/m,()=>fittedTextModule(fitValues,'d3_fit',useVisual));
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
  if(result.includes('/* D3_BADGE_IMAGES_BEGIN */'))result=result.replace(/\/\* D3_BADGE_IMAGES_BEGIN \*\/[\s\S]*?\/\* D3_BADGE_IMAGES_END \*\//,()=>badgeImageCode(effective));
  if(result.includes('/* D3_QR_BEGIN */'))result=result.replace(/\/\* D3_QR_BEGIN \*\/[\s\S]*?\/\* D3_QR_END \*\//,()=> 'qr_matrix='+JSON.stringify(encodeQR(qrPayload(result.includes('// D3_BUSINESS_BADGES')&&(effective.show_card===false||effective.show_qr===false)?{qr_text:'https://meshmakery.com'}:effective)))+';');
  if(result.includes('/* D3_LITHOPHANE_BEGIN */'))result=result.replace(/\/\* D3_LITHOPHANE_BEGIN \*\/[\s\S]*?\/\* D3_LITHOPHANE_END \*\//,()=>lithophaneCode(effective));
  if(result.includes('/* D3_MASK_BEGIN */'))result=result.replace(/\/\* D3_MASK_BEGIN \*\/[\s\S]*?\/\* D3_MASK_END \*\//,()=>imageMaskCode(effective));
  return result;
}
export async function compile(source,fontData,log=()=>{},allowEmpty=false,meshFiles={}){
  const fusionScene='// D3_FUSION_SCENE';
  if(source.includes(fusionScene)){
    const num=(k,d)=>Number(source.match(new RegExp('\\b'+k+'\\s*=\\s*([\\d.]+)'))?.[1]??d);
    // Both manufacturing parts use the same layout. Keep only the small
    // numeric results, never a WASM instance or an STL probe in the cache.
    let cache=fusionLayouts.get(fontData);if(!cache){cache=new Map();fusionLayouts.set(fontData,cache);}
    const key=source.replace(/\bexport_part\s*=\s*"[^"]*";/,'export_part="all";');
    let layout=cache.get(key);
    if(!layout){
      const probe=source.slice(0,source.indexOf(fusionScene));
      const raw=await compile(probe+'\nlinear_extrude(1)fusion_raw();',fontData,log);
      if(!raw)throw Error('Fusion: empty name outline');
      const street=/\bfusion_style\s*=\s*"graffiti"/.test(source),play=/\bfusion_style\s*=\s*"playful"/.test(source);
      const measured=fusionRadius(raw,Math.max(num('fusion_margin',1),street?1.5:play?1.3:1),num('fusion_join',.85));
      const radius=Number(measured.radius.toFixed(5)),width=num('total_width',0);
      let scale=1,loop=null;
      const keychain=/\bfusion_use\s*=\s*"keychain"/.test(source);
      if(width>0||keychain){
        const p=probe.replace(/fusion_radius\s*=\s*[\d.]+;\s*\/\/ D3_FUSION_RADIUS/,'fusion_radius='+radius+';');
        // One contour probe serves both final width and keyring anchoring.
        const body=await compile(p+'\nlinear_extrude(1)fusion_profile(fusion_radius);',fontData,log);
        scale=width>0?width/fusionBounds(body).size[0]:1;
        if(keychain){
          const side=source.match(/\bfusion_loop_side\s*=\s*"([^"]+)"/)?.[1]||'left';
          const bevel=Math.min(/fusion_style\s*=\s*"playful"/.test(source)?Math.max(num('fusion_bevel',.6),1.2):street?Math.min(num('fusion_bevel',.6),.35):num('fusion_bevel',.6),num('relief_height',6)*.3,radius*.45);
          loop=fusionLoopPlacement(body,side,num('fusion_loop_hole',4.5),num('fusion_loop_wall',2),scale,bevel*scale);
        }
      }
      layout={radius,scale,loop,components:measured.components};
      if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(key,layout);
    }
    source=source.replace(/fusion_radius\s*=\s*[\d.]+;\s*\/\/ D3_FUSION_RADIUS/,'fusion_radius='+layout.radius+';')
      .replace(/fusion_xy_scale\s*=\s*[\d.]+;\s*\/\/ D3_FUSION_SCALE/,'fusion_xy_scale='+layout.scale.toFixed(9)+';');
    if(layout.loop)source=source.replace(/fusion_loop_anchor\s*=\s*\[[^\]]+\];\s*\/\/ D3_FUSION_ANCHOR/,'fusion_loop_anchor='+JSON.stringify(layout.loop.anchor)+';').replace(/fusion_loop_center\s*=\s*\[[^\]]+\];\s*\/\/ D3_FUSION_CENTER/,'fusion_loop_center='+JSON.stringify(layout.loop.center)+';');
    source=source.replace(fusionScene,'');
    log('Fusion contour radius '+layout.radius+' mm; measured '+layout.components+' outline components');
  }
  const puffyScene='// D3_PUFFY_SCENE';

  if(source.includes(puffyScene)){
    const probe=source.slice(0,source.indexOf(puffyScene))+'\nlinear_extrude(1)puffy_raw();';
    const number=(name,fallback)=>Number(source.match(new RegExp('\\b'+name+'\\s*=\\s*([\\d.]+)'))?.[1]??fallback);
    // Identical glyph probes are reused across the two color parts within the worker.
    const key=probe.replace(/\b(?:export_part|base_color|text_color|color_mode)\s*=\s*"[^"]*"\s*;/g,'');
    let layout=puffyLayouts.get(key);
    if(!layout){
      layout=puffyLayout(await compile(probe,fontData,log),{
        bridgeWidth:number('bridge_width',1.8),inflation:number('inflation',2.5),
        connect:!/\bjoin_mode\s*=\s*"Individual"/.test(source),
        preserve:!/\bpreserve_openings\s*=\s*false/.test(source)
      });
      if(puffyLayouts.size>=12)puffyLayouts.delete(puffyLayouts.keys().next().value);
      puffyLayouts.set(key,layout);
    }
    source=source.replace('// D3_PUFFY_HOLES',()=>layout.holes)
      .replace('// D3_PUFFY_LINKS',()=>layout.links)
      .replace(/crown_clearance\s*=\s*[\d.]+;\s*\/\/ D3_PUFFY_CROWN_LIMIT/,()=>`crown_clearance=${layout.crownClearance.toFixed(6)};`);
    const surface=source.match(/\bsurface\s*=\s*"([^"]+)"/)?.[1];
    if(surface==='Bubble'||surface==='Pillow'){
      if(!layout.footGroups){
        const footProbe=source.slice(0,source.indexOf(puffyScene))+'\nlinear_extrude(1)puffy_foot();';
        layout.footGroups=caps(await compile(footProbe,fontData,log),0);
      }
      log('Continuous inflated surface (no stacked extrusion)');
      const result=puffyImplicit({...layout,params:{
        surface,part:source.match(/\bexport_part\s*=\s*"([^"]+)"/)?.[1]||'all',
        width:number('width',110),height:/\bauto_height\s*=\s*true/.test(source)?200:number('height',50),
        thickness:number('thickness',12),backThickness:number('back_thickness',1.6),
        inflation:number('inflation',2.5),preserve:!/\bpreserve_openings\s*=\s*false/.test(source)
      }});
      return result;
    }
    source=source.replace(puffyScene,'');
  }
  const shadowScene='// LAB_SHADOW_SCENE';
  if(source.includes(shadowScene)&&!source.includes('export_part="stand";')){
    const probe=source.slice(0,source.indexOf(shadowScene)).replace('// LAB_STENCIL_BRIDGES','')+'\nlinear_extrude(1)mask2d();';
    const width=Number(source.match(/\bbridge_width\s*=\s*([\d.]+)/)?.[1]??.85);
    const bridges=stencilBridges(await compile(probe,fontData,log),width,1);
    source=source.replace('// LAB_STENCIL_BRIDGES',()=>bridges).replace(shadowScene,'');
  }
  for(const [scene,marker,profile,part] of [
    ['// LAB_SWEEP_SCENE','// LAB_SWEEP_BASE_LINKS','sole_profile','body'],
    ['// LAB_CRAZY_SCENE','// LAB_CRAZY_BASE_LINKS','contour','body']
  ]){
    if(source.includes(scene)&&(!source.includes('export_part=')||source.includes('export_part="all";')||source.includes('export_part="'+part+'";'))){
      const probe=source.slice(0,source.indexOf(scene)).replace(marker,'')+'\nlinear_extrude(1)'+profile+'();';
      const mesh=await compile(probe,fontData,log);
      source=source.replace(marker,()=>stencilBridges(mesh,1.5,1)).replace(scene,'');
    }
  }
  const illusionScene='// LAB_ILLUSION_ROW_SCENE';
  if(source.includes(illusionScene)){
    const probe=source.slice(0,source.indexOf(illusionScene));
    if(!source.includes('export_part="base";')&&(!source.includes('export_part="symbols";')||/\billusion_separate_symbols\s*=\s*true;/.test(source))){
      const pairs=JSON.parse(source.match(/\billusion_pairs\s*=\s*(\[.*?\]);/)?.[1]||'[]');
      for(const [j,profile,marker] of [[0,'profileA','// LAB_ROW_A_LINKS'],[1,'profileB','// LAB_ROW_B_LINKS']]){
        const links=[];
        for(let i=0;i<pairs.length;i++)if(!/\billusion_connect\s*=\s*false/.test(source)&&/[ij☺✿♫🦋]/u.test(pairs[i][j])){
          const mesh=await compile(probe+'\nlinear_extrude(1)'+profile+'('+i+');',fontData,log,true);
          if(mesh){const b=stencilBridges(mesh,.65,1);if(b)links.push('if(i=='+i+'){'+b+'}');}
        }
        source=source.replace(marker,()=>links.join('\n'));
      }
    }
    source=source.replace(illusionScene,'');
    if(!source.includes('export_part="base";')&&(!source.includes('export_part="symbols";')||/\billusion_separate_symbols\s*=\s*true;/.test(source))){
      const marker='// LAB_ILLUSION_SOLID_LINKS',probe3d=source.replace(marker,'').replace(/export_part\s*=\s*"[^"]*";/,'export_part="sculpture";').replace(/\billusion_separate_symbols\s*=\s*true;/,'illusion_separate_symbols=false;');
      const mesh=await compile(probe3d,fontData,log),floor=Number(source.match(/\bthickness\s*=\s*([\d.]+)/)?.[1]??2);
      const width=Number(source.match(/\billusion_support_width\s*=\s*([\d.]+)/)?.[1]??.85);
      source=source.replace(marker,()=>/\billusion_connect\s*=\s*false/.test(source)?'':latticePosts(mesh,floor,width));
    }
  }
  const crossScene='// LAB_CROSS_SCENE';
  if(source.includes(crossScene)&&!source.includes('export_part="base";')){
    const marker='// LAB_CROSS_PROFILE_LINKS',links=[];
    const probe=source.slice(0,source.indexOf(crossScene)).replace(marker,'');
    if(/[\u0600-\u06ff]/u.test(source)&&/\bconnect_arabic_dots\s*=\s*true/.test(source))for(let j=0;j<2;j++){
      const mesh=await compile(probe+'\nlinear_extrude(1)cross_profile('+j+');',fontData,log,true);
      if(mesh){const link=stencilBridges(mesh,.75,1);if(link&&/[\u0600-\u06ff]/u.test(source))links.push('if(j=='+j+'){'+link+'}');}
    }
    source=source.replace(marker,()=>links.join('\n')).replace(crossScene,'');
    const solidMarker='// LAB_CROSS_SOLID_LINKS';
    const mesh=await compile(source.replace(solidMarker,'').replace(/export_part\s*=\s*"[^"]*";/,'export_part="sculpture";'),fontData,log);
    const floor=Number(source.match(/\bthickness\s*=\s*([\d.]+)/)?.[1]??2);
    source=source.replace(solidMarker,()=>latticePosts(mesh,floor,.95));
  }
  const crazyScene='// LAB_CRAZY_KINETIC_SCENE';
  if(source.includes(crazyScene)&&/\bconnect_art\s*=\s*true/.test(source)){
    const marker='// LAB_CRAZY_OPTIONAL_LINKS';
    const probe=source.replace(/if\(total_width>0\)resize[^;]*;else connected_art\(\);/,'linear_extrude(1)projection()raw_art();');
    const mesh=await compile(probe.replace(crazyScene,'').replace(marker,''),fontData,log);
    source=source.replace(marker,()=>stencilBridges(mesh,1.5,1)).replace(crazyScene,'');
  }
  // Direct-layout monogram uses ordinary font metrics; no geometry probe.
  if(source.includes('// D3_MONOGRAM_DIRECT')){
    const raw=source.match(/\barabic_name\s*=\s*("(?:\\.|[^"\\])*")/)?.[1]||'""';
    const language=source.match(/\bname_language\s*=\s*"([^"]+)"/)?.[1]||'Auto';
    const latin=language==='English'||(language==='Auto'&&!hasArabic(JSON.parse(raw)));
    source=source.replace(/is_english_name\s*=.*?;\s*\/\/ D3_MONOGRAM_LANGUAGE/,'is_english_name='+latin+';');
    source=source.replace(/\binitial_letter\s*=\s*("(?:\\.|[^"\\])*")\s*;/,(_,value)=>{
      const letter=JSON.parse(value).toUpperCase().match(/[A-Z]/)?.[0]||'A';
      return 'initial_letter='+JSON.stringify(letter)+';';
    });
    const loopMarker='// D3_MONOGRAM_HANGING_GEOMETRY';
    const hanging=source.match(/\bhanging_loop\s*=\s*"([^"]+)"/)?.[1]||'None';
    const part=source.match(/\bexport_part\s*=\s*"([^"]+)"/)?.[1]||'All';
    if(hanging!=='None'&&['All','English_Initial'].includes(part)&&source.includes(loopMarker)){
      // Probe only the single initial, and only when a loop is requested.
      // Other color parts never pay this cost.
      const key=['initial_letter','initial_font','initial_size','initial_boldness'].map(k=>source.match(new RegExp('\\b'+k+'\\s*=\\s*([^;]+);'))?.[1]).join('|');
      let cache=hangingCache.get(fontData);if(!cache){cache=new Map();hangingCache.set(fontData,cache);}
      let glyphs=cache.get(key);
      if(!glyphs){
        const probe=source.slice(0,source.indexOf('// The installed positions are shared')).replace('// D3_MONOGRAM_DIRECT','').replace(loopMarker,'')+'\nlinear_extrude(1) if(initial_boldness>0) offset(r=initial_boldness/2) raw_initial_2d(); else raw_initial_2d();';
        glyphs=caps(await compile(probe,fontData,log),1);
        if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(key,glyphs);
      }
      source=source.replace(loopMarker,()=>hangingLoopCode(hangingLoops(glyphs,hanging)));
    }else source=source.replace(loopMarker,'');
  }
  const directScene='// D3_DIRECT_NAME_SCENE';
  const directName=source.includes(directScene);
  if(directName){
    const supported=source.includes('// D3_SUPPORTED_NAME');
    const smart=!/\bsmart_name_position\s*=\s*false\s*;/.test(source);
    const decorative=supported&&/\bcomposition_style\s*=\s*"Decorative"/.test(source);
    if(source.includes('// D3_MONOGRAM_LANGUAGE')){
      const name=source.match(/\barabic_name\s*=\s*("(?:\\.|[^"\\])*")/)?.[1]||'""';
      const language=source.match(/\bname_language\s*=\s*"([^"]+)"/)?.[1]||'Auto';
      const latin=language==='English'||(language==='Auto'&&!hasArabic(JSON.parse(name)));
      source=source.replace(/is_english_name\s*=.*?;\s*\/\/ D3_MONOGRAM_LANGUAGE/,'is_english_name='+latin+';');
    }
    if(supported&&smart)source=source.replace(/\bname_tilt_angle\s*=\s*-?[\d.]+\s*;/,'name_tilt_angle=0;');
    const core=supported?'apply_standing_base_cut() linear_extrude(1) core_2d();':'linear_extrude(1) core_2d();';
    const probe=source.slice(0,source.indexOf(directScene))+'\n'+core+'\ntranslate([0,0,3])linear_extrude(1)arabic_name_2d();';
    const requestedTilt=Number(source.match(/\bname_tilt_angle\s*=\s*(-?[\d.]+)\s*;/)?.[1]??0);
    // All color parts use the same 2D profiles. Cache only the layout, not
    // the final mesh, scoped to the actual loaded fonts and full probe source.
    // Manual positioning needs no probing at all.
    let layout;
    if(supported&&!smart&&!decorative)layout={shift:[0,0],scale:1,angle:0,ratio:1,links:''};
    else if(supported){
      let cache=monogramLayouts.get(fontData);
      if(!cache){cache=new Map();monogramLayouts.set(fontData,cache);}
      const key=probe.replace(/\bexport_part\s*=\s*"[^"]*";/,'export_part="All";');
      layout=cache.get(key);
      if(!layout){
        const mesh=await compile(probe,fontData,log);
        const number=(name,fallback)=>Number(source.match(new RegExp('\\b'+name+'\\s*=\\s*([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+))'))?.[1]??fallback);
        const choice=(name,fallback)=>source.match(new RegExp('\\b'+name+'\\s*=\\s*"([^"]+)"'))?.[1]??fallback;
        layout=decorative?decorMonogramLayout(caps(mesh,1),caps(mesh,4),{smart,requestedTilt,fraction:number('name_width_percent',72)/100,outline:number('name_outline',1.1),decor:choice('decoration_type','None'),count:number('decoration_count',2),decorSize:number('decoration_size',12),position:choice('decoration_position','Auto')}):supportedNameLayout(mesh,true,requestedTilt);
        if(cache.size>=8)cache.delete(cache.keys().next().value);
        cache.set(key,layout);
      }
    }else layout=directNameLayout(await compile(probe,fontData,log));
    if(supported&&smart&&layout.wordWidth)log('Smart composition: '+layout.wordWidth.toFixed(2)+' mm, tilt '+(layout.actualAngle??0)+'°, segments adjusted '+(layout.markShifts||[]).filter(p=>Math.hypot(...p)>.001).length);
    if(supported&&smart&&layout.initialWidth&&layout.wordWidth){
      const percent=100*layout.wordWidth/layout.initialWidth;
      log('Automatic name width: '+percent.toFixed(1)+'% of initial width (target 50–75%).');
      if(percent<50)log('This initial/font cannot reach the target with full contour support in the searched layouts; choose a wider or bolder initial for larger text.');
    }
    source=source.replace(/name_shift\s*=\s*\[0,0\];\s*\/\/ D3_DIRECT_NAME_SHIFT/,'name_shift='+JSON.stringify(layout.shift)+';')
      .replace(/name_layout_scale\s*=\s*1;\s*\/\/ D3_NAME_LAYOUT_SCALE/,'name_layout_scale='+(layout.scale??1)+';')
      .replace(/name_layout_angle\s*=\s*0;\s*\/\/ D3_NAME_LAYOUT_ANGLE/,'name_layout_angle='+(layout.angle??0)+';')
      .replace(/name_layout_ratio\s*=\s*1;\s*\/\/ D3_NAME_LAYOUT_RATIO/,'name_layout_ratio='+(layout.ratio??1)+';')
      .replace('// D3_SMART_NAME_GEOMETRY',()=>layout.geometry||'translate(name_shift) rotate(name_layout_angle) scale([name_layout_scale,name_layout_scale*name_layout_ratio]) arabic_name_2d();')
      .replace('// D3_DIRECT_NAME_LINKS',()=>layout.links)
      .replace('// D3_MONOGRAM_ORNAMENTS',()=>layout.decorGeometry||'')
      .replace(directScene,'');
  }

  const calligraphyScene='// D3_CALLIGRAPHY_SCENE';
  if(source.includes(calligraphyScene)){
    const probe=source.slice(0,source.indexOf(calligraphyScene))+'\nlinear_extrude(1)primary_raw();\ntranslate([0,0,3])linear_extrude(1)secondary_raw();\ntranslate([0,0,6])linear_extrude(1)offset(delta=support_margin)secondary_raw();';
    const number=(name,fallback)=>Number(source.match(new RegExp('\\b'+name+'\\s*=\\s*([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+))'))?.[1]??fallback);
    const enabled=name=>!new RegExp('\\b'+name+'\\s*=\\s*false\\b').test(source);
    const stand=/\bdisplay_mode\s*=\s*"stand"/.test(source);
    const layout=calligraphyLayout(await compile(probe,fontData,log),{width:number('width',140),height:stand?number('stand_height',85):number('height',60),bite:Math.max(stand?.95:.45,number('join_overlap',.75)),stand,smartJoin:enabled('smart_join'),smartDots:enabled('smart_dots'),minDetail:number('detail_min_size',1.4),autoBalance:enabled('auto_balance'),footWidth:number('foot_contact_width',0),primaryX:number('primary_x',0),primaryY:number('primary_y',0),primaryTilt:number('primary_tilt',0),primaryEdit:editValues('primary',number),secondaryEdit:editValues('secondary',number)});
    for(const [marker,code] of [['PRIMARY',layout.primary],['SECONDARY',layout.secondary],['BACKING',layout.backing]]){
      source=source.replace(new RegExp('// D3_CALLIGRAPHY_'+marker+'[^\\n]*\\n[^}]*?\\n}'),()=>code+'\n}');
    }
    source=source.replace(/stand_floor\s*=\s*0;\s*\/\/ D3_CALLIGRAPHY_FLOOR/,'stand_floor='+layout.floor+';').replace(calligraphyScene,'');
  }
  const topperScene='// D3_TOPPER_CONTOUR_SCENE';
  const contourTopper=source.includes(topperScene);
  if(contourTopper){
    const probe=source.slice(0,source.indexOf(topperScene))+
      '\nlinear_extrude(1) topper_backing_2d();';
    const width=Number(source.match(/\bstick_width\s*=\s*([\d.]+)/)?.[1]??4.5);
    const padding=Number(source.match(/\bbacking_padding\s*=\s*([\d.]+)/)?.[1]??2.4);
    const bridgeWidth=Math.max(2.4,Math.min(width,1.5*padding));
    const links=stencilBridges(await compile(probe,fontData,log),bridgeWidth,1);
    source=source.replace('// D3_TOPPER_CONTOUR_LINKS',()=>links).replace(topperScene,'');
  }

  const messages=[];
  const report=s=>{messages.push(s);log(s);};
  const api=await createOpenSCAD({print:report,printErr:report});
  const m=api.getInstance(),F=m.FS;
  for(const p of ['/fonts','/etc','/etc/fonts'])try{F.mkdir(p)}catch{}
  for(const [name,bytes] of Object.entries(fontData))F.writeFile('/fonts/'+name+'.ttf',bytes);
  F.writeFile('/fonts/fonts.conf',config);F.writeFile('/etc/fonts/fonts.conf',config);
  for(const [name,bytes] of Object.entries(meshFiles))F.writeFile('/'+name,new Uint8Array(bytes));
  F.writeFile('/input.scad',source);
  const code=m.callMain(['/input.scad','--enable=textmetrics','--backend=Manifold','-o','/out.stl','--export-format','binstl']);
  if(allowEmpty&&messages.some(s=>/top level object is empty/i.test(s))&&!messages.some(s=>/^ERROR:/i.test(s)))return null;
  if(code!==0||messages.some(s=>/^ERROR:/i.test(s)))throw new Error(messages.join('\n')||'OpenSCAD failed');
  let bytes;
  try{bytes=F.readFile('/out.stl',{encoding:'binary'});}catch{throw new Error(messages.join('\n')||'No mesh generated');}
  const result=(directName||contourTopper||source.includes("// D3_CLEAN_COLLAPSED_FACES"))?removeCollapsedFaces(bytes.slice().buffer):bytes.slice().buffer;
  if(result.byteLength<84||new DataView(result).getUint32(80,true)===0)throw new Error('Empty model');
  if(source.includes('// D3_STENCIL_BRIDGES')){
    const number=(key,fallback)=>Number(source.match(new RegExp('\\b'+key+'\\s*=\\s*([\\d.]+)'))?.[1]??fallback);
    const bridges=stencilBridges(result,number('bridge_width',1.2),number('disc_thickness',1.2));
    if(bridges)return compile(source.replace('// D3_STENCIL_BRIDGES',bridges),fontData,log,allowEmpty);
  }
  return result;
}
