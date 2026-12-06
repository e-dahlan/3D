import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Box,Search,ArrowUpRight,SlidersHorizontal,Printer,Lock,ChevronRight,ChevronLeft,PackageOpen,Expand,Images,X} from 'lucide-react';
import {catalog,modelGroups} from './models/catalog.js';
const url=path=>new URL(import.meta.env.BASE_URL+path,location.href).href;
const photosOf=m=>m.photos?.length?m.photos:m.thumbnail?[m.thumbnail]:[];
const angleName=(i,t,m)=>t[m?.photoKinds?.[i]]||[t.anglePerspective,t.angleFront,t.angleAlternate][i]||t.photo+' '+(i+1);
const titleOf=(m,lang)=>m[lang];
function Photo({path,alt,lazy=true,className=''}){return path?<img className={className} loading={lazy?'lazy':'eager'} decoding="async" src={url(path)} alt={alt} onError={e=>{e.currentTarget.hidden=true}}/>:<Box size={52} className="fallback-art"/>}
function AngleStrip({model,angle,setAngle,t,lang,large=false}){
 const photos=photosOf(model);
 if(photos.length<2)return null;
 return <div className={'angle-strip '+(large?'angle-large':'')} aria-label={t.photoAngles}>
  {photos.map((path,i)=><button key={path} type="button" className={'angle-thumb '+(angle===i?'active':'')} onClick={()=>setAngle(i)} aria-label={titleOf(model,lang)+' · '+angleName(i,t,model)} aria-pressed={angle===i} title={angleName(i,t,model)}><Photo path={path} alt=""/>{large&&<span>{angleName(i,t,model)}</span>}</button>)}
 </div>;
}
function ModelCard({model:m,lang,t,onOpen,onPreview}){
 const [angle,setAngle]=useState(0),photos=photosOf(m);
 return <article className="model-card">
   <div className="model-art">
     <button type="button" className="photo-open" onClick={()=>photos.length?onPreview(m,angle):onOpen(m.id)} aria-label={t.previewPhotos+' · '+m[lang]}>
       <Photo key={photos[angle]} path={photos[angle]} alt={m[lang]+' · '+angleName(angle,t,m)}/>
     </button>
     <span className="model-type">{m.type==='ready'?<PackageOpen size={13}/>:<SlidersHorizontal size={13}/>} {m.type==='ready'?t.readyModels:t.customizable}</span>
     {photos.length>0&&<button className="photo-expand" onClick={()=>onPreview(m,angle)} title={t.previewPhotos} aria-label={t.previewPhotos+' · '+m[lang]}><Expand size={16}/></button>}
     {photos.length>1&&<span className="photo-index" dir="ltr"><Images size={13}/>{angle+1}/{photos.length}</span>}
   </div>
   <div className="card-content">
     <AngleStrip model={m} angle={angle} setAngle={setAngle} t={t} lang={lang}/>
     <div className="card-copy"><div className="card-category">{modelGroups.find(g=>g.id===m.group)?.[lang]||t.other}{m.original&&<span className="original-badge">{t.originalBadge}</span>}{m.isNew&&<span className="new-badge">{t.newModel}</span>}</div><button type="button" className="card-title" onClick={()=>onOpen(m.id)}><h3>{m[lang]}</h3></button><p>{m[lang==='ar'?'descAr':'descEn']}</p><button type="button" className="card-action" onClick={()=>onOpen(m.id)}><span>{m.type==='ready'?t.viewModel:t.customize}</span><ChevronRight size={17}/></button></div>
   </div>
 </article>;
}
function PhotoDialog({preview,onClose,onAngle,onOpen,t,lang}){
 const ref=useRef(null),m=preview.model,photos=photosOf(m),angle=preview.angle;
 const move=n=>onAngle((angle+n+photos.length)%photos.length);
 useEffect(()=>{const dialog=ref.current;dialog.showModal();const prior=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{dialog.close();document.body.style.overflow=prior}},[]);
 return <dialog className="photo-dialog" ref={ref} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}} onKeyDown={e=>{if(photos.length<2)return;if(e.key==='ArrowRight'){e.preventDefault();move(lang==='ar'?-1:1)}else if(e.key==='ArrowLeft'){e.preventDefault();move(lang==='ar'?1:-1)}}} aria-labelledby="photo-title">
    <div className="photo-dialog-inner">
      <div className="photo-dialog-head"><div><div className="eyebrow">{t.modelPreview}</div><h2 id="photo-title">{m[lang]}</h2></div><button className="photo-close" onClick={onClose} aria-label={t.closePhotos} autoFocus><X size={23}/></button></div>
      <div className="photo-stage"><Photo key={photos[angle]} path={photos[angle]} alt={m[lang]+' · '+angleName(angle,t,m)} lazy={false}/>
        {photos.length>1&&<><button className="photo-arrow previous" onClick={()=>move(-1)} title={t.previousPhoto} aria-label={t.previousPhoto}><ChevronLeft size={24}/></button><button className="photo-arrow next" onClick={()=>move(1)} title={t.nextPhoto} aria-label={t.nextPhoto}><ChevronRight size={24}/></button><span className="photo-stage-caption">{angleName(angle,t,m)} <span dir="ltr">{angle+1}/{photos.length}</span></span></>}
      </div>
      <div className="photo-dialog-footer"><AngleStrip model={m} angle={angle} setAngle={onAngle} t={t} lang={lang} large/><button className="hero-button" onClick={()=>{onClose();onOpen(m.id)}}>{m.type==='ready'?t.viewModel:t.customize}<ArrowUpRight size={18}/></button></div>
      <p className="photo-note">{t.modelRenderNote}</p>
    </div>
 </dialog>;
}
export default function Gallery({lang,t,onOpen,onNames}){
  const [query,setQuery]=useState(''),[type,setType]=useState('all'),[category,setCategory]=useState('all'),[preview,setPreview]=useState(null);
  const cards=useMemo(()=>catalog.filter(m=>(type==='all'||(type==='original'?m.original:m.type===type))&&(category==='all'||m.group===category)&&[m.en,m.ar,m.descEn,m.descAr,m.id].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[type,category,query]);
  const featured=catalog.find(m=>m.id==='basket'),showPreview=(model,angle=0)=>setPreview({model,angle});
  return <main className="gallery-page">
    <div className="gallery-wrap">
      <section className="gallery-hero">
        <div className="hero-copy"><div className="eyebrow"><span className="live-dot"/>{t.designPrint}</div><h1>{t.heroTitle}<span> {t.heroAccent}</span></h1><p>{t.heroDesc}</p><div className="hero-stats"><div><strong>{catalog.length}</strong><span>{t.designs}</span></div><div><strong>100%</strong><span>{t.localProcessing}</span></div><div><strong>STL</strong><span>{t.printReady}</span></div></div><button className="hero-button" onClick={()=>document.getElementById('catalog').scrollIntoView({behavior:'smooth'})}>{t.browseModels}<ChevronRight size={18}/></button><button className="nav-button names-hero" onClick={onNames}>{t.nameStudio}<ArrowUpRight size={17}/></button></div>
        <button className="hero-feature" onClick={()=>showPreview(featured)} aria-label={t.previewPhotos+' · '+featured[lang]}><Photo path={featured.thumbnail} alt={featured[lang]} lazy={false}/><div className="hero-feature-label"><div><span>{t.featured}</span><strong>{featured[lang]}</strong></div><Expand size={21}/></div></button>
      </section>
      <section id="catalog" className="catalog-section">
        <div className="catalog-title"><div><div className="eyebrow">{t.collection}</div><h2>{t.model}</h2><p>{t.galleryHint}</p></div><div className="gallery-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.searchModels} aria-label={t.searchModels}/></div></div>
        <div className="gallery-filters"><div className="filter-tabs">{[['all',t.allModels],['parametric',t.customizable],['ready',t.readyModels],['original',t.originals]].map(([v,label])=><button key={v} type="button" className={type===v?'selected':''} onClick={()=>setType(v)}>{label}</button>)}</div><select aria-label={t.category} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t.allCategories}</option>{modelGroups.map(g=><option key={g.id} value={g.id}>{g[lang]}</option>)}</select><span>{cards.length} {t.designs}</span></div>
        <div className="model-grid">{cards.map(m=><ModelCard key={m.id} model={m} lang={lang} t={t} onOpen={onOpen} onPreview={showPreview}/>)}</div>
        {!cards.length&&<div className="gallery-empty"><Box size={34}/><strong>{type==='ready'&&!query?t.noReadyModels:t.noResults}</strong><button className="nav-button" onClick={()=>{setType('all');setCategory('all');setQuery('')}}>{t.allModels}</button></div>}
      </section>
      <footer className="gallery-footer"><span><Lock size={15}/>{t.private}</span><span><Printer size={15}/>{t.printerSupport}</span><span>DAHLAN 3D · dahlan.dev</span></footer>
    </div>
    {preview&&<PhotoDialog preview={preview} onClose={()=>setPreview(null)} onAngle={angle=>setPreview(p=>({...p,angle}))} onOpen={onOpen} t={t} lang={lang}/>}
  </main>;
}
