import React,{useMemo,useState} from 'react';
import {Box,Search,ArrowUpRight,SlidersHorizontal,Printer,Layers3,Lock,Grid2X2,ChevronRight,PackageOpen} from 'lucide-react';
import {catalog,modelGroups} from './models/catalog.js';
export default function Gallery({lang,t,onOpen}){
  const [query,setQuery]=useState(''),[type,setType]=useState('all'),[category,setCategory]=useState('all');
  const cards=useMemo(()=>catalog.filter(m=>(type==='all'||m.type===type)&&(category==='all'||m.group===category)&&[m.en,m.ar,m.descEn,m.descAr,m.id].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[type,category,query]);
  const featured=catalog.find(m=>m.id==='monogram');
  const url=path=>new URL(import.meta.env.BASE_URL+path,location.href).href;
  return <main className="gallery-page">
    <div className="gallery-wrap">
      <section className="gallery-hero">
        <div className="hero-copy"><div className="eyebrow"><span className="live-dot"/>{t.designPrint}</div><h1>{t.heroTitle}<span> {t.heroAccent}</span></h1><p>{t.heroDesc}</p><div className="hero-stats"><div><strong>{catalog.length}</strong><span>{t.designs}</span></div><div><strong>100%</strong><span>{t.localProcessing}</span></div><div><strong>STL</strong><span>{t.printReady}</span></div></div><button className="hero-button" onClick={()=>document.getElementById('catalog').scrollIntoView({behavior:'smooth'})}>{t.browseModels}<ChevronRight size={18}/></button></div>
        <button className="hero-feature" onClick={()=>onOpen(featured.id)}><img src={url(featured.thumbnail)} alt={featured[lang]} onError={e=>{e.currentTarget.hidden=true}}/><div className="hero-feature-label"><div><span>{t.featured}</span><strong>{featured[lang]}</strong></div><ArrowUpRight size={22}/></div></button>
      </section>
      <section id="catalog" className="catalog-section">
        <div className="catalog-title"><div><div className="eyebrow">{t.collection}</div><h2>{t.model}</h2><p>{t.galleryHint}</p></div><div className="gallery-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.searchModels} aria-label={t.searchModels}/></div></div>
        <div className="gallery-filters"><div className="filter-tabs">{[['all',t.allModels],['parametric',t.customizable],['ready',t.readyModels]].map(([v,label])=><button key={v} type="button" className={type===v?'selected':''} onClick={()=>setType(v)}>{label}</button>)}</div><select aria-label={t.category} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t.allCategories}</option>{modelGroups.map(g=><option key={g.id} value={g.id}>{g[lang]}</option>)}</select><span>{cards.length} {t.designs}</span></div>
        <div className="model-grid">{cards.map(m=><button type="button" className="model-card" key={m.id} onClick={()=>onOpen(m.id)}><div className="model-art"><Box size={52} className="fallback-art"/>{m.thumbnail&&<img loading="lazy" src={url(m.thumbnail)} alt={m[lang]} onError={e=>{e.currentTarget.hidden=true}}/>}<div className="model-type">{m.type==='ready'?<PackageOpen size={13}/>:<SlidersHorizontal size={13}/>} {m.type==='ready'?t.readyModels:t.customizable}</div><ArrowUpRight className="card-arrow" size={21}/></div><div className="card-copy"><span>{modelGroups.find(g=>g.id===m.group)?.[lang]||t.other}</span><h3>{m[lang]}</h3><p>{m[lang==='ar'?'descAr':'descEn']}</p><div className="card-action"><span>{m.type==='ready'?t.viewModel:t.customize}</span><ChevronRight size={17}/></div></div></button>)}</div>
        {!cards.length&&<div className="gallery-empty"><Box size={34}/><strong>{type==='ready'&&!query?t.noReadyModels:t.noResults}</strong><button className="nav-button" onClick={()=>{setType('all');setCategory('all');setQuery('')}}>{t.allModels}</button></div>}
      </section>
      <footer className="gallery-footer"><span><Lock size={15}/>{t.private}</span><span><Printer size={15}/>{t.printerSupport}</span><span>DAHLAN 3D · dahlan.dev</span></footer>
    </div>
  </main>;
}
