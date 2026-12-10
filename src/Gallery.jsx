import {isRefreshed} from './models/refreshed-previews.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Box,Search,ArrowUpRight,ChevronRight,ChevronLeft,Expand,Images,X,Heart,ArrowDown,Folder,FolderOpen,CarFront,KeyRound,Armchair,House,Gift,Archive,CookingPot,Plug,Gamepad2,Lightbulb,Type,Stamp,Printer} from 'lucide-react';
import {catalog} from './models/catalog-meta.js';
import {buildLibrary,librarySections,resolveLibrarySection,filterLibrary,libraryId,variantLabel,sectionFor,normalizeFavorites,displayTitle} from './models/library.js';
import {stylesFor,actionPhotoForPreset} from './models/visual-styles.js';
const url=path=>{const u=new URL(import.meta.env.BASE_URL+path,location.href);if(isRefreshed(path))u.searchParams.set('v','studio-20261209-3');else if(path.startsWith('actions/'))u.searchParams.set('v','20261207-photo3');return u.href;};
export const photosOf=m=>[...new Set([...(m.photos?.length?m.photos:m.thumbnail?[m.thumbnail]:[]),...(m.actionPhoto?[m.actionPhoto]:[])])];
const angleName=(i,t,m)=>photosOf(m)[i]===m.actionPhoto?(isRefreshed(m.actionPhoto)?t.angleAlternate:t.actionImage):t[m?.photoKinds?.[i]]||[t.anglePerspective,t.angleFront,t.angleAlternate][i]||t.photo+' '+(i+1);
const titleOf=(m,lang)=>displayTitle(m,lang);
// Only real contextual photographs belong on hover. Generated alternate camera angles remain in the photo dialog.
const hoverPhoto=m=>m?.actionPhoto&&!isRefreshed(m.actionPhoto)?m.actionPhoto:null;
function Photo({path,alt,lazy=true,className=''}){const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[path]);return path&&!failed?<img className={className} loading={lazy?'lazy':'eager'} decoding="async" src={url(path)} alt={alt} onLoad={e=>{e.currentTarget.dataset.loaded="true"}} onError={()=>setFailed(true)}/>:<Box size={52} className="fallback-art"/>}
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
const getBrowse=()=>{try{const v=JSON.parse(sessionStorage.getItem('dahlan-library-view'));return v&&v.version===2?v:{}}catch{return {}}};
function variantsOf(entry,lang){
 if(entry.variants.length>1)return entry.variants.map(m=>({key:m.id,id:m.id,photo:m.thumbnail,label:variantLabel(m.id,lang,catalog),model:m}));
 const m=entry.variants[0],styles=stylesFor(m.id);
 return styles.map(p=>({key:p.key,id:m.id,params:p.params,photo:p.photo,label:p[lang],model:{...m,actionPhoto:actionPhotoForPreset(m.id,p),photos:p.photo===m.thumbnail&&['lab_sweep','lab_crazy'].includes(m.id)?photosOf(m).filter(path=>!path.startsWith('actions/')&&!path.startsWith('previews/actions/')):p.photo===m.thumbnail&&m.id!=='qatar_plate'?[p.photo,...photosOf(m).slice(1,2)]:[p.photo],photoKinds:p.photo===m.thumbnail&&['lab_sweep','lab_crazy'].includes(m.id)?m.photoKinds:['libraryStyle','angleFront']}}));
}
function ModelCard({entry,lang,t,onOpen,onPreview,favorite,onFavorite,showFolder=false}){
 const variants=variantsOf(entry,lang),initial=variants.find(v=>v.id===entry.openId)||variants[0];
 const [choice,setChoice]=useState(null);
 const active=variants.find(v=>v.key===choice)||initial;
 const model=active?.model||catalogModel(entry.openId)||entry;
 const photos=photosOf(model),photo=active?.photo||photos[0]||model.thumbnail,hover=hoverPhoto(model);
 const open=()=>onOpen(active?.id||entry.openId||entry.id,active?.params);
 const preview=()=>onPreview(model,Math.max(0,photos.indexOf(photo)),active?.params);
 return <article className={"model-card library-card"+(isRefreshed(photo)?" studio-render-card":"")}>
   <div className={"model-art "+(hover?"has-action-art":"")}>
     <button type="button" className="photo-open" onClick={open} aria-label={t.customize+' · '+entry[lang]}>
       <Photo key={photo} path={photo} alt={entry[lang]+(active?' · '+active.label:'')} className="model-primary"/>
       {hover&&<Photo key={hover} path={hover} alt="" className="model-action"/>}
     </button>
     <button type="button" className={'card-favorite '+(favorite?'selected':'')} aria-pressed={favorite} title={favorite?t.libraryUnfavorite:t.libraryFavorite} aria-label={(favorite?t.libraryUnfavorite:t.libraryFavorite)+' · '+entry[lang]} onClick={()=>onFavorite(entry.id)}><Heart size={18} fill={favorite?'currentColor':'none'}/></button>
     <button type="button" className="photo-expand" onClick={preview} title={t.previewPhotos} aria-label={t.previewPhotos+' · '+entry[lang]}><Expand size={15}/></button>
     {variants.length>1&&<span className="shape-count"><Images size={13}/>{entry.id==='bookmark'?t.librarySeveralStyles:t.libraryVariants.replace('{count}',String(variants.length))}</span>}
   </div>
   <div className="card-content">
     {variants.length>1?<div className="library-variants" aria-label={t.libraryChooseStyle}>
       {variants.map(v=><button key={v.key} className={'library-variant '+(active?.key===v.key?'selected':'')} type="button" onClick={()=>{setChoice(v.key)}} aria-pressed={active?.key===v.key} aria-label={v.label} title={v.label}><Photo path={v.photo} alt=""/><span>{v.label}</span></button>)}
     </div>:null}
     <div className="card-copy">{showFolder&&sectionFor(entry.id)&&<span className="card-folder"><Folder size={12}/>{sectionFor(entry.id)[lang]}</span>}<button type="button" className="card-title" onClick={open}><h3>{entry[lang]}</h3></button><p>{entry[lang==='ar'?'descAr':'descEn']}</p><button type="button" className="card-action" onClick={open}><span>{entry.type==='ready'?t.viewModel:t.customize}</span><ChevronRight size={17}/></button><a className="catalog-info-link" href={new URL(import.meta.env.BASE_URL+(lang==='en'?'en/':'')+'models/'+(active?.id||entry.openId||entry.id)+'/',location.href).href}>{lang==='ar'?'صفحة النموذج':'Model page'}</a></div>
   </div>
 </article>;
}
export function PhotoDialog({preview,onClose,onAngle,onOpen,t,lang}){
 const ref=useRef(null),m=preview.model,photos=photosOf(m),angle=preview.angle;
 const move=n=>onAngle((angle+n+photos.length)%photos.length);
 useEffect(()=>{const dialog=ref.current;dialog.showModal();const prior=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{dialog.close();document.body.style.overflow=prior}},[]);
 return <dialog className="photo-dialog" ref={ref} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}} onKeyDown={e=>{if(photos.length<2)return;if(e.key==='ArrowRight'){e.preventDefault();move(lang==='ar'?-1:1)}else if(e.key==='ArrowLeft'){e.preventDefault();move(lang==='ar'?1:-1)}}} aria-labelledby="photo-title">
    <div className="photo-dialog-inner">
      <div className="photo-dialog-head"><div><div className="eyebrow">{t.modelPreview}</div><h2 id="photo-title">{titleOf(m,lang)}</h2></div><button className="photo-close" onClick={onClose} aria-label={t.closePhotos} autoFocus><X size={23}/></button></div>
      <div className="photo-stage"><Photo key={photos[angle]} path={photos[angle]} alt={titleOf(m,lang)+' · '+angleName(angle,t,m)} lazy={false}/>
        {photos.length>1&&<><button className="photo-arrow previous" onClick={()=>move(-1)} title={t.previousPhoto} aria-label={t.previousPhoto}><ChevronLeft size={24}/></button><button className="photo-arrow next" onClick={()=>move(1)} title={t.nextPhoto} aria-label={t.nextPhoto}><ChevronRight size={24}/></button><span className="photo-stage-caption">{angleName(angle,t,m)} <span dir="ltr">{angle+1}/{photos.length}</span></span></>}
      </div>
      <div className="photo-dialog-footer"><AngleStrip model={m} angle={angle} setAngle={onAngle} t={t} lang={lang} large/>{onOpen&&<button className="hero-button" onClick={()=>{onClose();onOpen(m.id,preview.params)}}>{m.type==='ready'?t.viewModel:t.customize}<ArrowUpRight size={18}/></button>}</div>
      <p className="photo-note">{photos[angle]===m.actionPhoto&&!isRefreshed(m.actionPhoto)?t.actionNote:t.modelRenderNote}</p>
    </div>
 </dialog>;
}
const folderIcons={cars:CarFront,names:Type,keychains:KeyRound,desk:Armchair,signs:House,lighting:Lightbulb,gifts:Gift,storage:Archive,kitchen:Stamp,printing:Printer,tools:Plug,puzzles:Gamepad2,other:Folder};
function FolderCard({section,entries,lang,t,onClick}){
 const Icon=folderIcons[section.id]||Folder,cover=catalogModel(section.cover),hover=hoverPhoto(cover);
 return <button className={"library-folder"+(isRefreshed(catalogModel(section.cover)?.thumbnail)?" studio-render-folder":"")} type="button" onClick={onClick} aria-label={section[lang]+' · '+countText(t,entries.length)}>
  <div className="folder-preview"><Photo path={catalogModel(section.cover)?.thumbnail} alt="" className="model-primary"/>{hover&&<Photo path={hover} alt="" className="model-action"/>}</div>
  <div className="folder-body"><div className="folder-title"><span className="folder-symbol"><Icon size={20}/></span><strong>{section[lang]}</strong><ChevronRight className="folder-chevron" size={18}/></div><div className="folder-meta"><span>{countText(t,entries.length)}</span></div></div>
 </button>;
}
export default function Gallery({lang,t,onOpen}){
  const [initial]=useState(getBrowse),[query,setQuery]=useState(initial.query||''),[section,setSection]=useState(()=>resolveLibrarySection(initial.section)),[scope,setScope]=useState(['favorites','folders','all'].includes(initial.scope)?initial.scope:'all'),[limit,setLimit]=useState(12),[preview,setPreview]=useState(null);
  const [favorites,setFavorites]=useState(()=>normalizeFavorites(readList('dahlan-favorites')));
  const resultsRef=useRef(null),queryRef=useRef(null),jumpPending=useRef(false);
  const recent=readList('dahlan-recent-models').map(id=>catalogModel(id)).filter(Boolean).slice(0,5);
  const searching=!!query.trim(),foldersView=!searching&&section==='all'&&scope==='folders';
  const sectionList=[...librarySections,...(library.some(e=>e.section==='other')?[{id:'other',ar:t.libraryOther,en:t.libraryOther,descAr:'',descEn:'',cover:library.find(e=>e.section==='other').id}]:[])];
  const categories=sectionList.filter(s=>library.some(e=>e.section===s.id));
  const cards=useMemo(()=>{
   const found=filterLibrary(library,query,section);
   return scope==='favorites'&&!searching?found.filter(e=>favorites.includes(e.id)):found;
  },[query,section,scope,favorites,searching]);
  useEffect(()=>{setLimit(12);try{sessionStorage.setItem('dahlan-library-view',JSON.stringify({version:2,query,section,scope}))}catch{};if(jumpPending.current){jumpPending.current=false;resultsRef.current?.scrollIntoView({behavior:'smooth',block:'start'})}},[query,section,scope]);
  const jump=()=>resultsRef.current?.scrollIntoView({behavior:'smooth',block:'start'});
  const selectSection=id=>{jumpPending.current=true;setSection(id);setScope('folders');setQuery('');if(section===id&&!searching){jumpPending.current=false;jump()}};
  const selectScope=id=>{jumpPending.current=true;setScope(id);setQuery('');setSection('all');if(section==='all'&&scope===id&&!searching){jumpPending.current=false;jump()}};
  const toggleFavorite=id=>setFavorites(old=>{const canonical=libraryId(id),next=old.includes(canonical)?old.filter(x=>x!==canonical):[...old,canonical];try{localStorage.setItem('dahlan-favorites',JSON.stringify(next))}catch{}return next;});
  const currentSection=categories.find(s=>s.id===section),heading=searching?t.librarySearchResults:scope==='favorites'?t.libraryFavorites:currentSection?.[lang]||(scope==='all'?(lang==='ar'?'كل النماذج':'All models'):t.libraryFoldersTitle);
  const showPreview=(model,angle=0,params)=>setPreview({model,angle,params});
  const renderCard=e=><ModelCard key={e.id+':'+(e.openId||'')} entry={e} lang={lang} t={t} onOpen={onOpen} onPreview={showPreview} favorite={favorites.includes(e.id)} onFavorite={toggleFavorite} showFolder={!currentSection}/>;
  return <main className="gallery-page library-page">
    <div className="gallery-wrap">
      {!searching&&section==='all'&&scope!=='favorites'&&<section className="studio-discovery"><div><span className="studio-kicker">MESHMAKERY STUDIO</span><h1>{lang==='ar'?'صمّمها. خصّصها. اطبعها.':'Design it. Make it yours.'}</h1><p>{lang==='ar'?'نماذج جاهزة للتخصيص وأدوات هندسية للطباعة ثلاثية الأبعاد، في مكان واحد.':'Customizable designs and practical 3D printing tools, in one workspace.'}</p></div><button className="hero-button" onClick={()=>{location.hash='/tools'}}>{lang==='ar'?'أدوات الطباعة':'Print tools'}<ArrowUpRight size={18}/></button></section>}
      {recent.length>0&&!searching&&section==='all'&&scope!=='favorites'&&<section className="studio-recent"><div><strong>{lang==='ar'?'تابع التصميم':'Continue designing'}</strong><small>{lang==='ar'?'آخر نماذج فتحتها على هذا الجهاز':'Recently opened on this device'}</small></div><div className="studio-recent-items">{recent.map(m=><button key={m.id} type="button" onClick={()=>onOpen(m.id)}><Photo path={m.thumbnail} alt=""/><span>{titleOf(m,lang)}</span><ChevronRight size={15}/></button>)}</div></section>}
      <section className="catalog-toolbar">
        <div className="catalog-heading">
          {(!foldersView)&&<button className="tool folder-back" onClick={()=>selectScope('folders')} aria-label={t.libraryFolders} title={t.libraryFolders}><ChevronLeft size={20}/></button>}
          <div><h1>{foldersView?t.libraryFoldersTitle:heading}</h1><span>{foldersView?t.libraryFolderCount.replace('{count}',String(categories.length))+' · '+countText(t,library.length):countText(t,cards.length)}</span></div>
        </div>
        <div className="catalog-search-row">
          <div className="gallery-search library-search"><Search size={20}/><input ref={queryRef} value={query} onChange={e=>{setQuery(e.target.value);if(scope==='favorites')setScope('folders')}} onKeyDown={e=>{if(e.key==='Enter')jump()}} placeholder={currentSection?t.librarySearchFolder:t.librarySearch} aria-label={currentSection?t.librarySearchFolder:t.librarySearch}/>{query&&<button type="button" onClick={()=>{setQuery('');queryRef.current?.focus()}} title={t.libraryClearSearch} aria-label={t.libraryClearSearch}><X size={18}/></button>}</div>
          <button type="button" className={'tool favorites-access '+(scope==='favorites'?'active':'')} aria-pressed={scope==='favorites'} title={t.libraryFavorites} aria-label={t.libraryFavorites} onClick={()=>selectScope(scope==='favorites'?'folders':'favorites')}><Heart size={20} fill={scope==='favorites'?'currentColor':'none'}/></button>
        </div>
      </section>
      <div className="studio-category-strip" role="group" aria-label={lang==='ar'?'تصفية النماذج':'Filter models'}>
      <button className={section==='all'&&scope==='all'?'selected':''} onClick={()=>selectScope('all')}>{lang==='ar'?'كل النماذج':'All models'}</button>
      <button className={foldersView?'selected':''} onClick={()=>selectScope('folders')}>{lang==='ar'?'الأقسام':'Categories'}</button>
      {categories.map(c=><button key={c.id} className={section===c.id?'selected':''} onClick={()=>selectSection(c.id)}>{c[lang]}</button>)}
      </div>
      <section ref={resultsRef} id="catalog" className="catalog-section library-results folder-library">
        {foldersView?<div className="library-folder-grid">{categories.map(s=><FolderCard key={s.id} section={s} entries={library.filter(e=>e.section===s.id)} lang={lang} t={t} onClick={()=>selectSection(s.id)}/>)}</div>:<>
          {currentSection&&<div className="folder-navigation"><div className="folder-breadcrumb"><button onClick={()=>selectScope('folders')}><FolderOpen size={16}/>{t.libraryFolders}</button><ChevronRight size={14}/><span>{currentSection[lang]}</span><a className="catalog-info-link" href={new URL(import.meta.env.BASE_URL+(lang==='en'?'en/':'')+'categories/'+currentSection.id+'/',location.href).href}>{lang==='ar'?'رابط التصنيف':'Category page'}</a></div><select aria-label={t.librarySwitchFolder} value={section} onChange={e=>selectSection(e.target.value)}>{categories.map(s=><option key={s.id} value={s.id}>{s[lang]}</option>)}</select></div>}
          {searching&&currentSection&&<button className="text-action search-everywhere" onClick={()=>{setSection('all');setScope('folders')}}>{t.librarySearchAll}</button>}
          <div className="model-grid library-grid">{cards.slice(0,limit).map(renderCard)}</div>
          {!cards.length&&<div className="gallery-empty"><Box size={30}/><strong>{scope==='favorites'&&!searching?t.libraryNoFavorites:t.noResults}</strong><button className="nav-button" onClick={()=>selectScope('folders')}>{t.libraryFolders}</button></div>}
          {cards.length>limit&&<button className="library-more" onClick={()=>setLimit(n=>n+12)}>{t.libraryMore}<ArrowDown size={16}/></button>}
        </>}
      </section>
    </div>
    <footer className="site-discovery"><a href={new URL(import.meta.env.BASE_URL+(lang==='en'?'en/':'')+'tools/',location.href).href}>{lang==='ar'?'دليل أدوات الطباعة':'Print tools guide'}</a>{categories.map(s=><a key={s.id} href={new URL(import.meta.env.BASE_URL+(lang==='en'?'en/':'')+'categories/'+s.id+'/',location.href).href}>{s[lang]}</a>)}</footer>
    {preview&&<PhotoDialog preview={preview} onClose={()=>setPreview(null)} onAngle={angle=>setPreview(p=>({...p,angle}))} onOpen={onOpen} t={t} lang={lang}/>}
  </main>;
}
