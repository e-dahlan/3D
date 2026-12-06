import React,{useEffect,useMemo,useRef,useState,useCallback} from 'react';
import {Box,Boxes,Braces,ChevronDown,ChevronRight,Code2,Download,FileUp,Globe2,Grid2X2,Layers3,Maximize2,RotateCcw,Rotate3D,SlidersHorizontal,Sparkles,Terminal,CheckCircle2,AlertTriangle,LoaderCircle,Square,Type,X,Eye,EyeOff,Lock,PackageOpen,Settings2,PanelTop} from 'lucide-react';
import JSZip from 'jszip';
import Viewport from './Viewport.jsx';
import {parseCustomizer,defaults,partsOf,rewriteSource} from './lib/parser.js';
import {hasArabic} from './lib/arabic.js';
import {binarySTL} from './lib/mesh.js';
import {dict} from './i18n.js';
import keychain from './models/keychain.scad?raw';
import bin from './models/bin.scad?raw';
const samples={keychain,bin};
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const download=(data,filename,type)=>{const blob=data instanceof Blob?data:new Blob([data],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);};
const titleCase=s=>s.replaceAll('_',' ').replace(/^./,x=>x.toUpperCase());
const projectName=(model,file)=>model==='custom'?file.replace(/\.scad$/i,''):model;
function Control({p,value,change,t}){
  const label=t[p.name]||titleCase(p.name);
  if(p.type==='boolean')return <button className={'switch '+(value?'checked':'')} type="button" role="switch" aria-checked={!!value} aria-label={label} onClick={()=>change(!value)}><span/></button>;
  if(p.type==='select')return <select aria-label={label} value={String(value)} onChange={e=>change(p.options.find(x=>String(x.value)===e.target.value)?.value)}>{p.options.map(o=><option key={String(o.value)} value={String(o.value)}>{t[o.value]||o.label}</option>)}</select>;
  if(p.type==='color')return <label className="color-field" title={label}><input aria-label={label} type="color" value={value} onChange={e=>change(e.target.value)}/><span dir="ltr">{value.toUpperCase()}</span></label>;
  if(p.type==='range')return <div className="range-line"><input aria-label={label} type="range" min={p.min} max={p.max} step={p.step} value={value} onChange={e=>change(+e.target.value)} style={{'--fill':((value-p.min)/(p.max-p.min)*100)+'%'}}/><input aria-label={label+' '+t.range} className="number" type="number" min={p.min} max={p.max} step={p.step} value={value} onChange={e=>{if(e.target.value!=='')change(clamp(+e.target.value,p.min,p.max));}}/>{['width','depth','height','wall','floor_thickness','rim_height','text_size','raised_height','border','thickness','hole_diameter'].includes(p.name)&&<span className="unit">mm</span>}</div>;
  if(p.type==='number')return <input className="number wide" type="number" aria-label={label} value={value} onChange={e=>{if(e.target.value!=='')change(+e.target.value)}}/>;
  return <input type="text" dir="auto" aria-label={label} value={value} maxLength={1000} onChange={e=>change(e.target.value)}/>;
}
export default function App(){
  const [lang,setLang]=useState(()=>localStorage.getItem('formforge-lang')==='ar'?'ar':'en');
  const t=dict[lang];
  const [model,setModel]=useState('keychain'),[source,setSource]=useState(keychain),[file,setFile]=useState('custom.scad'),[params,setParams]=useState(()=>defaults(keychain));
  const [collapsed,setCollapsed]=useState({}),[mode,setMode]=useState('auto'),[autoRender,setAutoRender]=useState(true),[status,setStatus]=useState('waiting'),[log,setLog]=useState([]),[err,setErr]=useState(''),[progress,setProgress]=useState(''),[exact,setExact]=useState(null),[renderKey,setRenderKey]=useState(''),[busy,setBusy]=useState(false),[toast,setToast]=useState(''),[showLog,setShowLog]=useState(false);
  const [modal,setModal]=useState(false),[draft,setDraft]=useState(''),[wire,setWire]=useState(false),[rotate,setRotate]=useState(false),[reset,setReset]=useState(0),[view,setView]=useState({}),[dims,setDims]=useState(null),[colorsOverride,setColorsOverride]=useState({}),[visibility,setVisibility]=useState({}),[webglFail,setWebglFail]=useState(false);
  const input=useRef(),job=useRef(null),timer=useRef(null),exportJob=useRef(null),toastTimer=useRef(null);
  const parsed=useMemo(()=>parseCustomizer(source),[source]);
  const parts=useMemo(()=>partsOf(source),[source]);
  const renderParts=parts.length?parts:['unified'];
  const sections=useMemo(()=>Object.groupBy?Object.groupBy(parsed.filter(p=>!p.hidden),p=>p.section):parsed.filter(p=>!p.hidden).reduce((o,p)=>(o[p.section]??=[],o[p.section].push(p),o),{}),[parsed]);
  const colorFields=parsed.filter(p=>p.type==='color').map(p=>p.name);
  const colorMap=useMemo(()=>Object.fromEntries(renderParts.map((part,i)=>[part,colorsOverride[part]||params[part+'_color']||params[i===0?'base_color':model==='bin'?'rim_color':'text_color']||params[colorFields[i]]||['#ff5500','#eff1e6','#3b82f6','#8b5cf6'][i%4]])),[params,model,source,colorsOverride]);
  const currentKey=JSON.stringify([source,params,mode]);
  const currentExact=renderKey===currentKey?exact:null;
  const visibleExact=useMemo(()=>currentExact?.filter(m=>visibility[m.part]!==false)||null,[currentExact,visibility]);
  const latest=useRef(currentKey);latest.current=currentKey;
  const ready=renderKey===currentKey&&status==='ready'&&!!exact;
  const previewKind=source===samples[model]?model:'custom';
  const totalTriangles=currentExact?.reduce((n,m)=>n+new DataView(m.buffer).getUint32(80,true),0)||0;
  const toastMessage=(msg)=>{setToast(msg);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),4200);};
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';localStorage.setItem('formforge-lang',lang);},[lang]);
  function stopJob(ref){const old=ref.current;if(old){ref.current=null;old.worker.terminate();clearTimeout(old.timeout);old.reject?.(new Error('cancelled'));}}
  function run(ref,list,onProgress){
    stopJob(ref);
    return new Promise((resolve,reject)=>{
      const worker=new Worker(new URL('./compile.worker.js',import.meta.url),{type:'module'});const id={worker,reject};ref.current=id;
      const finish=(fn,value)=>{if(ref.current!==id)return;ref.current=null;clearTimeout(id.timeout);worker.terminate();fn(value);};
      id.timeout=setTimeout(()=>finish(reject,new Error('Compilation timed out (180 seconds).')),180000);
      worker.onmessage=e=>{if(ref.current!==id)return;const data=e.data;if(data.type==='progress')onProgress?.(data.part);else if(data.type==='log')setLog(l=>[...l.slice(-399),data.message]);else if(data.type==='error')finish(reject,new Error(data.message));else if(data.type==='result')finish(resolve,data.meshes);};
      worker.onerror=e=>finish(reject,new Error(e.message||'Worker failed'));
      worker.postMessage({source,params,parts:list,mode,base:new URL(import.meta.env.BASE_URL,location.href).href});
    });
  }
  function render(){
    clearTimeout(timer.current);
    setStatus('loading');setErr('');setLog([]);setProgress('');
    const key=currentKey;
    run(job,renderParts,setProgress).then(meshes=>{if(key!==latest.current)return;setExact(meshes);setRenderKey(key);setStatus('ready');}).catch(e=>{if(e.message==='cancelled'||key!==latest.current)return;setStatus('error');setErr(e.message);});
  }
  useEffect(()=>{
    stopJob(job);clearTimeout(timer.current);setExact(null);setErr('');setStatus(autoRender?'waiting':'idle');
    if(autoRender)timer.current=setTimeout(render,500);
    return()=>{stopJob(job);clearTimeout(timer.current);};
  },[currentKey,autoRender]);
  useEffect(()=>()=>{stopJob(job);stopJob(exportJob);clearTimeout(toastTimer.current);},[]);
  useEffect(()=>{if(!modal)return;const fn=e=>{if(e.key==='Escape')setModal(false)};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[modal]);
  function changeModel(next){
    if(!samples[next])return;setModel(next);setSource(samples[next]);setParams(defaults(samples[next]));setColorsOverride({});setVisibility({});setCollapsed({});setReset(n=>n+1);
  }
  function applySource(next,uploadedName){
    setSource(next);setParams(defaults(next));setModel(next===keychain?'keychain':next===bin?'bin':'custom');if(uploadedName)setFile(uploadedName);
    setColorsOverride({});setVisibility({});setCollapsed({});setModal(false);setReset(n=>n+1);
  }
  async function upload(e){const f=e.target.files?.[0];e.target.value='';if(!f)return;if(!f.name.toLowerCase().endsWith('.scad')||f.size>2*1024*1024){toastMessage(t.fileInvalid);return;}try{applySource(await f.text(),f.name);}catch{toastMessage(t.fileInvalid);}}
  async function exportModel(multi){
    if(!ready||busy)return;setBusy(true);setErr('');
    const key=currentKey,base=projectName(model,file).replace(/[^\p{L}\p{N}_-]/gu,'-');
    try{
      if(multi){const zip=new JSZip();for(const m of exact){zip.file(m.part+'.stl',binarySTL(m.buffer).buffer);}zip.file('README.txt','Import all STL files together as one multi-part object. Original coordinates are preserved. Units: millimeters.\n');zip.file('colors.json',JSON.stringify(colorMap,null,2));download(await zip.generateAsync({type:'blob'}),base+'-multicolor.zip');}
      else{const unified=parts.length?await run(exportJob,['unified'],setProgress):exact;if(key!==latest.current)throw new Error('cancelled');download(binarySTL(unified[0].buffer).buffer,base+'.stl','model/stl');}
      toastMessage(t.success);
    }catch(e){if(e.message!=='cancelled'){setErr(e.message);toastMessage(t.failed);setShowLog(true);}}
    finally{setBusy(false);}
  }
  const change=(name,value)=>setParams(p=>({...p,[name]:value}));
  const currentTitle=t[model]||file,desc=t[model==='keychain'?'modelKeyDesc':model==='bin'?'modelBinDesc':'customDesc'];
  const displayStatus=status==='ready'&&!currentExact?'waiting':status;
  const statusLabel=t[displayStatus]||t.idle;
  const statusIcon=displayStatus==='loading'?<LoaderCircle className="spin" size={14}/>:displayStatus==='ready'?<CheckCircle2 size={14}/>:displayStatus==='error'?<AlertTriangle size={14}/>:<span className="status-dot"/>;
  return <div className="app-shell">
    <header className="navbar">
      <div className="brand"><div className="logo"><Box size={25} strokeWidth={2.1}/><span/></div><div><div className="brand-name">{t.brand}<span>.</span></div><div className="brand-sub">{t.studio}</div></div></div>
      <span className="nav-divider"/>
      <div className="model-picker"><Boxes size={18}/><select aria-label={t.model} value={model} onChange={e=>changeModel(e.target.value)}><option value="keychain">{t.keychain}</option><option value="bin">{t.bin}</option>{model==='custom'&&<option value="custom">{file}</option>}</select><ChevronDown size={14}/></div>
      <button className="nav-button" aria-label={t.upload} title={t.upload} onClick={()=>input.current.click()}><FileUp size={17}/><span>{t.upload}</span></button><input hidden ref={input} onChange={upload} type="file" accept=".scad"/>
      <button className="nav-button" aria-label={t.code} title={t.code} onClick={()=>{setDraft(rewriteSource(source,params));setModal(true);}}><Code2 size={18}/><span>{t.code}</span></button>
      <div className="grow"/>
      <div className={'status '+displayStatus}>{statusIcon}<span>{statusLabel}</span></div>
      <button className="language" onClick={()=>{setLang(l=>l==='en'?'ar':'en');setToast('');}}><Globe2 size={18}/><span>{t.lang}</span></button>
    </header>
    <main className="workspace">
      <section className="left-panel">
        <div className="workspace-intro"><div><div className="breadcrumb"><span>{t.workspace}</span><ChevronRight size={12}/><span>{t.project}</span></div><h1>{currentTitle}</h1><p>{desc}</p></div><div className="local-tag"><Lock size={13}/>{t.offline}</div></div>
        <div className="viewport-panel">
          <div className="viewport-header"><div className="viewport-title"><div className="icon-square"><Box size={17}/></div><div><strong>{t.viewport}</strong><small>{t.units} · {currentExact?t.exact:t.approx}</small></div></div>
            <div className="view-tools"><button aria-label={t.wire} title={t.wire} aria-pressed={wire} className={'tool '+(wire?'active':'')} onClick={()=>setWire(v=>!v)}><Grid2X2 size={17}/></button><button aria-label={t.rotate} title={t.rotate} aria-pressed={rotate} className={'tool '+(rotate?'active':'')} onClick={()=>setRotate(v=>!v)}><Rotate3D size={17}/></button><button aria-label={t.resetCamera} title={t.resetCamera} onClick={()=>setReset(n=>n+1)} className="tool"><Maximize2 size={17}/></button><span className="divider"/><select aria-label={t.viewport} value={view.type||'iso'} onChange={e=>setView({type:e.target.value})}><option value="iso">{t.iso}</option><option value="top">{t.top}</option><option value="front">{t.front}</option></select></div>
          </div>
          <div className="viewport-body">
            <Viewport model={previewKind} params={params} exact={visibleExact} colors={colorMap} wire={wire} rotate={rotate} reset={reset} view={view} onDimensions={setDims} onError={()=>setWebglFail(true)}/>
            <div className="viewport-overlay">
              <div className={'render-tag '+(status==='ready'?'ready':'')}><span className="live-dot"/>{currentExact?t.exact:t.approx}</div>
              <div className="axis-cube" aria-hidden="true"><svg viewBox="0 0 70 70"><path d="M35 9 59 23 35 37 11 23Z" fill="#495564" stroke="#748290"/><path d="M11 23 35 37 35 64 11 50Z" fill="#2b3440" stroke="#748290"/><path d="M35 37 59 23 59 50 35 64Z" fill="#3b4754" stroke="#748290"/><text x="35" y="25" fill="#fff" fontSize="10" textAnchor="middle">Z</text><text x="22" y="45" fill="#77d2a3" fontSize="10" textAnchor="middle">Y</text><text x="48" y="45" fill="#ff805c" fontSize="10" textAnchor="middle">X</text></svg></div>
            </div>
            {webglFail&&<div className="center-notice">{t.webgl}</div>}
            {!currentExact&&previewKind==='custom'&&<div className="center-notice"><Box size={34}/>{status==='loading'?t.loading:t.customHint}</div>}
            {status==='error'&&<button className="render-error" onClick={()=>setShowLog(true)}><AlertTriangle size={16}/>{t.error} · {t.details}</button>}
            <div className="viewport-hints"><span>{t.orbit}</span><span>·</span><span>{t.zoom}</span><span>·</span><span>{t.pan}</span></div>
            <div className="part-picker"><span>{t.filament}</span><div className="part-list">{renderParts.map((part,i)=><div className="part-chip" key={part}><label title={t.partColor}><input type="color" aria-label={t.partColor+' '+(t[part]||part)} value={colorMap[part]} onChange={e=>setColorsOverride(c=>({...c,[part]:e.target.value}))}/></label><span>{t[part]||t.part+' '+(i+1)}</span>{currentExact&&<button aria-label={visibility[part]===false?t.on:t.off} title={t.viewParts} onClick={()=>setVisibility(v=>({...v,[part]:v[part]===false}))}>{visibility[part]===false?<EyeOff size={13}/>:<Eye size={13}/>}</button>}</div>)}</div></div>
          </div>
          <div className="viewport-footer"><div className="measurement"><Box size={15}/><span>{t.dimensions}</span><strong dir="ltr">{dims?dims.map(x=>x.toFixed(1)).join(' × ')+' mm':'—'}</strong></div><div className="footer-end"><span>{currentExact?totalTriangles.toLocaleString(lang):'—'} {t.triangles}</span><button title={t.log} onClick={()=>setShowLog(x=>!x)}><Terminal size={16}/>{t.log}</button></div></div>
        </div>
        <div className="below-view"><span><Lock size={13}/>{t.private}</span><span>{t.fitNote}</span></div>
      </section>
      <aside className="sidebar">
        <div className="side-head"><div className="side-title"><div className="icon-square accent"><SlidersHorizontal size={18}/></div><div><h2>{t.parameters}</h2><span>{parsed.filter(p=>!p.hidden).length} {t.count}</span></div></div><button className="tool reset" title={t.resetParams} aria-label={t.resetParams} onClick={()=>{setParams(defaults(source));setColorsOverride({});}}><RotateCcw size={17}/></button></div>
        <div className="param-scroll">
          <div className="render-settings"><div><span className="setting-label">{t.auto}</span><button className={'switch '+(autoRender?'checked':'')} role="switch" aria-label={t.auto} aria-checked={autoRender} onClick={()=>setAutoRender(x=>!x)}><span/></button></div><div><label htmlFor="shaping">{t.arabicMode}</label><select id="shaping" value={mode} onChange={e=>setMode(e.target.value)}><option value="auto">{t.modeAuto}</option><option value="native">{t.modeNative}</option><option value="visual">{t.modeVisual}</option></select></div></div>
          {Object.entries(sections).map(([sec,ps])=><section className="parameter-group" key={sec}>
            <button className="group-head" aria-expanded={!collapsed[sec]} onClick={()=>setCollapsed(c=>({...c,[sec]:!c[sec]}))}><span className="section-icon">{sec==='Text'?<Type size={15}/>:sec==='Colors'?<Layers3 size={15}/>:sec==='Dimensions'?<Box size={15}/>:<Settings2 size={15}/>}</span><strong>{t['section'+sec]||sec}</strong><small>{ps.length}</small>{collapsed[sec]?<ChevronRight size={15}/>:<ChevronDown size={15}/>}</button>
            {!collapsed[sec]&&<div className="group-content">{ps.map(p=><div className={'param '+(p.type==='range'?'range-param':'')} key={p.name}><div className="param-label"><label>{t[p.name]||titleCase(p.name)}</label>{model==='custom'&&p.note&&<small title={p.note}>{p.note}</small>}</div><Control p={p} value={params[p.name]??p.value} change={v=>{change(p.name,v);if(p.type==='color')setColorsOverride({});}} t={t}/></div>)}</div>}
          </section>)}
          {!Object.keys(sections).length&&<p className="notice">{t.noParams}</p>}
          {Object.values(params).some(hasArabic)&&params.font_name==='Liberation Sans'&&<p className="notice">{t.fontFallback}</p>}
          {mode==='visual'&&<p className="notice">{t.fontHint}</p>}
          <div className="render-box"><button className="render-btn" onClick={status==='loading'?()=>{stopJob(job);setStatus('idle');}:render}>{status==='loading'?<Square size={13}/>:<Sparkles size={16}/>} {status==='loading'?t.cancel:t.render}</button>{status==='loading'&&<span className="compiling"><LoaderCircle size={13} className="spin"/> {t.progress} {progress}</span>}</div>
        </div>
        <div className="export-panel">
          <div className="export-heading"><span><Download size={18}/><strong>{t.print}</strong></span><div className={'export-tag '+(ready?'ready':'')}>{ready?<CheckCircle2 size={13}/>:<span className="status-dot"/>}{ready?t.readyExport:t.renderFirst}</div></div>
          <button className="export-button primary" disabled={!ready||busy} onClick={()=>exportModel(false)}><div className="export-icon"><Download size={20}/></div><div><strong>{t.single}</strong><small>{t.singleSub}</small></div>{busy?<LoaderCircle className="spin" size={17}/>:<ChevronRight size={17}/>}</button>
          <button className="export-button secondary" disabled={!ready||busy||exact?.length<2} onClick={()=>exportModel(true)} title={parts.length<2?t.noExportPart:t.multi}><div className="export-icon"><Layers3 size={20}/></div><div><strong>{t.multi}</strong><small>{t.multiSub}</small></div><ChevronRight size={17}/></button>
          <p className="export-note"><PackageOpen size={15}/><span>{t.compatHint}</span></p>
        </div>
      </aside>
    </main>
    {toast&&<div className="toast" role="status">{toast}</div>}
    {showLog&&<div className="modal-backdrop" onClick={()=>setShowLog(false)}><section className="log-modal" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><header><h2><Terminal size={20}/>{t.log}</h2><button className="tool" title={t.close} onClick={()=>setShowLog(false)}><X size={18}/></button></header><pre dir="ltr">{[err,...log].filter(Boolean).join('\n')||t.logsEmpty}</pre><footer><button className="nav-button" onClick={()=>setLog([])}>{t.clear}</button><button className="render-btn" onClick={()=>setShowLog(false)}>{t.close}</button></footer></section></div>}
    {modal&&<div className="modal-backdrop" onClick={()=>setModal(false)}><section className="source-modal" role="dialog" aria-modal="true" aria-label={t.scadEditor} onClick={e=>e.stopPropagation()}><header><h2><Braces size={20}/>{t.scadEditor}</h2><button className="tool" aria-label={t.close} onClick={()=>setModal(false)}><X size={18}/></button></header><p>{t.sourceHint}</p><textarea aria-label={t.scadEditor} spellCheck={false} dir="ltr" value={draft} onChange={e=>setDraft(e.target.value)}/><footer><button className="nav-button" onClick={()=>download(draft,projectName(model,file)+'.scad','text/plain;charset=utf-8')}><Download size={16}/>{t.downloadScad}</button><div className="grow"/><button className="nav-button" onClick={()=>setModal(false)}>{t.discard}</button><button className="render-btn" onClick={()=>{applySource(draft);setAutoRender(true);}}>{t.apply}</button></footer></section></div>}
  </div>;
}
