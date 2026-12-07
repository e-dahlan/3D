import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Box,Search,ArrowUpRight,Printer,Lock,ChevronRight,ChevronLeft,Expand,Images,X,Heart,Clock,LayoutGrid,Sparkles,ArrowDown,CheckCircle2} from 'lucide-react';
import {catalog} from './models/catalog.js';
import {buildLibrary,librarySections,featuredIds,filterLibrary,libraryId,variantLabel} from './models/library.js';
import {stylesFor} from './models/visual-styles.js';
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
const library=buildLibrary(catalog);
const catalogModel=id=>catalog.find(m=>m.id===id);
const countText=(t,n)=>t.libraryCount.replace('{count}',String(n));
export function readList(key){try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return []}}
const getBrowse=()=>{try{const v=JSON.parse(sessionStorage.getItem('dahlan-library-view'));return v&&typeof v==='object'?v:{}}catch{return {}}};
function variantsOf(entry,lang){
 if(entry.variants.length>1)return entry.variants.map(m=>({key:m.id,id:m.id,photo:m.thumbnail,label:variantLabel(m.id,lang,catalog),model:m}));
 const m=entry.variants[0],styles=stylesFor(m.id);
 return styles.map(p=>({key:p.key,id:m.id,params:p.params,photo:p.photo,label:p[lang],model:{...m,photos:p.photo===m.thumbnail&&['lab_sweep','lab_crazy'].includes(m.id)?photosOf(m):p.photo===m.thumbnail&&m.id!=='qatar_plate'?[p.photo,...photosOf(m).slice(1,2)]:[p.photo],photoKinds:p.photo===m.thumbnail&&['lab_sweep','lab_crazy'].includes(m.id)?m.photoKinds:['libraryStyle','angleFront']}}));
}
function ModelCard({entry,lang,t,onOpen,onPreview,favorite,onFavorite}){
 const variants=variantsOf(entry,lang),initial=variants.find(v=>v.id===entry.openId)||variants[0];
 const [choice,setChoice]=useState(null),[angle,setAngle]=useState(0);
 const active=variants.find(v=>v.key===choice)||initial;
 const model=active?.model||catalogModel(entry.openId)||entry;
 const photos=photosOf(model),photo=active?.photo||photos[angle]||model.thumbnail;
 const open=()=>onOpen(active?.id||entry.openId||entry.id,active?.params);
 const preview=()=>onPreview(model,active?.photo?Math.max(0,photos.indexOf(active.photo)):angle,active?.params);
 return <article className="model-card library-card">
   <div className="model-art">{entry.experimental&&<span className="lab-card-tag">DAHLAN LAB</span>}
     <button type="button" className="photo-open" onClick={open} aria-label={t.customize+' · '+entry[lang]}>
       <Photo key={photo} path={photo} alt={entry[lang]+(active?' · '+active.label:'')}/>
     </button>
     <button type="button" className={'card-favorite '+(favorite?'selected':'')} aria-pressed={favorite} title={favorite?t.libraryUnfavorite:t.libraryFavorite} aria-label={(favorite?t.libraryUnfavorite:t.libraryFavorite)+' · '+entry[lang]} onClick={()=>onFavorite(entry.id)}><Heart size={18} fill={favorite?'currentColor':'none'}/></button>
     <button type="button" className="photo-expand" onClick={preview} title={t.previewPhotos} aria-label={t.previewPhotos+' · '+entry[lang]}><Expand size={15}/></button>
     {variants.length>1&&<span className="shape-count"><Images size={13}/>{entry.id==='bookmark'?t.librarySeveralStyles:t.libraryVariants.replace('{count}',String(variants.length))}</span>}
   </div>
   <div className="card-content">
     {variants.length>1?<div className="library-variants" aria-label={t.libraryChooseStyle}>
       {variants.map(v=><button key={v.key} className={'library-variant '+(active?.key===v.key?'selected':'')} type="button" onClick={()=>{setChoice(v.key);setAngle(0)}} aria-pressed={active?.key===v.key} aria-label={v.label} title={v.label}><Photo path={v.photo} alt=""/><span>{v.label}</span></button>)}
     </div>:null}
     <div className="card-copy"><button type="button" className="card-title" onClick={open}><h3>{entry[lang]}</h3></button><p>{entry[lang==='ar'?'descAr':'descEn']}</p><button type="button" className="card-action" onClick={open}><span>{entry.type==='ready'?t.viewModel:t.customize}</span><ChevronRight size={17}/></button></div>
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
      <div className="photo-dialog-footer"><AngleStrip model={m} angle={angle} setAngle={onAngle} t={t} lang={lang} large/><button className="hero-button" onClick={()=>{onClose();onOpen(m.id,preview.params)}}>{m.type==='ready'?t.viewModel:t.customize}<ArrowUpRight size={18}/></button></div>
      <p className="photo-note">{t.modelRenderNote}</p>
    </div>
 </dialog>;
}
export default function Gallery({lang,t,onOpen,onNames}){
  const [initial]=useState(getBrowse),[query,setQuery]=useState(initial.query||''),[section,setSection]=useState(initial.section||'all'),[scope,setScope]=useState(initial.scope||'featured'),[limit,setLimit]=useState(12),[preview,setPreview]=useState(null);
  const [favorites,setFavorites]=useState(()=>readList('dahlan-favorites')),[recent]=useState(()=>readList('dahlan-recent-models'));
  const resultsRef=useRef(null),queryRef=useRef(null);
  const searching=!!query.trim();
  const visibleScope=searching?'search':scope;
  const sectionList=[...librarySections,...(library.some(e=>e.section==='other')?[{id:'other',ar:t.libraryOther,en:t.libraryOther,descAr:'',descEn:'',cover:library.find(e=>e.section==='other').id}]:[])];
  const categories=sectionList.filter(s=>library.some(e=>e.section===s.id));
  const cards=useMemo(()=>{
   let found=filterLibrary(library,query,section);
   if(searching)return found;
   if(scope==='featured'&&section==='all')return featuredIds.map(id=>found.find(e=>e.id===id)).filter(Boolean);
   if(scope==='favorites')return found.filter(e=>favorites.includes(e.id));
   if(scope==='recent'){const familyIds=[...new Set(recent.map(libraryId))];return familyIds.map(id=>found.find(e=>e.id===id)).filter(Boolean).map(e=>({...e,openId:recent.find(id=>libraryId(id)===e.id)||e.id}));}
   if(scope==='new')return found.filter(e=>e.isNew);
   return found;
  },[query,section,scope,favorites,recent,searching]);
  useEffect(()=>{setLimit(12);try{sessionStorage.setItem('dahlan-library-view',JSON.stringify({query,section,scope}))}catch{}},[query,section,scope]);
  const jump=()=>resultsRef.current?.scrollIntoView({behavior:'smooth',block:'start'});
  const selectSection=id=>{setSection(id);setScope('all');setQuery('');jump()};
  const selectScope=id=>{setScope(id);setQuery('');setSection('all');jump()};
  const toggleFavorite=id=>setFavorites(old=>{const next=old.includes(id)?old.filter(x=>x!==id):[...old,id];try{localStorage.setItem('dahlan-favorites',JSON.stringify(next))}catch{}return next;});
  const currentSection=categories.find(s=>s.id===section);
  const heading=searching?t.librarySearchResults:scope==='favorites'?t.libraryFavorites:scope==='recent'?t.libraryRecent:scope==='new'?t.libraryNew:currentSection?.[lang]||(scope==='featured'?t.libraryFeatured:t.libraryAll);
  const showPreview=(model,angle=0,params)=>setPreview({model,angle,params});
  return <main className="gallery-page library-page">
    <div className="gallery-wrap">
      <section className="library-hero">
        <div className="library-welcome"><div className="eyebrow"><span className="live-dot"/>DAHLAN 3D STUDIO</div><h1>{t.libraryHeadline} <span>{t.libraryHeadlineAccent}</span></h1><p>{t.libraryIntro}</p>
          <div className="library-benefits"><span><Lock size={14}/>{t.libraryPrivacy}</span><span><Printer size={14}/>{t.libraryFormat}</span></div>
        </div>
        <div className="library-hero-actions">
          <div className="gallery-search library-search"><Search size={22}/><input ref={queryRef} value={query} onChange={e=>{setQuery(e.target.value);setSection('all')}} onKeyDown={e=>{if(e.key==='Enter')jump()}} placeholder={t.librarySearch} aria-label={t.librarySearch}/>{query&&<button type="button" onClick={()=>{setQuery('');queryRef.current?.focus()}} title={t.libraryClearSearch} aria-label={t.libraryClearSearch}><X size={18}/></button>}</div>
          <button className="library-name-cta" onClick={onNames}><span><Sparkles size={19}/><strong>{t.libraryQuickStart}</strong></span><ArrowUpRight size={19}/></button>
        </div>
      </section>
      <section className="library-categories" aria-labelledby="browse-title">
        <div className="library-section-heading"><div><h2 id="browse-title">{t.libraryBrowse}</h2><p>{t.librarySectionHint}</p></div><button className="text-action" onClick={()=>selectScope('all')}>{t.libraryShowAll}<ChevronRight size={16}/></button></div>
        <div className="library-category-grid">
          {categories.map(s=><button key={s.id} className={'library-category '+(s.id==='lab'?'library-lab-category ':'')+(section===s.id?'selected':'')} type="button" aria-pressed={section===s.id} onClick={()=>selectSection(s.id)}><div className="category-photo"><Photo path={catalogModel(s.cover)?.thumbnail} alt=""/></div><div className="category-copy"><strong>{s[lang]}</strong><small>{countText(t,library.filter(e=>e.section===s.id).length)}</small></div><ChevronRight size={16}/></button>)}
          <button className={'library-category library-category-all '+(section==='all'&&scope==='all'&&!searching?'selected':'')} type="button" onClick={()=>selectScope('all')}><div className="category-photo category-icon"><LayoutGrid size={29}/></div><div className="category-copy"><strong>{t.libraryAll}</strong><small>{countText(t,library.length)}</small></div><ChevronRight size={16}/></button>
        </div>
      </section>
      <section ref={resultsRef} id="catalog" className="catalog-section library-results">
        <div className="library-filter-bar" role="group" aria-label={t.model}>
          {[['featured',t.libraryFeatured,Sparkles],['all',t.libraryAll,LayoutGrid],['new',t.libraryNew,Box],['favorites',t.libraryFavorites,Heart],['recent',t.libraryRecent,Clock]].map(([id,label,Icon])=><button type="button" key={id} aria-pressed={visibleScope===id&&section==='all'} className={visibleScope===id&&section==='all'?'selected':''} onClick={()=>selectScope(id)}><Icon size={15}/>{label}{id==='favorites'&&favorites.length>0&&<span>{favorites.length}</span>}</button>)}
        </div>
        <div className="library-section-heading results-heading"><div><h2>{heading}</h2>{!searching&&scope==='featured'&&section==='all'&&<p>{t.libraryFeaturedHint}</p>}</div><span className="results-count" aria-live="polite">{countText(t,cards.length)}</span></div>
        <div className="model-grid library-grid">{cards.slice(0,limit).map(e=><ModelCard key={e.id+':'+(e.openId||'')} entry={e} lang={lang} t={t} onOpen={onOpen} onPreview={showPreview} favorite={favorites.includes(e.id)} onFavorite={toggleFavorite}/>)}</div>
        {!cards.length&&<div className="gallery-empty"><Box size={30}/><strong>{!searching&&scope==='favorites'?t.libraryNoFavorites:!searching&&scope==='recent'?t.libraryNoRecent:t.noResults}</strong><button className="nav-button" onClick={()=>selectScope('all')}>{t.libraryAll}</button></div>}
        {cards.length>limit&&<button className="library-more" onClick={()=>setLimit(n=>n+12)}>{t.libraryMore}<ArrowDown size={16}/></button>}
        {scope==='featured'&&!searching&&section==='all'&&<button className="library-more" onClick={()=>selectScope('all')}>{t.libraryShowAll}<ChevronRight size={17}/></button>}
      </section>
      <footer className="gallery-footer"><span><Lock size={15}/>{t.private}</span><span><Printer size={15}/>{t.printerSupport}</span><span>DAHLAN 3D · dahlan.dev</span></footer>
    </div>
    {preview&&<PhotoDialog preview={preview} onClose={()=>setPreview(null)} onAngle={angle=>setPreview(p=>({...p,angle}))} onOpen={onOpen} t={t} lang={lang}/>}
  </main>;
}
