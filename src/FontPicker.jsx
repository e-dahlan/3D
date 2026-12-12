import React,{useEffect,useRef,useState} from 'react';
import {ChevronDown,Search,Check} from 'lucide-react';
import {fontPreview,fontSample} from './lib/font-preview.js';
const fontLoads=new Map();
function Sample({info,value,params,param}){
 const [loaded,setLoaded]=useState(false);useEffect(()=>{let live=true;setLoaded(false);if(!info||typeof FontFace==='undefined')return;let promise=fontLoads.get(info.file);if(!promise){const url=new URL(import.meta.env.BASE_URL+'fonts/'+info.file+'.ttf',location.href).href;const face=new FontFace('MM-'+info.file,'url("'+url+'")');promise=face.load().then(f=>{document.fonts.add(f);return true;}).catch(()=>false);fontLoads.set(info.file,promise);}promise.then(ok=>{if(live)setLoaded(ok)});return()=>{live=false};},[info?.file]);
 const sample=fontSample(param,params,!!info?.arabic);return <span className="font-sample" dir="auto" style={{fontFamily:loaded&&info?'"MM-'+info.file+'", sans-serif':undefined}}>{sample}</span>;
}
export default function FontPicker({label,param,value,onChange,lang,params}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),root=useRef(null);const ar=lang==='ar',info=fontPreview(value);
 useEffect(()=>{if(!open)return;const close=e=>{if(!root.current?.contains(e.target))setOpen(false)};const key=e=>{if(e.key==='Escape')setOpen(false)};document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key)};},[open]);
 const options=param.options.filter(o=>String(o.value).toLowerCase().includes(query.trim().toLowerCase()));
 const row=(v,meta)=><><span className="font-family"><strong>{meta?.family||String(v)}</strong>{meta?.style&&<small>{meta.style}</small>}<span className="font-language">{meta?.arabic?'AR':'EN'}</span></span><Sample info={meta} value={v} params={params} param={param.name}/></>;
 return <div className="font-picker" ref={root}><button type="button" className="font-picker-current" aria-label={label} aria-expanded={open} onClick={()=>{setOpen(v=>!v);setQuery('')}}>{row(value,info)}<ChevronDown size={15}/></button>{open&&<div className="font-picker-menu"><label className="font-picker-search"><Search size={14}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder={ar?'بحث عن خط':'Find a font'} aria-label={ar?'بحث عن خط':'Find a font'}/></label><div className="font-picker-results">{options.map(o=><button type="button" key={String(o.value)} className={'font-option '+(String(o.value)===String(value)?'selected':'')} onClick={()=>{onChange(o.value);setOpen(false)}}>{row(o.value,fontPreview(o.value))}{String(o.value)===String(value)&&<Check size={14}/>}</button>)}{!options.length&&<small>{ar?'لا توجد نتائج':'No fonts found'}</small>}</div></div>}</div>;
}
