import React,{useState} from 'react';
import {ArrowUpRight,Type,SlidersHorizontal,CheckCircle2,Boxes} from 'lucide-react';
import {nameStyles,namePreset} from './models/name-studio.js';
import {arabicFamilies,englishFamilies} from './lib/font-options.js';
import {catalog} from './models/catalog.js';
export default function NameStudio({lang,t,onOpen}){
 const [name,setName]=useState('دحلان'),[initial,setInitial]=useState('D'),[font,setFont]=useState('Cairo'),[base,setBase]=useState('#26364A'),[text,setText]=useState('#F5C878'),[style,setStyle]=useState('keychain');
 const launch=id=>{if(name.trim())onOpen(id,namePreset(id,name.trim(),font,initial,base,text));};
 return <main className="gallery-page"><div className="gallery-wrap">
  <div className="name-studio-hero"><div className="name-studio-intro"><div className="eyebrow"><Type size={17}/> {t.nameStudio}</div><h1>{t.nameStudioTitle}</h1><p>{t.nameStudioHint}</p><div className="name-form">
   <label>{t.enterName}<input dir="auto" maxLength={100} value={name} onChange={e=>setName(e.target.value)} /></label>
   <label>{t.initial_letter}<input dir="ltr" maxLength={1} value={initial} onChange={e=>setInitial(e.target.value.toUpperCase().replace(/[^A-Z]/g,''))}/></label>
   <label>{t.font_name||t.nameFont}<select value={font} onChange={e=>setFont(e.target.value)}>{[...new Set([...arabicFamilies,...englishFamilies])].map(f=><option key={f}>{f}</option>)}</select></label>
   <label>{t.base_color}<input type="color" value={base} onChange={e=>setBase(e.target.value)}/></label><label>{t.text_color}<input type="color" value={text} onChange={e=>setText(e.target.value)}/></label>
  </div><button className="hero-button" onClick={()=>launch(style)} disabled={!name.trim()}>{t.customize}<ArrowUpRight size={18}/></button></div>
  <div className="name-studio-preview" style={{background:base,color:text}}><span className="name-preview-initial" style={{color:text+'30'}}>{initial||'D'}</span><strong dir="auto" style={{fontFamily:font+', Cairo, sans-serif'}}>{name||'—'}</strong><small>{t.namePreviewNote}</small></div></div>
  <div className="catalog-title"><div><h2>{t.chooseNameStyle}</h2><p>{t.nameStyleHint}</p></div><span className="eyebrow">{nameStyles.length} {t.designs}</span></div>
  <div className="name-style-grid">{nameStyles.map(s=>{const m=catalog.find(m=>m.id===s.id);return <article key={s.id} className={'name-style-card '+(style===s.id?'selected':'')}><button type="button" className="name-style-select" onClick={()=>setStyle(s.id)} aria-pressed={style===s.id}><img src={new URL(import.meta.env.BASE_URL+m.thumbnail,location.href).href} alt={m[lang]} loading="lazy"/>{style===s.id&&<CheckCircle2 size={23}/>}</button><div><strong>{s[lang]}</strong><button disabled={!name.trim()} className="nav-button" onClick={()=>launch(s.id)}>{t.customize}<ArrowUpRight size={15}/></button></div></article>})}</div>
 </div></main>;
}
