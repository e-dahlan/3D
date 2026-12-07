import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Box,Search,ArrowUpRight,Printer,Lock,ChevronRight,ChevronLeft,Expand,Images,X,Heart,Clock,LayoutGrid,Sparkles,ArrowDown,Folder,FolderOpen,CarFront,KeyRound,Armchair,House,Gift,Archive,CookingPot,Plug,Gamepad2,Camera} from 'lucide-react';
import {catalog} from './models/catalog.js';
import {buildLibrary,librarySections,featuredIds,filterLibrary,libraryId,variantLabel,sectionFor,normalizeFavorites,displayTitle} from './models/library.js';
import {stylesFor,actionPhotoForPreset} from './models/visual-styles.js';
const url=path=>new URL(import.meta.env.BASE_URL+path,location.href).href;
export const photosOf=m=>[...new Set([...(m.photos?.length?m.photos:m.thumbnail?[m.thumbnail]:[]),...(m.actionPhoto?[m.actionPhoto]:[])])];
const angleName=(i,t,m)=>photosOf(m)[i]===m.actionPhoto?t.actionImage:t[m?.photoKinds?.[i]]||[t.anglePerspective,t.angleFront,t.angleAlternate][i]||t.photo+' '+(i+1);
const titleOf=(m,lang)=>displayTitle(m,lang);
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
const getBrowse=()=>{try{const v=JSON.parse(sessionStorage.getItem('dahlan-library-view'));return v&&v.version===2?v:{}}catch{return {}}};
function variantsOf(entry,lang){
 if(entry.variants.length>1)return entry.variants.map(m=>({key:m.id,id:m.id,photo:m.thumbnail,label:variantLabel(m.id,lang,catalog),model:m}));
 const m=entry.variants[0],styles=stylesFor(m.id);
 return styles.map(p=>({key:p.key,id:m.id,params:p.params,photo:p.photo,label:p[lang],model:{...m,actionPhoto:actionPhotoForPreset(m.id,p),photos:m.id==='lab_illusion'?(p.key==='arabic'?['lab_illusion-arabic','lab_illusion-arabic-2','lab_illusion-arabic-3'].map(n=>'thumbnails/'+n+'.webp'):photosOf(m).filter(path=>!path.startsWith('actions/')).slice(0,3)):p.photo===m.thumbnail&&['lab_sweep','lab_crazy'].includes(m.id)?photosOf(m).filter(path=>!path.startsWith('actions/')):p.photo===m.thumbnail&&m.id!=='qatar_plate'?[p.photo,...photosOf(m).slice(1,2)]:[p.photo],photoKinds:m.id==='lab_illusion'?['anglePerspective','angleFront','angleSide']:p.photo===m.thumbnail&&['lab_sweep','lab_crazy'].includes(m.id)?m.photoKinds:['libraryStyle','angleFront']}}));
}
function ModelCard({entry,lang,t,onOpen,onPreview,favorite,onFavorite,showFolder=false}){
 const variants=variantsOf(entry,lang),initial=variants.find(v=>v.id===entry.openId)||variants[0];
 const [choice,setChoice]=useState(null),[view,setView]=useState('action');
 const active=variants.find(v=>v.key===choice)||initial;
 const model=active?.model||catalogModel(entry.openId)||entry;
 const photos=photosOf(model),showAction=view==='action'&&!!model.actionPhoto,photo=showAction?model.actionPhoto:active?.photo||photos[0]||model.thumbnail;
 const open=()=>onOpen(active?.id||entry.openId||entry.id,active?.params);
 const preview=()=>onPreview(model,Math.max(0,photos.indexOf(photo)),active?.params);
 return <article className="model-card library-card">
   <div className={"model-art "+(showAction?"action-art":"")}>{entry.experimental&&<span className="lab-card-tag">DAHLAN LAB</span>}
     <button type="button" className="photo-open" onClick={open} aria-label={t.customize+' · '+entry[lang]}>
       <Photo key={photo} path={photo} alt={entry[lang]+(active?' · '+active.label:'')}/>
     </button>
     <button type="button" className={'card-favorite '+(favorite?'selected':'')} aria-pressed={favorite} title={favorite?t.libraryUnfavorite:t.libraryFavorite} aria-label={(favorite?t.libraryUnfavorite:t.libraryFavorite)+' · '+entry[lang]} onClick={()=>onFavorite(entry.id)}><Heart size={18} fill={favorite?'currentColor':'none'}/></button>
     <button type="button" className="photo-expand" onClick={preview} title={t.previewPhotos} aria-label={t.previewPhotos+' · '+entry[lang]}><Expand size={15}/></button>
     {variants.length>1&&<span className="shape-count"><Images size={13}/>{entry.id==='bookmark'?t.librarySeveralStyles:t.libraryVariants.replace('{count}',String(variants.length))}</span>}
   </div>
   <div className="card-content">
     {model.actionPhoto&&<div className="card-image-tabs" role="group" aria-label={t.photoAngles}><button type="button" className={showAction?'active':''} aria-pressed={showAction} onClick={()=>setView('action')}><Camera size={14}/>{t.actionImage}</button><button type="button" className={!showAction?'active':''} aria-pressed={!showAction} onClick={()=>setView('design')}><Box size={14}/>{t.designImage}</button></div>}
     {variants.length>1?<div className="library-variants" aria-label={t.libraryChooseStyle}>
       {variants.map(v=><button key={v.key} className={'library-variant '+(active?.key===v.key?'selected':'')} type="button" onClick={()=>{setChoice(v.key)}} aria-pressed={active?.key===v.key} aria-label={v.label} title={v.label}><Photo path={v.photo} alt=""/><span>{v.label}</span></button>)}
     </div>:null}
     <div className="card-copy">{showFolder&&sectionFor(entry.id)&&<span className="card-folder"><Folder size={12}/>{sectionFor(entry.id)[lang]}</span>}<button type="button" className="card-title" onClick={open}><h3>{entry[lang]}</h3></button><p>{entry[lang==='ar'?'descAr':'descEn']}</p><button type="button" className="card-action" onClick={open}><span>{entry.type==='ready'?t.viewModel:t.customize}</span><ChevronRight size={17}/></button></div>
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
      <p className="photo-note">{photos[angle]===m.actionPhoto?t.actionNote:t.modelRenderNote}</p>
    </div>
 </dialog>;
}
const folderIcons={cars:CarFront,names:KeyRound,desk:Armchair,signs:House,gifts:Gift,storage:Archive,kitchen:CookingPot,printing:Printer,tools:Plug,lab:Gamepad2,other:Folder};
function FolderCard({section,entries,lang,t,onClick}){
 const Icon=folderIcons[section.id]||Folder;
 return <button className="library-folder" type="button" onClick={onClick} aria-label={section[lang]+' · '+countText(t,entries.length)}>
  <div className="folder-preview"><Photo path={catalogModel(section.cover)?.actionPhoto||catalogModel(section.cover)?.thumbnail} alt=""/><span className="folder-badge"><Folder size={15}/>{t.libraryFolder}</span></div>
  <div className="folder-body"><div className="folder-title"><span className="folder-symbol"><Icon size={20}/></span><strong>{section[lang]}</strong><ChevronRight className="folder-chevron" size={18}/></div><p>{section[lang==='ar'?'descAr':'descEn']}</p><div className="folder-meta"><span>{countText(t,entries.length)}</span></div></div>
 </button>;
}
export default function Gallery({lang,t,onOpen,onNames}){
  const [initial]=useState(getBrowse),[query,setQuery]=useState(initial.query||''),[section,setSection]=useState(librarySections.some(s=>s.id===initial.section)||initial.section==='other'?initial.section:'all'),[scope,setScope]=useState(['folders','all','featured','new','favorites','recent'].includes(initial.scope)?initial.scope:'folders'),[limit,setLimit]=useState(12),[preview,setPreview]=useState(null);
  const [favorites,setFavorites]=useState(()=>normalizeFavorites(readList('dahlan-favorites'))),[recent]=useState(()=>readList('dahlan-recent-models'));
  const resultsRef=useRef(null),queryRef=useRef(null),jumpPending=useRef(false);
  const searching=!!query.trim(),foldersView=!searching&&section==='all'&&scope==='folders';
  const visibleScope=searching?'search':section!=='all'?'folders':scope;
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
  useEffect(()=>{setLimit(12);try{sessionStorage.setItem('dahlan-library-view',JSON.stringify({version:2,query,section,scope}))}catch{};if(jumpPending.current){jumpPending.current=false;resultsRef.current?.scrollIntoView({behavior:'smooth',block:'start'})}},[query,section,scope]);
  const jump=()=>resultsRef.current?.scrollIntoView({behavior:'smooth',block:'start'});
  const selectSection=id=>{jumpPending.current=true;setSection(id);setScope('folders');setQuery('');if(section===id&&!searching){jumpPending.current=false;jump()}};
  const selectScope=id=>{jumpPending.current=true;setScope(id);setQuery('');setSection('all');if(section==='all'&&scope===id&&!searching){jumpPending.current=false;jump()}};
  const toggleFavorite=id=>setFavorites(old=>{const canonical=libraryId(id),next=old.includes(canonical)?old.filter(x=>x!==canonical):[...old,canonical];try{localStorage.setItem('dahlan-favorites',JSON.stringify(next))}catch{}return next;});
  const currentSection=categories.find(s=>s.id===section);
  const heading=searching?t.librarySearchResults:scope==='favorites'?t.libraryFavorites:scope==='recent'?t.libraryRecent:scope==='new'?t.libraryNew:currentSection?.[lang]||(scope==='featured'?t.libraryFeatured:t.libraryAll);
  const showPreview=(model,angle=0,params)=>setPreview({model,angle,params});
  const renderCard=e=><ModelCard key={e.id+':'+(e.openId||'')} entry={e} lang={lang} t={t} onOpen={onOpen} onPreview={showPreview} favorite={favorites.includes(e.id)} onFavorite={toggleFavorite} showFolder={!currentSection&&(searching||scope!=='all')}/>;
  return <main className="gallery-page library-page">
    <div className="gallery-wrap">
      <section className="library-hero">
        <div className="library-welcome"><div className="eyebrow"><span className="live-dot"/>DAHLAN 3D STUDIO</div><h1>{t.libraryHeadline} <span>{t.libraryHeadlineAccent}</span></h1><p>{t.libraryIntro}</p>
          <div className="library-benefits"><span><Lock size={14}/>{t.libraryPrivacy}</span><span><Printer size={14}/>{t.libraryFormat}</span></div>
        </div>
        <div className="library-hero-actions">
          <div className="gallery-search library-search"><Search size={22}/><input ref={queryRef} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')jump()}} placeholder={currentSection?t.librarySearchFolder:t.librarySearch} aria-label={currentSection?t.librarySearchFolder:t.librarySearch}/>{query&&<button type="button" onClick={()=>{setQuery('');queryRef.current?.focus()}} title={t.libraryClearSearch} aria-label={t.libraryClearSearch}><X size={18}/></button>}</div>
          <button className="library-name-cta" onClick={onNames}><span><Sparkles size={19}/><strong>{t.libraryQuickStart}</strong></span><ArrowUpRight size={19}/></button>
        </div>
      </section>
      <section ref={resultsRef} id="catalog" className="catalog-section library-results folder-library">
        <div className="library-filter-bar" role="group" aria-label={t.model}>
          {[['folders',t.libraryFolders,FolderOpen],['all',t.libraryAll,LayoutGrid],['featured',t.libraryFeatured,Sparkles],['new',t.libraryNew,Box],['favorites',t.libraryFavorites,Heart],['recent',t.libraryRecent,Clock]].map(([id,label,Icon])=><button type="button" key={id} aria-pressed={visibleScope===id} className={visibleScope===id?'selected':''} onClick={()=>selectScope(id)}><Icon size={16}/>{label}{id==='favorites'&&favorites.length>0&&<span>{favorites.length}</span>}</button>)}
        </div>
        {foldersView?<div className="library-folders">
          <div className="library-section-heading"><div><h2>{t.libraryFoldersTitle}</h2><p>{t.libraryFoldersHint}</p></div><span className="results-count folder-total">{t.libraryFolderCount.replace('{count}',String(categories.length))} · {countText(t,library.length)}</span></div>
          <div className="library-folder-grid">{categories.map(s=><FolderCard key={s.id} section={s} entries={library.filter(e=>e.section===s.id)} lang={lang} t={t} onClick={()=>selectSection(s.id)}/>)}</div>
        </div>:<>
          {currentSection&&<div className="folder-navigation"><div className="folder-breadcrumb"><button onClick={()=>selectScope('folders')}><FolderOpen size={16}/>{t.libraryFolders}</button><ChevronRight size={14}/><span>{currentSection[lang]}</span></div><select aria-label={t.librarySwitchFolder} value={section} onChange={e=>selectSection(e.target.value)}>{categories.map(s=><option key={s.id} value={s.id}>{s[lang]}</option>)}</select></div>}
          <div className={'library-section-heading results-heading '+(currentSection?'folder-results-heading':'')}><div><h2>{currentSection&&!searching&&<FolderOpen size={24}/>} {heading}</h2>{currentSection&&!searching?<p>{currentSection[lang==='ar'?'descAr':'descEn']}</p>:!searching&&scope==='featured'?<p>{t.libraryFeaturedHint}</p>:searching&&currentSection?<button className="text-action" onClick={()=>{setSection('all');setScope('all')}}>{t.librarySearchAll}</button>:null}</div><span className="results-count" aria-live="polite">{countText(t,cards.length)}</span></div>
          {!searching&&scope==='all'&&section==='all'?<div className="all-folder-groups">{categories.map(s=>{const group=cards.filter(e=>e.section===s.id);return <section className="all-folder-group" key={s.id}><div className="group-folder-heading"><h3><Folder size={19}/>{s[lang]}</h3><button className="text-action" onClick={()=>selectSection(s.id)}>{t.libraryOpenFolder}<ChevronRight size={16}/></button></div><div className="model-grid library-grid">{group.map(renderCard)}</div></section>})}</div>:<div className="model-grid library-grid">{cards.slice(0,limit).map(renderCard)}</div>}
          {!cards.length&&<div className="gallery-empty"><Box size={30}/><strong>{!searching&&scope==='favorites'?t.libraryNoFavorites:!searching&&scope==='recent'?t.libraryNoRecent:t.noResults}</strong><button className="nav-button" onClick={()=>selectScope('folders')}>{t.libraryFolders}</button></div>}
          {cards.length>limit&&(searching||scope!=='all'||section!=='all')&&<button className="library-more" onClick={()=>setLimit(n=>n+12)}>{t.libraryMore}<ArrowDown size={16}/></button>}
        </>}
      </section>
      <footer className="gallery-footer"><span><Lock size={15}/>{t.private}</span><span><Printer size={15}/>{t.printerSupport}</span><span>DAHLAN 3D · dahlan.dev</span></footer>
    </div>
    {preview&&<PhotoDialog preview={preview} onClose={()=>setPreview(null)} onAngle={angle=>setPreview(p=>({...p,angle}))} onOpen={onOpen} t={t} lang={lang}/>}
  </main>;
}
