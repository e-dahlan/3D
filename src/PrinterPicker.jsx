import React,{useEffect,useId,useRef,useState} from 'react';
import {ChevronDown,Search,Check,X,Printer} from 'lucide-react';
import {printerGroups,printers,filterPrinters} from './lib/printers.js';

export default function PrinterPicker({value,onChange,lang='en',disabled=false,label}){
 const ar=lang==='ar',tr=(a,b)=>ar?a:b,id=useId(),root=useRef(null),search=useRef(null),trigger=useRef(null);
 const selected=printers.find(p=>p.id===value),[open,setOpen]=useState(false),[brand,setBrand]=useState(''),[query,setQuery]=useState('');
 const close=()=>setOpen(false);
 useEffect(()=>{if(!open)return;search.current?.focus();const outside=e=>{if(!root.current?.contains(e.target))setOpen(false);};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[open]);
 useEffect(()=>{if(disabled)setOpen(false);},[disabled]);
 const choose=id=>{onChange(id);close();trigger.current?.focus();};
 const results=filterPrinters(brand,query),current=value==='custom'?tr('طابعة مخصصة','Custom printer'):selected?selected.brand+' · '+selected.name:tr('اختر طابعتك','Choose printer');
 return <div ref={root} className="printer-picker" onKeyDown={e=>{if(e.key==='Escape'&&open){e.preventDefault();close();trigger.current?.focus();}}}>
  <button ref={trigger} type="button" className="printer-picker-trigger" disabled={disabled} aria-label={(label||tr('الطابعة','Printer'))+': '+current} aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>{if(open)close();else{setBrand('');setQuery('');setOpen(true);}}}><span dir={value==='custom'?undefined:'ltr'}>{current}</span><ChevronDown size={15}/></button>
  {open&&<div id={id} className="printer-picker-menu" role="region" aria-label={tr('اختيار الطابعة','Choose printer')}>
   <div className="printer-picker-search"><Search size={16}/><input ref={search} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr('ابحث باسم الطابعة…','Search printer name…')} aria-label={tr('بحث عن طابعة','Search printers')}/>{query&&<button type="button" onClick={()=>{setQuery('');search.current?.focus();}} aria-label={tr('مسح البحث','Clear search')}><X size={14}/></button>}</div>
   <label className="printer-picker-brand">{tr('الشركة المصنعة','Brand')}<select value={brand} onChange={e=>setBrand(e.target.value)} aria-label={tr('الشركة المصنعة','Printer brand')}><option value="">{tr('جميع الشركات','All brands')}</option>{printerGroups.map(g=><option key={g.brand} value={g.brand}>{g.brand}</option>)}</select></label>
   <div className="printer-picker-count">{tr('الأحدث أولًا داخل كل شركة','Newer generations first within each brand')} · {results.length}</div>
   <div className="printer-picker-results">
    {printerGroups.map(g=>{const models=results.filter(p=>p.brand===g.brand);return models.length?<div key={g.brand} className="printer-picker-group"><strong>{g.brand}</strong>{models.map(p=><button type="button" key={p.id} className={'printer-picker-option '+(value===p.id?'selected':'')} aria-pressed={value===p.id} onClick={()=>choose(p.id)}><span><b dir="ltr">{p.name}</b><small dir="ltr">{p.size.join(' × ')} mm</small></span>{value===p.id&&<Check size={16}/>}</button>)}</div>:null;})}
    {!results.length&&<p className="printer-picker-empty">{tr('لا توجد طابعات مطابقة. جرّب اسمًا آخر أو مقاسًا مخصصًا.','No matching printers. Try another name or a custom size.')}</p>}
   </div>
   <button type="button" className={'printer-picker-custom '+(value==='custom'?'selected':'')} onClick={()=>choose('custom')}><Printer size={16}/>{tr('طابعة مخصصة (إدخال المقاسات)','Custom printer (enter dimensions)')}{value==='custom'&&<Check size={16}/>}</button>
  </div>}
 </div>;
}
